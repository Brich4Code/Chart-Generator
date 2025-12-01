import React, { useState } from 'react';

interface Props {
  onSubmit: (text: string) => void;
  isLoading: boolean;
}

const InputForm: React.FC<Props> = ({ onSubmit, isLoading }) => {
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onSubmit(text);
    }
  };

  const loadExample = () => {
    setText(`MENS - Jyong Biotech Ltd. Ordinary Shares
Price Drop: -14.24%
Current Market Cap: $2.7B
Market Cap Decrease: $447M
Exchange: XNAS
Sector:
Litigation Viability: Medium
Revelation Event Found: Yes
Jyong Biotech Ltd. (MENS) Litigation Snapshot
1. Flash Summary – On Nov 25 2025, MENS fell 14.2% the trading day after management issued a non-binding South-Korean licensing LOI for lead drug MCS-2. Investors viewed the “no-terms/no-timeline” update as a negative surprise that undercut prior commercialization assurances, triggering an outsized sell-off vs. a rising market. The LOI could function as a corrective disclosure because it arguably revealed earlier over-optimistic statements about “imminent” regional deals—viability: maybe.
2. Price-Drop Context
MENS –14.2% on 11/25/25(finance.yahoo.com)
SPDR S&P Biotech ETF (XBI) +1.5%(markets.financialcontent.com)
S&P 500 +0.9% (the broad tape advanced)(apnews.com)
3. Relevant Revelation Events (directly tied to the 11/25 drop)
11/24/25 08:30 ET – Company press release (8-K-equivalent) – “Jyong Biotech Signs Non-Binding Letter of Intent with Leading South-Korean Pharmaceutical Company to Evaluate In-Licensing of MCS-2” – first admission that any Korean deal is only exploratory, contains no financial terms or exclusivity; signals delays vs. prior guidance.(streetinsider.com)
4. Loss-Causation Analysis –
The market initially absorbed the 11/24 morning LOI, but by the next session investors reassessed its implications: the document is explicitly “non-binding,” provides no cash up-front, and reiterates that MCS-2 “remains investigational.” Those facts clash with management’s IPO-roadshow narrative that definitive regional licenses would be secured by year-end 2025. With biotech peers (XBI +1.5%) and the S&P 500 (+0.9%) both green, the 14.2% single-day decline in MENS points to company-specific information rather than macro forces, satisfying the loss-causation prong for pleading purposes.(streetinsider.com)
5. Scienter Indicators
June 2025 IPO/F-1 marketing materials emphasized “near-term licensing revenues” for MCS-2; the 11/24 LOI shows the process is still preliminary.(sec.gov)
Stock-promotion style volatility (187% August spike, -49% plunge flagged by InvestingPro) may evidence motive/opportunity.(investing.com)
6. Litigation Viability Score – Medium: single-day drop on revelation that progress had been overstated supports a colorable §10(b) theory, but plaintiffs must link earlier misstatements to the LOI’s “non-binding” reality and develop scienter evidence beyond optimistic puffery.`);
  };

  return (
    <div className="w-full bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-white font-semibold text-lg">Input Litigation Snapshot</h3>
        <button 
          type="button"
          onClick={loadExample}
          className="text-xs text-blue-400 hover:text-blue-300 underline"
        >
          Load Example
        </button>
      </div>
      <form onSubmit={handleSubmit}>
        <textarea
          className="w-full h-64 bg-slate-900 text-slate-200 p-4 rounded-lg border border-slate-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none resize-none font-mono text-xs leading-relaxed transition-all"
          placeholder="Paste structured text block here..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={isLoading}
        />
        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={isLoading || !text.trim()}
            className={`px-6 py-2.5 rounded-lg font-medium text-white transition-all transform active:scale-95 ${
              isLoading || !text.trim()
                ? 'bg-slate-600 cursor-not-allowed opacity-50'
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-lg shadow-blue-500/20'
            }`}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </span>
            ) : (
              'Generate Chart'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default InputForm;