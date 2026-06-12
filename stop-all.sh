#!/bin/bash

echo "🛑 모든 서버 종료 중..."
pkill -f "node server.js" || true
pkill -f "vite" || true
sleep 1
echo "✅ 종료 완료"
