import { useState } from 'react'
import { backendUrl } from '../App'
import axios from 'axios'
import { toast } from 'react-toastify'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEnvelope, faLock, faLeaf } from '@fortawesome/free-solid-svg-icons'
import { useAuth } from '../context/AuthContext'

const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const { login, token } = useAuth()

  if (token) {
    return null;
  }

  const onSubmitHandler = async (e) => {
    try {
      e.preventDefault()
      setLoading(true)

      const response = await axios.post(backendUrl + '/api/user/admin', { email, password })

      if (response.data.success) {
        login(response.data.token, response.data.admin)
        toast.success('Login successful!')
      } else {
        toast.error(response.data.message)
      }
    } catch (error) {
      console.error('Login error:', error)
      toast.error(error.response?.data?.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F9F5] py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#587a3b]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-[#587a3b]/10 blur-3xl" />

      <div className="max-w-md w-full space-y-7 bg-white p-8 sm:p-10 rounded-2xl shadow-sm border border-[#E8EFE2] relative z-10">
        <div className="text-center">
          <div className="mx-auto h-14 w-14 bg-[#17220E] rounded-2xl flex items-center justify-center mb-4 shadow-sm">
            <FontAwesomeIcon icon={faLeaf} className="text-[#9BB783] text-2xl" />
          </div>
          <span className="inline-block rounded-full bg-[#F5F8F2] border border-[#D2DEC5] px-3 py-0.5 text-[11px] font-semibold uppercase tracking-widest text-[#3b5327] mb-2">
            Natura Bliss
          </span>
          <h2 className="prata-regular text-3xl text-[#17220E]">Admin Console</h2>
          <p className="mt-1.5 text-sm text-gray-500">Sign in to manage products, orders &amp; storefront</p>
        </div>

        <form className="space-y-5" onSubmit={onSubmitHandler}>
          <div>
            <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-[#3b5327] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <FontAwesomeIcon icon={faEnvelope} className="h-4 w-4 text-[#587a3b]/70" />
              </div>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="block w-full pl-10 pr-3 py-3 border border-[#E8EFE2] bg-[#F5F8F2]/40 placeholder-gray-400 text-[#17220E] text-sm rounded-xl focus:outline-none focus:border-[#587a3b] transition-colors"
                placeholder="admin@naturabliss.pk"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wider text-[#3b5327] mb-1.5">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <FontAwesomeIcon icon={faLock} className="h-4 w-4 text-[#587a3b]/70" />
              </div>
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                className="block w-full pl-10 pr-10 py-3 border border-[#E8EFE2] bg-[#F5F8F2]/40 placeholder-gray-400 text-[#17220E] text-sm rounded-xl focus:outline-none focus:border-[#587a3b] transition-colors"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-xs font-semibold text-[#3b5327] hover:text-[#17220E] cursor-pointer"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center items-center py-3.5 px-4 text-sm font-semibold uppercase tracking-wider rounded-xl text-white bg-[#587a3b] hover:bg-[#486530] focus:outline-none transition-colors disabled:opacity-60 disabled:cursor-not-allowed shadow-sm cursor-pointer"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>

          <p className="text-center text-xs text-gray-400">
            Protected administrative workspace
          </p>
        </form>
      </div>
    </div>
  )
}

export default Login
