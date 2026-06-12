#!/bin/bash

# 기존 프로세스 종료
echo "🛑 기존 프로세스 정지 중..."
pkill -f "node server.js" || true
pkill -f "vite" || true
sleep 1

# 디렉토리 이동
cd /mnt/workspace/albasoksajung

# MongoDB 시작
echo "📦 MongoDB 시작 중..."
mkdir -p /mnt/workspace/albasoksajung/data/db

# MongoDB가 이미 실행 중인지 확인
if pgrep -f mongod > /dev/null; then
    echo "✅ MongoDB 이미 실행 중"
else
    mongod --dbpath /mnt/workspace/albasoksajung/data/db --fork --logpath /tmp/mongodb.log
    sleep 3
    echo "✅ MongoDB 시작 완료"
fi

# 백엔드 시작
echo "🚀 백엔드 시작 중 (포트 5000)..."
cd backend
npm start > /tmp/backend.log 2>&1 &
BACKEND_PID=$!
cd ..

sleep 3

# 프론트엔드 시작
echo "🚀 프론트엔드 시작 중 (포트 3000)..."
cd frontend
npm run dev > /tmp/frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

# 서버 시작 대기
sleep 3

# 상태 확인
echo ""
echo "=========================================="
echo "✅ 서버 시작 완료!"
echo "=========================================="
echo ""
echo "📍 MongoDB: http://localhost:27017"
echo "📍 백엔드: http://localhost:5000"
echo "📍 프론트엔드: http://localhost:3000"
echo ""
echo "📝 로그 확인:"
echo "   MongoDB: tail -f /tmp/mongodb.log"
echo "   백엔드: tail -f /tmp/backend.log"
echo "   프론트엔드: tail -f /tmp/frontend.log"
echo ""
echo "🛑 종료 명령: bash stop-all.sh"
echo "=========================================="
