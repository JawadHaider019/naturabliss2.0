import axios from "axios"
import { useState, useContext, useEffect } from "react"
import { ShopContext } from "../context/ShopContext"
import { toast } from "react-toastify"
import { useNavigate } from "react-router-dom"
import SEO from "../components/SEO"

const Login = () => {
  const [mode, setMode] = useState('login')
  const { token, setToken, setUser, backendUrl } = useContext(ShopContext)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    otp: '',
    newPassword: ''
  })
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [canResendOtp, setCanResendOtp] = useState(true)
  const [resendTimer, setResendTimer] = useState(0)
  const navigate = useNavigate()

  // Empty cart logic: If user is already logged in, redirect to home
  useEffect(() => {
    if (token) {
      navigate('/')
    }
  }, [token, navigate])

  // Early return if user is already logged in
  if (token) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center">
        <div className="text-center">
          <div className="text-lg">You are already logged in. Redirecting...</div>
        </div>
      </div>
    );
  }

  const isSignUp = mode === 'signup'
  const isForgotPassword = mode === 'forgot-password'
  const isResetPassword = mode === 'reset-password'
  const isLogin = mode === 'login'

  // Email validation regex
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  // Normalize email to lowercase
  const normalizeEmail = (email) => {
    return email.toLowerCase().trim()
  }

  // Handle input changes
  const handleInputChange = (field, value) => {
    if (field === 'email') {
      setFormData(prev => ({ ...prev, [field]: value }))
    } else {
      setFormData(prev => ({ ...prev, [field]: value }))
    }
  }

  // Get normalized email for API calls
  const getNormalizedEmail = () => {
    return normalizeEmail(formData.email)
  }

  // Resend OTP function
  const handleResendOtp = async () => {
    if (!canResendOtp) return

    try {
      setIsLoading(true)
      const response = await axios.post(`${backendUrl}/api/user/resend-otp`, {
        email: getNormalizedEmail()
      })
      
      if (response.data.success) {
        toast.success("New OTP sent to your email")
        setCanResendOtp(false)
        setResendTimer(60)
        
        const timer = setInterval(() => {
          setResendTimer(prev => {
            if (prev <= 1) {
              clearInterval(timer)
              setCanResendOtp(true)
              return 0
            }
            return prev - 1
          })
        }, 1000)
      } else {
        toast.error(response.data.message)
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to resend OTP")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    
    if (!validateEmail(formData.email)) {
      toast.error("Please enter a valid email address")
      return
    }

    if (isSignUp && formData.password !== formData.confirmPassword) {
      toast.error("Passwords don't match")
      return
    }

    if (isSignUp && formData.password.length < 8) {
      toast.error("Password must be at least 8 characters long")
      return
    }

    if (isResetPassword && formData.newPassword.length < 8) {
      toast.error("Password must be at least 8 characters long")
      return
    }

    if (isResetPassword && formData.otp.length !== 6) {
      toast.error("Please enter a valid 6-digit OTP")
      return
    }

    setIsLoading(true)

    try {
      const normalizedEmail = getNormalizedEmail()

      if (isSignUp) {
        const response = await axios.post(`${backendUrl}/api/user/register`, {
          name: formData.name,
          email: normalizedEmail,
          password: formData.password
        })
        
        if (response.data.success) {
          setToken(response.data.token)
          localStorage.setItem('token', response.data.token)
          
          setUser({
            _id: response.data.user?._id,
            name: response.data.user?.name || formData.name,
            email: normalizedEmail,
            isLoggedIn: true
          })
          
          toast.success("Account created successfully")
          navigate("/")
        } else {
          toast.error(response.data.message)
        }
      } else if (isLogin) {
        const response = await axios.post(`${backendUrl}/api/user/login`, {
          email: normalizedEmail,
          password: formData.password
        })
        
        if (response.data.success) {
          setToken(response.data.token)
          localStorage.setItem('token', response.data.token)
          
          setUser({
            _id: response.data.user?._id,
            name: response.data.user?.name || 'User',
            email: normalizedEmail,
            isLoggedIn: true
          })
          
          toast.success("Logged in successfully")
          navigate("/")
        } else {
          toast.error(response.data.message)
        }
      } else if (isForgotPassword) {
        const response = await axios.post(`${backendUrl}/api/user/forgot-password`, {
          email: normalizedEmail
        })
        
        if (response.data.success) {
          toast.success("OTP sent to your email")
          setMode('reset-password')
          setCanResendOtp(false)
          setResendTimer(60)
          
          const timer = setInterval(() => {
            setResendTimer(prev => {
              if (prev <= 1) {
                clearInterval(timer)
                setCanResendOtp(true)
                return 0
              }
              return prev - 1
            })
          }, 1000)
        } else {
          toast.error(response.data.message)
        }
      } else if (isResetPassword) {
        const response = await axios.post(`${backendUrl}/api/user/reset-password`, {
          email: normalizedEmail,
          otp: formData.otp,
          newPassword: formData.newPassword
        })
        
        if (response.data.success) {
          toast.success("Password reset successfully")
          setMode('login')
          setFormData(prev => ({ ...prev, email: '', otp: '', newPassword: '' }))
          setCanResendOtp(true)
          setResendTimer(0)
        } else {
          toast.error(response.data.message)
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const toggleMode = () => {
    setMode(current => current === 'login' ? 'signup' : 'login')
    setFormData({ name: '', email: '', password: '', confirmPassword: '', otp: '', newPassword: '' })
    setCanResendOtp(true)
    setResendTimer(0)
  }

  const handleForgotPassword = () => {
    setMode('forgot-password')
    setFormData(prev => ({ ...prev, password: '', confirmPassword: '' }))
  }

  const handleBackToLogin = () => {
    setMode('login')
    setFormData(prev => ({ ...prev, otp: '', newPassword: '' }))
    setCanResendOtp(true)
    setResendTimer(0)
  }

  const getDisplayText = () => {
    switch (mode) {
      case 'signup': return 'Sign Up'
      case 'forgot-password': return 'Forgot Password'
      case 'reset-password': return 'Reset Password'
      default: return 'Login'
    }
  }

  const getSubmitButtonText = () => {
    if (isLoading) return 'Loading...'
    switch (mode) {
      case 'signup': return 'Sign Up'
      case 'forgot-password': return 'Send OTP'
      case 'reset-password': return 'Reset Password'
      default: return 'Sign In'
    }
  }

  return (
    <div className="w-full bg-white border-t border-gray-100 py-14 sm:py-20 px-4">
      <SEO title="Login | Natura Bliss" noindex />
      <form onSubmit={handleSubmit} className="m-auto flex w-full max-w-md flex-col items-center gap-4 rounded-2xl border border-[#E8EFE2] bg-[#F5F8F2]/60 p-7 sm:p-9 text-[#17220E]">
        <div className="mb-2 text-center">
          <span className="inline-block rounded-full bg-white border border-[#D2DEC5] px-3 py-0.5 text-[11px] font-semibold uppercase tracking-widest text-[#3b5327] mb-3">
            Natura Bliss Account
          </span>
          <h1 className="prata-regular text-3xl text-[#17220E]">{getDisplayText()}</h1>
        </div>

        {/* Name field for signup */}
        {isSignUp && (
          <input
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            type="text"
            className="w-full rounded-xl border border-[#E8EFE2] bg-white px-4 py-3 text-sm focus:outline-none focus:border-[#587a3b]"
            placeholder="Name"
            required
            disabled={isLoading}
          />
        )}

        {/* Email field for all modes */}
        <input
          value={formData.email}
          onChange={(e) => handleInputChange('email', e.target.value)}
          type="email"
          className="w-full rounded-xl border border-[#E8EFE2] bg-white px-4 py-3 text-sm focus:outline-none focus:border-[#587a3b]"
          placeholder="Email"
          required
          disabled={isLoading || isResetPassword}
        />

        {/* Password fields for login and signup */}
        {(isLogin || isSignUp) && (
          <div className="relative w-full">
            <input
              value={formData.password}
              onChange={(e) => handleInputChange('password', e.target.value)}
              type={showPassword ? "text" : "password"}
              className="w-full rounded-xl border border-[#E8EFE2] bg-white px-4 py-3 pr-14 text-sm focus:outline-none focus:border-[#587a3b]"
              placeholder="Password"
              required
              disabled={isLoading}
              minLength={8}
            />
            <button
              type="button"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#3b5327] hover:text-[#17220E] disabled:opacity-50 cursor-pointer"
              onClick={() => setShowPassword(!showPassword)}
              disabled={isLoading}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        )}

        {/* Confirm password for signup */}
        {isSignUp && (
          <div className="relative w-full">
            <input
              value={formData.confirmPassword}
              onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
              type={showConfirmPassword ? "text" : "password"}
              className="w-full rounded-xl border border-[#E8EFE2] bg-white px-4 py-3 pr-14 text-sm focus:outline-none focus:border-[#587a3b]"
              placeholder="Confirm Password"
              required
              disabled={isLoading}
              minLength={8}
            />
            <button
              type="button"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#3b5327] hover:text-[#17220E] disabled:opacity-50 cursor-pointer"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              disabled={isLoading}
            >
              {showConfirmPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        )}

        {/* OTP field for reset password */}
        {isResetPassword && (
          <div className="w-full">
            <input
              value={formData.otp}
              onChange={(e) => handleInputChange('otp', e.target.value.replace(/\D/g, '').slice(0, 6))}
              type="text"
              className="w-full rounded-xl border border-[#E8EFE2] bg-white px-4 py-3 text-center text-lg tracking-widest focus:outline-none focus:border-[#587a3b]"
              placeholder="Enter 6-digit OTP"
              required
              disabled={isLoading}
              maxLength={6}
              pattern="\d{6}"
            />
            <div className="mt-2 text-center">
              <button 
                type="button" 
                onClick={handleResendOtp}
                className={`text-xs font-medium ${canResendOtp ? 'text-[#3b5327] hover:underline' : 'text-gray-400'} disabled:opacity-50 cursor-pointer`}
                disabled={!canResendOtp || isLoading}
              >
                {canResendOtp ? "Didn't receive OTP? Resend" : `Resend OTP in ${resendTimer}s`}
              </button>
            </div>
          </div>
        )}

        {/* New password field for reset password */}
        {isResetPassword && (
          <div className="relative w-full">
            <input
              value={formData.newPassword}
              onChange={(e) => handleInputChange('newPassword', e.target.value)}
              type={showNewPassword ? "text" : "password"}
              className="w-full rounded-xl border border-[#E8EFE2] bg-white px-4 py-3 pr-14 text-sm focus:outline-none focus:border-[#587a3b]"
              placeholder="New Password"
              required
              disabled={isLoading}
              minLength={8}
            />
            <button
              type="button"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#3b5327] hover:text-[#17220E] disabled:opacity-50 cursor-pointer"
              onClick={() => setShowNewPassword(!showNewPassword)}
              disabled={isLoading}
            >
              {showNewPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex w-full justify-between text-xs sm:text-sm">
          {isLogin ? (
            <button 
              type="button" 
              onClick={handleForgotPassword}
              className="text-gray-600 hover:text-[#3b5327] disabled:opacity-50 cursor-pointer"
              disabled={isLoading}
            >
              Forgot your password?
            </button>
          ) : (isForgotPassword || isResetPassword) && (
            <button 
              type="button" 
              onClick={handleBackToLogin}
              className="text-gray-600 hover:text-[#3b5327] disabled:opacity-50 cursor-pointer"
              disabled={isLoading}
            >
              Back to Login
            </button>
          )}
          
          {(isLogin || isSignUp) && (
            <button 
              type="button" 
              onClick={toggleMode}
              className="font-semibold text-[#3b5327] hover:underline disabled:opacity-50 cursor-pointer"
              disabled={isLoading}
            >
              {isSignUp ? 'Login Here' : 'Create account'}
            </button>
          )}
        </div>

        {/* Submit button */}
        <button 
          type="submit" 
          className="mt-2 w-full rounded-xl bg-[#587a3b] hover:bg-[#486530] py-3.5 text-sm font-semibold uppercase tracking-wider text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-sm"
          disabled={isLoading}
        >
          {getSubmitButtonText()}
        </button>
      </form>
    </div>
  )
}

export default Login