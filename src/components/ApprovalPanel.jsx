import React, { useState, useEffect } from 'react';
import { getPendingUsers, getApprovedUsers, getAllUsers, approveUser, rejectUser } from '../services/equipmentService';

const ApprovalPanel = () => {
  const [pendingUsers, setPendingUsers] = useState([]);
  const [approvedUsers, setApprovedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('pending');

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('사용자 목록 로드 시작...');
      
      const [pending, approved] = await Promise.all([
        getPendingUsers(),
        getApprovedUsers()
      ]);
      
      console.log('대기 사용자:', pending);
      console.log('승인된 사용자:', approved);
      console.log('승인된 사용자 수:', approved.length);
      
      setPendingUsers(pending);
      setApprovedUsers(approved);
    } catch (error) {
      console.error('사용자 목록 로드 오류:', error);
      setError('사용자 목록을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleApprove = async (userId) => {
    try {
      await approveUser(userId);
      // 승인 후 목록 새로고침
      await loadUsers();
    } catch (error) {
      console.error('사용자 승인 오류:', error);
      alert('사용자 승인에 실패했습니다.');
    }
  };

  const handleReject = async (userId) => {
    if (window.confirm('정말로 이 사용자의 가입을 거부하시겠습니까?')) {
      try {
        await rejectUser(userId);
        // 거부 후 목록 새로고침
        await loadUsers();
      } catch (error) {
        console.error('사용자 거부 오류:', error);
        alert('사용자 거부에 실패했습니다.');
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      // Firestore Timestamp 객체인 경우
      if (dateString.toDate) {
        return new Date(dateString.toDate()).toLocaleDateString('ko-KR');
      }
      // 일반 Date 객체인 경우
      return new Date(dateString).toLocaleDateString('ko-KR');
    } catch (error) {
      console.error('날짜 포맷 오류:', error);
      return '';
    }
  };

  if (loading) {
    return <div className="loading">대기 중인 사용자 목록을 불러오는 중...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  const renderUserCard = (user, showActions = false) => (
    <div key={user.id} className={`user-card ${user.isAdmin ? 'admin-user' : ''}`}>
      <div className="user-info">
        <div className="user-details">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h3>{user.name}</h3>
            {user.isAdmin && (
              <span className="admin-badge">관리자</span>
            )}
          </div>
          <p className="user-email">{user.email}</p>
          <div className="user-meta">
            <span className="department">부서: {user.department || '미지정'}</span>
            {user.phone && <span className="phone">전화: {user.phone}</span>}
          </div>
          <p className="join-date">
            {showActions ? '가입 신청일' : '승인일'}: {formatDate(user.createdAt || user.approvedAt)}
          </p>
        </div>
      </div>
      {showActions && !user.isAdmin && (
        <div className="user-actions">
          <button
            onClick={() => handleApprove(user.id)}
            className="approve-button"
          >
            승인
          </button>
          <button
            onClick={() => handleReject(user.id)}
            className="reject-button"
          >
            거부
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="approval-panel">
      <div className="panel-header">
        <h2>사용자 승인 관리</h2>
        <p>가입 신청한 사용자들을 승인하거나 거부할 수 있습니다.</p>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={loadUsers} className="refresh-button">
            새로고침
          </button>
          <button 
            onClick={() => {
              console.log('현재 승인된 사용자:', approvedUsers);
              console.log('현재 대기 사용자:', pendingUsers);
            }} 
            className="refresh-button"
            style={{ background: '#38a169' }}
          >
            디버그
          </button>
          <button 
            onClick={async () => {
              // 테스트용 승인된 사용자 생성
              const testUser = {
                id: 'test-approved-' + Date.now(),
                name: '테스트 승인 사용자',
                email: 'approved@test.com',
                department: '테스트부서',
                phone: '010-1234-5678',
                isApproved: true,
                approvedAt: new Date(),
                createdAt: new Date(),
                updatedAt: new Date()
              };
              
              // 로컬 스토리지에 추가
              const existingUsers = JSON.parse(localStorage.getItem('users_data') || '[]');
              existingUsers.push(testUser);
              localStorage.setItem('users_data', JSON.stringify(existingUsers));
              
              // 목록 새로고침
              await loadUsers();
            }} 
            className="refresh-button"
            style={{ background: '#ed8936' }}
          >
            테스트 사용자 추가
          </button>
          <button 
            onClick={async () => {
              console.log('=== 모든 사용자 조회 시작 ===');
              const allUsers = await getAllUsers();
              console.log('서버의 모든 사용자:', allUsers);
              
              const approved = allUsers.filter(user => user.isApproved === true);
              const pending = allUsers.filter(user => user.isApproved === false);
              
              console.log('승인된 사용자:', approved);
              console.log('대기 사용자:', pending);
              
              setApprovedUsers(approved);
              setPendingUsers(pending);
            }} 
            className="refresh-button"
            style={{ background: '#805ad5' }}
          >
            서버 사용자 조회
          </button>
        </div>
      </div>

      <div className="approval-tabs">
        <button
          className={`tab-button ${activeTab === 'pending' ? 'active' : ''}`}
          onClick={() => setActiveTab('pending')}
        >
          승인 대기 ({pendingUsers.length})
        </button>
        <button
          className={`tab-button ${activeTab === 'approved' ? 'active' : ''}`}
          onClick={() => setActiveTab('approved')}
        >
          승인된 사용자 ({approvedUsers.length})
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'pending' && (
          <>
            {pendingUsers.length === 0 ? (
              <div className="empty-state">
                승인 대기 중인 사용자가 없습니다.
              </div>
            ) : (
              <div className="users-list">
                {pendingUsers.map((user) => renderUserCard(user, true))}
              </div>
            )}
          </>
        )}

        {activeTab === 'approved' && (
          <>
            {approvedUsers.length === 0 ? (
              <div className="empty-state">
                승인된 사용자가 없습니다.
              </div>
            ) : (
              <div className="users-list">
                {approvedUsers.map((user) => renderUserCard(user, false))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ApprovalPanel;
