import { getEquipmentList, updateEquipmentItem } from '../services/equipmentService';
import { generateManagementNumber } from './managementNumber';

// 관리번호가 없는 비품들을 찾아서 수정하는 유틸리티
export const repairManagementNumbers = async () => {
  try {
    console.log('관리번호 수정 작업 시작...');
    
    const allEquipment = await getEquipmentList();
    console.log('전체 비품 수:', allEquipment.length);
    
    // 관리번호가 없는 비품들 찾기 (더 엄격한 검증)
    const itemsWithoutManagementNumber = allEquipment.filter(item => {
      const mgmtNum = item.managementNumber;
      return !mgmtNum || 
             mgmtNum.trim() === '' ||
             mgmtNum === 'undefined' ||
             mgmtNum === 'null' ||
             mgmtNum === 'NaN' ||
             !mgmtNum.startsWith('SCCIL-') ||
             mgmtNum.length < 10; // SCCIL-YYYY-XXX 최소 길이
    });
    
    console.log('관리번호가 없는 비품 수:', itemsWithoutManagementNumber.length);
    
    if (itemsWithoutManagementNumber.length === 0) {
      console.log('수정할 비품이 없습니다.');
      return { success: true, repaired: 0, errors: [] };
    }
    
    const errors = [];
    let repaired = 0;
    
    // 각 비품에 대해 관리번호 생성 및 업데이트
    for (const item of itemsWithoutManagementNumber) {
      try {
        console.log(`비품 수정 중: ${item.itemName} (ID: ${item.id})`);
        
        // 취득일자에서 연도 추출
        let acquisitionYear = null;
        if (item.acquisitionDate) {
          const date = new Date(item.acquisitionDate);
          if (!isNaN(date.getTime())) {
            acquisitionYear = date.getFullYear();
          }
        }
        
        // 관리번호 생성
        const newManagementNumber = await generateManagementNumber(acquisitionYear);
        console.log(`생성된 관리번호: ${newManagementNumber}`);
        
        // 비품 정보 업데이트
        await updateEquipmentItem(item.id, {
          ...item,
          managementNumber: newManagementNumber
        });
        
        console.log(`비품 수정 완료: ${item.itemName} -> ${newManagementNumber}`);
        repaired++;
        
      } catch (error) {
        console.error(`비품 수정 실패: ${item.itemName}`, error);
        errors.push({
          itemId: item.id,
          itemName: item.itemName,
          error: error.message
        });
      }
    }
    
    console.log(`관리번호 수정 완료: ${repaired}개 수정, ${errors.length}개 오류`);
    
    return {
      success: true,
      repaired,
      errors,
      total: allEquipment.length,
      withoutManagementNumber: itemsWithoutManagementNumber.length
    };
    
  } catch (error) {
    console.error('관리번호 수정 작업 실패:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// 관리번호 검증 함수
export const validateManagementNumbers = async () => {
  try {
    const allEquipment = await getEquipmentList();
    
    const validationResults = {
      total: allEquipment.length,
      valid: 0,
      invalid: 0,
      missing: 0,
      invalidItems: []
    };
    
    allEquipment.forEach(item => {
      if (!item.managementNumber || item.managementNumber.trim() === '') {
        validationResults.missing++;
        validationResults.invalidItems.push({
          id: item.id,
          itemName: item.itemName,
          issue: '관리번호 없음'
        });
      } else if (!item.managementNumber.startsWith('SCCIL-')) {
        validationResults.invalid++;
        validationResults.invalidItems.push({
          id: item.id,
          itemName: item.itemName,
          managementNumber: item.managementNumber,
          issue: '잘못된 형식'
        });
      } else {
        validationResults.valid++;
      }
    });
    
    return validationResults;
    
  } catch (error) {
    console.error('관리번호 검증 실패:', error);
    return {
      success: false,
      error: error.message
    };
  }
};
