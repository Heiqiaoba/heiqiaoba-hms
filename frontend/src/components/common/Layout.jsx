import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Footer from './Footer';

const Layout = ({ children }) => {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="hqb-min-h-screen hqb-bg-gray-50 hqb-flex hqb-flex-col">
            {/* Sidebar - fixed on desktop, sliding on mobile */}
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            {/* 移动端遮罩：点击关闭侧边栏 */}
            {sidebarOpen && (
                <div
                    className="hqb-fixed hqb-inset-0 hqb-z-30 hqb-bg-black/50 sm:hqb-hidden"
                    onClick={() => setSidebarOpen(false)}
                    aria-hidden="true"
                />
            )}

            {/* Navbar - fixed at top */}
            <Navbar toggleSidebar={() => setSidebarOpen((v) => !v)} />
            
            {/* Main content area */}
            <main className="hqb-flex-1 sm:hqb-ml-64 hqb-pt-16 hqb-flex hqb-flex-col">
                <div className="hqb-flex-1 hqb-p-4 sm:hqb-p-6">
                    {children}
                </div>
                
                {/* Footer - at bottom of main content */}
                <Footer />
            </main>
        </div>
    );
};

export default Layout;
