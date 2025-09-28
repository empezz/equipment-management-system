import { settings } from '../config/settings';
import { getEquipmentList } from '../services/equipmentService';

export const generateManagementNumber = async (acquisitionInput = null) => {
  try {
    console.log('관리번호 생성 시작:', { acquisitionInput });
    
    // acquisitionInput: Date | string (YYYY-MM-DD) | number (year) | null
    const normalizedDate = normalizeAcquisitionDate(acquisitionInput);
    const year = normalizedDate ? normalizedDate.getFullYear() : (typeof acquisitionInput === 'number' ? acquisitionInput : new Date().getFullYear());
    const rule = settings.managementNumber.defaultRule;
    
    console.log('관리번호 생성 파라미터:', { normalizedDate, year, rule });
    
    if (rule === 'sccil-year-sequence') {
      // SCCIL-YYYY-XXX 형식 (날짜 정렬 기반, 중간 삽입 시 -1, -2 접미사)
      const number = await generateNumberByDate(year, normalizedDate);
      console.log('생성된 관리번호:', number);
      
      // 생성된 관리번호가 유효한지 확인
      if (!number || number.trim() === '') {
        throw new Error('관리번호 생성 실패: 빈 값 반환');
      }
      
      return number;
    }
    
    // 기본 형식
    const sequence = await getNextSequence();
    const fallbackNumber = `EQ-${year}-${sequence.toString().padStart(3, '0')}`;
    console.log('폴백 관리번호:', fallbackNumber);
    return fallbackNumber;
  } catch (error) {
    console.error('관리번호 생성 오류:', error);
    // 폴백: 타임스탬프 기반
    const timestamp = Date.now().toString().slice(-6);
    const emergencyNumber = `EQ-${new Date().getFullYear()}-${timestamp}`;
    console.log('긴급 폴백 관리번호:', emergencyNumber);
    return emergencyNumber;
  }
};

const getNextSequence = async (year = null) => {
  try {
    // 로컬 스토리지에서 시퀀스 관리
    const storageKey = year ? `equipment_sequence_${year}` : 'equipment_sequence';
    const currentSequence = parseInt(localStorage.getItem(storageKey) || '0');
    const nextSequence = currentSequence + 1;
    
    localStorage.setItem(storageKey, nextSequence.toString());
    return nextSequence;
  } catch (error) {
    console.error('시퀀스 생성 오류:', error);
    return Math.floor(Math.random() * 999) + 1;
  }
};

// 날짜 입력 정규화
const normalizeAcquisitionDate = (input) => {
  try {
    if (!input) return null;
    if (typeof input === 'number') return null; // 연도만 있는 경우
    if (input instanceof Date) return input;
    if (typeof input === 'string') {
      // YYYY-MM-DD or ISO
      const d = new Date(input);
      return isNaN(d.getTime()) ? null : d;
    }
    // Firestore Timestamp 호환
    if (typeof input.toDate === 'function') {
      return new Date(input.toDate());
    }
    return null;
  } catch {
    return null;
  }
};

// 단순 시퀀스 기반 관리번호 생성
const generateNumberByDate = async (year, targetDate) => {
  try {
    console.log('generateNumberByDate 시작:', { year, targetDate });
    
    const all = await getEquipmentList();
    console.log('기존 비품 목록:', all.length, '개');
    
    // 해당 연도의 기존 관리번호들 추출
    const existingNumbers = all
      .map(item => item.managementNumber)
      .filter(num => num && num.startsWith(`SCCIL-${year}-`))
      .map(num => {
        // SCCIL-2025-001 형식에서 001 부분 추출
        const match = num.match(new RegExp(`SCCIL-${year}-(\\d+)`));
        return match ? parseInt(match[1], 10) : 0;
      })
      .filter(num => !isNaN(num));

    console.log('기존 관리번호들:', existingNumbers);

    // 가장 큰 번호 찾기
    const maxNumber = existingNumbers.length > 0 ? Math.max(...existingNumbers) : 0;
    
    // 다음 번호 생성 (001부터 시작)
    const nextNumber = maxNumber + 1;
    const finalNumber = `SCCIL-${year}-${nextNumber.toString().padStart(3, '0')}`;
    
    console.log('최종 생성된 관리번호:', finalNumber);
    return finalNumber;
  } catch (e) {
    console.error('관리번호 생성 오류:', e);
    // 폴백: 001부터 시작
    const fallbackNumber = `SCCIL-${year}-001`;
    console.log('폴백 관리번호:', fallbackNumber);
    return fallbackNumber;
  }
};


