import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaEnvelope, FaLock, FaHotel } from 'react-icons/fa';
import { API_URL } from '../services/api';
import { useI18n } from '../i18n';

const GuestLoginPage = () => {
    const { t } = useI18n();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email || !password) {
            toast.error(t('Please fill in all fields'));
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/guest/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await response.json();
            if (data.success) {
                localStorage.setItem('guestToken', data.token);
                localStorage.setItem('guest', JSON.stringify(data.guest));
                toast.success(t('Welcome back!'));
                navigate('/guest/dashboard');
            } else {
                toast.error(data.message || 'Login failed');
            }
        } catch (error) {
            toast.error(t('Network error. Please try again.'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="hqb-min-h-screen hqb-flex hqb-items-center hqb-justify-center hqb-bg-gradient-to-br hqb-from-blue-50 hqb-to-indigo-100 hqb-py-12 hqb-px-4 sm:hqb-px-6 lg:hqb-px-8">
            <div className="hqb-max-w-md hqb-w-full hqb-bg-white hqb-rounded-2xl hqb-shadow-2xl hqb-p-8">
                <div className="hqb-text-center">
                    <div className="hqb-flex hqb-justify-center">
                        <div className="hqb-bg-primary-100 hqb-p-4 hqb-rounded-full">
                            <FaHotel className="hqb-h-12 hqb-w-12 hqb-text-primary-600" />
                        </div>
                    </div>
                    <h2 className="hqb-mt-4 hqb-text-2xl hqb-font-bold hqb-text-gray-900">{t("Guest Login")}</h2>
                    <p className="hqb-mt-1 hqb-text-sm hqb-text-gray-600">{t("Access your reservations and invoices")}</p>
                </div>

                <form onSubmit={handleSubmit} className="hqb-mt-8 hqb-space-y-4">
                    <div>
                        <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700">{t("Email Address")}</label>
                        <div className="hqb-relative hqb-mt-1">
                            <FaEnvelope className="hqb-absolute hqb-left-3 hqb-top-1/2 hqb-transform hqb--translate-y-1/2 hqb-text-gray-400" />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="hqb-input-field hqb-pl-10"
                                placeholder="your@email.com"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700">{t("Password")}</label>
                        <div className="hqb-relative hqb-mt-1">
                            <FaLock className="hqb-absolute hqb-left-3 hqb-top-1/2 hqb-transform hqb--translate-y-1/2 hqb-text-gray-400" />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="hqb-input-field hqb-pl-10"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className={`hqb-w-full hqb-btn-primary hqb-flex hqb-items-center hqb-justify-center hqb-gap-2 ${
                            loading ? 'hqb-opacity-70 hqb-cursor-not-allowed' : ''
                        }`}
                    >
                        {loading ? (
                            <>
                                <svg className="hqb-animate-spin hqb-h-5 hqb-w-5 hqb-text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="hqb-opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="hqb-opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Logging in...
                            </>
                        ) : (
                            'Login'
                        )}
                    </button>
                </form>

                <div className="hqb-mt-6 hqb-text-center hqb-text-sm hqb-text-gray-600">
                    <p>{t("Don't have an account?")}</p>
                    <p className="hqb-mt-1">{t("Contact the hotel reception to register.")}</p>
                </div>

                <div className="hqb-mt-4 hqb-text-center">
                    <Link to="/login" className="hqb-text-primary-600 hover:hqb-text-primary-700 hqb-text-sm">
                        ← Staff Login
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default GuestLoginPage;
