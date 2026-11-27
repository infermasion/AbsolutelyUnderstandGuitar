@echo off
title AUG Studio - Absolutely Understand Guitar
echo Starting AUG Studio on http://localhost:8090 ...
start "" "http://localhost:8090/index.html"
python -m http.server 8090
