# 비품관리 시스템

비품대장 통합양식을 활용한 웹 기반 비품관리 시스템입니다.

## 주요 기능

- **누구나 등록 가능**: 로그인 없이도 비품을 등록할 수 있습니다
- **Firebase 인증**: 관리자 로그인을 위한 Firebase Authentication 사용
- **실시간 조회**: 등록된 비품 목록을 실시간으로 확인 가능
- **엑셀 다운로드**: 등록된 데이터를 엑셀 파일로 다운로드 가능
- **반응형 디자인**: 모바일과 데스크톱에서 모두 사용 가능

## 설치 및 실행

1. 의존성 설치
```bash
npm install
```

2. Firebase 설정
   - `src/firebase/config.js` 파일에서 Firebase 프로젝트 설정을 입력하세요
   - Firebase Console에서 Authentication과 Firestore를 활성화하세요

3. 개발 서버 실행
```bash
npm run dev
```

4. 빌드
```bash
npm run build
```

## 사용 방법

1. **비품 등록**: 로그인 없이도 비품 등록 폼을 통해 새로운 비품을 등록할 수 있습니다
2. **목록 조회**: 등록된 모든 비품을 테이블 형태로 확인할 수 있습니다
3. **엑셀 다운로드**: 비품 목록을 엑셀 파일로 다운로드할 수 있습니다
4. **관리자 기능**: 로그인한 관리자는 모든 기능에 접근할 수 있습니다

## 기술 스택

- React 18
- Vite
- Firebase (Authentication, Firestore)
- XLSX (엑셀 파일 생성)
- CSS3 (반응형 디자인)

## 프로젝트 구조

```
src/
├── components/          # React 컴포넌트
│   ├── LoginForm.jsx   # 로그인 폼
│   ├── EquipmentForm.jsx # 비품 등록 폼
│   └── EquipmentList.jsx # 비품 목록
├── contexts/           # React Context
│   └── AuthContext.jsx # 인증 컨텍스트
├── firebase/           # Firebase 설정
│   └── config.js       # Firebase 구성
├── services/           # API 서비스
│   └── equipmentService.js # 비품 관련 API
├── utils/              # 유틸리티 함수
│   └── excelExport.js  # 엑셀 내보내기
├── App.jsx             # 메인 앱 컴포넌트
├── App.css             # 스타일시트
└── main.jsx            # 앱 진입점
```

