#!/usr/bin/env python3
"""Automated headless Microsoft Edge CDP verification suite for AUG Studio."""

import base64
import http.server
import json
import os
from pathlib import Path
import shutil
import socket
import socketserver
import struct
import subprocess
import sys
import tempfile
import threading
import time
import urllib.request

ROOT_DIR = Path(__file__).resolve().parent.parent


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def ws_connect(url):
    host_port, path = url.replace("ws://", "").split("/", 1)
    host, port = host_port.split(":")
    sock = socket.create_connection((host, int(port)), timeout=5)
    key = base64.b64encode(os.urandom(16)).decode()
    req = (
        f"GET /{path} HTTP/1.1\r\n"
        f"Host: {host_port}\r\n"
        f"Upgrade: websocket\r\n"
        f"Connection: Upgrade\r\n"
        f"Sec-WebSocket-Key: {key}\r\n"
        f"Sec-WebSocket-Version: 13\r\n\r\n"
    )
    sock.sendall(req.encode())
    buf = b""
    while b"\r\n\r\n" not in buf:
        buf += sock.recv(4096)
    return sock


def ws_send(sock, obj):
    data = json.dumps(obj).encode()
    mask = os.urandom(4)
    header = bytearray([0x81])
    length = len(data)
    if length < 126:
        header.append(0x80 | length)
    elif length < 65536:
        header.extend([0x80 | 126, (length >> 8) & 0xFF, length & 0xFF])
    else:
        raise ValueError("Payload too large")
    header.extend(mask)
    masked = bytes(b ^ mask[i % 4] for i, b in enumerate(data))
    sock.sendall(bytes(header) + masked)


def ws_recv_all(sock, timeout=1.0):
    sock.settimeout(timeout)
    msgs = []
    try:
        while True:
            b1, b2 = sock.recv(2)
            length = b2 & 0x7F
            if length == 126:
                length = struct.unpack("!H", sock.recv(2))[0]
            elif length == 127:
                length = struct.unpack("!Q", sock.recv(8))[0]
            payload = b""
            while len(payload) < length:
                payload += sock.recv(length - len(payload))
            if (b1 & 0x0F) == 1:
                msgs.append(json.loads(payload.decode()))
    except Exception:
        pass
    return msgs


def find_edge():
    candidates = [
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    ]
    for path in candidates:
        if os.path.exists(path):
            return path
    return shutil.which("msedge") or shutil.which("microsoft-edge")


