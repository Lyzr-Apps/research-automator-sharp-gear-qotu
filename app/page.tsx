'use client'

import React, { useState, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Progress } from '@/components/ui/progress'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'
import {
  Loader2,
  ChevronDown,
  ChevronUp,
  X,
  Download,
  Send,
  Plus,
  FileText,
  Users,
  CalendarDays,
  BarChart3,
  Lightbulb,
  MessageSquareQuote,
  AlertTriangle,
  Heart,
  Target,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RefreshCw,
  ClipboardList,
  Mail,
  Clock,
  Search,
  Sparkles,
  TrendingUp,
  Shield,
} from 'lucide-react'

// ---- AGENT IDS ----
const INTERVIEW_SCHEDULER_ID = '69991b8337c95e7008d4db90'
const SESSION_TRANSCRIPTION_ID = '69991b6e37c95e7008d4db8e'
const RESEARCH_ANALYSIS_ID = '69991b955d02b31774efd756'

// ---- TYPES ----
interface EmailSent {
  recipient: string
  subject: string
  status: string
}

interface KeyQuote {
  quote: string
  context: string
}

interface TopicDiscussed {
  topic: string
  summary: string
}

interface SessionData {
  id: string
  participant_name: string
  session_date: string
  overall_sentiment: string
  summary: string
  key_quotes: KeyQuote[]
  topics_discussed: TopicDiscussed[]
  structured_transcript: string
}

interface Theme {
  theme: string
  frequency: number
  sentiment: string
  description: string
  supporting_quotes: string[]
}

interface Recommendation {
  title: string
  priority: string
  description: string
  supporting_evidence: string[]
  category: string
}

interface InsightReport {
  id: string
  date: string
  executive_summary: string
  themes: Theme[]
  sentiment_overview: string
  recommendations: Recommendation[]
  what_users_love: string[]
  risks_and_gaps: string[]
  conclusion: string
  pdf_urls: string[]
}

type TabId = 'dashboard' | 'schedule' | 'feedback' | 'insights'

// ---- SAMPLE DATA ----
const SAMPLE_SESSIONS: SessionData[] = [
  {
    id: 's1',
    participant_name: 'Sarah Chen',
    session_date: '2026-02-15',
    overall_sentiment: 'positive',
    summary: 'Participant praised the dashboard layout and navigation flow. Requested better data export options and mentioned confusion with the settings panel hierarchy.',
    key_quotes: [
      { quote: 'The dashboard gives me exactly what I need at a glance.', context: 'Discussing main dashboard experience' },
      { quote: 'I spent ten minutes looking for the export button before giving up.', context: 'Discussing data export workflow' },
    ],
    topics_discussed: [
      { topic: 'Dashboard Design', summary: 'User found the dashboard intuitive and visually clear with good hierarchy.' },
      { topic: 'Data Export', summary: 'Export functionality was hard to find and lacked format options.' },
    ],
    structured_transcript: 'Interviewer: How would you describe your daily experience with the dashboard?\nParticipant: The dashboard gives me exactly what I need at a glance. I love the overview cards.\nInterviewer: Tell me about exporting data.\nParticipant: I spent ten minutes looking for the export button before giving up.',
  },
  {
    id: 's2',
    participant_name: 'Marcus Johnson',
    session_date: '2026-02-17',
    overall_sentiment: 'mixed',
    summary: 'Participant had positive feedback about the core product but expressed frustration with the onboarding flow and lack of contextual help.',
    key_quotes: [
      { quote: 'Once I figured it out, it was great. The getting-there part was painful.', context: 'Discussing onboarding experience' },
      { quote: 'Would love inline tooltips instead of having to check the docs.', context: 'Discussing in-app help' },
    ],
    topics_discussed: [
      { topic: 'Onboarding', summary: 'Onboarding felt too generic and lacked role-specific guidance.' },
      { topic: 'In-App Help', summary: 'User wanted contextual help rather than external documentation links.' },
    ],
    structured_transcript: 'Interviewer: Walk me through your first day using the product.\nParticipant: Once I figured it out, it was great. The getting-there part was painful.\nInterviewer: What would have helped?\nParticipant: Would love inline tooltips instead of having to check the docs.',
  },
  {
    id: 's3',
    participant_name: 'Priya Patel',
    session_date: '2026-02-19',
    overall_sentiment: 'positive',
    summary: 'Very enthusiastic about collaboration features. Mentioned performance issues with large datasets and wanted more granular permissions.',
    key_quotes: [
      { quote: 'The real-time collaboration is a game changer for our team.', context: 'Discussing team features' },
      { quote: 'When I load reports with 10k+ rows, the whole app slows down.', context: 'Discussing performance' },
    ],
    topics_discussed: [
      { topic: 'Collaboration', summary: 'Real-time editing and commenting features were highly valued.' },
      { topic: 'Performance', summary: 'Large datasets caused noticeable lag and occasional timeouts.' },
    ],
    structured_transcript: 'Interviewer: What features do you use most?\nParticipant: The real-time collaboration is a game changer for our team.\nInterviewer: Any performance concerns?\nParticipant: When I load reports with 10k+ rows, the whole app slows down.',
  },
]

const SAMPLE_INVITATIONS: EmailSent[] = [
  { recipient: 'sarah.chen@example.com', subject: 'Interview Invitation: Product Usability Research', status: 'sent' },
  { recipient: 'marcus.j@example.com', subject: 'Interview Invitation: Product Usability Research', status: 'sent' },
  { recipient: 'priya.p@example.com', subject: 'Interview Invitation: Product Usability Research', status: 'sent' },
]

