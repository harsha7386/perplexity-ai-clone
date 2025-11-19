'use client'

import { useState, useEffect } from 'react'
import { ExternalLink, Globe } from 'lucide-react'
import { LoadingDots } from './LoadingDots'

interface Message {
  id: string
  type: 'user' | 'assistant'
  content: string
  sources?: Array<{
    title: string
    url: string
    status: 'crawling' | 'completed'
  }>
  isStreaming?: boolean
  plan?: string[]
}

interface StreamingMessageProps {
  message: Message
}

export function StreamingMessage({ message }: StreamingMessageProps) {
  const [displayedText, setDisplayedText] = useState('')
  const [currentPlanIndex, setCurrentPlanIndex] = useState(0)
  const [showSources, setShowSources] = useState(false)

  useEffect(() => {
    if (message.content && !message.isStreaming) {
      // Simulate typing effect for completed messages
      let index = 0
      const text = message.content
      setDisplayedText('')
      
      const timer = setInterval(() => {
        if (index < text.length) {
          setDisplayedText(text.slice(0, index + 1))
          index++
        } else {
          clearInterval(timer)
          setShowSources(true)
        }
      }, 20)

      return () => clearInterval(timer)
    } else if (message.isStreaming) {
      setDisplayedText(message.content)
    }
  }, [message.content, message.isStreaming])

  useEffect(() => {
    if (message.plan && message.plan.length > 0) {
      const timer = setInterval(() => {
        setCurrentPlanIndex(prev => 
          prev < message.plan!.length - 1 ? prev + 1 : prev
        )
      }, 1500)

      return () => clearInterval(timer)
    }
  }, [message.plan])

  const getCurrentPlanText = () => {
    if (!message.plan || message.plan.length === 0) return 'Thinking...'
    return message.plan[currentPlanIndex] || message.plan[message.plan.length - 1]
  }

  return (
    <div className="flex justify-start">
      <div className="max-w-4xl w-full">
        {/* Avatar */}
        <div className="flex items-start space-x-4">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
            <Globe className="w-5 h-5 text-white" />
          </div>
          
          <div className="flex-1 min-w-0">
            {/* Plan/Loading State */}
            {message.isStreaming && !message.content && (
              <div className="mb-4">
                <div className="flex items-center space-x-2 text-blue-600 mb-2">
                  <LoadingDots />
                  <span className="text-sm font-medium animate-pulse">
                    {getCurrentPlanText()}
                  </span>
                </div>
                
                {/* Sources being crawled */}
                {message.sources && message.sources.length > 0 && (
                  <div className="space-y-2">
                    {message.sources.map((source, index) => (
                      <div key={index} className="flex items-center space-x-2 text-sm text-gray-600">
                        <div className={`w-2 h-2 rounded-full ${
                          source.status === 'crawling' ? 'bg-yellow-400 animate-pulse' : 'bg-green-400'
                        }`} />
                        <span className="truncate">{source.title}</span>
                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Answer Content */}
            {displayedText && (
              <div className="prose prose-lg max-w-none">
                <div className="text-gray-900 leading-relaxed whitespace-pre-wrap">
                  {displayedText}
                  {message.isStreaming && (
                    <span className="inline-block w-2 h-5 bg-blue-600 ml-1 animate-pulse" />
                  )}
                </div>
              </div>
            )}

            {/* Sources */}
            {showSources && message.sources && message.sources.length > 0 && (
              <div className="mt-6 animate-fade-in">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">Sources</h4>
                <div className="grid gap-3">
                  {message.sources.map((source, index) => (
                    <a
                      key={index}
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors group"
                    >
                      <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Globe className="w-4 h-4 text-gray-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate group-hover:text-blue-600">
                          {source.title}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {new URL(source.url).hostname}
                        </p>
                      </div>
                      <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-blue-600 flex-shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}