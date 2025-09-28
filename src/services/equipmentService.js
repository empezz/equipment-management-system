import { collection, addDoc, getDocs, orderBy, query, where, doc, updateDoc, deleteDoc, startAfter, limit as fbLimit } from 'firebase/firestore';
import { db } from '../firebase/config';
import { saveEquipment, getEquipment, saveUser, getUsers, getUserByEmail as getLocalUserByEmail, updateUser, updateEquipment, deleteEquipment } from '../utils/localStorage';

const EQUIPMENT_COLLECTION = 'equipment';
const USERS_COLLECTION = 'users';

// Firestore 연결 상태 확인
let isFirestoreAvailable = true;

const checkFirestoreConnection = async () => {
  try {
    await getDocs(collection(db, 'test'));
    return true;
  } catch (error) {
    console.log('Firestore 연결 불가, 로컬 스토리지 사용:', error.message);
    return false;
  }
};

export const addEquipment = async (equipmentData) => {
  console.log('addEquipment 호출됨:', equipmentData);
  
  // 관리번호 검증
  if (!equipmentData.managementNumber || equipmentData.managementNumber.trim() === '') {
    console.error('관리번호가 없습니다:', equipmentData);
    throw new Error('관리번호가 없습니다. 비품 등록을 다시 시도해주세요.');
  }
  
  if (!isFirestoreAvailable) {
    isFirestoreAvailable = await checkFirestoreConnection();
  }

  // 사진 데이터 처리
  let processedData = { ...equipmentData };
  if (equipmentData.photo) {
    // 이미 Base64 문자열이면 그대로 사용, File/Blob이면 변환
    if (typeof equipmentData.photo === 'string') {
      processedData.photo = equipmentData.photo;
    } else if (equipmentData.photo instanceof Blob) {
      const reader = new FileReader();
      const photoData = await new Promise((resolve) => {
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(equipmentData.photo);
      });
      processedData.photo = photoData;
    }
  }
  
  console.log('처리된 데이터:', processedData);
  console.log('저장될 관리번호:', processedData.managementNumber);

  if (isFirestoreAvailable) {
    try {
      const docRef = await addDoc(collection(db, EQUIPMENT_COLLECTION), {
        ...processedData,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      return docRef.id;
    } catch (error) {
      console.error('Firestore 저장 실패, 로컬 스토리지에 저장:', error);
      isFirestoreAvailable = false;
    }
  }

  // 로컬 스토리지에 저장
  const equipment = {
    id: Date.now().toString(),
    ...processedData,
    createdAt: new Date(),
    updatedAt: new Date()
  };
  saveEquipment(equipment);
  return equipment.id;
};

export const getEquipmentList = async () => {
  if (!isFirestoreAvailable) {
    isFirestoreAvailable = await checkFirestoreConnection();
  }

  if (isFirestoreAvailable) {
    try {
      const q = query(collection(db, EQUIPMENT_COLLECTION), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Firestore 조회 실패, 로컬 스토리지에서 조회:', error);
      isFirestoreAvailable = false;
    }
  }

  // 로컬 스토리지에서 조회
  const localData = getEquipment();
  return localData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

// 페이지네이션: 서버 우선, 로컬 스토리지 폴백
// cursor: { createdAt: Date|Timestamp|string, id: string }
export const getEquipmentPage = async (pageSize = 20, cursor = null) => {
  if (!isFirestoreAvailable) {
    isFirestoreAvailable = await checkFirestoreConnection();
  }

  if (isFirestoreAvailable) {
    try {
      const constraints = [
        orderBy('createdAt', 'desc'),
        orderBy('__name__', 'desc'),
        fbLimit(pageSize)
      ];

      if (cursor && cursor.createdAt && cursor.id) {
        const ca = cursor.createdAt && typeof cursor.createdAt.toDate === 'function'
          ? cursor.createdAt.toDate()
          : (cursor.createdAt instanceof Date ? cursor.createdAt : new Date(cursor.createdAt));
        constraints.splice(2, 0, startAfter(ca, cursor.id));
      }

      const q = query(collection(db, EQUIPMENT_COLLECTION), ...constraints);
      const snap = await getDocs(q);
      const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      const hasMore = items.length === pageSize;
      return { items, hasMore };
    } catch (error) {
      console.error('Firestore 페이지 조회 실패, 로컬 스토리지에서 조회:', error);
      isFirestoreAvailable = false;
    }
  }

  // 로컬 스토리지 폴백
  const localData = getEquipment().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt) || (b.id > a.id ? 1 : -1));
  let startIndex = 0;
  if (cursor && cursor.id) {
    const idx = localData.findIndex(x => x.id === cursor.id);
    startIndex = idx >= 0 ? idx + 1 : 0;
  }
  const slice = localData.slice(startIndex, startIndex + pageSize);
  const hasMore = startIndex + pageSize < localData.length;
  return { items: slice, hasMore };
};

export const updateEquipmentItem = async (equipmentId, equipmentData) => {
  if (!isFirestoreAvailable) {
    isFirestoreAvailable = await checkFirestoreConnection();
  }

  // 사진 데이터 처리
  let processedData = { ...equipmentData };
  if (equipmentData.photo) {
    if (typeof equipmentData.photo === 'string') {
      processedData.photo = equipmentData.photo;
    } else if (equipmentData.photo instanceof Blob) {
      const reader = new FileReader();
      const photoData = await new Promise((resolve) => {
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(equipmentData.photo);
      });
      processedData.photo = photoData;
    }
  }

  if (isFirestoreAvailable) {
    try {
      const equipmentRef = doc(db, EQUIPMENT_COLLECTION, equipmentId);
      await updateDoc(equipmentRef, {
        ...processedData,
        updatedAt: new Date()
      });
      return equipmentId;
    } catch (error) {
      console.error('Firestore 업데이트 실패, 로컬 스토리지에서 업데이트:', error);
      isFirestoreAvailable = false;
    }
  }

  // 로컬 스토리지에서 업데이트
  updateEquipment(equipmentId, {
    ...processedData,
    updatedAt: new Date()
  });
  return equipmentId;
};

export const deleteEquipmentItem = async (equipmentId) => {
  if (!isFirestoreAvailable) {
    isFirestoreAvailable = await checkFirestoreConnection();
  }

  if (isFirestoreAvailable) {
    try {
      const equipmentRef = doc(db, EQUIPMENT_COLLECTION, equipmentId);
      await deleteDoc(equipmentRef);
      return;
    } catch (error) {
      console.error('Firestore 삭제 실패, 로컬 스토리지에서 삭제:', error);
      isFirestoreAvailable = false;
    }
  }

  // 로컬 스토리지에서 삭제
  deleteEquipment(equipmentId);
};

// 사용자 관련 서비스
export const createUser = async (userData) => {
  if (!isFirestoreAvailable) {
    isFirestoreAvailable = await checkFirestoreConnection();
  }

  if (isFirestoreAvailable) {
    try {
      const docRef = await addDoc(collection(db, USERS_COLLECTION), {
        ...userData,
        isApproved: false,
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date()
      });
      return docRef.id;
    } catch (error) {
      console.error('Firestore 사용자 생성 실패, 로컬 스토리지에 저장:', error);
      isFirestoreAvailable = false;
    }
  }

  // 로컬 스토리지에 저장
  const user = {
    id: Date.now().toString(),
    ...userData,
    isApproved: false,
    role: 'user',
    createdAt: new Date(),
    updatedAt: new Date()
  };
  saveUser(user);
  return user.id;
};

export const getUserByEmail = async (email) => {
  if (!isFirestoreAvailable) {
    isFirestoreAvailable = await checkFirestoreConnection();
  }

  if (isFirestoreAvailable) {
    try {
      const q = query(collection(db, USERS_COLLECTION), where('email', '==', email));
      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) {
        return null;
      }
      const doc = querySnapshot.docs[0];
      return {
        id: doc.id,
        ...doc.data()
      };
    } catch (error) {
      console.error('Firestore 사용자 조회 실패, 로컬 스토리지에서 조회:', error);
      isFirestoreAvailable = false;
    }
  }

  // 로컬 스토리지에서 조회
  return getLocalUserByEmail(email);
};

export const getPendingUsers = async () => {
  console.log('getPendingUsers 호출됨');
  
  if (!isFirestoreAvailable) {
    console.log('Firestore 연결 확인 중...');
    isFirestoreAvailable = await checkFirestoreConnection();
  }

  if (isFirestoreAvailable) {
    try {
      console.log('Firestore에서 대기 사용자 조회 중...');
      
      // 모든 사용자 조회 후 필터링
      const allUsersQuery = query(collection(db, USERS_COLLECTION));
      const allUsersSnapshot = await getDocs(allUsersQuery);
      console.log('전체 사용자 쿼리 결과 문서 수:', allUsersSnapshot.docs.length);
      
      const pendingUsers = [];
      
      allUsersSnapshot.docs.forEach(doc => {
        const data = doc.data();
        
        // 관리자 계정은 대기 목록에서 제외
        if (data.email === 'gun1984@naver.com') {
          return;
        }
        
        // isApproved가 false이거나 없는 경우 대기 사용자로 분류
        if (data.isApproved === false || data.isApproved === undefined) {
          pendingUsers.push({
            id: doc.id,
            ...data
          });
        }
      });
      
      console.log('Firestore에서 조회된 대기 사용자:', pendingUsers);
      return pendingUsers;
    } catch (error) {
      console.error('Firestore 대기 사용자 조회 실패, 로컬 스토리지에서 조회:', error);
      isFirestoreAvailable = false;
    }
  }

  // 로컬 스토리지에서 조회
  console.log('로컬 스토리지에서 사용자 조회 중...');
  const users = getUsers();
  const pendingUsers = users.filter(user => 
    !user.isApproved && user.email !== 'gun1984@naver.com'
  );
  console.log('로컬 스토리지에서 조회된 대기 사용자:', pendingUsers);
  return pendingUsers;
};

export const getAllUsers = async () => {
  console.log('getAllUsers 호출됨');
  
  if (!isFirestoreAvailable) {
    console.log('Firestore 연결 확인 중...');
    isFirestoreAvailable = await checkFirestoreConnection();
  }

  if (isFirestoreAvailable) {
    try {
      console.log('Firestore에서 모든 사용자 조회 중...');
      const q = query(collection(db, USERS_COLLECTION));
      const querySnapshot = await getDocs(q);
      console.log('Firestore 전체 사용자 문서 수:', querySnapshot.docs.length);
      
      const users = querySnapshot.docs.map(doc => {
        const data = doc.data();
        console.log('Firestore 전체 사용자 데이터:', doc.id, data);
        return {
          id: doc.id,
          ...data
        };
      });
      console.log('Firestore에서 조회된 모든 사용자:', users);
      return users;
    } catch (error) {
      console.error('Firestore 전체 사용자 조회 실패:', error);
      isFirestoreAvailable = false;
    }
  }

  // 로컬 스토리지에서 조회
  console.log('로컬 스토리지에서 모든 사용자 조회 중...');
  const users = getUsers();
  console.log('로컬 스토리지 모든 사용자:', users);
  return users;
};

export const getApprovedUsers = async () => {
  console.log('getApprovedUsers 호출됨');
  
  if (!isFirestoreAvailable) {
    console.log('Firestore 연결 확인 중...');
    isFirestoreAvailable = await checkFirestoreConnection();
  }

  console.log('Firestore 사용 가능 상태:', isFirestoreAvailable);

  if (isFirestoreAvailable) {
    try {
      console.log('Firestore에서 승인된 사용자 조회 중...');
      
      // 1. isApproved가 true인 사용자 조회
      const approvedQuery = query(collection(db, USERS_COLLECTION), where('isApproved', '==', true));
      const approvedSnapshot = await getDocs(approvedQuery);
      console.log('승인된 사용자 쿼리 결과 문서 수:', approvedSnapshot.docs.length);
      
      // 2. 모든 사용자 조회 (isApproved 필드가 없는 경우도 포함)
      const allUsersQuery = query(collection(db, USERS_COLLECTION));
      const allUsersSnapshot = await getDocs(allUsersQuery);
      console.log('전체 사용자 쿼리 결과 문서 수:', allUsersSnapshot.docs.length);
      
      // 3. 승인된 사용자와 일반 사용자 분류
      const approvedUsers = [];
      const allUsers = [];
      
      allUsersSnapshot.docs.forEach(doc => {
        const data = doc.data();
        const user = {
          id: doc.id,
          ...data
        };
        
        // 관리자 계정 분류
        if (data.email === 'gun1984@naver.com') {
          user.role = 'admin';
          user.isApproved = true;
          user.isAdmin = true;
        }
        
        allUsers.push(user);
        
        // 승인된 사용자로 분류 (isApproved가 true이거나 관리자인 경우)
        if (data.isApproved === true || data.email === 'gun1984@naver.com') {
          approvedUsers.push(user);
        }
      });
      
      console.log('Firestore에서 조회된 모든 사용자:', allUsers);
      console.log('Firestore에서 조회된 승인된 사용자:', approvedUsers);
      
      return approvedUsers;
    } catch (error) {
      console.error('Firestore 승인된 사용자 조회 실패:', error);
      console.error('오류 상세:', error.message);
      isFirestoreAvailable = false;
    }
  }

  // 로컬 스토리지에서 조회
  console.log('로컬 스토리지에서 승인된 사용자 조회 중...');
  const users = getUsers();
  console.log('로컬 스토리지 전체 사용자:', users);
  
  // 관리자 계정 처리
  const processedUsers = users.map(user => {
    if (user.email === 'gun1984@naver.com') {
      return {
        ...user,
        role: 'admin',
        isApproved: true,
        isAdmin: true
      };
    }
    return user;
  });
  
  const approvedUsers = processedUsers.filter(user => user.isApproved === true || user.email === 'gun1984@naver.com');
  console.log('로컬 스토리지에서 조회된 승인된 사용자:', approvedUsers);
  return approvedUsers;
};

export const approveUser = async (userId) => {
  if (!isFirestoreAvailable) {
    isFirestoreAvailable = await checkFirestoreConnection();
  }

  const approvedAt = new Date();

  if (isFirestoreAvailable) {
    try {
      const userRef = doc(db, USERS_COLLECTION, userId);
      await updateDoc(userRef, {
        isApproved: true,
        approvedAt: approvedAt,
        updatedAt: approvedAt
      });
      return;
    } catch (error) {
      console.error('Firestore 사용자 승인 실패, 로컬 스토리지에서 업데이트:', error);
      isFirestoreAvailable = false;
    }
  }

  // 로컬 스토리지에서 업데이트
  updateUser(userId, {
    isApproved: true,
    approvedAt: approvedAt,
    updatedAt: approvedAt
  });
};

export const rejectUser = async (userId) => {
  if (!isFirestoreAvailable) {
    isFirestoreAvailable = await checkFirestoreConnection();
  }

  if (isFirestoreAvailable) {
    try {
      const userRef = doc(db, USERS_COLLECTION, userId);
      await updateDoc(userRef, {
        isApproved: false,
        isRejected: true,
        updatedAt: new Date()
      });
      return;
    } catch (error) {
      console.error('Firestore 사용자 거부 실패, 로컬 스토리지에서 업데이트:', error);
      isFirestoreAvailable = false;
    }
  }

  // 로컬 스토리지에서 업데이트
  updateUser(userId, {
    isApproved: false,
    isRejected: true,
    updatedAt: new Date()
  });
};