const SAMPLE_REPORT: InsightReport = {
  id: 'r1',
  date: '2026-02-20',
  executive_summary: 'Our user research across 3 participants reveals strong satisfaction with the core product experience, particularly the dashboard and collaboration features. Key improvement areas include onboarding optimization, data export discoverability, performance at scale, and contextual in-app help. We recommend prioritizing quick wins in onboarding and export UX while planning a longer-term performance optimization initiative.',
  themes: [
    {
      theme: 'Dashboard Experience',
      frequency: 3,
      sentiment: 'positive',
      description: 'Users consistently praised the dashboard layout, finding it intuitive and information-dense without feeling cluttered.',
      supporting_quotes: ['The dashboard gives me exactly what I need at a glance.'],
    },
    {
      theme: 'Onboarding & First-Time Experience',
      frequency: 2,
      sentiment: 'negative',
      description: 'Multiple participants reported friction during initial setup. The onboarding flow was described as generic and lacking role-specific guidance.',
      supporting_quotes: ['Once I figured it out, it was great. The getting-there part was painful.'],
    },
    {
      theme: 'Performance at Scale',
      frequency: 1,
      sentiment: 'negative',
      description: 'Users working with large datasets experienced noticeable performance degradation, affecting their workflow.',
      supporting_quotes: ['When I load reports with 10k+ rows, the whole app slows down.'],
    },
  ],
  sentiment_overview: 'Overall sentiment skews positive (67% positive, 33% mixed/negative). Users love the core experience but encounter friction in onboarding and edge-case performance scenarios.',
  recommendations: [
    {
      title: 'Redesign Onboarding Flow',
      priority: 'high',
      description: 'Implement role-based onboarding paths with interactive walkthroughs and progressive disclosure of features.',
      supporting_evidence: ['2 of 3 participants cited onboarding friction', 'Users mentioned needing contextual guidance'],
      category: 'quick_win',
    },
    {
      title: 'Improve Data Export Discoverability',
      priority: 'high',
      description: 'Move export options to a more prominent location and add format selection (CSV, Excel, PDF).',
      supporting_evidence: ['User spent 10 minutes looking for export button', 'Export is a daily workflow need'],
      category: 'quick_win',
    },
    {
      title: 'Add Contextual Tooltips',
      priority: 'medium',
      description: 'Replace external documentation links with inline tooltips and guided feature tours.',
      supporting_evidence: ['Users preferred inline help over external docs', 'Would reduce support ticket volume'],
      category: 'enhancement',
    },
    {
      title: 'Optimize Large Dataset Performance',
      priority: 'medium',
      description: 'Implement virtual scrolling, pagination, and lazy loading for reports exceeding 5000 rows.',
      supporting_evidence: ['App slows down with 10k+ rows', 'Affects power users with large data volumes'],
      category: 'infrastructure',
    },
  ],
  what_users_love: [
    'Clean, intuitive dashboard design',
    'Real-time collaboration features',
    'Information density without clutter',
    'Core product reliability',
  ],
  risks_and_gaps: [
    'Small sample size (3 participants) limits statistical confidence',
    'No mobile user perspective captured',
    'Enterprise-scale usage patterns not fully explored',
    'Accessibility feedback not specifically solicited',
  ],
  conclusion: 'The product demonstrates strong fundamentals in dashboard design and collaboration. Prioritizing onboarding improvements and export UX will deliver the highest near-term impact on user satisfaction. Performance optimization should be scheduled as a focused initiative for the next quarter.',
  pdf_urls: [],
}

// ---- MARKDOWN RENDERER ----
function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-semibold text-sm mt-3 mb-1">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-semibold text-base mt-3 mb-1">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-bold text-lg mt-4 mb-2">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm leading-relaxed">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

// ---- PRIORITY BADGE ----
function PriorityBadge({ priority }: { priority: string }) {
  const p = (priority ?? '').toLowerCase()
  if (p === 'high')
    return <Badge className="bg-red-100 text-red-700 border-red-200 hover:bg-red-100">High</Badge>
  if (p === 'medium')
    return <Badge className="bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-100">Medium</Badge>
  if (p === 'low')
    return <Badge className="bg-green-100 text-green-700 border-green-200 hover:bg-green-100">Low</Badge>
  return <Badge variant="outline">{priority ?? 'N/A'}</Badge>
}

// ---- SENTIMENT BADGE ----
function SentimentBadge({ sentiment }: { sentiment: string }) {
  const s = (sentiment ?? '').toLowerCase()
  if (s === 'positive')
    return <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-100">Positive</Badge>
  if (s === 'negative')
    return <Badge className="bg-red-100 text-red-700 border-red-200 hover:bg-red-100">Negative</Badge>
  if (s === 'mixed')
    return <Badge className="bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-100">Mixed</Badge>
  if (s === 'neutral')
    return <Badge className="bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-100">Neutral</Badge>
  return <Badge variant="outline">{sentiment ?? 'N/A'}</Badge>
}

// ---- QUOTE BLOCK ----
function QuoteBlock({ quote, context }: { quote: string; context?: string }) {
  return (
    <div className="border-l-4 border-primary/30 bg-muted/50 rounded-r-lg p-4">
      <p className="text-sm italic text-foreground/80">&ldquo;{quote}&rdquo;</p>
      {context && <p className="text-xs text-muted-foreground mt-1">{context}</p>}
    </div>
  )
}

// ---- EMAIL CHIP INPUT ----
function EmailChipInput({
  emails,
  onAdd,
  onRemove,
}: {
  emails: string[]
  onAdd: (email: string) => void
  onRemove: (index: number) => void
}) {
  const [inputValue, setInputValue] = useState('')

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      const trimmed = inputValue.trim().replace(/,/g, '')
      if (trimmed && trimmed.includes('@') && trimmed.includes('.')) {
        onAdd(trimmed)
        setInputValue('')
      }
    }
  }

  return (
    <div className="border border-input rounded-lg bg-background p-2 min-h-[42px] flex flex-wrap gap-2 items-center focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-1">
      {emails.map((email, idx) => (
        <span
          key={idx}
          className="inline-flex items-center gap-1 bg-primary/10 text-primary text-xs font-medium rounded-full px-3 py-1"
        >
          <Mail className="h-3 w-3" />
          {email}
          <button
            type="button"
            onClick={() => onRemove(idx)}
            className="ml-0.5 hover:text-destructive transition-colors"
          >
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <input
        type="email"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={emails.length === 0 ? 'Type email and press Enter' : 'Add another...'}
        className="flex-1 min-w-[180px] bg-transparent outline-none text-sm placeholder:text-muted-foreground"
      />
    </div>
  )
}

// ---- LOADING INDICATOR ----
function LoadingIndicator({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-3 p-4 bg-muted/60 rounded-lg border border-border">
      <Loader2 className="h-5 w-5 animate-spin text-primary" />
      <span className="text-sm text-muted-foreground">{message}</span>
    </div>
  )
}

// ---- ERROR MESSAGE ----
function ErrorMessage({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex items-center gap-3 p-4 bg-destructive/5 rounded-lg border border-destructive/20">
      <XCircle className="h-5 w-5 text-destructive flex-shrink-0" />
      <span className="text-sm text-destructive flex-1">{message}</span>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="flex-shrink-0">
          <RefreshCw className="h-3 w-3 mr-1" />
          Retry
        </Button>
      )}
    </div>
  )
}

