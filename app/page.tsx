'use client'

import { useState, useRef, useEffect } from 'react'
import Image from 'next/image'
import { PROGRAMS, ProgramKey } from '@/lib/programs'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

export default function UploadPage() {
  const [program, setProgram] = useState<ProgramKey>('morning-rounds')
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [youtubeUrl, setYoutubeUrl] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  const currentProgram = PROGRAMS.find((p) => p.key === program)!

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  function handleProgramChange(newProgram: ProgramKey) {
    setProgram(newProgram)
    setMessages([])
    setYoutubeUrl(null)
    setInput('')
  }

  async function sendMessage(text: string) {
    if (!text.trim() || loading) return

    const newMessages: Message[] = [
      ...messages,
      { role: 'user', content: text },
    ]
    setMessages(newMessages)
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ program, messages: newMessages }),
      })

      if (!res.ok) throw new Error('Request failed')

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let assistantText = ''

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: '' },
      ])

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        assistantText += decoder.decode(value, { stream: true })

        setMessages((prev) => {
          const updated = [...prev]
          updated[updated.length - 1] = {
            role: 'assistant',
            content: assistantText,
          }
          return updated
        })

        const ytMatch = assistantText.match(
          /https:\/\/www\.youtube\.com\/watch\?v=[\w-]+/
        )
        if (ytMatch) setYoutubeUrl(ytMatch[0])
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Something went wrong. Please try again.',
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <header
        className="flex items-center gap-3 px-6 py-4 border-b"
        style={{ background: '#fff', borderColor: 'var(--border)' }}
      >
        <Image src="/upbuild-logo.svg" alt="Upbuild" width={100} height={28} />
        <span
          className="text-lg font-semibold ml-2"
          style={{ color: 'var(--text-primary)' }}
        >
          Video Upload
        </span>
      </header>

      {/* Program Selector */}
      <div
        className="px-6 py-3 border-b flex items-center gap-3"
        style={{ background: '#fff', borderColor: 'var(--border)' }}
      >
        <label
          className="text-sm font-medium"
          style={{ color: 'var(--text-secondary)' }}
        >
          Program
        </label>
        <select
          value={program}
          onChange={(e) => handleProgramChange(e.target.value as ProgramKey)}
          className="border rounded-md px-3 py-1.5 text-sm font-medium focus:outline-none focus:ring-2"
          style={{
            borderColor: 'var(--border)',
            color: 'var(--text-primary)',
            background: '#fff',
          }}
        >
          {PROGRAMS.map((p) => (
            <option key={p.key} value={p.key}>
              {p.displayName}
            </option>
          ))}
        </select>
      </div>

      {/* Chat Window */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 max-w-3xl w-full mx-auto">
        {messages.length === 0 && (
          <p
            className="text-sm text-center mt-8"
            style={{ color: 'var(--text-secondary)' }}
          >
            Paste a Zoom link, Google Drive link, or file path to get started.
          </p>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className="max-w-xl rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap"
              style={
                msg.role === 'user'
                  ? { background: 'var(--brand-green)', color: '#fff' }
                  : {
                      background: '#fff',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border)',
                    }
              }
            >
              {msg.content || (loading && i === messages.length - 1 ? '...' : '')}
            </div>
          </div>
        ))}

        {/* Result Banner */}
        {youtubeUrl && (
          <div
            className="rounded-xl p-4 text-sm space-y-2 mt-2"
            style={{
              background: 'var(--brand-green-light)',
              border: '1px solid var(--brand-green)',
            }}
          >
            <p className="font-semibold" style={{ color: 'var(--brand-green-dark)' }}>
              ✅ Upload complete!
            </p>
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block underline"
              style={{ color: 'var(--brand-green-dark)' }}
            >
              YouTube Video →
            </a>
            <a
              href={currentProgram.playlistUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block underline"
              style={{ color: 'var(--brand-green-dark)' }}
            >
              View Playlist →
            </a>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input Bar */}
      <div
        className="px-6 py-4 border-t"
        style={{ background: '#fff', borderColor: 'var(--border)' }}
      >
        <div className="max-w-3xl mx-auto flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage(input)}
            placeholder="Paste a link or type a message..."
            disabled={loading}
            className="flex-1 border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 disabled:opacity-50"
            style={{ borderColor: 'var(--border)', color: 'var(--text-primary)' }}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={loading || !input.trim()}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-50 transition-opacity"
            style={{ background: 'var(--brand-green)' }}
          >
            {loading ? '...' : 'Send'}
          </button>
        </div>
      </div>
    </div>
  )
}
