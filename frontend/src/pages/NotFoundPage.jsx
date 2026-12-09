import React from 'react';
import { Link } from 'react-router-dom';
import { FaHome, FaExclamationCircle } from 'react-icons/fa';
import { useI18n } from '../i18n';

const NotFoundPage = () => {
    const { t } = useI18n();
  return (
    <div className="hqb-min-h-screen hqb-flex hqb-items-center hqb-justify-center hqb-bg-gray-50 hqb-p-4">
      <div className="hqb-text-center hqb-max-w-md">
        <div className="hqb-bg-yellow-100 hqb-p-4 hqb-rounded-full hqb-inline-block">
          <FaExclamationCircle className="hqb-h-12 hqb-w-12 hqb-text-yellow-600" />
        </div>
        <h1 className="hqb-text-6xl hqb-font-bold hqb-text-gray-900 hqb-mt-4">404</h1>
        <h2 className="hqb-text-2xl hqb-font-semibold hqb-text-gray-700 hqb-mt-2">{t("Page Not Found")}</h2>
        <p className="hqb-text-gray-600 hqb-mt-2">
          The page you are looking for doesn't exist or has been moved.
        </p>
        <Link to="/" className="hqb-mt-4 hqb-btn-primary hqb-inline-flex hqb-items-center hqb-gap-2">
          <FaHome />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
