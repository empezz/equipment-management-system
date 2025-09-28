import React, { useState } from 'react';

const HelpSystem = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState('guide');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedItems, setExpandedItems] = useState({});

  const toggleExpanded = (itemId) => {
    setExpandedItems(prev => ({
      ...prev,
      [itemId]: !prev[itemId]
    }));
  };

  const faqData = [
    {
      id: 'login',
      category: '로그인/회원가입',
      question: '회원가입은 어떻게 하나요?',
      answer: '로그인 화면에서 "회원가입" 버튼을 클릭하여 이메일과 비밀번호를 입력하세요. 관리자 승인 후 사용할 수 있습니다.'
    },
    {
      id: 'equipment_add',
      category: '비품 등록',
      question: '비품을 등록하는 방법은?',
      answer: '메인 화면에서 "비품 등록" 탭을 클릭하고, 3단계 폼을 따라 정보를 입력하세요. 관리번호는 자동으로 생성됩니다.'
    },
    {
      id: 'management_number',
      category: '관리번호',
      question: '관리번호는 어떻게 생성되나요?',
      answer: '관리번호는 SCCIL-YYYY-XXX 형식으로 자동 생성됩니다. YYYY는 취득년도, XXX는 순번입니다.'
    },
    {
      id: 'photo_upload',
      category: '사진 업로드',
      question: '사진에 워터마크가 왜 들어가나요?',
      answer: '관리번호를 워터마크로 추가하여 비품의 고유성을 보장하고 도난 방지에 도움이 됩니다.'
    },
    {
      id: 'search',
      category: '검색/필터',
      question: '비품을 검색하는 방법은?',
      answer: '비품 목록 상단의 검색창에 비품명, 관리번호, 보관장소를 입력하거나 필터 드롭다운을 사용하세요.'
    },
    {
      id: 'edit_delete',
      category: '수정/삭제',
      question: '비품 정보를 수정하려면?',
      answer: '비품 목록에서 해당 행을 더블클릭하거나 수정 버튼을 클릭하여 정보를 수정할 수 있습니다.'
    },
    {
      id: 'excel_export',
      category: '엑셀 내보내기',
      question: '엑셀 파일로 내보내는 방법은?',
      answer: '비품 목록 화면에서 "엑셀 다운로드" 버튼을 클릭하면 현재 필터된 결과가 엑셀 파일로 다운로드됩니다.'
    },
    {
      id: 'admin_approval',
      category: '관리자 기능',
      question: '사용자 승인은 어떻게 하나요?',
      answer: '관리자 계정으로 로그인 후 "사용자 승인" 탭에서 대기 중인 사용자를 승인하거나 거부할 수 있습니다.'
    }
  ];

  const tutorialSteps = [
    {
      id: 'welcome',
      title: '시작하기',
      content: '비품관리 시스템에 오신 것을 환영합니다! 이 튜토리얼을 통해 주요 기능을 알아보세요.',
      icon: '👋'
    },
    {
      id: 'dashboard',
      title: '대시보드',
      content: '대시보드에서 전체 비품 현황을 한눈에 확인할 수 있습니다. 총 비품 수, 자산 가치, 최근 활동 등을 모니터링하세요.',
      icon: '📊'
    },
    {
      id: 'add_equipment',
      title: '비품 등록',
      content: '3단계 폼을 통해 비품을 등록하세요. 1단계: 기본정보, 2단계: 상세정보, 3단계: 사진 및 완료',
      icon: '➕'
    },
    {
      id: 'search_filter',
      title: '검색 및 필터',
      content: '검색창에 키워드를 입력하거나 필터를 사용하여 원하는 비품을 빠르게 찾을 수 있습니다.',
      icon: '🔍'
    },
    {
      id: 'edit_data',
      title: '데이터 수정',
      content: '테이블의 셀을 더블클릭하여 직접 수정하거나, 수정 버튼을 사용하여 상세 정보를 변경할 수 있습니다.',
      icon: '✏️'
    },
    {
      id: 'export_data',
      title: '데이터 내보내기',
      content: '엑셀 다운로드 버튼을 클릭하여 현재 화면의 데이터를 엑셀 파일로 내보낼 수 있습니다.',
      icon: '📥'
    }
  ];

  const guideData = [
    {
      id: 'getting_started',
      title: '시작하기',
      icon: '🚀',
      sections: [
        {
          title: '첫 로그인',
          content: '관리자로부터 계정 승인을 받은 후 이메일과 비밀번호로 로그인하세요.'
        },
        {
          title: '프로필 설정',
          content: '사이드바에서 사용자 정보를 확인하고 필요시 프로필을 업데이트하세요.'
        }
      ]
    },
    {
      id: 'equipment_management',
      title: '비품 관리',
      icon: '📦',
      sections: [
        {
          title: '비품 등록',
          content: '비품 등록 탭에서 3단계 폼을 통해 새로운 비품을 등록하세요. 모든 필수 항목을 입력해야 합니다.'
        },
        {
          title: '비품 조회',
          content: '비품 목록에서 등록된 모든 비품을 확인하고, 검색 및 필터 기능을 활용하세요.'
        },
        {
          title: '비품 수정',
          content: '테이블에서 더블클릭하거나 수정 버튼을 사용하여 비품 정보를 업데이트하세요.'
        },
        {
          title: '비품 삭제',
          content: '삭제 버튼을 클릭하여 더 이상 사용하지 않는 비품을 제거하세요.'
        }
      ]
    },
    {
      id: 'search_filter',
      title: '검색 및 필터',
      icon: '🔍',
      sections: [
        {
          title: '기본 검색',
          content: '검색창에 비품명, 관리번호, 보관장소 등의 키워드를 입력하세요.'
        },
        {
          title: '고급 필터',
          content: '보관장소별로 비품을 필터링하여 원하는 카테고리만 표시할 수 있습니다.'
        },
        {
          title: '정렬',
          content: '테이블 헤더를 클릭하여 각 컬럼별로 오름차순/내림차순 정렬할 수 있습니다.'
        }
      ]
    },
    {
      id: 'data_export',
      title: '데이터 내보내기',
      icon: '📊',
      sections: [
        {
          title: '엑셀 다운로드',
          content: '현재 화면에 표시된 데이터를 엑셀 파일로 다운로드할 수 있습니다.'
        },
        {
          title: '데이터 형식',
          content: '다운로드된 엑셀 파일에는 헤더가 굵게 표시되고 가운데 정렬되어 있습니다.'
        }
      ]
    },
    {
      id: 'admin_functions',
      title: '관리자 기능',
      icon: '👨‍💼',
      sections: [
        {
          title: '사용자 승인',
          content: '사용자 승인 탭에서 새로 가입한 사용자를 승인하거나 거부할 수 있습니다.'
        },
        {
          title: '시스템 관리',
          content: '관리자만 접근할 수 있는 고급 기능들을 사용할 수 있습니다.'
        }
      ]
    }
  ];

  const filteredFaq = faqData.filter(item => 
    item.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.answer.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderGuide = () => (
    <div className="guide-content">
      {guideData.map(guide => (
        <div key={guide.id} className="guide-section">
          <div className="guide-header">
            <span className="guide-icon">{guide.icon}</span>
            <h3>{guide.title}</h3>
          </div>
          <div className="guide-sections">
            {guide.sections.map((section, index) => (
              <div key={index} className="guide-subsection">
                <h4>{section.title}</h4>
                <p>{section.content}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  const renderTutorial = () => (
    <div className="tutorial-content">
      <div className="tutorial-intro">
        <h3>단계별 사용법 안내</h3>
        <p>비품관리 시스템의 주요 기능을 단계별로 학습해보세요.</p>
      </div>
      <div className="tutorial-steps">
        {tutorialSteps.map((step, index) => (
          <div key={step.id} className="tutorial-step">
            <div className="step-number">{index + 1}</div>
            <div className="step-content">
              <div className="step-header">
                <span className="step-icon">{step.icon}</span>
                <h4>{step.title}</h4>
              </div>
              <p>{step.content}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderFAQ = () => (
    <div className="faq-content">
      <div className="faq-search">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="FAQ 검색..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>
      
      <div className="faq-categories">
        {['전체', '로그인/회원가입', '비품 등록', '관리번호', '사진 업로드', '검색/필터', '수정/삭제', '엑셀 내보내기', '관리자 기능'].map(category => (
          <button
            key={category}
            className={`category-btn ${searchTerm === '' && category === '전체' ? 'active' : ''}`}
            onClick={() => setSearchTerm('')}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="faq-list">
        {filteredFaq.map(item => (
          <div key={item.id} className="faq-item">
            <button
              className="faq-question"
              onClick={() => toggleExpanded(item.id)}
            >
              <span className="faq-category">{item.category}</span>
              <span className="faq-text">{item.question}</span>
              <span className="faq-icon">
                {expandedItems[item.id] ? '−' : '+'}
              </span>
            </button>
            {expandedItems[item.id] && (
              <div className="faq-answer">
                <p>{item.answer}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  if (!isOpen) return null;

  return (
    <div className="help-overlay">
      <div className="help-modal">
        <div className="help-header">
          <h2>도움말 및 지원</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <div className="help-tabs">
          <button
            className={`tab-btn ${activeTab === 'guide' ? 'active' : ''}`}
            onClick={() => setActiveTab('guide')}
          >
            📖 사용 가이드
          </button>
          <button
            className={`tab-btn ${activeTab === 'tutorial' ? 'active' : ''}`}
            onClick={() => setActiveTab('tutorial')}
          >
            🎯 튜토리얼
          </button>
          <button
            className={`tab-btn ${activeTab === 'faq' ? 'active' : ''}`}
            onClick={() => setActiveTab('faq')}
          >
            ❓ 자주 묻는 질문
          </button>
        </div>

        <div className="help-content">
          {activeTab === 'guide' && renderGuide()}
          {activeTab === 'tutorial' && renderTutorial()}
          {activeTab === 'faq' && renderFAQ()}
        </div>
      </div>
    </div>
  );
};

export default HelpSystem;
