import React, { useState, useEffect } from 'react';
import { addEquipment } from '../services/equipmentService';
import { generateManagementNumber } from '../utils/managementNumber';

const EquipmentForm = ({ onSuccess }) => {
  const [formData, setFormData] = useState({
    managementNumber: '',
    itemName: '',
    specification: '',
    quantity: '',
    unitPrice: '',
    acquisitionDate: '',
    storageLocation: '',
    userNotes: '',
    photo: null
  });
  const [photoPreview, setPhotoPreview] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState(1);

  const steps = [
    { id: 1, title: '기본 정보', description: '비품의 기본 정보를 입력하세요' },
    { id: 2, title: '상세 정보', description: '수량, 가격, 날짜 등을 입력하세요' },
    { id: 3, title: '사진 및 완료', description: '사진을 추가하고 등록을 완료하세요' }
  ];

  useEffect(() => {
    generateNewManagementNumber();
  }, []);

  const generateNewManagementNumber = async (acquisitionDate = null) => {
    setIsGenerating(true);
    try {
      const dateInput = acquisitionDate || formData.acquisitionDate || null;
      console.log('EquipmentForm에서 관리번호 생성 요청:', { dateInput, formData });
      const newNumber = await generateManagementNumber(dateInput);
      console.log('EquipmentForm에서 받은 관리번호:', newNumber);
      setFormData(prev => ({ ...prev, managementNumber: newNumber }));
      console.log('관리번호 설정 완료:', newNumber);
    } catch (error) {
      console.error('관리번호 생성 오류:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // 취득일자가 변경되면 관리번호 재생성
    if (name === 'acquisitionDate' && value) {
      generateNewManagementNumber(value);
    }
    
    // 에러 제거
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // 파일 크기 검증 (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setErrors(prev => ({ ...prev, photo: '파일 크기는 5MB 이하여야 합니다.' }));
      return;
    }

    // 파일 타입 검증
    if (!file.type.startsWith('image/')) {
      setErrors(prev => ({ ...prev, photo: '이미지 파일만 업로드 가능합니다.' }));
      return;
    }

    // 워터마크 추가
    addWatermarkToImage(file);
  };

  const addWatermarkToImage = async (file) => {
    const MAX_DIMENSION = 1600;
    try {
      if (window.createImageBitmap) {
        const bitmap = await window.createImageBitmap(file, { imageOrientation: 'from-image' });
        const srcW = bitmap.width;
        const srcH = bitmap.height;
        const scale = Math.min(1, MAX_DIMENSION / Math.max(srcW, srcH));
        const targetWidth = Math.round(srcW * scale);
        const targetHeight = Math.round(srcH * scale);

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);

        const baseFontSize = Math.max(14, Math.floor(targetWidth * 0.018));
        ctx.font = `bold ${baseFontSize}px Arial`;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.lineWidth = Math.max(1, Math.floor(baseFontSize / 10));
        const text = formData.managementNumber || 'SCCIL-2025-XXX';
        const textWidth = ctx.measureText(text).width;
        const padding = Math.max(10, Math.floor(targetWidth * 0.012));
        const x = targetWidth - textWidth - padding;
        const y = targetHeight - padding;
        ctx.strokeText(text, x, y);
        ctx.fillText(text, x, y);

        const watermarkedImage = canvas.toDataURL('image/jpeg', 0.75);
        setPhotoPreview(watermarkedImage);
        setFormData(prev => ({ ...prev, photo: watermarkedImage }));
        setErrors(prev => ({ ...prev, photo: '' }));
        return;
      }
    } catch (e) {
      // 폴백으로 진행
    }

    // 폴백: 기본 Image 사용 (EXIF 비보정 환경)
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
        const targetWidth = Math.round(img.width * scale);
        const targetHeight = Math.round(img.height * scale);

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        const baseFontSize = Math.max(14, Math.floor(targetWidth * 0.018));
        ctx.font = `bold ${baseFontSize}px Arial`;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.lineWidth = Math.max(1, Math.floor(baseFontSize / 10));
        const text = formData.managementNumber || 'SCCIL-2025-XXX';
        const textWidth = ctx.measureText(text).width;
        const padding = Math.max(10, Math.floor(targetWidth * 0.012));
        const x = targetWidth - textWidth - padding;
        const y = targetHeight - padding;
        ctx.strokeText(text, x, y);
        ctx.fillText(text, x, y);

        const watermarkedImage = canvas.toDataURL('image/jpeg', 0.75);
        setPhotoPreview(watermarkedImage);
        setFormData(prev => ({ ...prev, photo: watermarkedImage }));
        setErrors(prev => ({ ...prev, photo: '' }));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    setPhotoPreview(null);
    setFormData(prev => ({ ...prev, photo: null }));
    setErrors(prev => ({ ...prev, photo: '' }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    // 관리번호 검증
    if (!formData.managementNumber || formData.managementNumber.trim() === '') {
      newErrors.managementNumber = '관리번호는 필수입니다.';
    }
    
    // 품명 검증
    if (!formData.itemName.trim()) {
      newErrors.itemName = '품명은 필수입니다.';
    }
    
    // 규격/모델 검증
    if (!formData.specification.trim()) {
      newErrors.specification = '규격/모델은 필수입니다.';
    }
    
    // 수량 검증
    if (!formData.quantity || formData.quantity === '') {
      newErrors.quantity = '수량은 필수입니다.';
    } else {
      const quantityNum = Number(formData.quantity);
      if (!Number.isFinite(quantityNum) || quantityNum < 1) {
        newErrors.quantity = '수량은 1 이상이어야 합니다.';
      }
    }
    
    // 단가 검증
    if (!formData.unitPrice || formData.unitPrice === '') {
      newErrors.unitPrice = '단가는 필수입니다.';
    } else {
      const unitPriceNum = Number(formData.unitPrice);
      if (!Number.isFinite(unitPriceNum) || unitPriceNum < 0) {
        newErrors.unitPrice = '단가는 0 이상이어야 합니다.';
      }
    }
    
    // 취득일자 검증
    if (!formData.acquisitionDate || formData.acquisitionDate.trim() === '') {
      newErrors.acquisitionDate = '취득일자는 필수입니다.';
    }
    
    // 보관장소 검증
    if (!formData.storageLocation.trim()) {
      newErrors.storageLocation = '보관장소는 필수입니다.';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        ...formData,
        quantity: Number(formData.quantity),
        unitPrice: formData.unitPrice === '' || formData.unitPrice == null ? undefined : Number(formData.unitPrice)
      };
      await addEquipment(payload);
      
      // 폼 초기화
      setFormData({
        managementNumber: '',
        itemName: '',
        specification: '',
        quantity: '',
        unitPrice: '',
        acquisitionDate: '',
        storageLocation: '',
        userNotes: '',
        photo: null
      });
      setPhotoPreview(null);
      setStep(1);
      
      // 새로운 관리번호 생성
      setTimeout(() => {
        generateNewManagementNumber();
      }, 100);
      
      // 성공 콜백 호출
      if (onSuccess) {
        onSuccess();
      }
      
      alert('비품이 성공적으로 등록되었습니다!');
    } catch (error) {
      console.error('비품 등록 오류:', error);
      alert('비품 등록에 실패했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => {
    if (step < steps.length) {
      setStep(step + 1);
    }
  };

  const prevStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const StepIndicator = () => (
    <div className="step-indicator">
      {steps.map((stepItem, index) => (
        <div key={stepItem.id} className={`step ${step >= stepItem.id ? 'active' : ''} ${step > stepItem.id ? 'completed' : ''}`}>
          <div className="step-circle">
            <div className="step-number">
              {step > stepItem.id ? '✓' : stepItem.id}
            </div>
          </div>
          <div className="step-content">
            <div className="step-title">{stepItem.title}</div>
            <div className="step-description">{stepItem.description}</div>
          </div>
          {index < steps.length - 1 && (
            <div className="step-connector"></div>
          )}
        </div>
      ))}
    </div>
  );

  return (
    <div className="equipment-form-container">
      <div className="form-header">
        <h2>비품 등록</h2>
        <p>새로운 비품을 시스템에 등록하세요</p>
      </div>

      <StepIndicator />

      <form onSubmit={handleSubmit} className="equipment-form">
        {/* 1단계: 기본 정보 */}
        {step === 1 && (
          <div className="form-step">
            <div className="step-header">
              <h3>기본 정보</h3>
              <p>비품의 기본 정보를 입력하세요</p>
            </div>

            <div className="form-group">
              <label className="form-label required">관리번호</label>
              <div className="management-number-container">
                <input
                  type="text"
                  name="managementNumber"
                  value={formData.managementNumber}
                  readOnly
                  className={`form-input readonly ${errors.managementNumber ? 'error' : ''}`}
                />
                <button
                  type="button"
                  onClick={generateNewManagementNumber}
                  disabled={isGenerating}
                  className="regenerate-btn"
                >
                  {isGenerating ? '생성 중...' : '새로 생성'}
                </button>
              </div>
              {errors.managementNumber && <div className="error-message">{errors.managementNumber}</div>}
              <div className="form-help">
                자동으로 생성되며, 취득일자에 따라 연도가 결정됩니다.
              </div>
            </div>

            <div className="form-group">
              <label className="form-label required">품명</label>
              <input
                type="text"
                name="itemName"
                value={formData.itemName}
                onChange={handleInputChange}
                placeholder="예: 책상, 의자, 컴퓨터"
                className={`form-input ${errors.itemName ? 'error' : ''}`}
              />
              {errors.itemName && <div className="error-message">{errors.itemName}</div>}
            </div>

            <div className="form-group">
              <label className="form-label required">규격/모델</label>
              <input
                type="text"
                name="specification"
                value={formData.specification}
                onChange={handleInputChange}
                placeholder="예: 철제 1600mm, 27인치 모니터"
                className={`form-input ${errors.specification ? 'error' : ''}`}
              />
              {errors.specification && <div className="error-message">{errors.specification}</div>}
            </div>

            <div className="form-group">
              <label className="form-label required">보관장소</label>
              <input
                type="text"
                name="storageLocation"
                value={formData.storageLocation}
                onChange={handleInputChange}
                placeholder="예: 사무실, 창고, 회의실"
                className={`form-input ${errors.storageLocation ? 'error' : ''}`}
              />
              {errors.storageLocation && <div className="error-message">{errors.storageLocation}</div>}
            </div>
          </div>
        )}

        {/* 2단계: 상세 정보 */}
        {step === 2 && (
          <div className="form-step">
            <div className="step-header">
              <h3>상세 정보</h3>
              <p>수량, 가격, 날짜 등을 입력하세요</p>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label required">수량</label>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  min="1"
                  step="1"
                  placeholder="1"
                  className={`form-input ${errors.quantity ? 'error' : ''}`}
                />
                {errors.quantity && <div className="error-message">{errors.quantity}</div>}
              </div>

              <div className="form-group">
                <label className="form-label required">단가</label>
                <div className="input-group">
                  <input
                    type="number"
                    name="unitPrice"
                    value={formData.unitPrice}
                    onChange={handleInputChange}
                    min="0"
                    placeholder="0"
                    className={`form-input ${errors.unitPrice ? 'error' : ''}`}
                  />
                  <span className="input-suffix">원</span>
                </div>
                {errors.unitPrice && <div className="error-message">{errors.unitPrice}</div>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label required">취득일자</label>
              <input
                type="date"
                name="acquisitionDate"
                value={formData.acquisitionDate}
                onChange={(e) => { handleInputChange(e); generateNewManagementNumber(); }}
                className={`form-input ${errors.acquisitionDate ? 'error' : ''}`}
              />
              {errors.acquisitionDate && <div className="error-message">{errors.acquisitionDate}</div>}
              <div className="form-help">
                취득일자를 입력하면 관리번호의 연도가 자동으로 변경됩니다.
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">사용자/비고</label>
              <textarea
                name="userNotes"
                value={formData.userNotes}
                onChange={handleInputChange}
                placeholder="예: 개인배정 - 김ㅇㅇ, 특별 관리 필요"
                className="form-textarea"
                rows="3"
              />
            </div>
          </div>
        )}

        {/* 3단계: 사진 및 완료 */}
        {step === 3 && (
          <div className="form-step">
            <div className="step-header">
              <h3>사진 및 완료</h3>
              <p>사진을 추가하고 등록을 완료하세요</p>
            </div>

            <div className="form-group">
              <label className="form-label">사진 (선택사항)</label>
              <div className="photo-upload-container">
                {photoPreview ? (
                  <div className="photo-preview-container">
                    <img src={photoPreview} alt="미리보기" className="photo-preview" />
                    <button
                      type="button"
                      onClick={removePhoto}
                      className="remove-photo-btn"
                    >
                      삭제
                    </button>
                  </div>
                ) : (
                  <div className="photo-upload-area">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="photo-input"
                      id="photo-upload"
                    />
                    <label htmlFor="photo-upload" className="photo-upload-btn">
                      <span className="upload-icon">📷</span>
                      <span>사진 선택</span>
                    </label>
                    <div className="photo-help">
                      <p>• 5MB 이하의 이미지 파일만 업로드 가능</p>
                      <p>• 업로드된 사진에는 관리번호가 워터마크로 추가됩니다</p>
                    </div>
                  </div>
                )}
                {errors.photo && <div className="error-message">{errors.photo}</div>}
              </div>
            </div>

            <div className="form-summary">
              <h4>등록 정보 요약</h4>
              <div className="summary-grid">
                <div className="summary-item">
                  <span className="summary-label">관리번호:</span>
                  <span className="summary-value">{formData.managementNumber}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">품명:</span>
                  <span className="summary-value">{formData.itemName}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">수량:</span>
                  <span className="summary-value">{formData.quantity}개</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">단가:</span>
                  <span className="summary-value">{formData.unitPrice ? `${Number(formData.unitPrice).toLocaleString()}원` : '미입력'}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 폼 버튼 */}
        <div className="form-actions">
          {step > 1 && (
            <button
              type="button"
              onClick={prevStep}
              className="btn btn-secondary"
            >
              이전
            </button>
          )}
          
          {step < steps.length ? (
            <button
              type="button"
              onClick={nextStep}
              className="btn btn-primary"
            >
              다음
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-success"
            >
              {isSubmitting ? '등록 중...' : '비품 등록'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default EquipmentForm;