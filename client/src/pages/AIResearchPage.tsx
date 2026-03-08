import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Mic, BarChart2, TrendingUp, Zap, Target, Star } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { adAccounts, ads, adMetrics } from '../data/mockData';
import { formatCurrency, formatNumber, getDateRangeFromPreset } from '../utils';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  data?: any;
}

const SUGGESTED_PROMPTS = [
  { icon: BarChart2, text: 'What happened in my ad account in the last 30 days?' },
  { icon: TrendingUp, text: 'Which ads are experiencing fatigue?' },
  { icon: Target, text: 'Which campaigns are performing well or poorly?' },
  { icon: Star, text: 'Show me the top 5 winning creatives from the last 30 days and why they worked' },
  { icon: Zap, text: 'Which creative elements are working best?' },
];

function generateAIResponse(question: string): string {
  const { start, end } = getDateRangeFromPreset('last_30_days');
  const startDate = new Date(start);
  const endDate = new Date(end);

  const recentMetrics = adMetrics.filter(m => {
    const d = new Date(m.date);
    return d >= startDate && d <= endDate;
  });

  const totalSpend = recentMetrics.reduce((s, m) => s + m.amountSpent, 0);
  const totalImpressions = recentMetrics.reduce((s, m) => s + m.impressions, 0);
  const totalClicks = recentMetrics.reduce((s, m) => s + m.clicks, 0);
  const totalPurchases = recentMetrics.reduce((s, m) => s + m.purchases, 0);
  const avgCtr = totalImpressions > 0 ? (totalClicks / totalImpressions * 100).toFixed(2) : '0';
  const roas = totalSpend > 0 ? ((totalPurchases * 45) / totalSpend).toFixed(2) : '0';

  const q = question.toLowerCase();

  if (q.includes('last 30') || q.includes('happened') || q.includes('overview') || q.includes('account')) {
    return `## Account Overview — Last 30 Days

Here's a summary of your ad account performance:

| Metric | Value |
|--------|-------|
| **Total Spend** | ${formatCurrency(totalSpend)} |
| **Impressions** | ${formatNumber(totalImpressions)} |
| **Clicks** | ${formatNumber(totalClicks)} |
| **CTR** | ${avgCtr}% |
| **Purchases** | ${formatNumber(totalPurchases)} |
| **ROAS** | ${roas}x |

**Key Observations:**
- 📈 Your Meta account is your top spend driver, accounting for ~60% of total budget
- 🎯 Video ads are outperforming static images by 2.3x on hook rate
- ⚠️ CTR has declined 8% compared to the previous 30 days — some creatives may be experiencing fatigue
- ✅ Your "UGC Testimonial" creative style continues to deliver the strongest ROAS at 3.2x

**Recommendation:** Consider refreshing the top 3 ads that have been running for 45+ days, as their hook rates have dropped below 15%.`;
  }

  if (q.includes('fatigue') || q.includes('tired')) {
    return `## Ad Fatigue Analysis

I've identified **4 ads showing signs of creative fatigue** based on declining CTR and rising CPMs over the last 2 weeks:

| Ad Name | CTR Trend | CPM Trend | Days Running | Action |
|---------|-----------|-----------|--------------|--------|
| UGC Testimonial - Happy Customer | ▼ -32% | ▲ +18% | 47 days | 🔴 Refresh |
| Product Demo - 60s Overview | ▼ -21% | ▲ +12% | 38 days | 🟡 Monitor |
| Social Proof - 10k Reviews | ▼ -18% | ▲ +9% | 41 days | 🟡 Monitor |
| Before/After Transformation | ▼ -15% | ▲ +7% | 29 days | 🟢 Watch |

**What's happening:** Audience frequency has increased to 3.8+ for these ads, meaning your target audience has seen them multiple times, reducing novelty and engagement.

**Recommended actions:**
1. Pause "UGC Testimonial - Happy Customer" and create a fresh variation
2. Test new hooks for the "Product Demo" ad — try a question-based opener instead of the current bold statement
3. Expand your audience targeting to reduce frequency`;
  }

  if (q.includes('campaign') || q.includes('performing')) {
    return `## Campaign Performance Summary

**Top Performing Campaigns:**

| Campaign | Spend | ROAS | CTR | Status |
|----------|-------|------|-----|--------|
| Summer Sale 2024 | ${formatCurrency(45231)} | 3.8x | 3.2% | 🟢 Strong |
| Product Launch - Pro | ${formatCurrency(28445)} | 2.9x | 2.8% | 🟢 Good |

**Underperforming Campaigns:**

| Campaign | Spend | ROAS | CTR | Issue |
|----------|-------|------|-----|-------|
| Brand Awareness Q3 | ${formatCurrency(31200)} | 0.9x | 1.1% | Low CTR |
| Lead Gen - B2B | ${formatCurrency(15800)} | 1.4x | 0.8% | High CPL |

**Analysis:**
- Your retargeting campaigns are delivering 2.3x better ROAS than prospecting campaigns
- The "Lookalike - Top Customers" audience is your most efficient, with CPA 40% below account average
- Consider shifting 20% of Brand Awareness budget to the Summer Sale retargeting campaign`;
  }

  if (q.includes('top') || q.includes('winning') || q.includes('best creative')) {
    return `## Top 5 Winning Creatives — Last 30 Days

**Ranked by ROAS:**

### 1. 🥇 "UGC Testimonial - Happy Customer Story"
- ROAS: **4.2x** | Spend: $8,340 | CTR: 4.1%
- **Why it works:** Authentic social proof, relatable narrator, strong emotional hook. Hook rate is 72% (vs 45% account avg).

### 2. 🥈 "Before/After Transformation"
- ROAS: **3.9x** | Spend: $6,120 | CTR: 3.8%
- **Why it works:** Visual contrast creates immediate curiosity. "Before" frame stops the scroll.

### 3. 🥉 "Product Demo - 60s Overview"
- ROAS: **3.4x** | Spend: $12,450 | CTR: 3.2%
- **Why it works:** Clear value demonstration. Highest completion rate at 22% (vs 8% avg).

### 4. "Social Proof - 10k Reviews"
- ROAS: **3.1x** | Spend: $5,200 | CTR: 2.9%
- **Why it works:** Authority through numbers. Addresses purchase hesitation directly.

### 5. "Free Trial - No Credit Card"
- ROAS: **2.8x** | Spend: $9,870 | CTR: 2.7%
- **Why it works:** Removes friction. "No credit card" copy reduces risk perception.

**Common pattern:** All top performers feature people, have a clear hook in the first 3 seconds, and address a specific pain point.`;
  }

  return `## AI Analysis

Based on your ad account data, here's what I found:

**Account Performance (Last 30 Days):**
- Total Spend: **${formatCurrency(totalSpend)}**
- Impressions: **${formatNumber(totalImpressions)}**
- Clicks: **${formatNumber(totalClicks)}**
- ROAS: **${roas}x**

**Key Insights:**
- Your video ads have a 45% higher engagement rate than static images
- UGC-style creatives consistently outperform branded content by 2.1x on CTR
- Your best performing audience is "Lookalike - Top Customers" with a 3.4x ROAS

**Top Recommendation:** Your current ad creative rotation suggests 3-4 ads could benefit from refreshing. Would you like me to identify which specific ads are showing fatigue signals?`;
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
        isUser ? 'bg-gray-200' : 'bg-[#1a3a2a]'
      }`}>
        {isUser ? (
          <span className="text-xs font-bold text-gray-600">A</span>
        ) : (
          <Sparkles size={14} className="text-white" />
        )}
      </div>
      <div className={`max-w-2xl ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        <div className={`rounded-2xl px-4 py-3 text-sm ${
          isUser
            ? 'bg-[#1a3a2a] text-white rounded-tr-sm'
            : 'bg-white border border-gray-200 text-gray-800 rounded-tl-sm'
        }`}>
          {isUser ? (
            <p>{message.content}</p>
          ) : (
            <div className="prose prose-sm max-w-none">
              {message.content.split('\n').map((line, i) => {
                if (line.startsWith('## ')) return <h3 key={i} className="font-bold text-base mt-0 mb-2">{line.replace('## ', '')}</h3>;
                if (line.startsWith('### ')) return <h4 key={i} className="font-bold text-sm mt-3 mb-1">{line.replace('### ', '')}</h4>;
                if (line.startsWith('**') && line.endsWith('**')) return <p key={i} className="font-bold">{line.replace(/\*\*/g, '')}</p>;
                if (line.startsWith('- ')) return <p key={i} className="ml-3">• {line.slice(2)}</p>;
                if (line.startsWith('| ')) {
                  const cells = line.split('|').filter(c => c.trim());
                  const isHeader = cells[0].includes('---') || (i > 0 && message.content.split('\n')[i-1]?.startsWith('| '));
                  if (cells.every(c => c.trim().startsWith('---'))) return null;
                  return (
                    <div key={i} className="flex gap-0 text-xs font-medium border-b border-gray-100 py-1">
                      {cells.map((cell, j) => (
                        <span key={j} className="flex-1 px-2 text-gray-700" dangerouslySetInnerHTML={{ __html: cell.trim().replace(/\*\*/g, '') }} />
                      ))}
                    </div>
                  );
                }
                if (line.trim() === '') return <br key={i} />;
                return <p key={i} className="mb-1">{line}</p>;
              })}
            </div>
          )}
        </div>
        <span className="text-[10px] text-gray-400 px-1">
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  );
}