def main():
    edge = find_edge()
    if not edge:
        print("ERROR: Microsoft Edge executable not found.", file=sys.stderr)
        sys.exit(1)

    os.chdir(ROOT_DIR)
    prof_dir = tempfile.mkdtemp(prefix="aug_verify_")
    proc = None
    httpd = None
    try:
        httpd = socketserver.TCPServer(("127.0.0.1", 0), QuietHandler)
        port = httpd.server_address[1]
        t_srv = threading.Thread(target=httpd.serve_forever, daemon=True)
        t_srv.start()
        dbg_port = 9249
        proc = subprocess.Popen(
                [
                    edge,
                    "--headless",
                    "--disable-gpu",
                    "--window-size=1440,900",
                    f"--remote-debugging-port={dbg_port}",
                    f"--user-data-dir={prof_dir}",
                    f"http://127.0.0.1:{port}/index.html",
                ],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
        if True:
            targets = []
            for _ in range(25):
                time.sleep(0.25)
                try:
                    targets = json.loads(
                        urllib.request.urlopen(f"http://127.0.0.1:{dbg_port}/json", timeout=1).read().decode()
                    )
                    if any(t.get("type") == "page" for t in targets):
                        break
                except Exception:
                    pass
            page = next(t for t in targets if t.get("type") == "page")
            ws = ws_connect(page["webSocketDebuggerUrl"])
            ws_send(ws, {"id": 1, "method": "Runtime.enable"})
            for i in range(30):
                ws_send(
                    ws,
                    {
                        "id": 100 + i,
                        "method": "Runtime.evaluate",
                        "params": {
                            "expression": "document.readyState === 'complete' && !!document.getElementById('handednessToggle') && !!(window.AUG && window.AUG.app)",
                            "returnByValue": True,
                        },
                    },
                )
                ready_msgs = ws_recv_all(ws, 0.25)
                if any(
                    m.get("id") == 100 + i and m.get("result", {}).get("result", {}).get("value") is True
                    for m in ready_msgs
                ):
                    break

            js_test = r"""
            (() => {
              const results = {};
              document.getElementById('handednessToggle').click();
              results.lhLabel = document.getElementById('handednessLabel').textContent;
              document.getElementById('handednessToggle').click();

              for (const tool of ['slide-rule', 'modes', 'fretboard', 'chords', 'circle', 'rhythm']) {
                document.querySelector('[data-quick-tool="' + tool + '"]').click();
                results['drawer_' + tool] = document.getElementById('quickDrawerBody').innerText.length;
              }
              document.getElementById('drawerCloseBtn').click();

              document.querySelector('[data-tab="diagrams"]').click();
              document.querySelector('[data-ftool="modes"]').click();
              results.modeBoxes12 = document.querySelectorAll('#fullDiagramBody .mode-box-card').length;
              document.querySelector('[data-pick-mode="dorian"]').click();
              results.dorianBoxes12 = document.querySelectorAll('#fullDiagramBody .mode-box-card').length;
              for (const mv of ['boxes', 'compare', 'alignment']) {
                document.querySelector('[data-mview="' + mv + '"]').click();
                results['modeview_' + mv] = document.getElementById('fullDiagramBody').innerText.length;
              }
              document.querySelector('[data-mview="boxes"]').click();

              document.querySelector('[data-ftool="chords"]').click();
              for (const sub of ['caged', 'decoder', 'triads', 'formulas']) {
                document.querySelector('[data-csub="' + sub + '"]').click();
                results['chord_' + sub] = document.getElementById('fullDiagramBody').innerText.length;
              }

              document.querySelector('[data-ftool="rhythm"]').click();
              for (const rsub of ['intervals', 'strumming', 'notation']) {
                document.querySelector('[data-rsub="' + rsub + '"]').click();
                results['rhythm_' + rsub] = document.getElementById('fullDiagramBody').innerText.length;
              }

              document.querySelector('[data-tab="exercises"]').click();
              for (const gt of ['warmup', 'switcher', 'sniper', 'ear', 'speller', 'decoder', 'exams']) {
                document.querySelector('[data-gym-tab="' + gt + '"]').click();
                results['gym_' + gt] = document.getElementById('gymStage').innerText.length;
              }

              document.querySelector('[data-tab="lessons"]').click();
              window.AUG.app.goToWeek(11);
              results.w11HasExamBtn = !!document.getElementById('openL11ExamBtn');
              window.AUG.app.goToWeek(32);
              results.w32HasExamBtn = !!document.getElementById('openL32ExamBtn');
              window.AUG.app.goToWeek(1);

              results.lessonsCount = window.AUG.curriculum.LESSONS.length;
              results.l11Count = window.AUG.curriculum.LESSON_11_QUIZ.length;
              results.l32Count = window.AUG.curriculum.FINAL_EXAM.length;
              results.chordFormulaCount = window.AUG.theory.CHORD_FORMULAS.length;
              results.exoticCount = window.AUG.theory.EXOTIC_SCALES.length;
              results.diatonicModeCount = window.AUG.theory.DIATONIC_MODES.length;
              return JSON.stringify(results);
            })()
            """
            ws_send(
                ws,
                {
                    "id": 2,
                    "method": "Runtime.evaluate",
                    "params": {"expression": js_test, "returnByValue": True},
                },
            )
            msgs = ws_recv_all(ws, 1.5)
            exceptions = [m for m in msgs if m.get("method") == "Runtime.exceptionThrown"]
            eval_res = [m for m in msgs if m.get("id") == 2]
            raw_val = eval_res[0].get("result", {}).get("result", {}).get("value") if eval_res else None
            if not raw_val:
                raise RuntimeError(f"Unexpected CDP response: {eval_res or msgs}")
            data = json.loads(raw_val)
            ws.close()

            assert len(exceptions) == 0, f"Runtime exceptions: {exceptions}"
            assert data.get("lhLabel") == "Left-Handed"
            assert data.get("modeBoxes12") == 12
            assert data.get("dorianBoxes12") == 12
            assert data.get("lessonsCount") == 32
            assert data.get("l11Count") == 29
            assert data.get("l32Count") == 34
            assert data.get("diatonicModeCount") == 7
            assert data.get("w11HasExamBtn") and data.get("w32HasExamBtn")
            print("PASS:", json.dumps(data, indent=2))
    finally:
        if proc:
            proc.terminate()
        if httpd:
            httpd.shutdown()
            httpd.server_close()
        shutil.rmtree(prof_dir, ignore_errors=True)


if __name__ == "__main__":
    main()
