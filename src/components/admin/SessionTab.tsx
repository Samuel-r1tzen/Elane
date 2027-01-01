import React, { useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import {
  ChangeLogEntry,
  FaqItem,
  JournalArticle,
  LookbookLook,
  Product,
  SiteContent
} from '../../types';

interface SessionTabProps {
  products: Product[];
  lookbookItems: LookbookLook[];
  journalArticles: JournalArticle[];
  faqItems: FaqItem[];
  siteContent: SiteContent;
  changeLog: ChangeLogEntry[];
  onResetAll: () => void;
  onResetProducts: () => void;
  onResetPages: () => void;
  onResetEditorial: () => void;
}

export const SessionTab: React.FC<SessionTabProps> = ({
  products,
  lookbookItems,
  journalArticles,
  faqItems,
  siteContent,
  changeLog,
  onResetAll,
  onResetPages,
  onResetProducts,
  onResetEditorial
}) => {
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  const handleDownloadSnapshot = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      note: 'Temporary ÉLANE session snapshot (not persisted in app storage).',
      siteContent,
      products,
      lookbookItems,
      journalArticles,
      faqItems
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'elane-session-snapshot.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Temporary Mode Notice & Actions */}
      <div className="bg-[#121210] border border-[#252422] p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-serif text-2xl uppercase tracking-wide text-[#F3F0E9]">
            Temporary Session Controls
          </h2>
          <p className="text-xs text-[#77736D] mt-1 leading-relaxed max-w-2xl">
            Every edit made in this workspace lives strictly in memory for the current browser tab. Nothing is saved to a database or browser storage, and refreshing the page restores the original ÉLANE storefront.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            onClick={handleDownloadSnapshot}
            className="px-4 py-2.5 bg-[#F3F0E9] hover:bg-[#C9BDAA] text-[#0B0B0A] text-[11px] font-mono uppercase tracking-wider font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON Snapshot</span>
          </button>

          <button
            onClick={onResetPages}
            className="px-3.5 py-2.5 border border-[#252422] hover:border-[#C9BDAA] text-[11px] font-mono uppercase tracking-wider text-[#C9BDAA] hover:text-[#F3F0E9] cursor-pointer whitespace-nowrap"
          >
            Reset Pages
          </button>
          <button
            onClick={onResetProducts}
            className="px-3.5 py-2.5 border border-[#252422] hover:border-[#C9BDAA] text-[11px] font-mono uppercase tracking-wider text-[#C9BDAA] hover:text-[#F3F0E9] cursor-pointer whitespace-nowrap"
          >
            Reset Products
          </button>
          <button
            onClick={onResetEditorial}
            className="px-3.5 py-2.5 border border-[#252422] hover:border-[#C9BDAA] text-[11px] font-mono uppercase tracking-wider text-[#C9BDAA] hover:text-[#F3F0E9] cursor-pointer whitespace-nowrap"
          >
            Reset Editorial
          </button>

          {confirmResetAll ? (
            <div className="inline-flex items-center gap-2 px-3 py-2 border border-[#EF4444]/60 bg-[#0B0B0A]">
              <span className="text-[11px] font-mono text-[#F3F0E9]">Reset everything?</span>
              <button
                onClick={() => {
                  onResetAll();
                  setConfirmResetAll(false);
                }}
                className="text-[11px] font-mono uppercase text-[#EF4444] font-semibold cursor-pointer"
              >
                Confirm
              </button>
              <button
                onClick={() => setConfirmResetAll(false)}
                className="text-[11px] font-mono uppercase text-[#77736D] hover:text-[#F3F0E9] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmResetAll(true)}
              className="px-3.5 py-2.5 border border-[#252422] hover:border-[#EF4444] text-[11px] font-mono uppercase tracking-wider text-[#77736D] hover:text-[#EF4444] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All</span>
            </button>
          )}
        </div>
      </div>

      {/* Full Change Log */}
      <div className="bg-[#121210] border border-[#252422]">
        <div className="px-5 py-4 border-b border-[#252422] flex items-center justify-between">
          <h3 className="font-serif text-xl uppercase tracking-wide text-[#F3F0E9]">
            Session Edit Log
          </h3>
          <span className="font-mono text-xs text-[#77736D] tabular-nums">
            {changeLog.length} {changeLog.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {changeLog.length === 0 ? (
          <div className="p-8 text-xs text-[#77736D]">
            No edits recorded in this session yet.
          </div>
        ) : (
          <div className="divide-y divide-[#252422] max-h-96 overflow-y-auto">
            {changeLog.map((entry) => (
              <div
                key={entry.id}
                className="px-5 py-3 flex items-center justify-between gap-4 text-xs"
              >
                <div className="flex items-baseline gap-3 min-w-0">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#A66A45] shrink-0">
                    {entry.area}
                  </span>
                  <span className="text-[#F3F0E9] truncate">{entry.summary}</span>
                </div>
                <span className="font-mono text-[10px] text-[#77736D] shrink-0 tabular-nums">
                  {entry.timestamp}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
