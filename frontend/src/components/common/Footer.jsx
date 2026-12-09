import React from 'react';
import { FaHotel, FaCode } from 'react-icons/fa';
import { useI18n } from '../../i18n';

const Footer = () => {
    const { t } = useI18n();
    const currentYear = new Date().getFullYear();

    return (
        <footer className="hqb-bg-gradient-to-b hqb-from-gray-900 hqb-to-gray-950 hqb-text-white hqb-mt-12 hqb-border-t hqb-border-gray-800">
            <div className="hqb-max-w-7xl hqb-mx-auto hqb-px-4 hqb-py-10">
                <div className="hqb-flex hqb-flex-col md:hqb-flex-row hqb-justify-between hqb-items-center hqb-gap-4">
                    <div className="hqb-flex hqb-items-center hqb-gap-2">
                        <div className="hqb-bg-primary-600 hqb-p-2 hqb-rounded-lg">
                            <FaHotel className="hqb-h-5 hqb-w-5 hqb-text-white" />
                        </div>
                        <div>
                            <span className="hqb-text-lg hqb-font-bold">{t("HeiQiaoBa HMS")}</span>
                            <p className="hqb-text-xs hqb-text-gray-400">{t("酒店管理系统")}</p>
                        </div>
                    </div>

                    <p className="hqb-text-gray-400 hqb-text-sm hqb-flex hqb-items-center hqb-gap-1">
                        &copy; {currentYear} HeiQiaoBa HMS. All rights reserved.
                    </p>

                    <span className="hqb-flex hqb-items-center hqb-gap-1 hqb-text-sm hqb-text-gray-400">
                        <FaCode className="hqb-h-3 hqb-w-3 hqb-text-gray-500" />
                        v1.0.0
                    </span>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
