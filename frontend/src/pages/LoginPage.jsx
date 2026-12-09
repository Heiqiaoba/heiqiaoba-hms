import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n';
import toast from 'react-hot-toast';
import { FaUser, FaLock, FaHotel, FaUserFriends } from 'react-icons/fa';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    // ✅ Trim inputs to remove accidental spaces
    const trimmedEmail = email.trim();
    const trimmedPassword = password; // 密码不做 trim，保留用户真实输入

    if (!trimmedEmail || !trimmedPassword) {
      toast.error(t('Please fill in all fields'));
      return;
    }

    setLoading(true);
    try {
      await login(trimmedEmail, trimmedPassword);
      toast.success(t('Login successful!'));
      navigate('/');
    } catch (error) {
      toast.error(error.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hqb-min-h-screen hqb-flex hqb-items-center hqb-justify-center hqb-bg-gradient-to-br hqb-from-blue-50 hqb-to-indigo-100 hqb-py-12 hqb-px-4 sm:hqb-px-6 lg:hqb-px-8">
      <div className="hqb-max-w-md hqb-w-full hqb-space-y-8 hqb-bg-white hqb-p-8 hqb-rounded-2xl hqb-shadow-2xl">
        <div className="hqb-text-center">
          <div className="hqb-flex hqb-justify-center">
            <div className="hqb-bg-primary-100 hqb-p-4 hqb-rounded-full">
              <FaHotel className="hqb-h-12 hqb-w-12 hqb-text-primary-600" />
            </div>
          </div>
          <h2 className="hqb-mt-4 hqb-text-3xl hqb-font-extrabold hqb-text-gray-900">
            HeiQiaoBa HMS
          </h2>
          <p className="hqb-mt-2 hqb-text-sm hqb-text-gray-600">
            {t('login.subtitle')}
          </p>
        </div>

        <form className="hqb-mt-8 hqb-space-y-6" onSubmit={handleSubmit}>
          <div className="hqb-space-y-4">
            <div>
              <label htmlFor="email" className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700">
                Email Address
              </label>
              <div className="hqb-mt-1 hqb-relative">
                <div className="hqb-absolute hqb-inset-y-0 hqb-left-0 hqb-pl-3 hqb-flex hqb-items-center hqb-pointer-events-none">
                  <FaUser className="hqb-h-5 hqb-w-5 hqb-text-gray-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="hqb-input-field hqb-pl-10"
                  placeholder={t('请输入管理员邮箱')}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700">
                Password
              </label>
              <div className="hqb-mt-1 hqb-relative">
                <div className="hqb-absolute hqb-inset-y-0 hqb-left-0 hqb-pl-3 hqb-flex hqb-items-center hqb-pointer-events-none">
                  <FaLock className="hqb-h-5 hqb-w-5 hqb-text-gray-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="hqb-input-field hqb-pl-10"
                  placeholder="••••••••"
                />
              </div>
            </div>
          </div>

          <div className="hqb-flex hqb-items-center hqb-justify-between">
            <div className="hqb-flex hqb-items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                className="hqb-h-4 hqb-w-4 hqb-text-primary-600 focus:hqb-ring-primary-500 hqb-border-gray-300 hqb-rounded"
              />
              <label htmlFor="remember-me" className="hqb-ml-2 hqb-block hqb-text-sm hqb-text-gray-900">
                Remember me
              </label>
            </div>

            <div className="hqb-text-sm">
              <a href="#" className="hqb-font-medium hqb-text-primary-600 hover:hqb-text-primary-500">
                Forgot password?
              </a>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className={`hqb-w-full hqb-flex hqb-justify-center hqb-py-3 hqb-px-4 hqb-border hqb-border-transparent hqb-rounded-lg hqb-shadow-sm hqb-text-sm hqb-font-medium hqb-text-white hqb-bg-primary-600 hover:hqb-bg-primary-700 focus:hqb-outline-none focus:hqb-ring-2 focus:hqb-ring-offset-2 focus:hqb-ring-primary-500 hqb-transition-colors ${
                loading ? 'hqb-opacity-50 hqb-cursor-not-allowed' : ''
              }`}
            >
              {loading ? (
                <span className="hqb-flex hqb-items-center">
                  <svg className="hqb-animate-spin hqb--ml-1 hqb-mr-3 hqb-h-5 hqb-w-5 hqb-text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="hqb-opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="hqb-opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Signing in...
                </span>
              ) : (
                t('login.submit')
              )}
            </button>
          </div>

          <div className="hqb-text-center hqb-text-sm">
            <p className="hqb-text-gray-500">
              账号由系统管理员创建，初始密码请向管理员获取。
            </p>
          </div>
        </form>

        {/* Guest Login Link */}
        <div className="hqb-mt-6 hqb-pt-6 hqb-border-t hqb-border-gray-200">
          <div className="hqb-flex hqb-items-center hqb-justify-center hqb-gap-2 hqb-text-sm hqb-text-gray-600">
            <FaUserFriends className="hqb-h-4 hqb-w-4" />
            <span>{t("Are you a guest?")}</span>
            <Link
              to="/guest/login"
              className="hqb-font-medium hqb-text-primary-600 hover:hqb-text-primary-700 hover:hqb-underline hqb-transition-colors"
            >
              Login here
            </Link>
          </div>
          <p className="hqb-mt-1 hqb-text-center hqb-text-xs hqb-text-gray-500">
            Access your reservations and invoices
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
