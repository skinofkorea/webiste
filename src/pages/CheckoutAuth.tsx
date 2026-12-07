import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { FaArrowRight, FaLock, FaShieldHalved, FaUserCheck } from 'react-icons/fa6';
import BackButton from '../components/common/BackBtn';
import CheckoutProgressHeader from '../components/checkout/CheckoutProgressHeader';
import { saveShippingInfo } from '../redux/reducers/cart.reducer';
import { userExists, userNotExists } from '../redux/reducers/user.reducer';
import { RootState } from '../redux/store';
import { usePageSEO } from '../hooks/usePageSEO';
import { notify } from '../utils/util';

type CheckoutAuthTab = 'registered' | 'guest';
type RegisteredMode = 'login' | 'register';

const CheckoutAuth: React.FC = () => {
  usePageSEO({
    title: 'Checkout | Skin of Korea',
    description: 'Sign in, create an account, or checkout as a guest at Skin of Korea.',
    canonical: '/checkout-auth',
    noIndex: true,
  });

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state: RootState) => state.user);
  const { cartItems, shippingInfo } = useSelector((state: RootState) => state.cart);

  const [activeTab, setActiveTab] = useState<CheckoutAuthTab>('registered');
  const [registeredMode, setRegisteredMode] = useState<RegisteredMode>('login');

  const [name, setName] = useState('');
  const [email, setEmail] = useState(() => localStorage.getItem('rememberedCheckoutEmail') || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => Boolean(localStorage.getItem('rememberedCheckoutEmail')));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (cartItems.length === 0) {
      navigate('/cart', { replace: true });
    }
  }, [cartItems.length, navigate]);

  const applyUserAndProceed = (loggedInUser: any, lastShippingInfo?: any) => {
    dispatch(userExists(loggedInUser));
    if (lastShippingInfo && !shippingInfo?.address) {
      dispatch(
        saveShippingInfo({
          ...shippingInfo,
          ...lastShippingInfo,
          couponCode: shippingInfo?.couponCode,
          deliveryType: shippingInfo?.deliveryType || 'nearest_landmark',
        })
      );
    } else if (!shippingInfo?.email && loggedInUser?.email) {
      dispatch(
        saveShippingInfo({
          ...shippingInfo,
          name: shippingInfo?.name || loggedInUser.name || '',
          email: loggedInUser.email,
        })
      );
    }
    navigate('/shipping');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setFormError('Please enter your email address and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/v1/auth/customer/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.user) {
        setFormError(data.message || 'Incorrect email address or password.');
        return;
      }

      try {
        if (rememberMe) {
          localStorage.setItem('rememberedCheckoutEmail', cleanEmail);
        } else {
          localStorage.removeItem('rememberedCheckoutEmail');
        }
      } catch {}

      notify('Signed in successfully', 'success');
      applyUserAndProceed(data.user, data.lastShippingInfo);
    } catch {
      setFormError('Could not sign in right now. Please try again or continue as guest.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password || !confirmPassword) {
      setFormError('Please fill in all required fields.');
      return;
    }
    if (password.length < 6) {
      setFormError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/v1/auth/customer/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: cleanName, email: cleanEmail, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.user) {
        setFormError(data.message || 'Could not create your account.');
        return;
      }

      try {
        if (rememberMe) {
          localStorage.setItem('rememberedCheckoutEmail', cleanEmail);
        }
      } catch {}

      notify('Account created! Continuing to delivery address.', 'success');
      applyUserAndProceed(data.user);
    } catch {
      setFormError('Could not create your account right now. Please try again or continue as guest.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] py-8 px-4">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-4">
          <BackButton fallback="/cart" />
          <span className="inline-flex items-center gap-1.5 text-xs text-neutral-500">
            <FaLock className="text-[10px]" /> Secure Checkout
          </span>
        </div>

        <CheckoutProgressHeader currentStep="details" maxWidthClass="max-w-lg" />

        <div className="bg-white rounded-2xl border border-neutral-200 shadow-xs overflow-hidden">
          {/* Brand Header */}
          <div className="flex flex-col items-center pt-6 pb-4 px-6 text-center">
            <img
              src="/images/skin-of-korea-logo.png"
              alt="Skin of Korea"
              className="h-8 sm:h-10 w-auto max-w-[220px] object-contain mb-1.5"
            />
          </div>

          {user ? (
            <div className="px-6 pb-8 pt-2 text-center space-y-4">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-900">
                <FaUserCheck className="text-lg" />
              </div>
              <div>
                <h1 className="text-xl font-sans font-semibold text-[#111111]">
                  Signed in as {user.name || 'Customer'}
                </h1>
                <p className="text-xs text-neutral-500 mt-1">{user.email}</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/shipping')}
                className="w-full bg-[#111111] hover:bg-neutral-800 text-white font-medium py-3.5 px-4 rounded-xl text-xs uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
              >
                <span>Continue to Delivery</span>
                <FaArrowRight className="text-xs" />
              </button>
              <button
                type="button"
                onClick={() => dispatch(userNotExists())}
                className="text-xs text-neutral-500 hover:text-neutral-900 underline"
              >
                Sign out or checkout as a guest
              </button>
            </div>
          ) : (
            <>
              {/* Two-tab selector (Already registered? / Checkout as guest) */}
              <div className="grid grid-cols-2 border-b border-neutral-200 px-4 sm:px-6">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('registered');
                    setFormError(null);
                  }}
                  className={`relative py-3.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    activeTab === 'registered'
                      ? 'bg-[#fff8ee] text-[#111111] border-b-2 border-[#111111]'
                      : 'bg-white text-neutral-500 hover:text-neutral-900'
                  }`}
                >
                  Already registered?
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('guest');
                    setFormError(null);
                  }}
                  className={`relative py-3.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    activeTab === 'guest'
                      ? 'bg-[#fff8ee] text-[#111111] border-b-2 border-[#111111]'
                      : 'bg-white text-neutral-500 hover:text-neutral-900'
                  }`}
                >
                  Checkout as guest
                </button>
              </div>

              <div className="p-6 sm:p-8">
                {activeTab === 'registered' ? (
                  registeredMode === 'login' ? (
                    <form onSubmit={handleLoginSubmit} className="space-y-4">
                      <div className="text-center mb-2">
                        <h1 className="text-2xl font-sans font-semibold text-[#111111]">
                          Hello again
                        </h1>
                        <p className="text-xs text-neutral-500 mt-1">
                          Sign in to use your Skin of Korea account
                        </p>
                      </div>

                      {formError && (
                        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                          {formError}
                        </div>
                      )}

                      <div>
                        <label
                          htmlFor="checkout-login-email"
                          className="block text-xs font-semibold text-neutral-800 mb-1.5"
                        >
                          Email address<span className="text-red-500">*</span>
                        </label>
                        <input
                          id="checkout-login-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="email@address.com"
                          required
                          className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-sm bg-white focus:outline-none focus:border-black transition-colors"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="checkout-login-password"
                          className="block text-xs font-semibold text-neutral-800 mb-1.5"
                        >
                          Password<span className="text-red-500">*</span>
                        </label>
                        <div className="flex border border-neutral-300 rounded-lg overflow-hidden focus-within:border-black transition-colors bg-white">
                          <input
                            id="checkout-login-password"
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            required
                            className="flex-1 px-3.5 py-2.5 text-sm bg-transparent focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="px-3.5 text-xs font-medium text-neutral-700 border-l border-neutral-200 hover:bg-neutral-50 transition-colors cursor-pointer"
                          >
                            {showPassword ? 'Hide' : 'Show'}
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs pt-0.5">
                        <label className="inline-flex items-center gap-2 text-neutral-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="accent-black rounded cursor-pointer"
                          />
                          <span>Remember me</span>
                        </label>
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full bg-[#111111] hover:bg-neutral-800 text-white font-semibold py-3.5 rounded-xl text-sm transition-colors disabled:bg-neutral-400 cursor-pointer"
                      >
                        {isSubmitting ? 'Signing in...' : 'Log in'}
                      </button>

                      <div className="pt-3 border-t border-neutral-100 text-center text-xs text-neutral-600">
                        New to Skin of Korea?{' '}
                        <button
                          type="button"
                          onClick={() => {
                            setRegisteredMode('register');
                            setFormError(null);
                          }}
                          className="font-semibold text-[#111111] underline hover:text-amber-800 cursor-pointer"
                        >
                          Create an account
                        </button>
                      </div>
                    </form>
                  ) : (
                    <form onSubmit={handleRegisterSubmit} className="space-y-4">
                      <div className="text-center mb-2">
                        <h1 className="text-2xl font-sans font-semibold text-[#111111]">
                          Create your account
                        </h1>
                        <p className="text-xs text-neutral-500 mt-1">
                          Save your details for faster UK checkout & order tracking
                        </p>
                      </div>

                      {formError && (
                        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                          {formError}
                        </div>
                      )}

                      <div>
                        <label
                          htmlFor="checkout-register-name"
                          className="block text-xs font-semibold text-neutral-800 mb-1.5"
                        >
                          Full name<span className="text-red-500">*</span>
                        </label>
                        <input
                          id="checkout-register-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your full name"
                          required
                          className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-sm bg-white focus:outline-none focus:border-black transition-colors"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="checkout-register-email"
                          className="block text-xs font-semibold text-neutral-800 mb-1.5"
                        >
                          Email address<span className="text-red-500">*</span>
                        </label>
                        <input
                          id="checkout-register-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="email@address.com"
                          required
                          className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-sm bg-white focus:outline-none focus:border-black transition-colors"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="checkout-register-password"
                          className="block text-xs font-semibold text-neutral-800 mb-1.5"
                        >
                          Password<span className="text-red-500">*</span>
                        </label>
                        <div className="flex border border-neutral-300 rounded-lg overflow-hidden focus-within:border-black transition-colors bg-white">
                          <input
                            id="checkout-register-password"
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="At least 6 characters"
                            minLength={6}
                            required
                            className="flex-1 px-3.5 py-2.5 text-sm bg-transparent focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="px-3.5 text-xs font-medium text-neutral-700 border-l border-neutral-200 hover:bg-neutral-50 transition-colors cursor-pointer"
                          >
                            {showPassword ? 'Hide' : 'Show'}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="checkout-register-confirm"
                          className="block text-xs font-semibold text-neutral-800 mb-1.5"
                        >
                          Confirm password<span className="text-red-500">*</span>
                        </label>
                        <input
                          id="checkout-register-confirm"
                          type={showPassword ? 'text' : 'password'}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Re-enter your password"
                          minLength={6}
                          required
                          className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-sm bg-white focus:outline-none focus:border-black transition-colors"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full bg-[#111111] hover:bg-neutral-800 text-white font-semibold py-3.5 rounded-xl text-sm transition-colors disabled:bg-neutral-400 cursor-pointer"
                      >
                        {isSubmitting ? 'Creating account...' : 'Create Account & Continue'}
                      </button>

                      <div className="pt-3 border-t border-neutral-100 text-center text-xs text-neutral-600">
                        Already have an account?{' '}
                        <button
                          type="button"
                          onClick={() => {
                            setRegisteredMode('login');
                            setFormError(null);
                          }}
                          className="font-semibold text-[#111111] underline hover:text-amber-800 cursor-pointer"
                        >
                          Sign in
                        </button>
                      </div>
                    </form>
                  )
                ) : (
                  <div className="space-y-5 text-center py-2">
                    <div>
                      <h1 className="text-2xl font-sans font-semibold text-[#111111]">
                        Checkout as guest
                      </h1>
                      <p className="text-xs text-neutral-600 mt-2 leading-relaxed">
                        No account required. Enter your UK delivery address on the next step — we'll email your order confirmation and receipt straight away.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate('/shipping')}
                      className="w-full bg-[#111111] hover:bg-neutral-800 text-white font-semibold py-3.5 px-4 rounded-xl text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Continue as Guest</span>
                      <FaArrowRight className="text-xs" />
                    </button>

                    <div className="pt-3 border-t border-neutral-100 text-xs text-neutral-600">
                      Want to save your details for next time?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('registered');
                          setRegisteredMode('register');
                          setFormError(null);
                        }}
                        className="font-semibold text-[#111111] underline hover:text-amber-800 cursor-pointer"
                      >
                        Create an account
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-neutral-400">
          <FaShieldHalved /> 256-Bit Encrypted Checkout · Skin of Korea
        </div>
      </div>
    </div>
  );
};

export default CheckoutAuth;
