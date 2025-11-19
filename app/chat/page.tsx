'use client'

import { useState, useEffect, useRef } from 'react'
import { useSearchParams } from 'next/navigation'
import { ChatInterface } from '@/components/ChatInterface'

export default function ChatPage() {
  const searchParams = useSearchParams()
  const initialQuery = searchParams.get('q') || ''

  return <ChatInterface initialQuery={initialQuery} />
}