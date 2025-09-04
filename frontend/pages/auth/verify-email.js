import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/layout/Layout';
import axios from 'axios';
import Link from 'next/link';

const VerifyEmail = () => {
  const router = useRouter();
  const { email, token } = router.query;
  const [status, setStatus] = useState('pending'); // pending, success, error
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Handle verification token if present in URL
  useEffect(() => {
    if (token && email) {
      verifyToken();
    }
  }, [token, email]);

  // Countdown for resend cooldown
  useEffect(() => {
    let interval;
    if (resendCooldown > 0) {
      interval = setInterval(() => {
        setResendCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendCooldown]);

  const verifyToken = async () => {
    setLoading(true);
    try {
      const response = await axios.post('/api/auth/verify-email', { email, token });
      setStatus('success');
      setMessage(response.data.message || 'Email verified successfully!');
      
      // Redirect to login after 3 seconds
      setTimeout(() => {
        router.push('/auth/login');
      }, 3000);
    } catch (err) {
      setStatus('error');
      setMessage(err.response?.data?.message || 'Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (resendCooldown > 0) return;
    
    setLoading(true);
    try {
      await axios.post('/api/auth/resend-verification', { email });
      setMessage('Verification email has been resent. Please check your inbox.');
      setResendCooldown(60); // 60 seconds cooldown
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to resend verification email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Verify Email - StudentNet" description="Verify your email address to activate your StudentNet account">
      <div className="max-w-md mx-auto">
        <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-8 shadow-xl text-center">
          {token ? (
            // Verification process
            <>
              {loading ? (
                <div className="flex flex-col items-center">
                  <svg className="animate-spin h-12 w-12 text-primary-500 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <p className="text-white text-lg">Verifying your email...</p>
                </div>
              ) : status === 'success' ? (
                <div>
                  <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-2">Email Verified!</h2>
                  <p className="text-slate-300 mb-6">{message}</p>
                  <p className="text-slate-400">Redirecting to login page...</p>
                </div>
              ) : (
                <div>
                  <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-2">Verification Failed</h2>
                  <p className="text-slate-300 mb-6">{message}</p>
                  <div className="flex flex-col space-y-4">
                    <button
                      onClick={handleResendVerification}
                      disabled={loading || resendCooldown > 0}
                      className="btn-secondary py-2 px-4 rounded-lg w-full"
                    >
                      {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Verification Email'}
                    </button>
                    <Link href="/auth/login" className="btn-primary py-2 px-4 rounded-lg w-full">
                      Back to Login
                    </Link>
                  </div>
                </div>
              )}
            </>
          ) : (
            // Initial verification page (no token)
            <>
              <div className="w-16 h-16 bg-primary-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Verify Your Email</h2>
              <p className="text-slate-300 mb-6">
                We've sent a verification email to <span className="text-white font-medium">{email}</span>. 
                Please check your inbox and click the verification link to activate your account.
              </p>
              {message && (
                <div className="bg-blue-500/20 border border-blue-500 text-blue-200 px-4 py-3 rounded-lg mb-6">
                  {message}
                </div>
              )}
              <div className="flex flex-col space-y-4">
                <button
                  onClick={handleResendVerification}
                  disabled={loading || resendCooldown > 0}
                  className="btn-secondary py-2 px-4 rounded-lg w-full"
                >
                  {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Verification Email'}
                </button>
                <Link href="/auth/login" className="btn-primary py-2 px-4 rounded-lg w-full">
                  Back to Login
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default VerifyEmail;