export function AIResearchPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: Message = { role: 'user', content: text, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    await new Promise(r => setTimeout(r, 1200 + Math.random() * 800));

    const aiResponse = generateAIResponse(text);
    const assistantMsg: Message = { role: 'assistant', content: aiResponse, timestamp: new Date() };
    setMessages(prev => [...prev, assistantMsg]);
    setLoading(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Header breadcrumbs={[{ label: 'Superads AI' }]} showAI={false} />

      <div className="flex-1 overflow-hidden flex flex-col">
        {messages.length === 0 ? (
          /* Empty state */
          <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
            <div className="w-14 h-14 bg-[#1a3a2a] rounded-2xl flex items-center justify-center mb-4">
              <Sparkles size={28} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">What would you like to ask your data?</h1>
            <p className="text-gray-500 text-sm mb-8 text-center max-w-md">
              Ask anything about your ad performance, creative insights, or get AI-powered recommendations.
            </p>

            <div className="grid grid-cols-1 gap-2 w-full max-w-lg">
              {SUGGESTED_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(prompt.text)}
                  className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-xl text-left text-sm text-gray-700 hover:border-[#2d7a4f] hover:bg-green-50 transition-all group"
                >
                  <div className="w-8 h-8 bg-gray-100 group-hover:bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors">
                    <prompt.icon size={15} className="text-gray-500 group-hover:text-[#2d7a4f]" />
                  </div>
                  <span>{prompt.text}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Messages */
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5 scrollbar-thin">
            {messages.map((msg, i) => (
              <MessageBubble key={i} message={msg} />
            ))}
            {loading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-[#1a3a2a] flex items-center justify-center">
                  <Sparkles size={14} className="text-white" />
                </div>
                <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3">
                  <div className="flex gap-1 items-center h-5">
                    {[0, 1, 2].map(i => (
                      <div
                        key={i}
                        className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"
                        style={{ animationDelay: `${i * 0.15}s` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}

        {/* Input */}
        <div className="border-t border-gray-200 bg-white px-6 py-4">
          <form onSubmit={handleSubmit} className="flex items-end gap-3 max-w-3xl mx-auto">
            <div className="flex-1 relative">
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
                placeholder="Ask anything about your ad data..."
                rows={1}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-400 resize-none focus:outline-none focus:border-[#2d7a4f] focus:bg-white transition-colors"
                style={{ minHeight: '44px', maxHeight: '120px' }}
              />
              {/* Account context */}
              <div className="absolute bottom-2 right-2 flex items-center gap-1">
                <span className="text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-md">
                  {adAccounts.length} accounts
                </span>
              </div>
            </div>
            <button
              type="button"
              className="p-2.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <Mic size={18} />
            </button>
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="p-2.5 bg-[#1a3a2a] text-white rounded-xl hover:bg-[#243d2e] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
