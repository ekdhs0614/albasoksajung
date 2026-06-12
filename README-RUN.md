# 🚀 서버 실행 가이드

## 📋 목차
1. [전체 서버 실행 (백그라운드)](#전체-서버-실행-백그라운드)
2. [개별 서버 실행 (터미널)](#개별-서버-실행-터미널)
3. [서버 종료](#서버-종료)

---

## 🔥 전체 서버 실행 (백그라운드)

백엔드와 프론트엔드를 **동시에 백그라운드**에서 실행합니다.

```bash
bash start-all.sh
```

### 📍 접속 주소
- **프론트엔드**: http://localhost:3000
- **백엔드**: http://localhost:5000

### 📝 로그 확인
```bash
# 백엔드 로그
tail -f /tmp/backend.log

# 프론트엔드 로그
tail -f /tmp/frontend.log
```

---

## 💻 개별 서버 실행 (터미널)

터미널에서 **직접 로그를 보면서** 실행하고 싶을 때 사용합니다.

### 방법 1: 스크립트 사용

#### 백엔드만 실행
```bash
bash start-backend.sh
```

#### 프론트엔드만 실행
```bash
bash start-frontend.sh
```

### 방법 2: npm 명령어 직접 사용

#### 백엔드 실행
```bash
cd backend
npm start
```

#### 프론트엔드 실행
```bash
cd frontend
npm run dev
```

### 💡 팁: 두 개의 터미널 창 사용

**터미널 1 (백엔드)**
```bash
cd /mnt/workspace/albasoksajung/backend
npm start
```

**터미널 2 (프론트엔드)**
```bash
cd /mnt/workspace/albasoksajung/frontend
npm run dev
```

---

## 🛑 서버 종료

### 백그라운드 서버 종료
```bash
bash stop-all.sh
```

### 터미널에서 실행 중인 서버 종료
각 터미널에서 `Ctrl + C` 를 누르세요.

---

## 🔧 MongoDB 확인

백엔드가 실행되려면 MongoDB가 실행 중이어야 합니다.

### MongoDB 상태 확인
```bash
mongosh albasoksajung --eval "db.stats()"
```

### MongoDB 연결 확인
백엔드 로그에서 다음 메시지 확인:
```
✅ MongoDB 연결 성공
```

---

## 📊 프로세스 확인

현재 실행 중인 서버 확인:
```bash
ps aux | grep -E "node|vite" | grep -v grep
```

---

## ❓ 문제 해결

### 포트가 이미 사용 중인 경우

**백엔드 (포트 5000) 종료**
```bash
pkill -f "node server.js"
```

**프론트엔드 (포트 3000) 종료**
```bash
pkill -f "vite"
```

### 전체 재시작
```bash
bash stop-all.sh
bash start-all.sh
```

또는 웹 UI의 **🔄 서버 재시작** 버튼 클릭

---

## 🎯 권장 실행 방법

### 개발 중 (로그 확인 필요)
👉 **2개의 터미널**에서 백엔드와 프론트엔드를 **각각 실행**

### 테스트/데모
👉 **start-all.sh**로 백그라운드 실행

### 빠른 재시작
👉 웹 UI의 **오른쪽 하단 재시작 버튼** 클릭

---

## 📞 도움말

- 백엔드 포트: **5000**
- 프론트엔드 포트: **3000**
- MongoDB 포트: **27017**

즐거운 개발 되세요! 🚀
