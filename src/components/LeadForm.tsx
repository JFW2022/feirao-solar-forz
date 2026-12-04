import { useMemo } from 'react';
import {
  ShieldCheck,
  Zap,
  ArrowUpRight,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { LeadPayload } from '../types/lead';
import { captureUtmParams } from '../utils/utm';

interface LeadFormProps {
  selectedBillRange?: string;
  onSuccess?: (payload: LeadPayload) => void;
}

const ELPHANT_FORM_URL = 'https://app.elphantcrm.com/f/sqxhi8iy';

export function LeadForm({ selectedBillRange }: LeadFormProps) {
  const formHref = useMemo(() => {
    const utms = captureUtmParams();
    const search = new URLSearchParams();

    Object.entries(utms).forEach(([key, value]) => {
      if (value) search.set(key, value);
    });

    if (typeof window !== 'undefined' && window.location.search) {
      const raw = new URLSearchParams(window.location.search);
      ['gbraid', 'wbraid'].forEach((extraKey) => {
        const val = raw.get(extraKey);
        if (val) search.set(extraKey, val);
      });
    }

    const qs = search.toString();
    return qs ? `${ELPHANT_FORM_URL}?${qs}` : ELPHANT_FORM_URL;
  }, []);

  return (
    <div
      id="formulario-feirao"
      className="relative z-10 w-full rounded-2xl border border-[#0099FF]/35 bg-white p-6 shadow-2xl sm:p-8"
    >
      {/* Header do Card */}
      <div className="mb-5 border-b border-slate-100 pb-5">
        <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#041026] px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#FFB800]">
          <Zap className="h-3.5 w-3.5 fill-[#FFB800] text-[#FFB800]" />
          15% OFF Exclusivo • Vagas Limitadas!
        </div>
        <h2 className="font-display text-xl font-black leading-tight tracking-tight text-[#041026] sm:text-2xl">
          Preencha e garanta sua vaga para ter a melhor condição no nosso feirão
        </h2>
        <p className="mt-2 text-xs font-medium leading-relaxed text-slate-600 sm:text-sm">
          Clique no botão abaixo para abrir o formulário oficial de inscrição em uma nova aba e garantir sua condição exclusiva.
        </p>
      </div>

      {selectedBillRange && (
        <div className="mb-4 rounded-xl border border-[#0066FF]/20 bg-[#0066FF]/5 px-3.5 py-2.5 text-xs font-semibold text-[#003882]">
          Faixa simulada selecionada:{' '}
          <strong className="font-extrabold">{selectedBillRange}</strong>
        </div>
      )}

      {/* Destaques rápidos antes do clique */}
      <ul className="mb-6 space-y-2.5 text-xs font-semibold text-slate-700 sm:text-sm">
        <li className="flex items-center gap-2.5">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>Inscrição rápida (Nome, WhatsApp e E-mail)</span>
        </li>
        <li className="flex items-center gap-2.5">
          <Clock className="h-4 w-4 shrink-0 text-[#0066FF]" />
          <span>Atendimento prioritário em Goiás e Distrito Federal</span>
        </li>
        <li className="flex items-center gap-2.5">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>Até 15% OFF + parcelamento em até 120x sem entrada</span>
        </li>
      </ul>

      {/* Botão CTA abrindo o formulário ElphantCRM em nova aba */}
      <a
        href={formHref}
        target="_blank"
        rel="noopener noreferrer"
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFB800] px-5 py-4 text-center text-sm font-black uppercase tracking-wide text-[#041026] shadow-lg shadow-[#FFB800]/25 transition-all hover:bg-[#ffc933] active:translate-y-[1px] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#041026] focus-visible:ring-offset-2 sm:text-base"
      >
        ENTRAR NO GRUPO VIP DO FEIRÃO
        <ArrowUpRight className="h-5 w-5 shrink-0" />
      </a>

      <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-500">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
        <span>Cadastro gratuito e sem compromisso</span>
      </div>
    </div>
  );
}
