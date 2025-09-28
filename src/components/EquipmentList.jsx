import React, { useState, useEffect, useMemo } from 'react';
import { getEquipmentList, updateEquipmentItem, deleteEquipmentItem } from '../services/equipmentService';

// EquipmentRow 컴포넌트를 내부로 이동
const EquipmentRow = ({ 
  item, 
  editingCell, 
  editValue, 
  selectedItems,
  onSelectItem,
  onCellDoubleClick,
  onCellChange,
  onCellSubmit,
  onCellCancel,
  onKeyPress,
  onEdit,
  onDelete
}) => {
  const isSelected = selectedItems.has(item.id);

  return (
    <tr className={`table-row ${isSelected ? 'selected' : ''}`}>
      <td className="cell checkbox-cell">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onSelectItem(item.id)}
          style={{ transform: 'scale(1.2)' }}
        />
      </td>
      <td className="cell management-number">
        {editingCell === `${item.id}-managementNumber` ? (
          <input
            type="text"
            value={editValue}
            onChange={onCellChange}
            onKeyDown={onKeyPress}
            onBlur={onCellSubmit}
            className="edit-input"
            autoFocus
          />
        ) : (
          <span onDoubleClick={() => onCellDoubleClick(item.id, 'managementNumber', item.managementNumber)}>
            {item.managementNumber}
          </span>
        )}
      </td>
      <td className="cell item-name">
        {editingCell === `${item.id}-itemName` ? (
          <input
            type="text"
            value={editValue}
            onChange={onCellChange}
            onKeyDown={onKeyPress}
            onBlur={onCellSubmit}
            className="edit-input"
            autoFocus
          />
        ) : (
          <span onDoubleClick={() => onCellDoubleClick(item.id, 'itemName', item.itemName)}>
            {item.itemName}
          </span>
        )}
      </td>
      <td className="cell specification">
        {editingCell === `${item.id}-specification` ? (
          <input
            type="text"
            value={editValue}
            onChange={onCellChange}
            onKeyDown={onKeyPress}
            onBlur={onCellSubmit}
            className="edit-input"
            autoFocus
          />
        ) : (
          <span onDoubleClick={() => onCellDoubleClick(item.id, 'specification', item.specification)}>
            {item.specification}
          </span>
        )}
      </td>
      <td className="cell quantity">
        {editingCell === `${item.id}-quantity` ? (
          <input
            type="number"
            value={editValue}
            onChange={onCellChange}
            onKeyDown={onKeyPress}
            onBlur={onCellSubmit}
            className="edit-input"
            autoFocus
          />
        ) : (
          <span onDoubleClick={() => onCellDoubleClick(item.id, 'quantity', item.quantity)}>
            {item.quantity}
          </span>
        )}
      </td>
      <td className="cell unit-price">
        {editingCell === `${item.id}-unitPrice` ? (
          <input
            type="number"
            value={editValue}
            onChange={onCellChange}
            onKeyDown={onKeyPress}
            onBlur={onCellSubmit}
            className="edit-input"
            autoFocus
          />
        ) : (
          <span onDoubleClick={() => onCellDoubleClick(item.id, 'unitPrice', item.unitPrice)}>
            {item.unitPrice ? item.unitPrice.toLocaleString() : ''}
          </span>
        )}
      </td>
      <td className="cell acquisition-date">
        {editingCell === `${item.id}-acquisitionDate` ? (
          <input
            type="date"
            value={editValue}
            onChange={onCellChange}
            onKeyDown={onKeyPress}
            onBlur={onCellSubmit}
            className="edit-input"
            autoFocus
          />
        ) : (
          <span onDoubleClick={() => onCellDoubleClick(item.id, 'acquisitionDate', item.acquisitionDate)}>
            {item.acquisitionDate}
          </span>
        )}
      </td>
      <td className="cell storage-location">
        {editingCell === `${item.id}-storageLocation` ? (
          <input
            type="text"
            value={editValue}
            onChange={onCellChange}
            onKeyDown={onKeyPress}
            onBlur={onCellSubmit}
            className="edit-input"
            autoFocus
          />
        ) : (
          <span onDoubleClick={() => onCellDoubleClick(item.id, 'storageLocation', item.storageLocation)}>
            {item.storageLocation}
          </span>
        )}
      </td>
      <td className="cell user-notes">
        {editingCell === `${item.id}-userNotes` ? (
          <input
            type="text"
            value={editValue}
            onChange={onCellChange}
            onKeyDown={onKeyPress}
            onBlur={onCellSubmit}
            className="edit-input"
            autoFocus
          />
        ) : (
          <span onDoubleClick={() => onCellDoubleClick(item.id, 'userNotes', item.userNotes)}>
            {item.userNotes}
          </span>
        )}
      </td>
      <td className="cell actions">
        <div className="action-buttons">
          <button
            className="action-btn edit-btn"
            onClick={() => onEdit(item.id)}
            title="수정"
          >
            ✏️
          </button>
          <button
            className="action-btn delete-btn"
            onClick={() => onDelete(item.id)}
            title="삭제"
          >
            🗑️
          </button>
        </div>
      </td>
    </tr>
  );
};

