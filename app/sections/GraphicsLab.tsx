'use client'

import React, { useState, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { callAIAgent } from '@/lib/aiAgent'
import parseLLMJson from '@/lib/jsonParser'
import {
  FiDownload,
  FiRefreshCw,
  FiAlertCircle,
  FiCheck,
  FiImage,
} from 'react-icons/fi'
import { TbPalette, TbBulb, TbRulerMeasure, TbPhoto } from 'react-icons/tb'

const AGENT_ID = '69a1d4c364718f82ff22f3ba'

interface GraphicData {
  description?: string
  design_rationale?: string
  suggested_dimensions?: string
  usage_tips?: string[]
}

const ASSET_TYPES = [
  { value: 'social-post', label: 'Social Post', dims: '1080x1080px' },
  { value: 'banner', label: 'Banner', dims: '1200x628px' },
  { value: 'thumbnail', label: 'Thumbnail', dims: '1280x720px' },
  { value: 'ad-creative', label: 'Ad Creative', dims: '1200x1200px' },
]

const SAMPLE_DATA: GraphicData = {
  description: 'A modern, minimalist social media banner featuring a gradient background transitioning from deep navy blue to vibrant teal. The composition includes bold sans-serif typography reading "Elevate Your Brand" with a subtle geometric pattern overlay.',
  design_rationale: 'The navy-to-teal gradient conveys professionalism while remaining visually engaging. Minimalist design ensures the message is the focal point. Sans-serif typography communicates modernity and clarity.',
  suggested_dimensions: '1200x628px (optimized for LinkedIn and Facebook shared links)',
  usage_tips: [
    'Export at 2x resolution for crisp display on retina screens',
    'Add your brand logo in the lower-right placeholder area',
    'This design works well as a series -- change the headline text for campaign consistency',
    'For Instagram Stories, crop to 1080x1920px keeping the text centered',
  ],
}

const SAMPLE_IMAGE = 'https://placehold.co/1200x628/2E3440/88C0D0?text=Sample+Graphic&font=sans-serif'

interface GraphicsLabProps {
  sampleMode: boolean
  onAgentActive: (id: string | null) => void
}

export default function GraphicsLab({ sampleMode, onAgentActive }: GraphicsLabProps) {
  const [brief, setBrief] = useState('')
  const [assetType, setAssetType] = useState('social-post')
  const [loading, setLoading] = useState(false)
  const [graphicData, setGraphicData] = useState<GraphicData | null>(null)
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)

  const selectedAsset = ASSET_TYPES.find(a => a.value === assetType)

  const parseAgentResponse = useCallback((result: any): GraphicData | null => {
    const rawResult = result?.response?.result
    if (!rawResult) return null
    if (typeof rawResult === 'object' && !Array.isArray(rawResult)) {
      if (rawResult.description || rawResult.design_rationale) return rawResult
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
    if (!brief.trim()) {
      setError('Please describe your creative vision.')
      return
    }
    setLoading(true)
    setError(null)
    setGraphicData(null)
    setImageUrl(null)
    setStatusMsg(null)
    onAgentActive(AGENT_ID)

    try {
      const assetLabel = selectedAsset?.label ?? 'Social Post'
      const message = `Create a ${assetLabel} graphic: ${brief.trim()}`
      const result = await callAIAgent(message, AGENT_ID)
      if (result.success) {
        const data = parseAgentResponse(result)
        if (data) {
          setGraphicData(data)
        }
        // Extract image from module_outputs
        const files = Array.isArray(result?.module_outputs?.artifact_files)
          ? result.module_outputs.artifact_files
          : []
        const imgUrl = files?.[0]?.file_url ?? null
        if (imgUrl) {
          setImageUrl(imgUrl)
        }
        if (data || imgUrl) {
          setStatusMsg('Graphic generated successfully')
          setTimeout(() => setStatusMsg(null), 3000)
        } else {
          setError('Could not parse agent response. Please try again.')
        }
      } else {
        setError(result.error || 'Failed to generate graphic. Please try again.')
      }
    } catch (err) {
      setError('Network error. Please check your connection and try again.')
    } finally {
      setLoading(false)
      onAgentActive(null)
    }
  }, [brief, selectedAsset, onAgentActive, parseAgentResponse])

  const displayData = sampleMode && !graphicData ? SAMPLE_DATA : graphicData
  const displayImage = sampleMode && !imageUrl ? SAMPLE_IMAGE : imageUrl
  const usageTips = Array.isArray(displayData?.usage_tips) ? displayData.usage_tips : []

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Left: Input Panel */}
      <div className="space-y-5">
        <Card className="border-border/60" style={{ background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.18)' }}>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold tracking-tight flex items-center gap-2">
              <TbPalette className="h-4 w-4 text-[hsl(213,32%,52%)]" />
              Create Graphic
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Creative Brief */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80">Creative Brief</label>
              <Textarea
                placeholder="Describe your creative vision... e.g., 'A vibrant social media banner promoting our summer sale with tropical colors and bold typography'"
                value={sampleMode && !brief ? 'A modern tech startup banner with gradient blues, featuring bold headline "Elevate Your Brand" with geometric accents' : brief}
                onChange={(e) => setBrief(e.target.value)}
                rows={5}
                className="resize-none bg-background/50 border-border/60"
              />
            </div>

            {/* Asset Type */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80">Asset Type</label>
              <Select value={assetType} onValueChange={setAssetType}>
                <SelectTrigger className="bg-background/50 border-border/60">
                  <SelectValue placeholder="Select asset type" />
                </SelectTrigger>
                <SelectContent>
                  {ASSET_TYPES.map((a) => (
                    <SelectItem key={a.value} value={a.value}>
                      {a.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <TbRulerMeasure className="h-3 w-3" />
                Recommended: {selectedAsset?.dims ?? '1080x1080px'}
              </p>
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
                  <TbPhoto className="mr-2 h-4 w-4" />
                  Generate Graphic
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
      </div>

      {/* Right: Output Panel */}
      <div className="space-y-5">
        {loading ? (
          <Card className="border-border/60" style={{ background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(16px)' }}>
            <CardContent className="pt-6 space-y-4">
              <Skeleton className="w-full aspect-video rounded-lg" />
              <div className="flex justify-center">
                <FiRefreshCw className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Separator />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-full" />
            </CardContent>
          </Card>
        ) : (displayData || displayImage) ? (
          <ScrollArea className="max-h-[calc(100vh-200px)]">
            <div className="space-y-4 pr-2">
              {/* Image Preview */}
              {displayImage && (
                <Card className="border-border/60 overflow-hidden" style={{ background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.18)' }}>
                  <CardContent className="p-0">
                    <div className="relative group">
                      <img
                        src={displayImage}
                        alt={displayData?.description ?? 'Generated graphic'}
                        className="w-full object-contain rounded-t-[0.875rem]"
                        style={{ maxHeight: '400px' }}
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300 rounded-t-[0.875rem]" />
                    </div>
                    <div className="p-4 flex items-center gap-2">
                      <a
                        href={displayImage}
                        download="generated-graphic.png"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1"
                      >
                        <Button className="w-full bg-[hsl(213,32%,52%)] hover:bg-[hsl(213,32%,46%)] text-white shadow-md">
                          <FiDownload className="mr-2 h-4 w-4" />
                          Download
                        </Button>
                      </a>
                      <Button
                        variant="outline"
                        onClick={handleGenerate}
                        disabled={loading || !brief.trim()}
                        className="border-border/60"
                      >
                        <FiRefreshCw className="mr-2 h-4 w-4" />
                        Regenerate
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Description & Details */}
              {displayData && (
                <Card className="border-border/60" style={{ background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(16px)' }}>
                  <CardContent className="pt-5 space-y-4">
                    {/* Description */}
                    {displayData?.description && (
                      <div className="space-y-1.5">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                          <FiImage className="h-3 w-3" /> Description
                        </p>
                        <p className="text-sm text-foreground/85 leading-relaxed">{displayData.description}</p>
                      </div>
                    )}

                    <Separator />

                    {/* Design Rationale */}
                    {displayData?.design_rationale && (
                      <div className="space-y-1.5">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                          <TbPalette className="h-3 w-3" /> Design Rationale
                        </p>
                        <p className="text-sm text-foreground/85 leading-relaxed">{displayData.design_rationale}</p>
                      </div>
                    )}

                    {/* Suggested Dimensions */}
                    {displayData?.suggested_dimensions && (
                      <div className="space-y-1.5">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                          <TbRulerMeasure className="h-3 w-3" /> Dimensions
                        </p>
                        <Badge variant="secondary" className="text-xs">
                          {displayData.suggested_dimensions}
                        </Badge>
                      </div>
                    )}

                    {/* Usage Tips */}
                    {usageTips.length > 0 && (
                      <>
                        <Separator />
                        <div className="space-y-2">
                          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                            <TbBulb className="h-3.5 w-3.5" /> Usage Tips
                          </p>
                          <ul className="space-y-1.5">
                            {usageTips.map((tip, i) => (
                              <li key={i} className="text-xs text-foreground/70 flex items-start gap-2">
                                <span className="inline-flex w-4 h-4 rounded-full bg-[hsl(193,43%,67%)]/20 text-[hsl(193,43%,67%)] items-center justify-center flex-shrink-0 text-[10px] font-semibold">{i + 1}</span>
                                <span>{tip}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </ScrollArea>
        ) : (
          <Card className="border-border/60 border-dashed" style={{ background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(8px)' }}>
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center mb-4">
                <TbPalette className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="text-sm font-semibold text-foreground mb-1">Ready to Design</h3>
              <p className="text-xs text-muted-foreground max-w-[240px]">
                Describe your creative vision and select an asset type to generate stunning graphics with AI.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
