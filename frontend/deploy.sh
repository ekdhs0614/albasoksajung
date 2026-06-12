#!/bin/bash

# Firebase 배포 스크립트
cd /mnt/workspace/albasoksajung/frontend

echo "✅ dist 폴더 상태 확인:"
ls -lh dist/
echo ""

echo "🚀 Firebase 배포 준비 완료!"
echo ""
echo "다음 명령어를 실행하세요:"
echo "firebase login"
echo "firebase deploy --only hosting"
echo ""
echo "또는 Firebase Console에서:"
echo "1. https://console.firebase.google.com 접속"
echo "2. albasoksajung 프로젝트 선택"
echo "3. Hosting → 배포"
echo "4. dist 폴더의 모든 파일 업로드"
