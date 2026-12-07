import { useMemo, useState, useEffect } from 'react';
import { LeadPayload } from '../types/lead';
import { captureUtmParams } from '../utils/utm';

interface LeadFormProps {
  selectedBillRange?: string;
  onSuccess?: (payload: LeadPayload) => void;
}

const ELPHANT_FORM_URL = 'https://app.elphantcrm.com/f/sqxhi8iy';
const ELPHANT_ORIGIN = 'https://app.elphantcrm.com';
const ELPHANT_FORM_CODE = 'sqxhi8iy';

export function LeadForm({ selectedBillRange }: LeadFormProps) {
  const [iframeHeight, setIframeHeight] = useState<number>(720);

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
      const data = event.data || {};
      if (
        event.origin !== ELPHANT_ORIGIN ||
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
        setIframeHeight(Math.max(360, Math.ceil(data.height)));
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  return (
    <div id="formulario-feirao" className="relative z-10 w-full">
      {selectedBillRange && (
        <div className="mx-auto mb-2 max-w-[560px] rounded-xl border border-[#FFB800]/40 bg-[#041026]/90 px-4 py-2 text-center text-xs font-semibold text-white backdrop-blur-md">
          Faixa simulada selecionada:{' '}
          <strong className="font-extrabold text-[#FFB800]">
            {selectedBillRange}
          </strong>
        </div>
      )}

      <iframe
        id="elphantcrm-lead-form-sqxhi8iy"
        src={iframeSrc}
        width="100%"
        height={iframeHeight}
        style={{ border: 0, display: 'block', height: `${iframeHeight}px` }}
        loading="eager"
        title="Formulário FEIRÃO SOLAR - FORZ ENERGIA"
        className="w-full bg-transparent transition-[height] duration-200"
      />
    </div>
  );
}
