import { useState } from 'react';
import { Check, Code2, Copy, Download } from 'lucide-react';
import type { WeatherBundle } from '../types/weather';
import { exportForecastCsv, exportRawJson } from '../utils/weatherLogic';

interface ApiDataPageProps {
  bundle: WeatherBundle | null;
  defaultLocation: string;
}

export function ApiDataPage({ bundle, defaultLocation }: ApiDataPageProps) {
  const [snippetLang, setSnippetLang] = useState<'curl' | 'js' | 'python'>('curl');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const queryForSnippet = encodeURIComponent(bundle?.query || defaultLocation || 'kurellagudem');
  const endpoint = `https://wttr.in/${queryForSnippet}?format=j1`;

  const snippets: Record<'curl' | 'js' | 'python', string> = {
    curl: `curl -s "${endpoint}" | jq '.current_condition[0]'`,
    js: `const res = await fetch("${endpoint}");\nconst data = await res.json();\nconsole.log(data.current_condition[0].temp_C, data.weather[0].astronomy[0]);`,
    python: `import requests\n\nurl = "${endpoint}"\ndata = requests.get(url, timeout=10).json()\ncurrent = data["current_condition"][0]\nprint(f"{current['temp_C']}°C - {current['weatherDesc'][0]['value']}")`,
  };

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-6">
      {/* Export Bar */}
      <section className="rounded-2xl bg-white dark:bg-[#1C212C] border border-transparent dark:border-[#262D3B] shadow-[0_2px_12px_-6px_rgba(15,23,42,0.08)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#14161A] dark:text-[#F3F5F8]">
            Export & Endpoint Inspector
          </h2>
          <p className="text-xs font-mono text-slate-400 dark:text-slate-500 mt-1 break-all">
            {endpoint}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={!bundle}
            onClick={() => bundle && exportForecastCsv(bundle.days, bundle.locationName)}
            className="btn btn-sm bg-slate-100 dark:bg-[#252C3B] hover:bg-slate-200 dark:hover:bg-[#2E374A] text-[#14161A] dark:text-[#F1F3F7] border-0 gap-1.5"
          >
            <Download className="h-3.5 w-3.5" />
            Download CSV
          </button>
          <button
            type="button"
            disabled={!bundle}
            onClick={() => bundle && exportRawJson(bundle.rawWttr, bundle.locationName)}
            className="btn btn-sm bg-[#14161A] dark:bg-white text-white dark:text-[#14161A] border-0 hover:opacity-90 gap-1.5"
          >
            <Code2 className="h-3.5 w-3.5" />
            Raw wttr JSON
          </button>
        </div>
      </section>

      {/* Code Snippets */}
      <section className="rounded-2xl bg-white dark:bg-[#1C212C] border border-transparent dark:border-[#262D3B] shadow-[0_2px_12px_-6px_rgba(15,23,42,0.08)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <h3 className="font-display text-base font-semibold text-[#14161A] dark:text-[#F3F5F8]">
              Fetch & Scraping Snippets
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Query structured JSON directly without brittle HTML scraping
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#141821]">
            {(['curl', 'js', 'python'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setSnippetLang(lang)}
                className={`px-3 py-1 text-xs font-medium rounded-lg cursor-pointer transition-colors ${
                  snippetLang === lang
                    ? 'bg-white dark:bg-[#262D3B] text-[#14161A] dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-[#14161A] dark:hover:text-white'
                }`}
              >
                {lang === 'js' ? 'JavaScript' : lang === 'curl' ? 'cURL' : 'Python'}
              </button>
            ))}
          </div>
        </div>

        <div className="relative rounded-xl bg-[#0F131A] text-slate-100 p-4 font-mono text-xs leading-relaxed overflow-x-auto">
          <button
            type="button"
            onClick={() => copyText(snippets[snippetLang], snippetLang)}
            className="absolute right-3 top-3 p-1.5 rounded-md bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer"
            aria-label="Copy snippet"
          >
            {copiedKey === snippetLang ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </button>
          <pre className="pr-10 whitespace-pre-wrap break-all">{snippets[snippetLang]}</pre>
        </div>
      </section>

      {/* Live Payload Preview */}
      {bundle && (
        <section className="rounded-2xl bg-white dark:bg-[#1C212C] border border-transparent dark:border-[#262D3B] shadow-[0_2px_12px_-6px_rgba(15,23,42,0.08)] p-5 sm:p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display text-base font-semibold text-[#14161A] dark:text-[#F3F5F8]">
              Live JSON Payload ({bundle.locationName})
            </h3>
            <button
              type="button"
              onClick={() =>
                copyText(JSON.stringify(bundle.rawWttr.current_condition[0], null, 2), 'json')
              }
              className="text-xs font-medium text-[#3B5BDB] dark:text-[#7E9BFF] hover:underline flex items-center gap-1 cursor-pointer"
            >
              {copiedKey === 'json' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedKey === 'json' ? 'Copied' : 'Copy JSON'}
            </button>
          </div>
          <pre className="rounded-xl bg-slate-50 dark:bg-[#0F131A] border border-slate-200 dark:border-[#252C3B] p-4 text-xs font-mono text-slate-700 dark:text-slate-300 overflow-x-auto max-h-[380px] leading-relaxed">
            {JSON.stringify(
              {
                nearest_area: bundle.rawWttr.nearest_area?.[0],
                current_condition: bundle.rawWttr.current_condition?.[0],
                astronomy: bundle.rawWttr.weather?.[0]?.astronomy?.[0],
              },
              null,
              2
            )}
          </pre>
        </section>
      )}
    </div>
  );
}
