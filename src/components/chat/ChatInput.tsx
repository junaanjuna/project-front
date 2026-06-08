'use client'
// src/components/chat/ChatInput.tsx
import { useState, useRef, useEffect } from 'react'
import { Send, Mic, Image as ImageIcon, X, Square } from 'lucide-react'

interface Props {
  onSend: (text: string, audio?: string) => void
  onImageUpload: (img: string | null) => void
  uploadedImg: string | null
  disabled?: boolean
}

export const ChatInput = ({ onSend, onImageUpload, uploadedImg, disabled }: Props) => {
  const [text, setText] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])

  const handleSend = () => {
    if ((text.trim() || uploadedImg) && !disabled) {
      onSend(text, undefined)
      setText('')
    }
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data)
      }

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' })
        const reader = new FileReader()
        reader.readAsDataURL(audioBlob)
        reader.onloadend = () => {
          const base64Audio = reader.result as string
          // Ovozli xabarni yuboramiz
          onSend('', base64Audio)
        }
      }

      mediaRecorder.start()
      setIsRecording(true)
    } catch (err) {
      console.error('Mikrofonga ruxsat berilmadi', err)
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop())
    }
  }

  return (
    <div className="p-4 bg-white border-t border-[rgba(74,144,217,0.12)]">
      {uploadedImg && (
        <div className="mb-3 relative inline-block">
          <img src={uploadedImg} alt="upload" className="w-20 h-20 object-cover rounded-lg border border-[#4A90D9]" />
          <button
            onClick={() => onImageUpload(null)}
            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div className="flex items-center gap-2">
        <button
          onClick={() => {
            const input = document.createElement('input')
            input.type = 'file'
            input.accept = 'image/*'
            input.onchange = (e) => {
              const file = (e.target as HTMLInputElement).files?.[0]
              if (file) {
                const reader = new FileReader()
                reader.onload = (ev) => onImageUpload(ev.target?.result as string)
                reader.readAsDataURL(file)
              }
            }
            input.click()
          }}
          className="p-3 text-[#4A90D9] hover:bg-[#F0F7FF] rounded-xl transition-colors"
        >
          <ImageIcon size={24} />
        </button>

        <div className="flex-1 relative flex items-center">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder={isRecording ? "Ovoz yozilmoqda..." : "Savol bering..."}
            className="w-full bg-[#F5F8FF] border-none rounded-2xl py-3.5 pl-4 pr-12 text-[15px] focus:ring-2 focus:ring-[#4A90D9] placeholder-[#A0AABF]"
            disabled={disabled || isRecording}
          />
        </div>

        <button
          onClick={isRecording ? stopRecording : startRecording}
          className={`p-3 rounded-xl transition-all ${isRecording ? 'bg-red-100 text-red-500 animate-pulse' : 'text-[#4A90D9] hover:bg-[#F0F7FF]'}`}
        >
          {isRecording ? <Square size={24} /> : <Mic size={24} />}
        </button>

        <button
          onClick={handleSend}
          disabled={(!text.trim() && !uploadedImg) || disabled || isRecording}
          className="p-3.5 bg-[#4A90D9] text-white rounded-xl shadow-[0_4px_12px_rgba(74,144,217,0.3)] disabled:opacity-50 disabled:shadow-none hover:bg-[#3A80C9] transition-all"
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  )
}
