# Firebase 배포 가이드

## 1. Firebase CLI 로그인
터미널에서 다음 명령어를 실행하여 Firebase에 로그인하세요:

```bash
firebase login
```

브라우저가 열리면 Google 계정으로 로그인하세요.

## 2. 프로젝트 설정 확인
현재 프로젝트가 올바르게 설정되었는지 확인:

```bash
firebase projects:list
```

## 3. 프로젝트 선택
equipment-a8858 프로젝트를 선택:

```bash
firebase use equipment-a8858
```

## 4. 빌드 및 배포
프로덕션 빌드를 생성하고 배포:

```bash
npm run build
firebase deploy --only hosting
```

## 5. 배포 완료
배포가 완료되면 다음과 같은 URL로 접근할 수 있습니다:
- https://equipment-a8858.web.app
- https://equipment-a8858.firebaseapp.com

## 문제 해결

### Firebase 프로젝트가 보이지 않는 경우:
1. Firebase Console (https://console.firebase.google.com)에서 프로젝트가 생성되었는지 확인
2. 프로젝트에 대한 권한이 있는지 확인
3. 올바른 Google 계정으로 로그인했는지 확인

### 권한 오류가 발생하는 경우:
1. Firebase Console에서 프로젝트 설정 > 사용자 및 권한에서 권한 확인
2. 프로젝트 소유자 또는 편집자 권한이 필요합니다

## 배포 후 확인사항

1. **Firebase Console에서 Hosting 확인**
   - Firebase Console > Hosting에서 배포된 사이트 확인

2. **도메인 설정 (선택사항)**
   - 커스텀 도메인을 사용하려면 Firebase Console에서 설정

3. **SSL 인증서**
   - Firebase Hosting은 자동으로 SSL 인증서를 제공합니다

## 환경 변수 설정

프로덕션 환경에서는 Firebase 설정이 이미 올바르게 구성되어 있습니다:
- API 키: AIzaSyCMtNUcwXlyy7vok5Igag9LRRTlXYCEwQs
- 프로젝트 ID: equipment-a8858
- 도메인: equipment-a8858.firebaseapp.com




