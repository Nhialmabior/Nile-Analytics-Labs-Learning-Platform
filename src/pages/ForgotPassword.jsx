import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, ArrowRight } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    const redirectTo = window.location.origin + import.meta.env.BASE_URL
    const { error: requestError } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo })
    if (requestError) {
      setError(requestError.message || 'We could not send the recovery email. Please try again later.')
    } else {
      setSent(true)
    }
    setSubmitting(false)
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">NILE <span>ANALYTICS LABS</span></div>
        <h1>Reset your password.</h1>
        <p className="auth-description">Enter the email address registered to your LMS account. We will send a secure link to choose a new password.</p>
        {error && <div className="auth-message auth-error" role="alert">{error}</div>}
        {sent ? <div className="auth-message auth-success" role="status">If an account is registered with that email, a recovery link will be sent. Check your inbox and spam folder.</div> : <form onSubmit={handleSubmit} autoComplete="off">
          <label>Account email<div className="input-icon"><Mail /><input type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required placeholder="name@example.com" /></div></label>
          <div className="auth-actions"><button className="btn btn-primary full" type="submit" disabled={submitting}>{submitting ? 'Sending recovery link…' : 'Send recovery link'} <ArrowRight size={18} /></button></div>
        </form>}
        <p className="auth-bottom"><Link to="/login">Return to sign in</Link></p>
      </div>
    </div>
  )
}
