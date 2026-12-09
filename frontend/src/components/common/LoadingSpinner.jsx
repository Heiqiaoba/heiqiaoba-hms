import React from 'react';
import { useI18n } from '../../i18n';

const LoadingSpinner = ({ size = 'md', fullScreen = false }) => {
    const { t } = useI18n();
  const sizes = {
    sm: 'hqb-h-6 hqb-w-6',
    md: 'hqb-h-10 hqb-w-10',
    lg: 'hqb-h-16 hqb-w-16'
  };

  const spinner = (
    <div className="hqb-flex hqb-items-center hqb-justify-center">
      <div className={`${sizes[size]} hqb-animate-spin hqb-rounded-full hqb-border-4 hqb-border-primary-200 hqb-border-t-primary-600`}></div>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="hqb-min-h-screen hqb-flex hqb-items-center hqb-justify-center hqb-bg-gray-50">
        <div className="hqb-text-center">
          {spinner}
          <p className="hqb-mt-4 hqb-text-gray-600">{t("Loading...")}</p>
        </div>
      </div>
    );
  }

  return spinner;
};

export default LoadingSpinner;
