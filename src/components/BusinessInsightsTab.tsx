import React, { useState } from 'react';
import { SalesRecord } from '../types';
import { generateBusinessInsights } from '../utils/insights';
import { formatCurrency, formatPercent } from '../utils/calculations';
import {
  Lightbulb,
  Award,
  AlertTriangle,
  TrendingDown,
  RotateCcw,
  Download,
  Copy,
  Check,
  CheckCircle2
} from 'lucide-react';

interface BusinessInsightsTabProps {
  filteredData: SalesRecord[];
}

export const BusinessInsightsTab: React.FC<BusinessInsightsTabProps> = ({ filteredData }) => {
  const report = generateBusinessInsights(filteredData);
  const [copied, setCopied] = useState(false);

  const handleCopyReport = () => {
    const reportText = `RETAIL SALES INTELLIGENCE - EXECUTIVE REPORT
Generated: ${new Date().toLocaleDateString()}
Total Records Analyzed: ${filteredData.length}

=== EXECUTIVE SUMMARY ===
${report.executiveSummaryText}

=== KEY METRICS ===
Net Sales: ${formatCurrency(report.overallKpi.totalNetSales)}
Sales Target: ${formatCurrency(report.overallKpi.totalTargetSales)}
Target Achievement Rate: ${formatPercent(report.overallKpi.targetAchievementRate)}
Average Transaction Value: ${formatCurrency(report.overallKpi.averageTransactionValue)}
Return Rate: ${formatPercent(report.overallKpi.returnRate)} (${formatCurrency(report.overallKpi.totalReturnAmount)})
Discount Rate: ${formatPercent(report.overallKpi.discountRate)} (${formatCurrency(report.overallKpi.totalDiscountAmount)})

=== STRATEGIC DIRECTIVES ===
${report.insights.map((ins, idx) => `${idx + 1}. [${ins.severity.toUpperCase()}] ${ins.title}\n   - ${ins.description}\n   - Recommendation: ${ins.recommendation || 'N/A'}`).join('\n\n')}

=== TOP REGION ===
${report.bestRegion ? `${report.bestRegion.region} Region (${formatCurrency(report.bestRegion.netSales)}, ${formatPercent(report.bestRegion.targetAchievement)} Target)` : 'N/A'}

=== STORES MISSING TARGET (${report.targetMissStores.length}) ===
${report.targetMissStores.map((s) => `- ${s.storeName} (${s.region}): Net ${formatCurrency(s.netSales)} vs Target ${formatCurrency(s.targetSales)} (Gap: ${formatCurrency(s.gap)})`).join('\n')}`;

    navigator.clipboard.writeText(reportText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadReport = () => {
    const reportText = `RETAIL SALES INTELLIGENCE - EXECUTIVE REPORT
Generated: ${new Date().toLocaleDateString()}
Total Records Analyzed: ${filteredData.length}

=== EXECUTIVE SUMMARY ===
${report.executiveSummaryText}

=== KEY METRICS ===
Net Sales: ${formatCurrency(report.overallKpi.totalNetSales)}
Sales Target: ${formatCurrency(report.overallKpi.totalTargetSales)}
Target Achievement Rate: ${formatPercent(report.overallKpi.targetAchievementRate)}
Average Transaction Value: ${formatCurrency(report.overallKpi.averageTransactionValue)}
Return Rate: ${formatPercent(report.overallKpi.returnRate)} (${formatCurrency(report.overallKpi.totalReturnAmount)})
Discount Rate: ${formatPercent(report.overallKpi.discountRate)} (${formatCurrency(report.overallKpi.totalDiscountAmount)})

=== STRATEGIC DIRECTIVES ===
${report.insights.map((ins, idx) => `${idx + 1}. [${ins.severity.toUpperCase()}] ${ins.title}\n   - ${ins.description}\n   - Recommendation: ${ins.recommendation || 'N/A'}`).join('\n\n')}

=== STORES MISSING TARGET (${report.targetMissStores.length}) ===
${report.targetMissStores.map((s) => `- ${s.storeName} (${s.region}): Net ${formatCurrency(s.netSales)} vs Target ${formatCurrency(s.targetSales)} (Gap: ${formatCurrency(s.gap)})`).join('\n')}`;

    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Retail_Executive_Report_${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Executive Report Header Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
              <Lightbulb className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Automated Business Intelligence & Action Plan</h2>
              <p className="text-xs text-slate-500">
                Rule-based executive summary, regional highlights, target gaps & risk alerts
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleCopyReport}
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Text'}</span>
            </button>

            <button
              onClick={handleDownloadReport}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-xs transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Report</span>
            </button>
          </div>
        </div>

        {/* Executive Summary Box */}
        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 text-xs text-slate-700 leading-relaxed font-medium">
          <div className="font-bold text-slate-900 mb-1.5 uppercase text-[11px] tracking-wider text-indigo-700">
            Executive Narrative
          </div>
          {report.executiveSummaryText}
        </div>
      </div>

      {/* Strategic Directives Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {report.insights.map((item) => (
          <div
            key={item.id}
            className={`border rounded-2xl p-5 shadow-xs flex flex-col justify-between ${
              item.severity === 'danger'
                ? 'bg-rose-50/40 border-rose-200'
                : item.severity === 'warning'
                ? 'bg-amber-50/40 border-amber-200'
                : 'bg-emerald-50/40 border-emerald-200'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  {item.severity === 'danger' ? (
                    <AlertTriangle className="w-5 h-5 text-rose-600" />
                  ) : item.severity === 'warning' ? (
                    <AlertTriangle className="w-5 h-5 text-amber-600" />
                  ) : (
                    <Award className="w-5 h-5 text-emerald-600" />
                  )}
                  <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                </div>
                {item.metric && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white/80 border border-slate-200/60 text-slate-800 shadow-2xs">
                    {item.metric}
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-700 mb-3 leading-relaxed">{item.description}</p>
            </div>

            {item.recommendation && (
              <div className="pt-3 border-t border-slate-200/60 bg-white/60 p-3 rounded-xl">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-0.5">
                  Action Recommendation
                </div>
                <div className="text-xs font-semibold text-slate-800">{item.recommendation}</div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Deep-Dive Action Lists: Stores Missing Target & High Return Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stores Missing Target */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <TrendingDown className="w-5 h-5 text-rose-600" />
              <h3 className="text-base font-bold text-slate-900">
                Stores Missing Sales Target ({report.targetMissStores.length})
              </h3>
            </div>
            <span className="text-xs text-rose-600 font-bold bg-rose-50 px-2.5 py-0.5 rounded-full">
              Intervention Needed
            </span>
          </div>

          {report.targetMissStores.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-500 flex flex-col items-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-2" />
              All stores are hitting or exceeding 100% target!
            </div>
          ) : (
            <div className="space-y-2.5">
              {report.targetMissStores.slice(0, 6).map((s) => (
                <div
                  key={s.storeId}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-900">{s.storeName}</div>
                    <div className="text-[10px] text-slate-500">
                      {s.region} Region &bull; {s.storeFormat}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-rose-600">{formatCurrency(s.gap)} Shortfall</div>
                    <div className="text-[10px] text-slate-500">
                      Net: {formatCurrency(s.netSales)} ({formatPercent(s.targetAchievement)} Target)
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* High Return Categories Warning */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <RotateCcw className="w-5 h-5 text-amber-600" />
              <h3 className="text-base font-bold text-slate-900">High Return Rate Categories</h3>
            </div>
            <span className="text-xs text-amber-600 font-bold bg-amber-50 px-2.5 py-0.5 rounded-full">
              Quality Audit
            </span>
          </div>

          <div className="space-y-2.5">
            {report.highReturnCategories.map((c) => (
              <div
                key={c.category}
                className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs"
              >
                <div>
                  <div className="font-bold text-slate-900">{c.category}</div>
                  <div className="text-[10px] text-slate-500">
                    Net Sales: {formatCurrency(c.netSales)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-amber-700">{formatPercent(c.returnRate)} Return Rate</div>
                  <div className="text-[10px] text-slate-500">
                    {formatCurrency(c.returnAmount)} Total Returned
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
