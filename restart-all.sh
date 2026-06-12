#!/bin/bash

echo "🔄 서버 재시작 시작..."
echo ""

# 1. 모든 프로세스 종료
echo "🛑 기존 프로세스 정지 중..."
pkill -f "node server.js" || true
pkill -f "vite" || true
pkill -f "mongod" || true
sleep 2

# 2. 디렉토리 이동
cd /mnt/workspace/albasoksajung

# 3. MongoDB 재시작
echo "📦 MongoDB 재시작 중..."
mkdir -p /mnt/workspace/albasoksajung/data/db

# MongoDB 로그 파일 초기화
> /tmp/mongodb.log

# MongoDB 시작
mongod --dbpath /mnt/workspace/albasoksajung/data/db --fork --logpath /tmp/mongodb.log
sleep 3

if pgrep -f mongod > /dev/null; then
    echo "✅ MongoDB 재시작 완료"
else
    echo "❌ MongoDB 시작 실패"
    exit 1
fi

# 4. 백엔드 재시작
echo "🚀 백엔드 재시작 중 (포트 5000)..."
cd backend

# 백엔드 로그 파일 초기화
> /tmp/backend.log

npm start > /tmp/backend.log 2>&1 &
BACKEND_PID=$!
cd ..

sleep 3

if ps -p $BACKEND_PID > /dev/null; then
    echo "✅ 백엔드 재시작 완료 (PID: $BACKEND_PID)"
else
    echo "❌ 백엔드 시작 실패"
fi

# 5. 프론트엔드 재시작
echo "🚀 프론트엔드 재시작 중 (포트 3000)..."
cd frontend

# 프론트엔드 로그 파일 초기화
> /tmp/frontend.log

npm run dev > /tmp/frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

sleep 3

if ps -p $FRONTEND_PID > /dev/null; then
    echo "✅ 프론트엔드 재시작 완료 (PID: $FRONTEND_PID)"
else
    echo "❌ 프론트엔드 시작 실패"
fi

# 6. 최종 상태 확인
echo ""
echo "=========================================="
echo "✅ 서버 재시작 완료!"
echo "=========================================="
echo ""
echo "📍 MongoDB: http://localhost:27017"
echo "📍 백엔드: http://localhost:5000"
echo "📍 프론트엔드: http://localhost:3000"
echo "📍 공개 URL: https://snap--jkkx-oaqat.ap-northeast-2.arkain.site"
echo ""
echo "🔢 프로세스 ID:"
echo "   백엔드 PID: $BACKEND_PID"
echo "   프론트엔드 PID: $FRONTEND_PID"
echo ""
echo "📝 로그 확인:"
echo "   MongoDB: tail -f /tmp/mongodb.log"
echo "   백엔드: tail -f /tmp/backend.log"
echo "   프론트엔드: tail -f /tmp/frontend.log"
echo ""
echo "🛑 종료 명령: bash stop-all.sh"
echo "🔄 재시작 명령: bash restart-all.sh"
echo "=========================================="
