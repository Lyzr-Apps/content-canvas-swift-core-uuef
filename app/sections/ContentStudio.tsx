'use client'

import React, { useState, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { callAIAgent } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import parseLLMJson from '@/lib/jsonParser'
import {
  FiCopy,
  FiRefreshCw,
  FiSend,
  FiCheck,
  FiAlertCircle,
} from 'react-icons/fi'
import {
  SiLinkedin,
  SiInstagram,
  SiFacebook,
} from 'react-icons/si'
import { FaXTwitter } from 'react-icons/fa6'
import { TbBrandBlogger, TbSparkles, TbBulb } from 'react-icons/tb'

const AGENT_ID = '69a1d4c2836a1f12ace3f5ec'

interface ContentData {
  platform?: string
  content?: string
  character_count?: number
  hashtags?: string[]
  tips?: string[]
}

const PLATFORMS = [
  { id: 'Twitter', label: 'Twitter / X', icon: FaXTwitter },
  { id: 'LinkedIn', label: 'LinkedIn', icon: SiLinkedin },
  { id: 'Instagram', label: 'Instagram', icon: SiInstagram },
  { id: 'Facebook', label: 'Facebook', icon: SiFacebook },
  { id: 'Blog', label: 'Blog Post', icon: TbBrandBlogger },
]

const TONES = ['Professional', 'Casual', 'Bold', 'Witty']

const SAMPLE_CONTENT: ContentData = {
  platform: 'LinkedIn',
  content: "The future of marketing isn't about shouting louder -- it's about listening better.\n\nIn 2025, brands that leverage AI-powered customer insights are seeing 3x higher engagement rates. Here's what the data tells us:\n\n1. Personalization drives 80% of consumer decisions\n2. Video content generates 5x more engagement than static posts\n3. Authenticity beats polish every time\n\nThe brands winning today aren't just creating content -- they're creating conversations.\n\nWhat's your biggest marketing challenge this quarter? Drop it in the comments and let's brainstorm solutions together.",
  character_count: 612,
  hashtags: ['#DigitalMarketing', '#MarketingStrategy', '#AI', '#ContentMarketing', '#BrandGrowth'],
  tips: [
    'Post between 8-10 AM on weekdays for maximum LinkedIn visibility',
    'Use a hook in the first two lines since LinkedIn truncates after 3 lines',
    'Tag relevant industry leaders to boost reach and engagement',
  ],
}

interface ContentStudioProps {
  sampleMode: boolean
  onAgentActive: (id: string | null) => void
}

export default function ContentStudio({ sampleMode, onAgentActive }: ContentStudioProps) {
  const [platform, setPlatform] = useState('Twitter')
  const [topic, setTopic] = useState('')
  const [tone, setTone] = useState('Professional')
  const [loading, setLoading] = useState(false)
  const [contentData, setContentData] = useState<ContentData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)

  const parseAgentResponse = useCallback((result: any): ContentData | null => {
    const rawResult = result?.response?.result
    if (!rawResult) return null
    if (typeof rawResult === 'object' && !Array.isArray(rawResult)) {
      if (rawResult.platform || rawResult.content) return rawResult
    }
    const parsed = parseLLMJson(rawResult)
    if (parsed && typeof parsed === 'object' && !parsed.error) return parsed
    if (result?.response?.message) {
      const fromMessage = parseLLMJson(result.response.message)
      if (fromMessage && typeof fromMessage === 'object' && !fromMessage.error) return fromMessage
    }
    if (result?.raw_response) {
      const fromRaw = parseLLMJson(result.raw_response)
      if (fromRaw && typeof fromRaw === 'object' && !fromRaw.error) return fromRaw
    }
    return rawResult
  }, [])

  const handleGenerate = useCallback(async () => {
    if (!topic.trim()) {
      setError('Please enter a topic or brief.')
      return
    }
    setLoading(true)
    setError(null)
    setContentData(null)
    setStatusMsg(null)
    onAgentActive(AGENT_ID)

    try {
      const message = `Write a ${tone.toLowerCase()} ${platform} post about: ${topic.trim()}`
      const result = await callAIAgent(message, AGENT_ID)
      if (result.success) {
        const data = parseAgentResponse(result)
        if (data) {
          setContentData(data)
          setStatusMsg('Content generated successfully')
          setTimeout(() => setStatusMsg(null), 3000)
        } else {
          setError('Could not parse agent response. Please try again.')
        }
      } else {
        setError(result.error || 'Failed to generate content. Please try again.')
      }
    } catch (err) {
      setError('Network error. Please check your connection and try again.')
    } finally {
      setLoading(false)
      onAgentActive(null)
    }
  }, [topic, tone, platform, onAgentActive, parseAgentResponse])

  const handleCopy = useCallback(async (text: string) => {
    const success = await copyToClipboard(text)
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }, [])

  const displayData = sampleMode && !contentData ? SAMPLE_CONTENT : contentData
  const displayPlatform = displayData?.platform || platform

  const platformIcon = PLATFORMS.find(p => p.id === displayPlatform)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Left: Input Panel */}
      <div className="space-y-5">
        <Card className="border-border/60" style={{ background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.18)' }}>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold tracking-tight flex items-center gap-2">
              <TbSparkles className="h-4 w-4 text-[hsl(213,32%,52%)]" />
              Create Content
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Platform Selector */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80">Platform</label>
              <div className="flex flex-wrap gap-2">
                {PLATFORMS.map((p) => {
                  const Icon = p.icon
                  const isActive = platform === p.id
                  return (
                    <button
                      key={p.id}
                      onClick={() => setPlatform(p.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${isActive ? 'bg-[hsl(213,32%,52%)] text-white shadow-md shadow-[hsl(213,32%,52%)]/20' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {p.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Topic Input */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80">Topic / Brief</label>
              <Textarea
                placeholder="Describe what you want to write about... e.g., 'AI trends in digital marketing for 2025'"
                value={sampleMode && !topic ? 'AI trends in digital marketing for 2025' : topic}
                onChange={(e) => setTopic(e.target.value)}
                rows={4}
                className="resize-none bg-background/50 border-border/60"
              />
            </div>

            {/* Tone Selector */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80">Tone</label>
              <div className="flex flex-wrap gap-2">
                {TONES.map((t) => {
                  const isActive = tone === t
                  return (
                    <button
                      key={t}
                      onClick={() => setTone(t)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${isActive ? 'bg-[hsl(193,43%,67%)] text-white shadow-md shadow-[hsl(193,43%,67%)]/20' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'}`}
                    >
                      {t}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Generate Button */}
            <Button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full bg-[hsl(213,32%,52%)] hover:bg-[hsl(213,32%,46%)] text-white shadow-md shadow-[hsl(213,32%,52%)]/20"
            >
              {loading ? (
                <>
                  <FiRefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <FiSend className="mr-2 h-4 w-4" />
                  Generate Content
                </>
              )}
            </Button>

            {/* Inline Status */}
            {statusMsg && (
              <p className="text-xs text-green-600 flex items-center gap-1">
                <FiCheck className="h-3 w-3" /> {statusMsg}
              </p>
            )}
            {error && (
              <p className="text-xs text-destructive flex items-center gap-1">
                <FiAlertCircle className="h-3 w-3" /> {error}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Right: Output Panel */}
      <div className="space-y-5">
        {loading ? (
          <Card className="border-border/60" style={{ background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.18)' }}>
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-center gap-2">
                <Skeleton className="h-6 w-6 rounded-full" />
                <Skeleton className="h-4 w-24" />
              </div>
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-4/6" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Separator />
              <div className="flex gap-2">
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-6 w-24 rounded-full" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
            </CardContent>
          </Card>
        ) : displayData ? (
          <Card className="border-border/60 overflow-hidden" style={{ background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.18)' }}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {platformIcon && React.createElement(platformIcon.icon, { className: "h-4 w-4 text-[hsl(213,32%,52%)]" })}
                  <Badge variant="secondary" className="text-xs font-medium">
                    {displayData?.platform ?? displayPlatform}
                  </Badge>
                  {(displayData?.character_count ?? 0) > 0 && (
                    <span className="text-xs text-muted-foreground">
                      {displayData?.character_count} chars
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCopy(displayData?.content ?? '')}
                    className="h-8 px-2 text-muted-foreground hover:text-foreground"
                  >
                    {copied ? (
                      <FiCheck className="h-3.5 w-3.5 text-green-600" />
                    ) : (
                      <FiCopy className="h-3.5 w-3.5" />
                    )}
                    <span className="ml-1 text-xs">{copied ? 'Copied!' : 'Copy'}</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleGenerate}
                    disabled={loading || !topic.trim()}
                    className="h-8 px-2 text-muted-foreground hover:text-foreground"
                  >
                    <FiRefreshCw className="h-3.5 w-3.5" />
                    <span className="ml-1 text-xs">Regenerate</span>
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Content */}
              <ScrollArea className="max-h-[320px]">
                <div className="text-sm leading-relaxed whitespace-pre-wrap text-foreground/90 pr-2">
                  {displayData?.content ?? ''}
                </div>
              </ScrollArea>

              <Separator />

              {/* Hashtags */}
              {Array.isArray(displayData?.hashtags) && displayData.hashtags.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Hashtags</p>
                  <div className="flex flex-wrap gap-1.5">
                    {displayData.hashtags.map((tag, i) => (
                      <Badge
                        key={i}
                        variant="outline"
                        className="text-xs cursor-pointer hover:bg-[hsl(213,32%,52%)]/10 transition-colors"
                        onClick={() => handleCopy(tag)}
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Tips */}
              {Array.isArray(displayData?.tips) && displayData.tips.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <TbBulb className="h-3.5 w-3.5" /> Tips
                  </p>
                  <ul className="space-y-1.5">
                    {displayData.tips.map((tip, i) => (
                      <li key={i} className="text-xs text-foreground/70 flex items-start gap-2">
                        <span className="inline-block w-4 h-4 rounded-full bg-[hsl(193,43%,67%)]/20 text-[hsl(193,43%,67%)] text-center leading-4 flex-shrink-0 text-[10px] font-semibold">{i + 1}</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card className="border-border/60 border-dashed" style={{ background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(8px)' }}>
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center mb-4">
                <TbSparkles className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="text-sm font-semibold text-foreground mb-1">Ready to Create</h3>
              <p className="text-xs text-muted-foreground max-w-[240px]">
                Select a platform and describe your topic to get started with AI-powered content generation.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
