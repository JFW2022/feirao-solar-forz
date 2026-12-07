import { useMemo, useState, useEffect } from 'react';
import { ShieldCheck, Zap, Users, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { LeadPayload } from '../types/lead';
import { captureUtmParams } from '../utils/utm';

interface LeadFormProps {
  selectedBillRange?: string;
  onSuccess?: (payload: LeadPayload) => void;
}

const ELPHANT_FORM_URL = 'https://app.elphantcrm.com/f/sqxhi8iy';
const ELPHANT_ORIGIN = 'https://app.elphantcrm.com';
const ELPHANT_FORM_CODE = 'sqxhi8iy';

const DEFAULT_GROUP_URL =
  'https://chat.whatsapp.com/FN38VBBRq8jD0mxsNpZMcU?s=cl&p=i&iam=2';

export function LeadForm({ selectedBillRange, onSuccess }: LeadFormProps) {
  const [iframeHeight, setIframeHeight] = useState<number>(430);
  const [submitted, setSubmitted] = useState(false);

  const groupUrlEnv = import.meta.env.VITE_WHATSAPP_GROUP_URL?.trim();
  const groupButtonHref =
    groupUrlEnv && !groupUrlEnv.includes('placeholder')
      ? groupUrlEnv
      : DEFAULT_GROUP_URL;

  const iframeSrc = useMemo(() => {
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

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== ELPHANT_ORIGIN) return;
      const data = event.data;
      if (
        !data ||
        typeof data !== 'object' ||
        data.source !== 'elphantcrm' ||
        data.form !== ELPHANT_FORM_CODE
      ) {
        return;
      }

      if (
        data.type === 'elphantcrm:lead-form:resize' &&
        typeof data.height === 'number' &&
        Number.isFinite(data.height)
      ) {
        const nextHeight = Math.max(360, Math.min(900, Math.ceil(data.height)));
        setIframeHeight(nextHeight);
      }

      if (data.type === 'elphantcrm:lead-form:submitted') {
        setSubmitted(true);
        const payload: LeadPayload = {
          nome: '',
          email: '',
          whatsapp: '',
          whatsappLimpo: '',
          estado: 'GO',
          cidade: '',
          concessionaria: 'Equatorial GO / Neoenergia DF',
          valorContaLuz: selectedBillRange || '',
          tipoImovel: 'Residencial',
          campanha: 'Mega Feirão Solar 15/12',
          condicaoFeirao:
            'Até 15% OFF + Até 120x S/ Entrada + Até 120 dias de carência',
          utm: captureUtmParams(),
          referrer:
            typeof document !== 'undefined'
              ? document.referrer || 'direto'
              : 'direto',
          pageUrl: typeof window !== 'undefined' ? window.location.href : '',
          dataHora: new Date().toISOString(),
        };
        if (onSuccess) {
          onSuccess(payload);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onSuccess, selectedBillRange]);

  return (
    <div
      id="formulario-feirao"
      className="relative z-10 w-full rounded-2xl border border-[#0099FF]/35 bg-white p-5 shadow-2xl sm:p-6"
    >
      {/* Header do Card */}
      <div className="mb-3 border-b border-slate-100 pb-4">
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#041026] px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#FFB800]">
          <Zap className="h-3.5 w-3.5 fill-[#FFB800] text-[#FFB800]" />
          15% OFF Exclusivo • Vagas Limitadas!
        </div>
        <h2 className="font-display text-xl font-black leading-tight tracking-tight text-[#041026] sm:text-2xl">
          Preencha e garanta sua vaga para ter a melhor condição no nosso feirão
        </h2>
      </div>

      {selectedBillRange && (
        <div className="mb-3 rounded-xl border border-[#0066FF]/20 bg-[#0066FF]/5 px-3.5 py-2 text-xs font-semibold text-[#003882]">
          Faixa simulada selecionada:{' '}
          <strong className="font-extrabold">{selectedBillRange}</strong>
        </div>
      )}

      {/* Formulário Incorporado ElphantCRM com altura dinâmica */}
      <div className="w-full overflow-hidden rounded-xl bg-white">
        <iframe
          src={iframeSrc}
          width="100%"
          height={iframeHeight}
          style={{ border: 0, height: `${iframeHeight}px` }}
          loading="eager"
          title="Formulário FEIRÃO SOLAR - FORZ ENERGIA"
          className="block w-full transition-[height] duration-200"
        />
      </div>

      {/* Botão do Grupo VIP exibido automaticamente após envio (elphantcrm:lead-form:submitted) */}
      {submitted && (
        <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-50 p-4 text-center">
          <p className="mb-2.5 flex items-center justify-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Cadastro confirmado! Último passo:
          </p>
          <a
            href={groupButtonHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3.5 text-center text-sm font-black uppercase tracking-wide text-[#041026] shadow-lg shadow-emerald-500/25 transition-all hover:bg-emerald-400 active:translate-y-[1px]"
          >
            <Users className="h-5 w-5 shrink-0" />
            Entrar no Grupo do Feirão
            <ArrowUpRight className="h-5 w-5 shrink-0" />
          </a>
        </div>
      )}

      <div className="mt-2 flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-500">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
        <span>Cadastro gratuito e sem compromisso</span>
      </div>
    </div>
  );
}
