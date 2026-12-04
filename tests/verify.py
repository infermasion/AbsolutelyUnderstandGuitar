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
              for (const gt of ['scales', 'modes_gym', 'warmup', 'switcher', 'sniper', 'ear', 'speller', 'decoder', 'exams']) {
                document.querySelector('[data-gym-tab="' + gt + '"]').click();
                results['gym_' + gt] = document.getElementById('gymStage').innerText.length;
              }

              // Test Chromatic & Major Lab stages + pattern sequences
              document.querySelector('[data-gym-tab="scales"]').click();
              for (const st of ['chromatic', 'boxes', 'horizontal', 'iq']) {
                document.querySelector('[data-scale-stage="' + st + '"]').click();
                results['scale_stage_' + st] = document.getElementById('gymStage').innerText.length;
              }
              document.querySelector('[data-scale-stage="chromatic"]').click();
              results.chromSvgCount = document.querySelectorAll('#chromSvgHost svg').length;

              // Test Mode & Jam Trainer drills + Left-Handed flip
              document.querySelector('[data-gym-tab="modes_gym"]').click();
              for (const md of ['colorshift', 'morph', 'jamtracker', 'earquiz']) {
                document.querySelector('[data-mdrill="' + md + '"]').click();
                results['mode_drill_' + md] = document.getElementById('gymStage').innerText.length;
              }
              document.querySelector('[data-mdrill="morph"]').click();
              results.morphSvgCount = document.querySelectorAll('#morphSvgHost svg').length;
              document.getElementById('handednessToggle').click();
              results.morphLhSvgCount = document.querySelectorAll('#morphSvgHost svg').length;
              document.getElementById('handednessToggle').click();

              // Verify new theory-data math builders across Major & non-Major scales
              const cDiag = window.AUG.theory.buildChromaticBoxPath(5, 'diagonal');
              results.chromStepsTotal = cDiag.allSteps.length;
              results.chromGbBridge = cDiag.stepsAsc.filter(s => s.shiftTag === 'gb-bridge').length;
              const chartC3 = window.AUG.theory.buildModeBoxChart('major', 'C', 3, false);
              results.boxSeqTriad = window.AUG.theory.buildBoxSequence(chartC3, 'triad').length;
              results.boxSeqPendulum = window.AUG.theory.buildBoxSequence(chartC3, 'pendulum').length;
              const morphCmp = window.AUG.theory.getParallelMorphComparison('major', 'mixolydian', 'A', 4);
              results.morphDiffCount = morphCmp.changedDegrees.length;
              results.morphDiffLabel = morphCmp.changedDegrees[0] ? morphCmp.changedDegrees[0].to : '';

              // Non-major scales in Boxes, Horizontal, and Morph
              results.allScalesBoxCount = ['harmonic_minor', 'minor_pentatonic', 'blues_std', 'mm4', 'ex_hirajoshi']
                .filter(id => window.AUG.theory.buildModeBoxChart(id, 'A', 5, false).allMidis.length >= 10).length;
              const pentBlueMorph = window.AUG.theory.getParallelMorphComparison('minor_pentatonic', 'blues_std', 'A', 5);
              results.pentBlueAdded = pentBlueMorph.changedDegrees.length === 1 && pentBlueMorph.changedDegrees[0].to === 'b5';
              results.hirajoshiHorizCount = window.AUG.theory.buildHorizontalScalePath('ex_hirajoshi', 'A', 6).notes.length;

              // UI test switching Stage 2 scale dropdown to Blues
              document.querySelector('[data-tab="exercises"]').click();
              document.querySelector('[data-gym-tab="scales"]').click();
              document.querySelector('[data-scale-stage="boxes"]').click();
              const scSel = document.getElementById('mbScaleSel');
              results.mbScaleOptionsCount = scSel ? scSel.querySelectorAll('option').length : 0;
              if (scSel) {
                scSel.value = 'harmonic_minor';
                scSel.dispatchEvent(new Event('change'));
              }
              results.afterHarmMinHeading = document.getElementById('gymStage').innerText.includes('Harmonic Minor');

              // Verify lesson quick-launch into Gym
              document.querySelector('[data-tab="lessons"]').click();
              window.AUG.app.goToWeek(3);
              const w3GymBtn = Array.from(document.querySelectorAll('[data-lesson-qt]')).find(b => b.textContent.includes('Gym'));
              results.w3HasGymBtn = !!w3GymBtn;
              if (w3GymBtn) w3GymBtn.click();
              results.w3LaunchedScales = document.getElementById('tab-exercises').classList.contains('active') && document.querySelectorAll('#chromSvgHost svg').length === 1;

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
            assert data.get("chromStepsTotal") == 48
            assert data.get("chromGbBridge") == 1
            assert data.get("chromSvgCount") == 1
            assert data.get("morphSvgCount") == 1 and data.get("morphLhSvgCount") == 1
            assert data.get("morphDiffCount") == 1 and data.get("morphDiffLabel") == "b7"
            assert data.get("allScalesBoxCount") == 5
            assert data.get("pentBlueAdded") is True
            assert data.get("hirajoshiHorizCount") >= 5
            assert data.get("mbScaleOptionsCount") >= 40
            assert data.get("afterHarmMinHeading") is True
            assert data.get("boxSeqTriad") > 0 and data.get("boxSeqPendulum") > 0
            assert data.get("w3HasGymBtn") and data.get("w3LaunchedScales")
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
