import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { LockKeyhole, Eye, EyeOff, ArrowRight } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function ResetPassword() {
  const { user, loading, isPasswordRecovery, clearPasswordRecovery } = useAuth()
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  if (loading) return <div className="auth-page"><div className="auth-card"><p>Verifying your recovery link…</p></div></div>
  if (!user || !isPasswordRecovery) return <Navigate to="/login" replace state={{ passwordResetUnavailable: true }} />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (password.length < 8) {
      setError('Choose a password with at least 8 characters.')
      return
    }
    if (password !== confirmation) {
      setError('The passwords do not match. Please check and try again.')
      return
    }
    setSubmitting(true)
    const { error: updateError } = await supabase.auth.updateUser({ password })
    setPassword('')
    setConfirmation('')
    if (updateError) {
      setError(updateError.message || 'Your password could not be updated. Please request a new recovery email.')
      setSubmitting(false)
      return
    }
    clearPasswordRecovery()
    await supabase.auth.signOut({ scope: 'local' })
    navigate('/login', { replace: true, state: { passwordResetComplete: true } })
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">NILE <span>ANALYTICS LABS</span></div>
        <h1>Set a new password.</h1>
        <p className="auth-description">Your recovery link is verified. Choose a new password to secure your account. You will be asked to sign in again when it is updated.</p>
        {error && <div className="auth-message auth-error" role="alert">{error}</div>}
        <form onSubmit={handleSubmit} autoComplete="off">
          <label>New password<div className="input-icon password-input-wrap"><LockKeyhole /><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} minLength={8} required placeholder="At least 8 characters" /><button className="password-visibility-btn" type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
          <label>Confirm new password<div className="input-icon password-input-wrap"><LockKeyhole /><input type={showConfirmation ? 'text' : 'password'} autoComplete="new-password" value={confirmation} onChange={event => setConfirmation(event.target.value)} minLength={8} required placeholder="Enter the new password again" /><button className="password-visibility-btn" type="button" onClick={() => setShowConfirmation(value => !value)} aria-label={showConfirmation ? 'Hide confirmation' : 'Show confirmation'}>{showConfirmation ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
          <div className="auth-actions"><button className="btn btn-primary full" type="submit" disabled={submitting}>{submitting ? 'Updating password…' : 'Update password'} <ArrowRight size={18} /></button></div>
        </form>
        <p className="auth-bottom">Need to start again? <Link to="/forgot-password">Request another recovery email</Link></p>
      </div>
    </div>
  )
}