// ---- SUCCESS MESSAGE ----
function SuccessMessage({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-3 p-4 bg-emerald-50 rounded-lg border border-emerald-200">
      <CheckCircle2 className="h-5 w-5 text-emerald-600 flex-shrink-0" />
      <span className="text-sm text-emerald-700">{message}</span>
    </div>
  )
}

// ---- ERROR BOUNDARY ----
class InlineErrorBoundary extends React.Component<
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

// ============================
// SCREEN: DASHBOARD
// ============================
function DashboardScreen({
  sessions,
  invitations,
  reports,
  currentReport,
  onNavigate,
}: {
  sessions: SessionData[]
  invitations: EmailSent[]
  reports: InsightReport[]
  currentReport: InsightReport | null
  onNavigate: (tab: TabId) => void
}) {
  const totalSessions = sessions.length
  const positiveSessions = sessions.filter((s) => (s.overall_sentiment ?? '').toLowerCase() === 'positive').length
  const completionRate = totalSessions > 0 ? Math.round((positiveSessions / totalSessions) * 100) : 0

  if (totalSessions === 0 && invitations.length === 0 && reports.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="h-20 w-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
          <Search className="h-10 w-10 text-primary/50" />
        </div>
        <h3 className="text-xl font-semibold mb-2">Start Your Research Round</h3>
        <p className="text-muted-foreground text-sm max-w-md mb-8">
          Begin by scheduling interviews with participants, then collect session transcripts in the Feedback Hub, and finally generate actionable insights.
        </p>
        <div className="flex gap-4">
          <Button onClick={() => onNavigate('schedule')} className="gap-2">
            <CalendarDays className="h-4 w-4" />
            Schedule Interviews
          </Button>
          <Button variant="outline" onClick={() => onNavigate('feedback')} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Session
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-white/70 backdrop-blur-md border-white/20 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Sessions</span>
              <Users className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-3xl font-semibold">{totalSessions}</p>
            <p className="text-xs text-muted-foreground mt-1">Transcripts processed</p>
          </CardContent>
        </Card>
        <Card className="bg-white/70 backdrop-blur-md border-white/20 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Invitations</span>
              <Mail className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-3xl font-semibold">{invitations.length}</p>
            <p className="text-xs text-muted-foreground mt-1">Emails sent</p>
          </CardContent>
        </Card>
        <Card className="bg-white/70 backdrop-blur-md border-white/20 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Reports</span>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-3xl font-semibold">{reports.length}</p>
            <p className="text-xs text-muted-foreground mt-1">Insights generated</p>
          </CardContent>
        </Card>
        <Card className="bg-white/70 backdrop-blur-md border-white/20 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Positive</span>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-3xl font-semibold">{completionRate}%</p>
            <Progress value={completionRate} className="mt-2 h-1.5" />
          </CardContent>
        </Card>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Sessions */}
        <Card className="bg-white/70 backdrop-blur-md border-white/20 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <ClipboardList className="h-4 w-4" />
              Recent Sessions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {sessions.length > 0 ? (
              sessions.slice(0, 5).map((session) => (
                <div
                  key={session.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/40 border border-border/50 hover:bg-muted/60 transition-colors cursor-pointer"
                  onClick={() => onNavigate('feedback')}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{session.participant_name}</p>
                    <p className="text-xs text-muted-foreground">{session.session_date}</p>
                  </div>
                  <SentimentBadge sentiment={session.overall_sentiment} />
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">No sessions yet</p>
            )}
          </CardContent>
        </Card>

        {/* Latest Report Preview */}
        <Card className="bg-white/70 backdrop-blur-md border-white/20 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              Latest Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            {currentReport ? (
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Executive Summary</p>
                  <p className="text-sm leading-relaxed line-clamp-4">{currentReport.executive_summary}</p>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="flex gap-4 text-xs text-muted-foreground">
                    <span>{Array.isArray(currentReport.themes) ? currentReport.themes.length : 0} themes</span>
                    <span>{Array.isArray(currentReport.recommendations) ? currentReport.recommendations.length : 0} recommendations</span>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => onNavigate('insights')} className="gap-1">
                    View Report <ArrowRight className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <Lightbulb className="h-8 w-8 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground mb-3">No insights generated yet</p>
                <Button variant="outline" size="sm" onClick={() => onNavigate('insights')} className="gap-1">
                  <Sparkles className="h-3 w-3" /> Generate Insights
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-white/70 backdrop-blur-md border-white/20 shadow-sm hover:shadow-md transition-shadow cursor-pointer group" onClick={() => onNavigate('schedule')}>
          <CardContent className="p-6">
            <div className="h-10 w-10 rounded-xl bg-blue-100 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <CalendarDays className="h-5 w-5 text-blue-600" />
            </div>
            <h3 className="text-sm font-semibold mb-1">Schedule Interviews</h3>
            <p className="text-xs text-muted-foreground">Send personalized invitations to participants via email</p>
          </CardContent>
        </Card>
        <Card className="bg-white/70 backdrop-blur-md border-white/20 shadow-sm hover:shadow-md transition-shadow cursor-pointer group" onClick={() => onNavigate('feedback')}>
          <CardContent className="p-6">
            <div className="h-10 w-10 rounded-xl bg-violet-100 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <MessageSquareQuote className="h-5 w-5 text-violet-600" />
            </div>
            <h3 className="text-sm font-semibold mb-1">Collect Feedback</h3>
            <p className="text-xs text-muted-foreground">Process session transcripts and extract key quotes</p>
          </CardContent>
        </Card>
        <Card className="bg-white/70 backdrop-blur-md border-white/20 shadow-sm hover:shadow-md transition-shadow cursor-pointer group" onClick={() => onNavigate('insights')}>
          <CardContent className="p-6">
            <div className="h-10 w-10 rounded-xl bg-amber-100 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <Lightbulb className="h-5 w-5 text-amber-600" />
            </div>
            <h3 className="text-sm font-semibold mb-1">Generate Insights</h3>
            <p className="text-xs text-muted-foreground">Analyze all sessions and create comprehensive reports</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// ============================
// SCREEN: SCHEDULE
// ============================
function ScheduleScreen({
  form,
  setForm,
  emails,
  setEmails,
  invitations,
  loading,
  error,
  success,
  onSubmit,
  onClearError,
}: {
  form: { topic: string; context: string; timeSlots: string }
  setForm: React.Dispatch<React.SetStateAction<{ topic: string; context: string; timeSlots: string }>>
  emails: string[]
  setEmails: React.Dispatch<React.SetStateAction<string[]>>
  invitations: EmailSent[]
  loading: boolean
  error: string | null
  success: string | null
  onSubmit: () => void
  onClearError: () => void
}) {
  const addEmail = (email: string) => {
    if (!emails.includes(email)) {
      setEmails((prev) => [...prev, email])
    }
  }
  const removeEmail = (index: number) => {
    setEmails((prev) => prev.filter((_, i) => i !== index))
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Card className="bg-white/70 backdrop-blur-md border-white/20 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <CalendarDays className="h-5 w-5" />
            Schedule Interviews
          </CardTitle>
          <CardDescription>
            Configure interview details and send personalized invitations to participants.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="research-topic" className="text-sm font-medium">
              Research Topic *
            </Label>
            <Input
              id="research-topic"
              placeholder="e.g., Product Usability Research, Onboarding Experience Study"
              value={form.topic}
              onChange={(e) => setForm((prev) => ({ ...prev, topic: e.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="interview-context" className="text-sm font-medium">
              Interview Context
            </Label>
            <Textarea
              id="interview-context"
              placeholder="Describe the research goals and what you want to learn from participants..."
              value={form.context}
              onChange={(e) => setForm((prev) => ({ ...prev, context: e.target.value }))}
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium">Participant Emails *</Label>
            <EmailChipInput emails={emails} onAdd={addEmail} onRemove={removeEmail} />
            <p className="text-xs text-muted-foreground">Type an email address and press Enter to add</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="time-slots" className="text-sm font-medium">
              Preferred Time Slots
            </Label>
            <Input
              id="time-slots"
              placeholder="e.g., Weekdays 10am-4pm EST, Flexible mornings"
              value={form.timeSlots}
              onChange={(e) => setForm((prev) => ({ ...prev, timeSlots: e.target.value }))}
            />
          </div>

          {error && <ErrorMessage message={error} onRetry={() => { onClearError(); onSubmit(); }} />}
          {success && <SuccessMessage message={success} />}
          {loading && <LoadingIndicator message="Sending interview invitations..." />}

          <Button
            onClick={onSubmit}
            disabled={loading || emails.length === 0 || !form.topic.trim()}
            className="w-full gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Schedule Interviews
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Sent Invitations Table */}
      {invitations.length > 0 && (
        <Card className="bg-white/70 backdrop-blur-md border-white/20 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <Mail className="h-4 w-4" />
              Sent Invitations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="grid grid-cols-12 gap-4 px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                <div className="col-span-4">Recipient</div>
                <div className="col-span-6">Subject</div>
                <div className="col-span-2">Status</div>
              </div>
              <Separator />
              {invitations.map((inv, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 gap-4 px-4 py-3 rounded-lg hover:bg-muted/40 transition-colors"
                >
                  <div className="col-span-4 text-sm truncate">{inv.recipient}</div>
                  <div className="col-span-6 text-sm text-muted-foreground truncate">{inv.subject}</div>
                  <div className="col-span-2">
                    <Badge
                      className={`text-xs ${(inv.status ?? '').toLowerCase() === 'sent' ? 'bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-100' : 'bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-100'}`}
                    >
                      {inv.status ?? 'unknown'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// ============================
// SCREEN: FEEDBACK HUB
// ============================
function FeedbackScreen({
  sessions,
  selectedSession,
  selectedSessionId,
  onSelectSession,
  form,
  setForm,
  loading,
  error,
  success,
  onSubmit,
  onClearError,
}: {
  sessions: SessionData[]
  selectedSession: SessionData | null
  selectedSessionId: string | null
  onSelectSession: (id: string | null) => void
  form: { participantName: string; sessionDate: string; transcript: string }
  setForm: React.Dispatch<React.SetStateAction<{ participantName: string; sessionDate: string; transcript: string }>>
  loading: boolean
  error: string | null
  success: string | null
  onSubmit: () => void
  onClearError: () => void
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Panel: Session List */}
      <div className="lg:col-span-4 space-y-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Sessions</h3>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onSelectSession(null)}
            className="gap-1"
          >
            <Plus className="h-3 w-3" /> New
          </Button>
        </div>

        {sessions.length === 0 ? (
          <Card className="bg-white/70 backdrop-blur-md border-white/20 shadow-sm">
            <CardContent className="p-6 text-center">
              <MessageSquareQuote className="h-8 w-8 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No sessions yet. Add your first session transcript.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {sessions.map((session) => (
              <Card
                key={session.id}
                className={`cursor-pointer transition-all duration-200 hover:shadow-md ${selectedSessionId === session.id ? 'ring-2 ring-primary shadow-md bg-white' : 'bg-white/70 backdrop-blur-md border-white/20 shadow-sm'}`}
                onClick={() => onSelectSession(session.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{session.participant_name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{session.session_date}</p>
                    </div>
                    <SentimentBadge sentiment={session.overall_sentiment} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{session.summary}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Right Panel: Detail / Form */}
      <div className="lg:col-span-8">
        {selectedSession ? (
          /* Session Detail View */
          <Card className="bg-white/70 backdrop-blur-md border-white/20 shadow-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">{selectedSession.participant_name}</CardTitle>
                  <CardDescription className="flex items-center gap-2 mt-1">
                    <Clock className="h-3 w-3" />
                    {selectedSession.session_date}
                  </CardDescription>
                </div>
                <SentimentBadge sentiment={selectedSession.overall_sentiment} />
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Summary */}
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Summary</h4>
                <div className="text-sm leading-relaxed">{renderMarkdown(selectedSession.summary)}</div>
              </div>

              <Separator />

              {/* Key Quotes */}
              {Array.isArray(selectedSession.key_quotes) && selectedSession.key_quotes.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Key Quotes</h4>
                  <div className="space-y-3">
                    {selectedSession.key_quotes.map((q, idx) => (
                      <QuoteBlock key={idx} quote={q?.quote ?? ''} context={q?.context} />
                    ))}
                  </div>
                </div>
              )}

              <Separator />

              {/* Topics Discussed */}
              {Array.isArray(selectedSession.topics_discussed) && selectedSession.topics_discussed.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Topics Discussed</h4>
                  <div className="space-y-3">
                    {selectedSession.topics_discussed.map((t, idx) => (
                      <div key={idx} className="p-3 rounded-lg bg-muted/40 border border-border/50">
                        <p className="text-sm font-medium">{t?.topic ?? 'Untitled'}</p>
                        <p className="text-xs text-muted-foreground mt-1">{t?.summary ?? ''}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Separator />

              {/* Structured Transcript */}
              {selectedSession.structured_transcript && (
                <Collapsible>
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" className="gap-2 text-sm w-full justify-between">
                      <span className="flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        Structured Transcript
                      </span>
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="mt-3 p-4 rounded-lg bg-muted/40 border border-border/50">
                      <pre className="text-xs whitespace-pre-wrap font-sans leading-relaxed text-muted-foreground">
                        {selectedSession.structured_transcript}
                      </pre>
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              )}
            </CardContent>
          </Card>
        ) : (
          /* Add Session Form */
          <Card className="bg-white/70 backdrop-blur-md border-white/20 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Add Session Transcript
              </CardTitle>
              <CardDescription>
                Paste a raw session transcript to process it into structured data with key quotes and topics.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="participant-name" className="text-sm font-medium">
                    Participant Name *
                  </Label>
                  <Input
                    id="participant-name"
                    placeholder="e.g., Jane Doe"
                    value={form.participantName}
                    onChange={(e) => setForm((prev) => ({ ...prev, participantName: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="session-date" className="text-sm font-medium">
                    Session Date
                  </Label>
                  <Input
                    id="session-date"
                    type="date"
                    value={form.sessionDate}
                    onChange={(e) => setForm((prev) => ({ ...prev, sessionDate: e.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="raw-transcript" className="text-sm font-medium">
                  Raw Transcript *
                </Label>
                <Textarea
                  id="raw-transcript"
                  placeholder="Paste the full session transcript here. Include interviewer questions and participant responses..."
                  value={form.transcript}
                  onChange={(e) => setForm((prev) => ({ ...prev, transcript: e.target.value }))}
                  rows={8}
                  className="font-mono text-xs"
                />
              </div>

              {error && <ErrorMessage message={error} onRetry={() => { onClearError(); onSubmit(); }} />}
              {success && <SuccessMessage message={success} />}
              {loading && <LoadingIndicator message="Processing session transcript..." />}

              <Button
                onClick={onSubmit}
                disabled={loading || !form.participantName.trim() || !form.transcript.trim()}
                className="w-full gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    Add Session
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

// ============================
// SCREEN: INSIGHTS
// ============================
function InsightsScreen({
  sessions,
  report,
  reports,
  loading,
  error,
  onGenerate,
  onSelectReport,
  onClearError,
}: {
  sessions: SessionData[]
  report: InsightReport | null
  reports: InsightReport[]
  loading: boolean
  error: string | null
  onGenerate: () => void
  onSelectReport: (r: InsightReport) => void
  onClearError: () => void
}) {
  const [expandedThemes, setExpandedThemes] = useState<Record<number, boolean>>({})
  const [expandedRecs, setExpandedRecs] = useState<Record<number, boolean>>({})

  const toggleTheme = (idx: number) => {
    setExpandedThemes((prev) => ({ ...prev, [idx]: !prev[idx] }))
  }

  const toggleRec = (idx: number) => {
    setExpandedRecs((prev) => ({ ...prev, [idx]: !prev[idx] }))
  }

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <Card className="bg-white/70 backdrop-blur-md border-white/20 shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-xl bg-amber-100 flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm font-semibold">Research Analysis</p>
                <p className="text-xs text-muted-foreground">
                  {sessions.length} session{sessions.length !== 1 ? 's' : ''} available for analysis
                </p>
              </div>
            </div>
            <Button
              onClick={onGenerate}
              disabled={loading || sessions.length === 0}
              className="gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate Insights
                </>
              )}
            </Button>
          </div>
          {loading && (
            <div className="mt-4">
              <LoadingIndicator message="Analyzing sessions and generating comprehensive research report. This may take a minute..." />
            </div>
          )}
          {error && (
            <div className="mt-4">
              <ErrorMessage message={error} onRetry={() => { onClearError(); onGenerate(); }} />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Report Content */}
      {report && (
        <div className="space-y-6">
          {/* Executive Summary */}
          <Card className="bg-white/70 backdrop-blur-md border-white/20 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Executive Summary
              </CardTitle>
              <CardDescription>Generated on {report.date}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm leading-relaxed">{renderMarkdown(report.executive_summary)}</div>
            </CardContent>
          </Card>

          {/* Key Themes */}
          {Array.isArray(report.themes) && report.themes.length > 0 && (
            <Card className="bg-white/70 backdrop-blur-md border-white/20 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Key Themes
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {report.themes.map((theme, idx) => (
                  <Collapsible key={idx} open={expandedThemes[idx] ?? false} onOpenChange={() => toggleTheme(idx)}>
                    <div className="rounded-lg border border-border/50 bg-muted/30 overflow-hidden">
                      <CollapsibleTrigger asChild>
                        <button className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors text-left">
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                              <span className="text-xs font-bold text-primary">{theme?.frequency ?? 0}</span>
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium truncate">{theme?.theme ?? 'Untitled'}</p>
                              <p className="text-xs text-muted-foreground truncate">{theme?.description ?? ''}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                            <SentimentBadge sentiment={theme?.sentiment ?? ''} />
                            {expandedThemes[idx] ? (
                              <ChevronUp className="h-4 w-4 text-muted-foreground" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>
                        </button>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className="px-4 pb-4 space-y-3">
                          <Separator />
                          <div className="text-sm leading-relaxed">{renderMarkdown(theme?.description ?? '')}</div>
                          {Array.isArray(theme?.supporting_quotes) && theme.supporting_quotes.length > 0 && (
                            <div className="space-y-2">
                              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Supporting Quotes</p>
                              {theme.supporting_quotes.map((q, qIdx) => (
                                <QuoteBlock key={qIdx} quote={typeof q === 'string' ? q : ''} />
                              ))}
                            </div>
                          )}
                        </div>
                      </CollapsibleContent>
                    </div>
                  </Collapsible>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Sentiment Overview */}
          {report.sentiment_overview && (
            <Card className="bg-white/70 backdrop-blur-md border-white/20 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Sentiment Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm leading-relaxed">{renderMarkdown(report.sentiment_overview)}</div>
              </CardContent>
            </Card>
          )}

          {/* Recommendations */}
          {Array.isArray(report.recommendations) && report.recommendations.length > 0 && (
            <Card className="bg-white/70 backdrop-blur-md border-white/20 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Lightbulb className="h-4 w-4" />
                  Prioritized Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {report.recommendations.map((rec, idx) => (
                  <Collapsible key={idx} open={expandedRecs[idx] ?? false} onOpenChange={() => toggleRec(idx)}>
                    <div className="rounded-lg border border-border/50 bg-muted/30 overflow-hidden">
                      <CollapsibleTrigger asChild>
                        <button className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors text-left">
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 text-sm font-bold text-primary">
                              {idx + 1}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium truncate">{rec?.title ?? 'Untitled'}</p>
                              {rec?.category && (
                                <Badge variant="outline" className="mt-1 text-xs">
                                  {rec.category}
                                </Badge>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                            <PriorityBadge priority={rec?.priority ?? ''} />
                            {expandedRecs[idx] ? (
                              <ChevronUp className="h-4 w-4 text-muted-foreground" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>
                        </button>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className="px-4 pb-4 space-y-3">
                          <Separator />
                          <div className="text-sm leading-relaxed">{renderMarkdown(rec?.description ?? '')}</div>
                          {Array.isArray(rec?.supporting_evidence) && rec.supporting_evidence.length > 0 && (
                            <div className="space-y-2">
                              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Supporting Evidence</p>
                              {rec.supporting_evidence.map((ev, evIdx) => (
                                <QuoteBlock key={evIdx} quote={typeof ev === 'string' ? ev : ''} />
                              ))}
                            </div>
                          )}
                        </div>
                      </CollapsibleContent>
                    </div>
                  </Collapsible>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Two Column: Users Love + Risks */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* What Users Love */}
            {Array.isArray(report.what_users_love) && report.what_users_love.length > 0 && (
              <Card className="bg-white/70 backdrop-blur-md border-white/20 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Heart className="h-4 w-4 text-rose-500" />
                    What Users Love
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {report.what_users_love.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                        <span>{typeof item === 'string' ? item : ''}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* Risks & Gaps */}
            {Array.isArray(report.risks_and_gaps) && report.risks_and_gaps.length > 0 && (
              <Card className="bg-white/70 backdrop-blur-md border-white/20 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Shield className="h-4 w-4 text-amber-500" />
                    Risks and Gaps
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {report.risks_and_gaps.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <AlertTriangle className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
                        <span>{typeof item === 'string' ? item : ''}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Conclusion */}
          {report.conclusion && (
            <Card className="bg-white/70 backdrop-blur-md border-white/20 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Conclusion
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm leading-relaxed">{renderMarkdown(report.conclusion)}</div>
              </CardContent>
            </Card>
          )}

          {/* PDF Download */}
          {Array.isArray(report.pdf_urls) && report.pdf_urls.length > 0 && (
            <Card className="bg-white/70 backdrop-blur-md border-white/20 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-xl bg-blue-100 flex items-center justify-center">
                    <Download className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Research Report PDF</p>
                    <p className="text-xs text-muted-foreground">Download the full report in PDF format</p>
                  </div>
                  <div className="flex gap-2">
                    {report.pdf_urls.map((url, idx) => (
                      <a
                        key={idx}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
                      >
                        <Download className="h-4 w-4" />
                        Download PDF{report.pdf_urls.length > 1 ? ` ${idx + 1}` : ''}
                      </a>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Empty State */}
      {!report && !loading && (
        <Card className="bg-white/70 backdrop-blur-md border-white/20 shadow-sm">
          <CardContent className="p-12 text-center">
            <Lightbulb className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Insights Generated Yet</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
              {sessions.length > 0
                ? `You have ${sessions.length} session${sessions.length !== 1 ? 's' : ''} ready for analysis. Click "Generate Insights" to create a comprehensive research report.`
                : 'Add session transcripts in the Feedback Hub first, then come back here to generate insights.'}
            </p>
            {sessions.length > 0 && (
              <Button onClick={onGenerate} className="gap-2">
                <Sparkles className="h-4 w-4" />
                Generate Insights
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Research History */}
      {reports.length > 1 && (
        <Card className="bg-white/70 backdrop-blur-md border-white/20 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Research History
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {reports.map((r) => (
              <button
                key={r.id}
                onClick={() => onSelectReport(r)}
                className={`w-full flex items-center justify-between p-3 rounded-lg border border-border/50 hover:bg-muted/50 transition-colors text-left ${r.id === report?.id ? 'bg-muted/60 ring-1 ring-primary/30' : 'bg-muted/30'}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">Research Report - {r.date}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {Array.isArray(r.themes) ? r.themes.length : 0} themes, {Array.isArray(r.recommendations) ? r.recommendations.length : 0} recommendations
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              </button>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// ========================
// MAIN PAGE COMPONENT
// ========================
export default function Page() {
  // ---- NAV STATE ----
  const [activeTab, setActiveTab] = useState<TabId>('dashboard')
  const [sampleData, setSampleData] = useState(false)

  // ---- SCHEDULE STATE ----
  const [scheduleForm, setScheduleForm] = useState({
    topic: '',
    context: '',
    timeSlots: '',
  })
  const [scheduleEmails, setScheduleEmails] = useState<string[]>([])
  const [sentInvitations, setSentInvitations] = useState<EmailSent[]>([])
  const [scheduleLoading, setScheduleLoading] = useState(false)
  const [scheduleError, setScheduleError] = useState<string | null>(null)
  const [scheduleSuccess, setScheduleSuccess] = useState<string | null>(null)

  // ---- FEEDBACK STATE ----
  const [sessions, setSessions] = useState<SessionData[]>([])
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null)
  const [feedbackForm, setFeedbackForm] = useState({
    participantName: '',
    sessionDate: '',
    transcript: '',
  })
  const [feedbackLoading, setFeedbackLoading] = useState(false)
  const [feedbackError, setFeedbackError] = useState<string | null>(null)
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null)

  // ---- INSIGHTS STATE ----
  const [currentReport, setCurrentReport] = useState<InsightReport | null>(null)
  const [insightReports, setInsightReports] = useState<InsightReport[]>([])
  const [insightsLoading, setInsightsLoading] = useState(false)
  const [insightsError, setInsightsError] = useState<string | null>(null)

  // ---- AGENT STATUS ----
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // ---- DATA ACCESSOR ----
  const displaySessions = sampleData && sessions.length === 0 ? SAMPLE_SESSIONS : sessions
  const displayInvitations = sampleData && sentInvitations.length === 0 ? SAMPLE_INVITATIONS : sentInvitations
  const displayReport = sampleData && !currentReport ? SAMPLE_REPORT : currentReport
  const displayReports = sampleData && insightReports.length === 0 ? [SAMPLE_REPORT] : insightReports

  // ---- HANDLERS ----
  const handleScheduleInterviews = useCallback(async () => {
    if (scheduleEmails.length === 0) {
      setScheduleError('Please add at least one participant email.')
      return
    }
    if (!scheduleForm.topic.trim()) {
      setScheduleError('Please enter a research topic.')
      return
    }

    setScheduleLoading(true)
    setScheduleError(null)
    setScheduleSuccess(null)
    setActiveAgentId(INTERVIEW_SCHEDULER_ID)

    try {
      const message = `Please send interview invitation emails to the following participants: ${scheduleEmails.join(', ')}.\nResearch Topic: ${scheduleForm.topic}\nInterview Context: ${scheduleForm.context || 'General user research interview'}\nPreferred Time Slots: ${scheduleForm.timeSlots || 'Flexible scheduling'}`

      const result = await callAIAgent(message, INTERVIEW_SCHEDULER_ID)

      if (result.success) {
        const data = result?.response?.result
        const emailsSent = Array.isArray(data?.emails_sent) ? data.emails_sent : []
        const totalSent = data?.total_sent ?? emailsSent.length
        const summary = data?.summary ?? `Sent ${totalSent} invitation(s).`

        setSentInvitations((prev) => [...prev, ...emailsSent])
        setScheduleSuccess(summary)
        setScheduleForm({ topic: '', context: '', timeSlots: '' })
        setScheduleEmails([])
      } else {
        setScheduleError(result?.error ?? 'Failed to send invitations. Please try again.')
      }
    } catch {
      setScheduleError('An unexpected error occurred. Please try again.')
    } finally {
      setScheduleLoading(false)
      setActiveAgentId(null)
    }
  }, [scheduleEmails, scheduleForm])

  const handleAddSession = useCallback(async () => {
    if (!feedbackForm.participantName.trim()) {
      setFeedbackError('Please enter a participant name.')
      return
    }
    if (!feedbackForm.transcript.trim()) {
      setFeedbackError('Please paste the session transcript.')
      return
    }

    setFeedbackLoading(true)
    setFeedbackError(null)
    setFeedbackSuccess(null)
    setActiveAgentId(SESSION_TRANSCRIPTION_ID)

    try {
      const message = `Please process the following session transcript.\nParticipant: ${feedbackForm.participantName}\nDate: ${feedbackForm.sessionDate || new Date().toISOString().split('T')[0]}\nRaw Transcript: ${feedbackForm.transcript}`

      const result = await callAIAgent(message, SESSION_TRANSCRIPTION_ID)

      if (result.success) {
        const data = result?.response?.result
        const newSession: SessionData = {
          id: `s_${Date.now()}`,
          participant_name: data?.participant_name ?? feedbackForm.participantName,
          session_date: data?.session_date ?? feedbackForm.sessionDate ?? '',
          overall_sentiment: data?.overall_sentiment ?? 'neutral',
          summary: data?.summary ?? '',
          key_quotes: Array.isArray(data?.key_quotes) ? data.key_quotes : [],
          topics_discussed: Array.isArray(data?.topics_discussed) ? data.topics_discussed : [],
          structured_transcript: data?.structured_transcript ?? feedbackForm.transcript,
        }
        setSessions((prev) => [...prev, newSession])
        setSelectedSessionId(newSession.id)
        setFeedbackSuccess(`Session for ${newSession.participant_name} processed successfully.`)
        setFeedbackForm({ participantName: '', sessionDate: '', transcript: '' })
      } else {
        setFeedbackError(result?.error ?? 'Failed to process transcript. Please try again.')
      }
    } catch {
      setFeedbackError('An unexpected error occurred. Please try again.')
    } finally {
      setFeedbackLoading(false)
      setActiveAgentId(null)
    }
  }, [feedbackForm])

  const handleGenerateInsights = useCallback(async () => {
    const sessionsToAnalyze = displaySessions
    if (sessionsToAnalyze.length === 0) {
      setInsightsError('No sessions available to analyze. Please add sessions in the Feedback Hub first.')
      return
    }

    setInsightsLoading(true)
    setInsightsError(null)
    setActiveAgentId(RESEARCH_ANALYSIS_ID)

    try {
      const sessionTexts = sessionsToAnalyze
        .map(
          (s, i) =>
            `Session ${i + 1} - ${s.participant_name} (${s.session_date}):\n${s.structured_transcript || s.summary}`
        )
        .join('\n\n')

      const message = `Please analyze the following user research session transcripts and generate a comprehensive research report:\n\n${sessionTexts}\n\nPlease identify themes, aggregate feedback, and generate actionable insights and recommendations.`

      const result = await callAIAgent(message, RESEARCH_ANALYSIS_ID)

      if (result.success) {
        const data = result?.response?.result
        const artifactFiles = Array.isArray(result?.module_outputs?.artifact_files)
          ? result.module_outputs!.artifact_files
          : []
        const pdfUrls = artifactFiles
          .map((f: { file_url?: string }) => f?.file_url ?? '')
          .filter((u: string) => u.length > 0)

        const report: InsightReport = {
          id: `r_${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          executive_summary: data?.executive_summary ?? '',
          themes: Array.isArray(data?.themes) ? data.themes : [],
          sentiment_overview: data?.sentiment_overview ?? '',
          recommendations: Array.isArray(data?.recommendations) ? data.recommendations : [],
          what_users_love: Array.isArray(data?.what_users_love) ? data.what_users_love : [],
          risks_and_gaps: Array.isArray(data?.risks_and_gaps) ? data.risks_and_gaps : [],
          conclusion: data?.conclusion ?? '',
          pdf_urls: pdfUrls,
        }

        setCurrentReport(report)
        setInsightReports((prev) => [report, ...prev])
      } else {
        setInsightsError(result?.error ?? 'Failed to generate insights. Please try again.')
      }
    } catch {
      setInsightsError('An unexpected error occurred. Please try again.')
    } finally {
      setInsightsLoading(false)
      setActiveAgentId(null)
    }
  }, [displaySessions])

  // ---- SELECTED SESSION ----
  const selectedSession = displaySessions.find((s) => s.id === selectedSessionId) ?? null

  // ---- NAV ITEMS ----
  const navItems: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <BarChart3 className="h-5 w-5" /> },
    { id: 'schedule', label: 'Schedule', icon: <CalendarDays className="h-5 w-5" /> },
    { id: 'feedback', label: 'Feedback Hub', icon: <MessageSquareQuote className="h-5 w-5" /> },
    { id: 'insights', label: 'Insights', icon: <Lightbulb className="h-5 w-5" /> },
  ]

  // ---- AGENTS INFO ----
  const agents = [
    { id: INTERVIEW_SCHEDULER_ID, name: 'Interview Scheduler', purpose: 'Sends interview invitations via Gmail' },
    { id: SESSION_TRANSCRIPTION_ID, name: 'Session Transcription', purpose: 'Structures raw transcripts' },
    { id: RESEARCH_ANALYSIS_ID, name: 'Research Coordinator', purpose: 'Generates insight reports with PDF' },
    { id: '69991b6e53c66045a08fa365', name: 'Feedback Aggregator', purpose: 'Identifies recurring themes (sub-agent)' },
    { id: '69991b6f53c66045a08fa367', name: 'Insight Generator', purpose: 'Produces recommendations (sub-agent)' },
  ]

  return (
    <InlineErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50 text-foreground" style={{ letterSpacing: '-0.01em', lineHeight: '1.55' }}>
        <div className="flex h-screen overflow-hidden">
          {/* ===== SIDEBAR ===== */}
          <aside className="w-64 flex-shrink-0 bg-white/75 backdrop-blur-xl border-r border-border flex flex-col">
            {/* Logo */}
            <div className="p-6 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center">
                  <Search className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-base font-semibold tracking-tight">ResearchFlow</h1>
                  <p className="text-xs text-muted-foreground">User Research Automation</p>
                </div>
              </div>
            </div>

            {/* Nav */}
            <nav className="flex-1 p-4 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${activeTab === item.id ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'}`}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Sample Data Toggle */}
            <div className="p-4 border-t border-border">
              <div className="flex items-center justify-between">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground font-medium">
                  Sample Data
                </Label>
                <Switch
                  id="sample-toggle"
                  checked={sampleData}
                  onCheckedChange={setSampleData}
                />
              </div>
            </div>

            {/* Agent Status */}
            <div className="p-4 border-t border-border">
              <p className="text-xs font-medium text-muted-foreground mb-3">Agent Status</p>
              <div className="space-y-2">
                {agents.slice(0, 3).map((agent) => (
                  <div key={agent.id} className="flex items-center gap-2">
                    <div className={`h-2 w-2 rounded-full flex-shrink-0 ${activeAgentId === agent.id ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                    <span className="text-xs text-muted-foreground truncate">{agent.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          {/* ===== MAIN CONTENT ===== */}
          <main className="flex-1 flex flex-col overflow-hidden">
            {/* Header */}
            <header className="h-16 border-b border-border bg-white/60 backdrop-blur-xl flex items-center justify-between px-8 flex-shrink-0">
              <div>
                <h2 className="text-lg font-semibold">{navItems.find((n) => n.id === activeTab)?.label ?? 'Dashboard'}</h2>
              </div>
              <div className="flex items-center gap-4">
                <Badge variant="outline" className="text-xs">
                  <Users className="h-3 w-3 mr-1" />
                  {displaySessions.length} Session{displaySessions.length !== 1 ? 's' : ''}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  <FileText className="h-3 w-3 mr-1" />
                  {displayReports.length} Report{displayReports.length !== 1 ? 's' : ''}
                </Badge>
              </div>
            </header>

            {/* Content Area */}
            <ScrollArea className="flex-1">
              <div className="p-8">
                {/* ==== DASHBOARD ==== */}
                {activeTab === 'dashboard' && (
                  <DashboardScreen
                    sessions={displaySessions}
                    invitations={displayInvitations}
                    reports={displayReports}
                    currentReport={displayReport}
                    onNavigate={setActiveTab}
                  />
                )}

                {/* ==== SCHEDULE ==== */}
                {activeTab === 'schedule' && (
                  <ScheduleScreen
                    form={scheduleForm}
                    setForm={setScheduleForm}
                    emails={scheduleEmails}
                    setEmails={setScheduleEmails}
                    invitations={displayInvitations}
                    loading={scheduleLoading}
                    error={scheduleError}
                    success={scheduleSuccess}
                    onSubmit={handleScheduleInterviews}
                    onClearError={() => setScheduleError(null)}
                  />
                )}

                {/* ==== FEEDBACK HUB ==== */}
                {activeTab === 'feedback' && (
                  <FeedbackScreen
                    sessions={displaySessions}
                    selectedSession={selectedSession}
                    selectedSessionId={selectedSessionId}
                    onSelectSession={setSelectedSessionId}
                    form={feedbackForm}
                    setForm={setFeedbackForm}
                    loading={feedbackLoading}
                    error={feedbackError}
                    success={feedbackSuccess}
                    onSubmit={handleAddSession}
                    onClearError={() => setFeedbackError(null)}
                  />
                )}

                {/* ==== INSIGHTS ==== */}
                {activeTab === 'insights' && (
                  <InsightsScreen
                    sessions={displaySessions}
                    report={displayReport}
                    reports={displayReports}
                    loading={insightsLoading}
                    error={insightsError}
                    onGenerate={handleGenerateInsights}
                    onSelectReport={setCurrentReport}
                    onClearError={() => setInsightsError(null)}
                  />
                )}
              </div>

              {/* Agent Info Footer */}
              <div className="px-8 pb-8">
                <Separator className="mb-6" />
                <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                  {agents.map((agent) => (
                    <div key={agent.id} className="flex items-start gap-2 p-3 rounded-lg bg-muted/40 border border-border/50">
                      <div className={`h-2 w-2 mt-1.5 rounded-full flex-shrink-0 ${activeAgentId === agent.id ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                      <div className="min-w-0">
                        <p className="text-xs font-medium truncate">{agent.name}</p>
                        <p className="text-xs text-muted-foreground leading-snug">{agent.purpose}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollArea>
          </main>
        </div>
      </div>
    </InlineErrorBoundary>
  )
}
