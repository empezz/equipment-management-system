// 로컬 스토리지를 사용한 데이터 저장/조회 유틸리티
const EQUIPMENT_STORAGE_KEY = 'equipment_data';
const USERS_STORAGE_KEY = 'users_data';

export const saveToLocalStorage = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error('로컬 스토리지 저장 오류:', error);
    return false;
  }
};

export const loadFromLocalStorage = (key) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('로컬 스토리지 로드 오류:', error);
    return null;
  }
};

export const saveEquipment = (equipment) => {
  const existingData = loadFromLocalStorage(EQUIPMENT_STORAGE_KEY) || [];
  const newData = [...existingData, equipment];
  return saveToLocalStorage(EQUIPMENT_STORAGE_KEY, newData);
};

export const getEquipment = () => {
  return loadFromLocalStorage(EQUIPMENT_STORAGE_KEY) || [];
};

export const saveUser = (user) => {
  const existingData = loadFromLocalStorage(USERS_STORAGE_KEY) || [];
  const newData = [...existingData, user];
  return saveToLocalStorage(USERS_STORAGE_KEY, newData);
};

export const getUsers = () => {
  return loadFromLocalStorage(USERS_STORAGE_KEY) || [];
};

export const getUserByEmail = (email) => {
  const users = getUsers();
  return users.find(user => user.email === email) || null;
};

export const updateUser = (userId, updates) => {
  const users = getUsers();
  const updatedUsers = users.map(user => 
    user.id === userId ? { ...user, ...updates } : user
  );
  return saveToLocalStorage(USERS_STORAGE_KEY, updatedUsers);
};

export const updateEquipment = (equipmentId, updates) => {
  const equipment = getEquipment();
  const updatedEquipment = equipment.map(item => 
    item.id === equipmentId ? { ...item, ...updates } : item
  );
  return saveToLocalStorage(EQUIPMENT_STORAGE_KEY, updatedEquipment);
};

export const deleteEquipment = (equipmentId) => {
  const equipment = getEquipment();
  const filteredEquipment = equipment.filter(item => item.id !== equipmentId);
  return saveToLocalStorage(EQUIPMENT_STORAGE_KEY, filteredEquipment);
};

