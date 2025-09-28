import React, { useState, useEffect } from 'react';
import { repairManagementNumbers, validateManagementNumbers } from '../utils/repairManagementNumbers';

const ManagementNumberRepair = () => {
  const [validationResults, setValidationResults] = useState(null);
  const [isValidating, setIsValidating] = useState(false);
  const [isRepairing, setIsRepairing] = useState(false);
  const [repairResults, setRepairResults] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    validateManagementNumbersData();
  }, []);

  const validateManagementNumbersData = async () => {
    setIsValidating(true);
    try {
      const results = await validateManagementNumbers();
      setValidationResults(results);
    } catch (error) {
      console.error('검증 실패:', error);
    } finally {
      setIsValidating(false);
    }
  };

  const handleRepair = async () => {
    if (!window.confirm('관리번호가 없는 비품들을 수정하시겠습니까?')) {
      return;
    }

    setIsRepairing(true);
    try {
      const results = await repairManagementNumbers();
      setRepairResults(results);
      
      if (results.success) {
        alert(`수정 완료!\n수정된 비품: ${results.repaired}개\n오류: ${results.errors.length}개`);
        // 검증 결과 새로고침
        await validateManagementNumbersData();
      } else {
        alert(`수정 실패: ${results.error}`);
      }
    } catch (error) {
      console.error('수정 실패:', error);
      alert('수정 중 오류가 발생했습니다.');
    } finally {
      setIsRepairing(false);
    }
  };

  if (!validationResults) {
    return (
      <div className="repair-container">
        <div className="repair-header">
          <h2>관리번호 수정 도구</h2>
          <p>비품의 관리번호 상태를 확인하고 수정할 수 있습니다.</p>
        </div>
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>검증 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="repair-container">
      <div className="repair-header">
        <h2>관리번호 수정 도구</h2>
        <p>비품의 관리번호 상태를 확인하고 수정할 수 있습니다.</p>
      </div>

      <div className="validation-summary">
        <h3>검증 결과</h3>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <h3>{validationResults.total}</h3>
              <p>전체 비품</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <h3>{validationResults.valid}</h3>
              <p>정상</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">❌</div>
            <div className="stat-content">
              <h3>{validationResults.invalid}</h3>
              <p>잘못된 형식</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⚠️</div>
            <div className="stat-content">
              <h3>{validationResults.missing}</h3>
              <p>관리번호 없음</p>
            </div>
          </div>
        </div>
      </div>

      {validationResults.missing > 0 && (
        <div className="repair-section">
          <h3>수정 작업</h3>
          <div className="repair-info">
            <p>관리번호가 없는 <strong>{validationResults.missing}개</strong>의 비품을 자동으로 수정할 수 있습니다.</p>
            <p>수정 시 SCCIL-YYYY-XXX 형식의 관리번호가 자동 생성됩니다.</p>
          </div>
          <div className="repair-actions">
            <button 
              className="btn btn-primary"
              onClick={handleRepair}
              disabled={isRepairing}
            >
              {isRepairing ? '수정 중...' : '관리번호 수정하기'}
            </button>
            <button 
              className="btn btn-secondary"
              onClick={validateManagementNumbersData}
              disabled={isValidating}
            >
              {isValidating ? '검증 중...' : '다시 검증'}
            </button>
          </div>
        </div>
      )}

      {repairResults && (
        <div className="repair-results">
          <h3>수정 결과</h3>
          <div className="results-summary">
            <p>✅ 수정된 비품: {repairResults.repaired}개</p>
            {repairResults.errors.length > 0 && (
              <p>❌ 오류: {repairResults.errors.length}개</p>
            )}
          </div>
          {repairResults.errors.length > 0 && (
            <div className="error-details">
              <h4>오류 상세</h4>
              <ul>
                {repairResults.errors.map((error, index) => (
                  <li key={index}>
                    {error.itemName}: {error.error}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {validationResults.invalidItems.length > 0 && (
        <div className="invalid-items">
          <h3>문제가 있는 비품 목록</h3>
          <button 
            className="btn btn-secondary"
            onClick={() => setShowDetails(!showDetails)}
          >
            {showDetails ? '숨기기' : '상세 보기'}
          </button>
          
          {showDetails && (
            <div className="invalid-list">
              {validationResults.invalidItems.map((item, index) => (
                <div key={index} className="invalid-item">
                  <div className="item-info">
                    <strong>{item.itemName}</strong>
                    {item.managementNumber && (
                      <span className="management-number">
                        현재: {item.managementNumber}
                      </span>
                    )}
                  </div>
                  <div className="item-issue">
                    {item.issue}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {validationResults.valid === validationResults.total && (
        <div className="success-message">
          <div className="success-icon">🎉</div>
          <h3>모든 비품이 정상입니다!</h3>
          <p>모든 비품에 올바른 관리번호가 설정되어 있습니다.</p>
        </div>
      )}
    </div>
  );
};

export default ManagementNumberRepair;
