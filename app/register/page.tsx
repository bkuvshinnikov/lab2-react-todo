import type { Metadata } from 'next'
import AuthForm from '@/components/AuthForm'

export const metadata: Metadata = {
  title: 'Create an account',
  description: 'Create a Task Manager account to organize tasks, categories and due dates.',
}

export default function RegisterPage() { return <AuthForm mode="register" /> }
