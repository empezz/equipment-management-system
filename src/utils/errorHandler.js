// Firebase 오류 처리 유틸리티
export const handleFirebaseError = (error) => {
  console.error('Firebase 오류:', error);
  
  // 일반적인 Firebase 오류 코드 처리
  switch (error.code) {
    case 'unavailable':
      return '서버에 연결할 수 없습니다. 네트워크를 확인해주세요.';
    case 'deadline-exceeded':
      return '요청 시간이 초과되었습니다. 다시 시도해주세요.';
    case 'permission-denied':
      return '권한이 없습니다. 관리자에게 문의하세요.';
    case 'not-found':
      return '요청한 데이터를 찾을 수 없습니다.';
    case 'already-exists':
      return '이미 존재하는 데이터입니다.';
    case 'failed-precondition':
      return '요청 조건이 맞지 않습니다.';
    case 'aborted':
      return '요청이 중단되었습니다.';
    case 'out-of-range':
      return '요청 범위를 벗어났습니다.';
    case 'unimplemented':
      return '구현되지 않은 기능입니다.';
    case 'internal':
      return '내부 서버 오류가 발생했습니다.';
    case 'unauthenticated':
      return '인증이 필요합니다. 다시 로그인해주세요.';
    case 'resource-exhausted':
      return '리소스가 부족합니다. 잠시 후 다시 시도해주세요.';
    default:
      return '알 수 없는 오류가 발생했습니다.';
  }
};

// 네트워크 연결 상태 확인
export const isNetworkAvailable = () => {
  return navigator.onLine;
};

// 재시도 로직
export const retryOperation = async (operation, maxRetries = 3, delay = 1000) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await operation();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      
      // 네트워크 오류인 경우에만 재시도
      if (error.code === 'unavailable' || error.code === 'deadline-exceeded') {
        await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
        continue;
      }
      throw error;
    }
  }
};




