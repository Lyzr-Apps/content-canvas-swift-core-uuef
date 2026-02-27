'use client'

import React, { useState, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { callAIAgent } from '@/lib/aiAgent'
import parseLLMJson from '@/lib/jsonParser'
import {
  FiSearch,
  FiRefreshCw,
  FiAlertCircle,
  FiCheck,
  FiAlertTriangle,
  FiXCircle,
  FiTarget,
  FiBookOpen,
  FiTag,
  FiList,
} from 'react-icons/fi'
import { TbSeo, TbChartBar } from 'react-icons/tb'

const AGENT_ID = '69a1d4c3030dec256cffea39'

interface KeywordItem {
  keyword?: string
  density?: string
  relevance?: string
}

interface MetaItem {
  status?: string
  recommendation?: string
}

interface SeoData {
  overall_score?: number
  keyword_analysis?: {
    primary_keywords?: KeywordItem[]
    secondary_keywords?: KeywordItem[]
  }
  meta_evaluation?: {
    title_tag?: MetaItem
    meta_description?: MetaItem
    headings?: MetaItem
  }
  readability?: {
    score?: number
    grade?: string
    details?: string
  }
  recommendations?: Array<{
    priority?: string
    category?: string
    action?: string
    impact?: string
  }>
}

const SAMPLE_DATA: SeoData = {
  overall_score: 72,
  keyword_analysis: {
    primary_keywords: [
      { keyword: 'digital marketing', density: '2.4%', relevance: 'High' },
      { keyword: 'content strategy', density: '1.8%', relevance: 'High' },
    ],
    secondary_keywords: [
      { keyword: 'SEO optimization', density: '0.9%', relevance: 'Medium' },
      { keyword: 'social media marketing', density: '0.7%', relevance: 'Medium' },
      { keyword: 'brand awareness', density: '0.5%', relevance: 'Low' },
    ],
  },
  meta_evaluation: {
    title_tag: {
      status: 'Good',
      recommendation: 'Title is 58 characters, within the optimal 50-60 range. Consider adding a power word for higher CTR.',
    },
    meta_description: {
      status: 'Needs Improvement',
      recommendation: 'Meta description is 180 characters, exceeding the 155-character limit. Trim to avoid truncation.',
    },
    headings: {
      status: 'Good',
      recommendation: 'Proper H1-H3 hierarchy detected. Consider adding an H2 for the FAQ section.',
    },
  },
  readability: {
    score: 68,
    grade: 'B',
    details: 'Content reads at an 8th-grade level, appropriate for a general audience. Some paragraphs exceed 150 words.',
  },
  recommendations: [
    { priority: 'high', category: 'Meta Tags', action: 'Shorten meta description to 155 characters and include primary keyword within the first 60 characters', impact: 'Can improve click-through rate by 15-20%' },
    { priority: 'high', category: 'Content Structure', action: 'Add internal links to at least 3 related articles', impact: 'Improves crawlability and can boost page authority by 10-15%' },
    { priority: 'medium', category: 'Keywords', action: 'Increase secondary keyword density to 1.2-1.5%', impact: 'Can improve ranking for long-tail keyword variations' },
    { priority: 'low', category: 'Readability', action: 'Break paragraphs longer than 100 words into smaller chunks', impact: 'Reduces bounce rate and improves time on page' },
  ],
}

interface SeoAnalyzerProps {
  sampleMode: boolean
  onAgentActive: (id: string | null) => void
}

function getStatusIcon(status?: string) {
  const s = (status ?? '').toLowerCase()
  if (s.includes('good') || s.includes('pass')) return <FiCheck className="h-4 w-4 text-green-600" />
  if (s.includes('warning') || s.includes('needs') || s.includes('improve')) return <FiAlertTriangle className="h-4 w-4 text-amber-500" />
  return <FiXCircle className="h-4 w-4 text-red-500" />
}

function getStatusColor(status?: string): string {
  const s = (status ?? '').toLowerCase()
  if (s.includes('good') || s.includes('pass')) return 'bg-green-100 text-green-700 border-green-200'
  if (s.includes('warning') || s.includes('needs') || s.includes('improve')) return 'bg-amber-100 text-amber-700 border-amber-200'
  return 'bg-red-100 text-red-700 border-red-200'
}

function getPriorityColor(priority?: string): string {
  const p = (priority ?? '').toLowerCase()
  if (p === 'high') return 'bg-red-100 text-red-700 border-red-200'
  if (p === 'medium') return 'bg-amber-100 text-amber-700 border-amber-200'
  return 'bg-green-100 text-green-700 border-green-200'
}

function getRelevanceBadge(relevance?: string): string {
  const r = (relevance ?? '').toLowerCase()
  if (r === 'high') return 'bg-[hsl(213,32%,52%)]/10 text-[hsl(213,32%,52%)] border-[hsl(213,32%,52%)]/20'
  if (r === 'medium') return 'bg-[hsl(193,43%,67%)]/10 text-[hsl(193,43%,60%)] border-[hsl(193,43%,67%)]/20'
  return 'bg-muted text-muted-foreground border-border'
}

function ScoreRing({ score, size = 120 }: { score: number; size?: number }) {
  const radius = (size - 12) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference
  const color = score >= 80 ? 'hsl(92,28%,65%)' : score >= 60 ? 'hsl(193,43%,67%)' : 'hsl(354,42%,56%)'

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="hsl(220,16%,90%)"
          strokeWidth="8"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-2xl font-bold text-foreground">{score}</span>
        <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Score</span>
      </div>
    </div>
  )
}

