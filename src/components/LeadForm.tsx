import { useMemo } from 'react';
import { ShieldCheck, Zap } from 'lucide-react';
import { LeadPayload } from '../types/lead';
import { captureUtmParams } from '../utils/utm';

interface LeadFormProps {
  selectedBillRange?: string;
  onSuccess?: (payload: LeadPayload) => void;
}

const ELPHANT_FORM_URL = 'https://app.elphantcrm.com/f/sqxhi8iy';

export function LeadForm({ selectedBillRange }: LeadFormProps) {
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

      {/* Formulário Incorporado ElphantCRM */}
      <div className="w-full overflow-hidden rounded-xl bg-white">
        <iframe
          src={iframeSrc}
          width="100%"
          height="420"
          style={{ border: 0 }}
          loading="eager"
          title="LP VSL - FEIRÃO SOLAR - FORZ ENERGIA"
          className="block w-full"
        />
      </div>

      <div className="mt-2 flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-500">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
        <span>Cadastro gratuito e sem compromisso</span>
      </div>
    </div>
  );
}
