import React from 'react';
import { Link } from 'react-router-dom';
import { FormattedMessage } from 'react-intl';
import './Breadcrumb.scss';

const Breadcrumb = ({ currentPage, language }) => {
  const breadcrumbItems = [
    {
      title: language === 'vi' ? 'Trang chủ' : 'Dashboard',
      path: '/admin-dashboard/receptionist',
      icon: '🏠'
    },
    {
      title: currentPage.title,
      path: currentPage.path,
      icon: currentPage.icon,
      active: true
    }
  ];

  return (
    <div className="breadcrumb-container">
      <div className="breadcrumb-wrapper">
        <nav className="breadcrumb-nav">
          {breadcrumbItems.map((item, index) => (
            <React.Fragment key={index}>
              {index > 0 && <span className="breadcrumb-separator">›</span>}
              <div className={`breadcrumb-item ${item.active ? 'active' : ''}`}>
                {item.icon && <span className="breadcrumb-icon">{item.icon}</span>}
                {item.active ? (
                  <span className="breadcrumb-text">{item.title}</span>
                ) : (
                  <Link to={item.path} className="breadcrumb-link">
                    {item.title}
                  </Link>
                )}
              </div>
            </React.Fragment>
          ))}
        </nav>
        <div className="page-info">
          <h1 className="page-title">{currentPage.title}</h1>
          <p className="page-description">{currentPage.description}</p>
        </div>
      </div>
    </div>
  );
};

export default Breadcrumb;