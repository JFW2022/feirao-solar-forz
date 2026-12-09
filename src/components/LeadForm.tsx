import { useEffect, useRef } from 'react';
import { LeadPayload } from '../types/lead';

interface LeadFormProps {
  selectedBillRange?: string;
  onSuccess?: (payload: LeadPayload) => void;
}

const ELPHANT_EMBED_SCRIPT = 'https://app.elphantcrm.com/f/sqxhi8iy/embed.js';

export function LeadForm({ selectedBillRange }: LeadFormProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    // Garante que embed.js encontre o host no DOM após a montagem do React
    if (host.querySelector('iframe')) return;

    const script = document.createElement('script');
    script.src = ELPHANT_EMBED_SCRIPT;
    script.async = true;
    document.body.appendChild(script);

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
      host.innerHTML = '';
    };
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

      <div ref={hostRef} data-elphantcrm-form="sqxhi8iy" />
    </div>
  );
}
