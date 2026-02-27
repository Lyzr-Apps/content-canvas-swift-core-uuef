'use client'

import React, { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import ContentStudio from './sections/ContentStudio'
import SeoAnalyzer from './sections/SeoAnalyzer'
import GraphicsLab from './sections/GraphicsLab'
import { FiEdit3, FiSearch, FiImage, FiActivity } from 'react-icons/fi'
import { TbLayoutDashboard } from 'react-icons/tb'

// --- ErrorBoundary (MANDATORY) ---
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Theme Variables ---
const THEME_VARS: React.CSSProperties & Record<string, string> = {
  '--background': '220 27% 98%',
  '--foreground': '220 16% 22%',
  '--card': '220 27% 96%',
  '--card-foreground': '220 16% 22%',
  '--popover': '220 27% 94%',
  '--popover-foreground': '220 16% 22%',
  '--primary': '213 32% 52%',
  '--primary-foreground': '220 27% 98%',
  '--secondary': '220 20% 92%',
  '--secondary-foreground': '220 16% 25%',
  '--accent': '193 43% 67%',
  '--accent-foreground': '220 16% 15%',
  '--destructive': '354 42% 56%',
  '--destructive-foreground': '220 27% 98%',
  '--muted': '220 16% 90%',
  '--muted-foreground': '220 12% 50%',
  '--border': '220 16% 88%',
  '--input': '220 16% 82%',
  '--ring': '213 32% 52%',
  '--radius': '0.875rem',
  '--chart-1': '213 32% 52%',
  '--chart-2': '193 43% 67%',
  '--chart-3': '92 28% 65%',
  '--chart-4': '311 20% 63%',
  '--chart-5': '14 51% 63%',
} as any

// --- Agent Info ---
const AGENTS = [
  {
    id: '69a1d4c2836a1f12ace3f5ec',
    name: 'Content Writer',
    purpose: 'Generates platform-specific marketing content',
  },
  {
    id: '69a1d4c3030dec256cffea39',
    name: 'SEO Analyzer',
    purpose: 'Analyzes SEO performance and provides recommendations',
  },
  {
    id: '69a1d4c364718f82ff22f3ba',
    name: 'Graphic Designer',
    purpose: 'Creates AI-generated marketing graphics',
  },
]

// --- Main Page ---
export default function Page() {
  const [sampleMode, setSampleMode] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('content')

  return (
    <ErrorBoundary>
      <div
        style={{
          ...THEME_VARS,
          background: 'linear-gradient(135deg, hsl(220 30% 97%) 0%, hsl(210 25% 95%) 35%, hsl(200 20% 96%) 70%, hsl(230 25% 97%) 100%)',
          letterSpacing: '-0.01em',
          lineHeight: '1.55',
        }}
        className="min-h-screen bg-background text-foreground font-sans"
      >
        {/* Header */}
        <header
          className="sticky top-0 z-50 border-b border-border/40"
          style={{
            background: 'rgba(255,255,255,0.75)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            borderBottom: '1px solid rgba(255,255,255,0.18)',
          }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-14">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[hsl(213,32%,52%)] flex items-center justify-center shadow-md shadow-[hsl(213,32%,52%)]/20">
                  <TbLayoutDashboard className="h-4 w-4 text-white" />
                </div>
                <h1 className="text-base font-semibold tracking-tight text-foreground">
                  Marketing Command Center
                </h1>
              </div>
              <div className="flex items-center gap-2.5">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">
                  Sample Data
                </Label>
                <Switch
                  id="sample-toggle"
                  checked={sampleMode}
                  onCheckedChange={setSampleMode}
                />
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="bg-white/60 backdrop-blur-md border border-border/40 p-1 rounded-xl shadow-sm">
              <TabsTrigger
                value="content"
                className="gap-1.5 text-xs font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-lg px-4"
              >
                <FiEdit3 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Content Studio</span>
                <span className="sm:hidden">Content</span>
              </TabsTrigger>
              <TabsTrigger
                value="seo"
                className="gap-1.5 text-xs font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-lg px-4"
              >
                <FiSearch className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">SEO Analyzer</span>
                <span className="sm:hidden">SEO</span>
              </TabsTrigger>
              <TabsTrigger
                value="graphics"
                className="gap-1.5 text-xs font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-lg px-4"
              >
                <FiImage className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Graphics Lab</span>
                <span className="sm:hidden">Graphics</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="content" className="mt-0">
              <ContentStudio sampleMode={sampleMode} onAgentActive={setActiveAgentId} />
            </TabsContent>

            <TabsContent value="seo" className="mt-0">
              <SeoAnalyzer sampleMode={sampleMode} onAgentActive={setActiveAgentId} />
            </TabsContent>

            <TabsContent value="graphics" className="mt-0">
              <GraphicsLab sampleMode={sampleMode} onAgentActive={setActiveAgentId} />
            </TabsContent>
          </Tabs>

          {/* Agent Status Panel */}
          <div className="mt-8">
            <Card
              className="border-border/40 overflow-hidden"
              style={{
                background: 'rgba(255,255,255,0.6)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
              }}
            >
              <CardContent className="py-3 px-4">
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <FiActivity className="h-3 w-3" />
                    <span className="font-medium">Agents</span>
                  </div>
                  <Separator orientation="vertical" className="h-4" />
                  {AGENTS.map((agent) => {
                    const isActive = activeAgentId === agent.id
                    return (
                      <div
                        key={agent.id}
                        className="flex items-center gap-1.5"
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${isActive ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'}`}
                        />
                        <span className={`text-xs ${isActive ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                          {agent.name}
                        </span>
                        {isActive && (
                          <Badge variant="secondary" className="text-[9px] px-1.5 py-0 h-4 bg-green-100 text-green-700 border-green-200">
                            Active
                          </Badge>
                        )}
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </ErrorBoundary>
  )
}
