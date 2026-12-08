import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { en, bn } from './messages';

// English / Bangla for the shop. The choice is remembered on this device (localStorage "bb-lang").
// Text typed in the admin (product names, hero text…) uses its Bangla version when one was filled in.
const Lang = createContext({ lang: 'en', setLang: () => {}, t: k => k, pick: a => a });
const DICTS = { en, bn };

function read() {
  try { const v = localStorage.getItem('bb-lang'); return v === 'bn' ? 'bn' : 'en'; } catch { return 'en'; }
}

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(read);
  const setLang = useCallback(next => {
    setLangState(next);
    try { localStorage.setItem('bb-lang', next); } catch { /* private mode */ }
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const value = useMemo(() => {
    const dict = DICTS[lang];
    const t = (key, vars) => {
      let text = dict[key] ?? en[key] ?? key;
      if (vars) for (const [k, v] of Object.entries(vars)) text = text.split('{' + k + '}').join(String(v));
      return text;
    };
    const pick = (enText, bnText) => (lang === 'bn' && bnText ? bnText : enText) || '';
    return { lang, setLang, t, pick };
  }, [lang, setLang]);
  return <Lang.Provider value={value}>{children}</Lang.Provider>;
}

export const useLang = () => useContext(Lang);

/** "3–5 years", "6–12 months", "9+ years" from ages stored in months (0 = not set). */
export function formatAge(min = 0, max = 0, t) {
  if (!min && !max) return '';
  const unit = m => (m < 24 ? 'm' : 'y');
  const n = m => (m < 24 ? m : Math.floor(m / 12));
  if (!max) return t('age.plus', { n: n(min), unit: t('age.' + unit(min)) });
  if (unit(min) === unit(max) || !min) return t('age.range', { from: n(min), to: n(max), unit: t('age.' + unit(max)) });
  return t('age.range', { from: min + ' ' + t('age.m'), to: n(max), unit: t('age.' + unit(max)) });
}