export default function SeoAnalyzer({ sampleMode, onAgentActive }: SeoAnalyzerProps) {
  const [mode, setMode] = useState<'url' | 'content'>('url')
  const [urlInput, setUrlInput] = useState('')
  const [contentInput, setContentInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [seoData, setSeoData] = useState<SeoData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)

  const parseAgentResponse = useCallback((result: any): SeoData | null => {
    const rawResult = result?.response?.result
    if (!rawResult) return null
    if (typeof rawResult === 'object' && !Array.isArray(rawResult)) {
      if (rawResult.overall_score !== undefined) return rawResult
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

  const handleAnalyze = useCallback(async () => {
    const input = mode === 'url' ? urlInput.trim() : contentInput.trim()
    if (!input) {
      setError(mode === 'url' ? 'Please enter a URL to analyze.' : 'Please paste content to analyze.')
      return
    }
    setLoading(true)
    setError(null)
    setSeoData(null)
    setStatusMsg(null)
    onAgentActive(AGENT_ID)

    try {
      const message = mode === 'url'
        ? `Analyze the SEO of this URL: ${input}`
        : `Analyze the SEO of the following content:\n\n${input}`
      const result = await callAIAgent(message, AGENT_ID)
      if (result.success) {
        const data = parseAgentResponse(result)
        if (data) {
          setSeoData(data)
          setStatusMsg('SEO analysis complete')
          setTimeout(() => setStatusMsg(null), 3000)
        } else {
          setError('Could not parse agent response. Please try again.')
        }
      } else {
        setError(result.error || 'Failed to analyze. Please try again.')
      }
    } catch (err) {
      setError('Network error. Please check your connection and try again.')
    } finally {
      setLoading(false)
      onAgentActive(null)
    }
  }, [mode, urlInput, contentInput, onAgentActive, parseAgentResponse])

  const displayData = sampleMode && !seoData ? SAMPLE_DATA : seoData
  const primaryKw = Array.isArray(displayData?.keyword_analysis?.primary_keywords) ? displayData.keyword_analysis.primary_keywords : []
  const secondaryKw = Array.isArray(displayData?.keyword_analysis?.secondary_keywords) ? displayData.keyword_analysis.secondary_keywords : []
  const recommendations = Array.isArray(displayData?.recommendations) ? displayData.recommendations : []

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Input Card */}
      <Card className="border-border/60" style={{ background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.18)' }}>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold tracking-tight flex items-center gap-2">
            <TbSeo className="h-4 w-4 text-[hsl(213,32%,52%)]" />
            SEO Analysis
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Mode Toggle */}
          <div className="flex items-center gap-3">
            <Label htmlFor="seo-mode" className="text-sm text-muted-foreground">Analyze URL</Label>
            <Switch
              id="seo-mode"
              checked={mode === 'content'}
              onCheckedChange={(checked) => setMode(checked ? 'content' : 'url')}
            />
            <Label htmlFor="seo-mode" className="text-sm text-muted-foreground">Analyze Content</Label>
          </div>

          {mode === 'url' ? (
            <Input
              placeholder="https://example.com/your-page"
              value={sampleMode && !urlInput ? 'https://example.com/digital-marketing-guide' : urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="bg-background/50 border-border/60"
            />
          ) : (
            <Textarea
              placeholder="Paste your content here for SEO analysis..."
              value={contentInput}
              onChange={(e) => setContentInput(e.target.value)}
              rows={6}
              className="resize-none bg-background/50 border-border/60"
            />
          )}

          <Button
            onClick={handleAnalyze}
            disabled={loading}
            className="w-full bg-[hsl(213,32%,52%)] hover:bg-[hsl(213,32%,46%)] text-white shadow-md shadow-[hsl(213,32%,52%)]/20"
          >
            {loading ? (
              <>
                <FiRefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <FiSearch className="mr-2 h-4 w-4" />
                Analyze SEO
              </>
            )}
          </Button>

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

      {/* Results */}
      {loading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-border/60"><CardContent className="pt-6"><Skeleton className="h-24 w-24 rounded-full mx-auto" /><Skeleton className="h-4 w-24 mx-auto mt-3" /></CardContent></Card>
            <Card className="border-border/60"><CardContent className="pt-6 space-y-2"><Skeleton className="h-4 w-32" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-3/4" /></CardContent></Card>
            <Card className="border-border/60"><CardContent className="pt-6 space-y-2"><Skeleton className="h-4 w-32" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-3/4" /></CardContent></Card>
          </div>
          <Card className="border-border/60"><CardContent className="pt-6 space-y-3"><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-5/6" /><Skeleton className="h-4 w-4/6" /></CardContent></Card>
        </div>
      ) : displayData ? (
        <ScrollArea className="max-h-[calc(100vh-320px)]">
          <div className="space-y-4 pr-2">
            {/* Score + Readability Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Overall Score */}
              <Card className="border-border/60" style={{ background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(16px)' }}>
                <CardContent className="pt-6 flex flex-col items-center">
                  <ScoreRing score={displayData?.overall_score ?? 0} />
                  <p className="text-xs text-muted-foreground mt-2">Overall SEO Score</p>
                </CardContent>
              </Card>

              {/* Readability */}
              <Card className="border-border/60" style={{ background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(16px)' }}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center gap-1.5">
                    <FiBookOpen className="h-3.5 w-3.5 text-[hsl(193,43%,67%)]" />
                    Readability
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="text-3xl font-bold text-foreground">{displayData?.readability?.score ?? '--'}</div>
                    <Badge variant="outline" className="text-sm font-semibold px-3 py-1">
                      Grade {displayData?.readability?.grade ?? '--'}
                    </Badge>
                  </div>
                  <Progress value={displayData?.readability?.score ?? 0} className="h-1.5" />
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {displayData?.readability?.details ?? ''}
                  </p>
                </CardContent>
              </Card>

              {/* Quick Stats */}
              <Card className="border-border/60" style={{ background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(16px)' }}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center gap-1.5">
                    <TbChartBar className="h-3.5 w-3.5 text-[hsl(92,28%,65%)]" />
                    Quick Stats
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Primary Keywords</span>
                    <span className="font-medium">{primaryKw.length}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Secondary Keywords</span>
                    <span className="font-medium">{secondaryKw.length}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Recommendations</span>
                    <span className="font-medium">{recommendations.length}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">High Priority</span>
                    <span className="font-medium text-red-600">{recommendations.filter(r => (r?.priority ?? '').toLowerCase() === 'high').length}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Keyword Analysis */}
            <Card className="border-border/60" style={{ background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(16px)' }}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-1.5">
                  <FiTarget className="h-3.5 w-3.5 text-[hsl(213,32%,52%)]" />
                  Keyword Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                {(primaryKw.length > 0 || secondaryKw.length > 0) ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs">Keyword</TableHead>
                        <TableHead className="text-xs">Type</TableHead>
                        <TableHead className="text-xs">Density</TableHead>
                        <TableHead className="text-xs">Relevance</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {primaryKw.map((kw, i) => (
                        <TableRow key={`p-${i}`}>
                          <TableCell className="text-xs font-medium">{kw?.keyword ?? ''}</TableCell>
                          <TableCell><Badge variant="secondary" className="text-[10px]">Primary</Badge></TableCell>
                          <TableCell className="text-xs">{kw?.density ?? ''}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className={`text-[10px] ${getRelevanceBadge(kw?.relevance)}`}>
                              {kw?.relevance ?? ''}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                      {secondaryKw.map((kw, i) => (
                        <TableRow key={`s-${i}`}>
                          <TableCell className="text-xs font-medium">{kw?.keyword ?? ''}</TableCell>
                          <TableCell><Badge variant="outline" className="text-[10px]">Secondary</Badge></TableCell>
                          <TableCell className="text-xs">{kw?.density ?? ''}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className={`text-[10px] ${getRelevanceBadge(kw?.relevance)}`}>
                              {kw?.relevance ?? ''}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <p className="text-xs text-muted-foreground">No keyword data available.</p>
                )}
              </CardContent>
            </Card>

            {/* Meta Evaluation */}
            <Card className="border-border/60" style={{ background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(16px)' }}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-1.5">
                  <FiTag className="h-3.5 w-3.5 text-[hsl(311,20%,63%)]" />
                  Meta Tags Evaluation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[
                    { label: 'Title Tag', data: displayData?.meta_evaluation?.title_tag },
                    { label: 'Meta Description', data: displayData?.meta_evaluation?.meta_description },
                    { label: 'Headings', data: displayData?.meta_evaluation?.headings },
                  ].map((meta, i) => (
                    <div key={i} className="p-3 rounded-lg border border-border/60 bg-background/40 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium">{meta.label}</span>
                        {getStatusIcon(meta.data?.status)}
                      </div>
                      <Badge variant="outline" className={`text-[10px] ${getStatusColor(meta.data?.status)}`}>
                        {meta.data?.status ?? 'N/A'}
                      </Badge>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {meta.data?.recommendation ?? ''}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recommendations */}
            {recommendations.length > 0 && (
              <Card className="border-border/60" style={{ background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(16px)' }}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center gap-1.5">
                    <FiList className="h-3.5 w-3.5 text-[hsl(14,51%,63%)]" />
                    Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {recommendations.map((rec, i) => (
                      <div key={i} className="p-3 rounded-lg border border-border/60 bg-background/40 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="outline" className={`text-[10px] uppercase ${getPriorityColor(rec?.priority)}`}>
                            {rec?.priority ?? ''}
                          </Badge>
                          <Badge variant="secondary" className="text-[10px]">
                            {rec?.category ?? ''}
                          </Badge>
                        </div>
                        <p className="text-xs font-medium text-foreground">{rec?.action ?? ''}</p>
                        <p className="text-xs text-muted-foreground">{rec?.impact ?? ''}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </ScrollArea>
      ) : (
        <Card className="border-border/60 border-dashed" style={{ background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(8px)' }}>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center mb-4">
              <TbSeo className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="text-sm font-semibold text-foreground mb-1">Ready to Analyze</h3>
            <p className="text-xs text-muted-foreground max-w-[280px]">
              Enter a URL or paste content to receive your comprehensive SEO report with keyword analysis, meta evaluation, and actionable recommendations.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
