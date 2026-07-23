import React from 'react';

const StatCard = ({ title, value, icon: Icon, color = 'success', description }) => {
  return (
    <div className="col-12 col-md-6 col-lg-4 mb-4">
      <div className="dashboard-card h-100 position-relative overflow-hidden">
        {/* Subtle background color flourish */}
        <div 
          className="position-absolute" 
          style={{
            top: '-20px',
            right: '-20px',
            width: '100px',
            height: '100px',
            borderRadius: '50%',
            backgroundColor: `var(--color-primary-light)`,
            opacity: 0.5,
            zIndex: 0
          }}
        ></div>
        
        <div className="d-flex align-items-center justify-content-between position-relative" style={{ zIndex: 1 }}>
          <div>
            <span className="text-muted d-block mb-1" style={{ fontSize: '0.85rem', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {title}
            </span>
            <h3 className="m-0 display-6" style={{ fontWeight: '800', color: 'var(--text-main)' }}>
              {value}
            </h3>
            {description && (
              <small className="text-muted mt-2 d-block" style={{ fontSize: '0.75rem' }}>
                {description}
              </small>
            )}
          </div>
          
          <div 
            className={`rounded-3 p-3 bg-${color} bg-opacity-10 text-${color} d-flex align-items-center justify-content-center`}
            style={{ width: '54px', height: '54px' }}
          >
            <Icon size={24} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatCard;
