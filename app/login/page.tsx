import type { Metadata } from 'next'
import AuthForm from '@/components/AuthForm'

export const metadata: Metadata = {
  title: 'Log in',
  description: 'Log in to your Task Manager workspace and continue organizing your day.',
}

export default function LoginPage() { return <AuthForm mode="login" /> }