const EquipmentList = () => {
  const [equipmentList, setEquipmentList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingCell, setEditingCell] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [selectedItems, setSelectedItems] = useState(new Set());
  const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState(false);
  
  // 검색 및 필터 상태
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [sortField, setSortField] = useState('managementNumber');
  const [sortDirection, setSortDirection] = useState('asc');
  
  // 페이지네이션 상태
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  const loadEquipmentList = async () => {
    try {
      setLoading(true);
      setError('');
      // 모든 비품 데이터 로드
      const allEquipment = await getEquipmentList();
      setEquipmentList(allEquipment);
    } catch (err) {
      console.error('비품 목록 로드 오류:', err);
      setError('비품 목록을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEquipmentList();
  }, []);

  // 검색 디바운스
  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearchTerm(searchTerm), 250);
    return () => clearTimeout(id);
  }, [searchTerm]);

  // 필터/정렬 결과 메모이제이션
  const filteredList = useMemo(() => {
    let working = equipmentList;

    if (debouncedSearchTerm) {
      const term = debouncedSearchTerm.toLowerCase();
      working = working.filter(item =>
        item.itemName?.toLowerCase().includes(term) ||
        item.managementNumber?.toLowerCase().includes(term) ||
        item.specification?.toLowerCase().includes(term) ||
        item.storageLocation?.toLowerCase().includes(term)
      );
    }

    if (filterCategory) {
      working = working.filter(item => item.storageLocation === filterCategory);
    }

    const sorted = [...working].sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (sortField === 'unitPrice' || sortField === 'quantity') {
        aVal = aVal || 0;
        bVal = bVal || 0;
      }

      // 문자열 대비 안전 비교
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        const comp = aVal.localeCompare(bVal, 'ko');
        return sortDirection === 'asc' ? comp : -comp;
      }

      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [equipmentList, debouncedSearchTerm, filterCategory, sortField, sortDirection]);

  // 필터 변경 시 페이지 리셋
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchTerm, filterCategory, sortField, sortDirection]);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('ko-KR');
  };

  const formatPrice = (price) => {
    if (!price) return '';
    return price.toLocaleString() + '원';
  };

  const toDateInputValue = (value) => {
    try {
      if (!value) return '';
      // Firestore Timestamp 호환
      const date = value && typeof value.toDate === 'function' ? value.toDate() : new Date(value);
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const d = String(date.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    } catch {
      return '';
    }
  };

  const handleCellDoubleClick = (itemId, field, currentValue) => {
    if (field === 'managementNumber') return;
    setEditingCell(`${itemId}-${field}`);
    if (field === 'acquisitionDate') {
      setEditValue(toDateInputValue(currentValue));
    } else if (field === 'quantity' || field === 'unitPrice') {
      setEditValue(currentValue ?? 0);
    } else {
      setEditValue(currentValue ?? '');
    }
  };

  const handleCellChange = (e) => {
    setEditValue(e.target.value);
  };

  const handleCellSubmit = async () => {
    if (!editingCell) return;
    
    try {
      const [itemId, field] = editingCell.split('-');
      const updatedItem = equipmentList.find(item => item.id === itemId);
      let normalizedValue = editValue;
      if (field === 'quantity' || field === 'unitPrice') {
        normalizedValue = Number(editValue);
        if (Number.isNaN(normalizedValue)) normalizedValue = 0;
      }

      const updatedData = {
        ...updatedItem,
        [field]: normalizedValue
      };
      
      await updateEquipmentItem(itemId, updatedData);
      setEditingCell(null);
      setEditValue('');
      loadEquipmentList();
    } catch (error) {
      console.error('수정 실패:', error);
      alert('수정에 실패했습니다.');
    }
  };

  const handleCellCancel = () => {
    setEditingCell(null);
    setEditValue('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleCellSubmit();
    } else if (e.key === 'Escape') {
      handleCellCancel();
    }
  };

  const handleDelete = async (itemId) => {
    try {
      await deleteEquipmentItem(itemId);
      setShowDeleteConfirm(null);
      loadEquipmentList();
      // 대시보드 통계 업데이트
      if (window.updateDashboardStats) {
        window.updateDashboardStats();
      }
    } catch (error) {
      console.error('삭제 실패:', error);
      alert('삭제에 실패했습니다.');
    }
  };

  // 다중 선택 관련 함수들
  const handleSelectItem = (itemId) => {
    setSelectedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }
      return newSet;
    });
  };

  const handleSelectAll = () => {
    if (selectedItems.size === currentItems.length) {
      setSelectedItems(new Set());
    } else {
      setSelectedItems(new Set(currentItems.map(item => item.id)));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedItems.size === 0) return;
    
    try {
      const deletePromises = Array.from(selectedItems).map(itemId => 
        deleteEquipmentItem(itemId)
      );
      
      await Promise.all(deletePromises);
      
      setSelectedItems(new Set());
      setShowBulkDeleteConfirm(false);
      loadEquipmentList();
      
      // 대시보드 통계 업데이트
      if (window.updateDashboardStats) {
        window.updateDashboardStats();
      }
      
      alert(`${selectedItems.size}개의 비품이 삭제되었습니다.`);
    } catch (error) {
      console.error('일괄 삭제 실패:', error);
      alert('일괄 삭제에 실패했습니다.');
    }
  };

  const handleEdit = (itemId) => {
    // 편집 기능은 현재 구현되지 않음
    console.log('편집 기능:', itemId);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const renderCell = (item, field, value, isEditable = true) => {
    const isEditing = editingCell?.itemId === item.id && editingCell?.field === field;
    
    if (isEditing) {
      const inputType = field === 'quantity' || field === 'unitPrice' ? 'number' : 
                       field === 'acquisitionDate' ? 'date' : 'text';
      
      return (
        <input
          type={inputType}
          value={editValue}
          onChange={handleCellChange}
          onKeyDown={handleKeyPress}
          onBlur={handleCellSubmit}
          autoFocus
          min={field === 'quantity' ? 1 : field === 'unitPrice' ? 0 : undefined}
          className="cell-input"
        />
      );
    }

    return (
      <div
        onDoubleClick={isEditable ? () => handleCellDoubleClick(item.id, field, value) : undefined}
        className={`cell-content ${isEditable ? 'editable' : 'readonly'}`}
      >
        {field === 'itemName' && item.photo && (
          <span className="photo-indicator" title="사진 있음">📷</span>
        )}
        <span>
          {field === 'unitPrice' ? formatPrice(value) : field === 'acquisitionDate' ? formatDate(value) : value}
        </span>
      </div>
    );
  };

  // 페이지네이션 계산
  const totalPages = useMemo(() => Math.ceil(filteredList.length / itemsPerPage), [filteredList.length, itemsPerPage]);
  const currentItems = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const items = filteredList.slice(startIndex, endIndex);
    console.log('페이지네이션 계산:', {
      totalItems: filteredList.length,
      currentPage,
      itemsPerPage,
      totalPages,
      startIndex,
      endIndex,
      currentItemsCount: items.length
    });
    return items;
  }, [filteredList, currentPage, itemsPerPage]);

  // 고유 카테고리 목록
  const categories = useMemo(
    () => [...new Set(equipmentList.map(item => item.storageLocation).filter(Boolean))],
    [equipmentList]
  );


  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>비품 목록을 불러오는 중...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-icon">⚠️</div>
        <p>{error}</p>
        <button className="retry-btn" onClick={loadEquipmentList}>다시 시도</button>
      </div>
    );
  }

  return (
    <div className="equipment-list-container">
      {/* 검색 및 필터 바 */}
      <div className="list-controls">
        <div className="search-section">
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="비품명, 관리번호, 규격으로 검색..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
        </div>

        <div className="filter-section">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="filter-select"
          >
            <option value="">모든 보관장소</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>

        <div className="results-info">
          총 {filteredList.length}개 항목
          {selectedItems.size > 0 && (
            <span className="selected-count">
              ({selectedItems.size}개 선택됨)
            </span>
          )}
        </div>
        
        {selectedItems.size > 0 && (
          <div className="bulk-actions">
            <button
              className="btn btn-danger"
              onClick={() => setShowBulkDeleteConfirm(true)}
            >
              선택된 {selectedItems.size}개 삭제
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => setSelectedItems(new Set())}
            >
              선택 해제
            </button>
          </div>
        )}
      </div>

      {/* 테이블 */}
      <div className="table-container">
        <table className="equipment-table">
          <thead>
            <tr>
              <th style={{ width: '40px' }}>
                <input
                  type="checkbox"
                  checked={selectedItems.size === currentItems.length && currentItems.length > 0}
                  onChange={handleSelectAll}
                  style={{ transform: 'scale(1.2)' }}
                />
              </th>
              <th 
                className={`sortable ${sortField === 'managementNumber' ? `sort-${sortDirection}` : ''}`}
                onClick={() => handleSort('managementNumber')}
              >
                관리번호
                <span className="sort-icon">↕️</span>
              </th>
              <th 
                className={`sortable ${sortField === 'itemName' ? `sort-${sortDirection}` : ''}`}
                onClick={() => handleSort('itemName')}
              >
                품명
                <span className="sort-icon">↕️</span>
              </th>
              <th 
                className={`sortable ${sortField === 'specification' ? `sort-${sortDirection}` : ''}`}
                onClick={() => handleSort('specification')}
              >
                규격/모델
                <span className="sort-icon">↕️</span>
              </th>
              <th 
                className={`sortable ${sortField === 'quantity' ? `sort-${sortDirection}` : ''}`}
                onClick={() => handleSort('quantity')}
              >
                수량
                <span className="sort-icon">↕️</span>
              </th>
              <th 
                className={`sortable ${sortField === 'unitPrice' ? `sort-${sortDirection}` : ''}`}
                onClick={() => handleSort('unitPrice')}
              >
                단가
                <span className="sort-icon">↕️</span>
              </th>
              <th 
                className={`sortable ${sortField === 'acquisitionDate' ? `sort-${sortDirection}` : ''}`}
                onClick={() => handleSort('acquisitionDate')}
              >
                취득일자
                <span className="sort-icon">↕️</span>
              </th>
              <th 
                className={`sortable ${sortField === 'storageLocation' ? `sort-${sortDirection}` : ''}`}
                onClick={() => handleSort('storageLocation')}
              >
                보관장소
                <span className="sort-icon">↕️</span>
              </th>
              <th 
                className={`sortable ${sortField === 'userNotes' ? `sort-${sortDirection}` : ''}`}
                onClick={() => handleSort('userNotes')}
              >
                사용자/비고
                <span className="sort-icon">↕️</span>
              </th>
              <th className="action-header">작업</th>
            </tr>
          </thead>
          <tbody>
            {currentItems.map((item) => (
              <EquipmentRow
                key={item.id}
                item={item}
                editingCell={editingCell}
                editValue={editValue}
                selectedItems={selectedItems}
                onSelectItem={handleSelectItem}
                onCellDoubleClick={handleCellDoubleClick}
                onCellChange={handleCellChange}
                onCellSubmit={handleCellSubmit}
                onCellCancel={handleCellCancel}
                onKeyPress={handleKeyPress}
                onEdit={handleEdit}
                onDelete={(id) => setShowDeleteConfirm(id)}
              />
            ))}
          </tbody>
        </table>

        {currentItems.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <p>검색 결과가 없습니다</p>
            <small>다른 검색어를 시도해보세요</small>
          </div>
        )}
      </div>

      {/* 페이지네이션 */}
      <div className="pagination">
        {totalPages > 1 && (
          <>
            <button
              className="page-btn"
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
            >
              이전
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                className={`page-btn ${currentPage === page ? 'active' : ''}`}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            ))}
            <button
              className="page-btn"
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
            >
              다음
            </button>
          </>
        )}
      </div>

      {/* 삭제 확인 모달 */}
      {showDeleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>비품 삭제 확인</h3>
            </div>
            <div className="modal-body">
              <p>정말로 이 비품을 삭제하시겠습니까?</p>
              <small>삭제된 데이터는 복구할 수 없습니다.</small>
            </div>
            <div className="modal-actions">
              <button
                className="btn btn-danger"
                onClick={() => handleDelete(showDeleteConfirm)}
              >
                삭제
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => setShowDeleteConfirm(null)}
              >
                취소
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 일괄 삭제 확인 모달 */}
      {showBulkDeleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>일괄 삭제 확인</h3>
            </div>
            <div className="modal-body">
              <p>선택된 <strong>{selectedItems.size}개</strong>의 비품을 삭제하시겠습니까?</p>
              <small>삭제된 데이터는 복구할 수 없습니다.</small>
            </div>
            <div className="modal-actions">
              <button
                className="btn btn-secondary"
                onClick={() => setShowBulkDeleteConfirm(false)}
              >
                취소
              </button>
              <button
                className="btn btn-danger"
                onClick={handleBulkDelete}
              >
                {selectedItems.size}개 삭제
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EquipmentList;