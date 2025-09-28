import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import EquipmentForm from './EquipmentForm';
import EquipmentList from './EquipmentList';
import ApprovalPanel from './ApprovalPanel';
import HelpSystem from './HelpSystem';
import ManagementNumberRepair from './ManagementNumberRepair';
import { getEquipmentList } from '../services/equipmentService';
import { exportToExcel } from '../utils/excelExport';

const MainLayout = () => {
  const { currentUser, logout, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [equipmentStats, setEquipmentStats] = useState({
    total: 0,
    totalValue: 0,
    recentAdded: 0,
    categories: {}
  });
  const [showHelp, setShowHelp] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('로그아웃 오류:', error);
    }
  };

  const loadStats = async () => {
    try {
      const equipmentList = await getEquipmentList();
      const total = equipmentList.length;
      const totalValue = equipmentList.reduce((sum, item) => sum + (item.unitPrice || 0), 0);
      const recentAdded = equipmentList.filter(item => {
        const itemDate = new Date(item.createdAt || item.id);
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return itemDate > weekAgo;
      }).length;

      const categories = {};
      equipmentList.forEach(item => {
        const category = item.storageLocation || '기타';
        categories[category] = (categories[category] || 0) + 1;
      });

      setEquipmentStats({ total, totalValue, recentAdded, categories });
    } catch (error) {
      console.error('통계 로드 오류:', error);
    }
  };

  // 통계 업데이트 함수를 전역으로 노출
  useEffect(() => {
    window.updateDashboardStats = loadStats;
    return () => {
      delete window.updateDashboardStats;
    };
  }, []);

  useEffect(() => {
    loadStats();
  }, []);

  const handleExport = async () => {
    try {
      const equipmentList = await getEquipmentList();
      exportToExcel(equipmentList);
    } catch (error) {
      console.error('엑셀 다운로드 오류:', error);
      alert('엑셀 다운로드에 실패했습니다.');
    }
  };

  const StatCard = ({ title, value, icon, subtitle }) => (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div className="stat-content">
        <h3>{value}</h3>
        <p>{title}</p>
        {subtitle && <small>{subtitle}</small>}
      </div>
    </div>
  );

  const Dashboard = () => (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>대시보드</h2>
        <p>비품관리 시스템 현황을 한눈에 확인하세요</p>
      </div>

      <div className="stats-grid">
        <StatCard
          title="총 비품 수"
          value={equipmentStats.total.toLocaleString()}
          icon="📦"
          subtitle="등록된 모든 비품"
        />
        <StatCard
          title="총 자산 가치"
          value={`${equipmentStats.totalValue.toLocaleString()}`}
          icon="💰"
          subtitle="모든 비품의 총 가치 (원)"
        />
        <StatCard
          title="최근 추가"
          value={equipmentStats.recentAdded}
          icon="🆕"
          subtitle="지난 7일간"
        />
        <StatCard
          title="보관 장소"
          value={Object.keys(equipmentStats.categories).length}
          icon="🏢"
          subtitle="분산 보관 위치"
        />
      </div>

      <div className="dashboard-content">
        <div className="recent-activity">
          <h3>최근 활동</h3>
          <div className="activity-list">
            <div className="activity-item">
              <div className="activity-icon">📦</div>
              <div className="activity-content">
                <p>새로운 비품이 등록되었습니다</p>
                <small>방금 전</small>
              </div>
            </div>
            <div className="activity-item">
              <div className="activity-icon">📊</div>
              <div className="activity-content">
                <p>엑셀 파일이 다운로드되었습니다</p>
                <small>5분 전</small>
              </div>
            </div>
            <div className="activity-item">
              <div className="activity-icon">👤</div>
              <div className="activity-content">
                <p>새로운 사용자가 가입했습니다</p>
                <small>1시간 전</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="main-layout">
      {/* 사이드바 */}
      <div className="sidebar">
        <div className="sidebar-header">
          <div className="user-info">
            <div className="user-avatar">
              {currentUser?.email?.charAt(0).toUpperCase()}
            </div>
            <div className="user-details">
              <div className="user-name">
                {isAdmin ? '관리자' : '사용자'}
              </div>
              <div className="user-email">{currentUser?.email}</div>
            </div>
            <button onClick={handleLogout} className="logout-btn" title="로그아웃">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16,17 21,12 16,7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
            </button>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <span className="nav-icon">📊</span>
            <span className="nav-text">대시보드</span>
          </button>
          <button
            className={`nav-item ${activeTab === 'equipment' ? 'active' : ''}`}
            onClick={() => setActiveTab('equipment')}
          >
            <span className="nav-icon">➕</span>
            <span className="nav-text">비품 등록</span>
          </button>
          <button
            className={`nav-item ${activeTab === 'list' ? 'active' : ''}`}
            onClick={() => setActiveTab('list')}
          >
            <span className="nav-icon">📋</span>
            <span className="nav-text">비품 목록</span>
          </button>
          {isAdmin && (
            <button
              className={`nav-item ${activeTab === 'approval' ? 'active' : ''}`}
              onClick={() => setActiveTab('approval')}
            >
              <span className="nav-icon">👥</span>
              <span className="nav-text">사용자 승인</span>
            </button>
          )}
          {isAdmin && (
            <button
              className={`nav-item ${activeTab === 'repair' ? 'active' : ''}`}
              onClick={() => setActiveTab('repair')}
            >
              <span className="nav-icon">🔧</span>
              <span className="nav-text">관리번호 수정</span>
            </button>
          )}
        </nav>

      </div>

      {/* 메인 컨텐츠 */}
      <div className="main-content">
        <div className="content-body">
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'equipment' && <EquipmentForm onSuccess={loadStats} />}
          {activeTab === 'list' && <>
            <div className="list-header-actions">
              <button className="export-btn" onClick={handleExport}>
                <span className="btn-icon">📊</span>
                엑셀 다운로드
              </button>
            </div>
            <EquipmentList />
          </>}
          {activeTab === 'approval' && isAdmin && <ApprovalPanel />}
          {activeTab === 'repair' && isAdmin && <ManagementNumberRepair />}
        </div>
      </div>
      
      {/* 도움말 버튼 */}
      <button 
        className="help-btn"
        onClick={() => setShowHelp(true)}
        title="도움말"
      >
        ?
      </button>
      
        {/* 도움말 시스템 */}
        <HelpSystem
          isOpen={showHelp}
          onClose={() => setShowHelp(false)}
        />
    </div>
  );
};

export default MainLayout;