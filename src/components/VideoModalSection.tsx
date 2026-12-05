import { useState, useEffect, useRef, useCallback } from 'react';
import { ArrowRight, Play, Volume2, VolumeX, X, Maximize2 } from 'lucide-react';

interface VideoModalSectionProps {
  onGoToForm: () => void;
}

const ArrowDown = ({
  align = 'center',
}: {
  align?: 'left' | 'center' | 'right';
}) => {
  const justifyClass =
    align === 'right'
      ? 'justify-end pr-[22%]'
      : align === 'left'
        ? 'justify-start pl-[22%]'
        : 'justify-center';

  return (
    <div className={`flex w-full items-center py-1.5 ${justifyClass}`}>
      <svg
        width="18"
        height="34"
        viewBox="0 0 18 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle
          cx="9"
          cy="6"
          r="4.5"
          fill="#FFB800"
          stroke="#041026"
          strokeWidth="2.5"
        />
        <line
          x1="9"
          y1="10.5"
          x2="9"
          y2="27"
          stroke="#003882"
          strokeWidth="2.5"
        />
        <polygon points="4,25 9,34 14,25" fill="#003882" />
      </svg>
    </div>
  );
};

const ArrowHorizontal = ({ direction }: { direction: 'right' | 'left' }) => (
  <div className="mx-1 flex shrink-0 items-center justify-center sm:mx-2">
    {direction === 'right' ? (
      <svg
        width="44"
        height="18"
        viewBox="0 0 48 18"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle
          cx="6"
          cy="9"
          r="4.5"
          fill="#FFB800"
          stroke="#041026"
          strokeWidth="2.5"
        />
        <line
          x1="10.5"
          y1="9"
          x2="38"
          y2="9"
          stroke="#003882"
          strokeWidth="2.5"
        />
        <polygon points="36,4 45,9 36,14" fill="#003882" />
      </svg>
    ) : (
      <svg
        width="44"
        height="18"
        viewBox="0 0 48 18"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle
          cx="42"
          cy="9"
          r="4.5"
          fill="#FFB800"
          stroke="#041026"
          strokeWidth="2.5"
        />
        <line
          x1="37.5"
          y1="9"
          x2="10"
          y2="9"
          stroke="#003882"
          strokeWidth="2.5"
        />
        <polygon points="12,4 3,9 12,14" fill="#003882" />
      </svg>
    )}
  </div>
);

interface StepCardProps {
  step: string;
  badge?: string;
  text: string;
}

const StepCard = ({ step, badge, text }: StepCardProps) => (
  <div className="flex min-h-[110px] flex-1 min-w-0 flex-col justify-start rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 text-left shadow-sm transition-all hover:border-[#0066FF]/40 hover:shadow-md">
    <div className="mb-2 flex flex-wrap items-center gap-1.5">
      <span className="rounded-md bg-[#003882] px-2 py-0.5 text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-white">
        {step}
      </span>
      {badge && (
        <span className="rounded-md bg-[#FFB800]/20 px-2 py-0.5 text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-[#041026]">
          {badge}
        </span>
      )}
    </div>
    <p className="text-xs sm:text-[13px] font-semibold leading-relaxed text-slate-700">
      {text}
    </p>
  </div>
);

const DEFAULT_VIDEO_URL = '/videos/forz-vsl.mp4';

export function VideoModalSection({ onGoToForm }: VideoModalSectionProps) {
  const slotRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const userMutedRef = useRef(false);
  const dismissedRef = useRef(false);

  const [isSlotVisible, setIsSlotVisible] = useState(false);
  const [dismissedFloating, setDismissedFloating] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const videoUrl = import.meta.env.VITE_VIDEO_URL?.trim() || DEFAULT_VIDEO_URL;
  const isDirectMp4 =
    videoUrl.endsWith('.mp4') ||
    videoUrl.endsWith('.webm') ||
    videoUrl.includes('.mp4?');

  // Tenta iniciar já com áudio ativado; se o navegador bloquear antes do 1º clique,
  // inicia no mudo e libera o som automaticamente na primeira interação na página.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isDirectMp4) return;

    let cancelled = false;

    const tryAutoplayWithSound = async () => {
      try {
        video.muted = false;
        await video.play();
        if (!cancelled) setIsMuted(video.muted || video.volume === 0);
      } catch {
        video.muted = true;
        if (!cancelled) setIsMuted(true);
        video.play().catch(() => {});
      }
    };

    tryAutoplayWithSound();

    const unlockAudioOnFirstInteraction = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('[data-video-control="true"]')) return;
      if (userMutedRef.current || dismissedRef.current) return;
      const v = videoRef.current;
      if (!v) return;
      if (v.muted) {
        v.muted = false;
        setIsMuted(false);
      }
      if (v.paused) {
        v.play().catch(() => {});
      }
      window.removeEventListener('pointerdown', unlockAudioOnFirstInteraction);
      window.removeEventListener('touchend', unlockAudioOnFirstInteraction);
      window.removeEventListener('keydown', unlockAudioOnFirstInteraction);
    };

    window.addEventListener('pointerdown', unlockAudioOnFirstInteraction);
    window.addEventListener('touchend', unlockAudioOnFirstInteraction);
    window.addEventListener('keydown', unlockAudioOnFirstInteraction);

    return () => {
      cancelled = true;
      window.removeEventListener('pointerdown', unlockAudioOnFirstInteraction);
      window.removeEventListener('touchend', unlockAudioOnFirstInteraction);
      window.removeEventListener('keydown', unlockAudioOnFirstInteraction);
    };
  }, [isDirectMp4]);

  // Detecta se a seção original com o player grande está visível na tela
  useEffect(() => {
    const slotEl = slotRef.current;
    if (!slotEl || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsSlotVisible(entry.isIntersecting);
      },
      { threshold: 0.25 }
    );

    observer.observe(slotEl);
    return () => observer.disconnect();
  }, []);

  const toggleMute = useCallback((e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    userMutedRef.current = nextMuted;
    setIsMuted(nextMuted);
    if (video.paused) {
      video.play().catch(() => {});
    }
  }, []);

  const handleDismissFloating = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    dismissedRef.current = true;
    setDismissedFloating(true);
  }, []);

  // Ao clicar no vídeo flutuante, ativa o som e rola suavemente para o player grande na 2ª dobra
  const handleFloatingClick = useCallback(() => {
    const video = videoRef.current;
    if (video) {
      video.muted = false;
      userMutedRef.current = false;
      setIsMuted(false);
      if (video.paused) {
        video.play().catch(() => {});
      }
    }
    const target = slotRef.current || document.getElementById('como-funciona');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  const isFloating = !isSlotVisible && !dismissedFloating;

  return (
    <section
      id="como-funciona"
      className="w-full bg-[#F1F5F9] py-16 sm:py-24"
    >
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-12 px-4 sm:px-6 lg:flex-row lg:px-8">
        {/* Esquerda - Fluxo do Processo (Formato Oficial Erro-Zero) */}
        <div className="flex w-full flex-1 flex-col items-start gap-4">
          <span className="rounded-full bg-[#003882]/10 px-3.5 py-1 text-xs font-extrabold uppercase tracking-widest text-[#003882]">
            Passo a Passo Oficial
          </span>
          <h2 className="font-display text-3xl font-black tracking-tight text-[#041026] sm:text-4xl lg:text-5xl">
            Como vai funcionar o Mega Feirão Solar 12/12
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Siga os 4 passos simples abaixo para garantir as condições do nosso feirão:
          </p>

          {/* Desktop / Tablet Serpentine Grid */}
          <div className="mt-2 hidden sm:flex w-full max-w-[580px] flex-col">
            {/* Linha 1: Passo 01 -> Passo 02 */}
            <div className="flex w-full items-stretch">
              <StepCard
                step="Passo 01"
                text="Preencha o formulário no topo desta página e entre gratuitamente no nosso Grupo VIP silencioso do WhatsApp."
              />
              <ArrowHorizontal direction="right" />
              <StepCard
                step="Passo 02"
                text="Assim que entrar no nosso grupo VIP, nossa equipe de engenharia analisa o perfil da sua conta de luz para deixar sua proposta pré-aprovada."
              />
            </div>

            <ArrowDown align="right" />

            {/* Linha 2: Passo 04 <- Passo 03 */}
            <div className="flex w-full items-stretch">
              <StepCard
                step="Passo 04"
                text="Fechou sua condição no feirão? Cuidamos de toda a homologação junto à concessionária local da sua energia e entregamos seu sistema gerando economia em no máximo 30 dias."
              />
              <ArrowHorizontal direction="left" />
              <StepCard
                step="Passo 03"
                badge="Liberação no dia 12/12"
                text="No dia 12, dia do mega feirão, vamos liberar exclusivamente no grupo os lotes com até 15% OFF."
              />
            </div>

            <ArrowDown align="left" />

            {/* Conclusão */}
            <div className="flex min-h-[68px] w-full flex-col items-center justify-center gap-1 rounded-xl border border-emerald-400/30 bg-[#041026] p-4 text-center text-white shadow-md">
              <p className="text-sm font-black uppercase tracking-wider text-emerald-400">
                Resultado: Usina gerando energia e economia real todo mês
              </p>
              <p className="text-xs font-medium text-slate-300">
                Você livre dos aumentos das distribuidoras com monitoramento direto no celular
              </p>
            </div>
          </div>

          {/* Mobile Stacked Flow */}
          <div className="mt-2 flex sm:hidden w-full flex-col gap-2.5">
            <StepCard
              step="Passo 01"
              text="Preencha o formulário no topo desta página e entre gratuitamente no nosso Grupo VIP silencioso do WhatsApp."
            />
            <ArrowDown align="center" />
            <StepCard
              step="Passo 02"
              text="Assim que entrar no nosso grupo VIP, nossa equipe de engenharia analisa o perfil da sua conta de luz para deixar sua proposta pré-aprovada."
            />
            <ArrowDown align="center" />
            <StepCard
              step="Passo 03"
              badge="Liberação no dia 12/12"
              text="No dia 12, dia do mega feirão, vamos liberar exclusivamente no grupo os lotes com até 15% OFF."
            />
            <ArrowDown align="center" />
            <StepCard
              step="Passo 04"
              text="Fechou sua condição no feirão? Cuidamos de toda a homologação junto à concessionária local da sua energia e entregamos seu sistema gerando economia em no máximo 30 dias."
            />
            <ArrowDown align="center" />
            <div className="flex w-full flex-col items-center justify-center gap-1 rounded-xl border border-emerald-400/30 bg-[#041026] p-4 text-center text-white shadow-md">
              <p className="text-xs font-black uppercase tracking-wider text-emerald-400">
                Resultado: Usina gerando energia e economia todo mês
              </p>
              <p className="text-[11px] font-medium text-slate-300">
                Você livre dos aumentos da conta de luz com monitoramento no celular
              </p>
            </div>
          </div>
        </div>

        {/* Direita - Player Inline 9:16 que roda direto e acompanha a rolagem */}
        <div className="flex w-full flex-1 flex-col items-center justify-center gap-4">
          {/* Acima do vídeo */}
          <div className="flex items-center gap-2 rounded-full bg-[#003882] px-4 py-2 text-xs font-black uppercase tracking-wider text-[#FFB800] shadow-md">
            <Play className="h-4 w-4 fill-[#FFB800] text-[#FFB800]" />
            <span>ASSISTA AO VÍDEO E ENTENDA O PROCESSO</span>
          </div>

          {/* Slot fixo que reserva o espaço no layout (sem salto de altura ao flutuar) */}
          <div
            ref={slotRef}
            className="relative aspect-[9/16] w-full max-w-[300px] rounded-3xl bg-[#041026]/10 sm:max-w-[340px] lg:max-w-[380px]"
          >
            <div
              onClick={isFloating ? handleFloatingClick : undefined}
              title={
                isFloating
                  ? 'Clique para ampliar e ir direto para o vídeo'
                  : undefined
              }
              className={
                isFloating
                  ? 'group fixed bottom-3 right-3 z-40 aspect-[9/16] w-[148px] cursor-pointer overflow-hidden rounded-2xl border-2 border-[#FFB800] bg-black shadow-[0_20px_50px_rgba(0,0,0,0.65)] transition-all duration-300 hover:scale-[1.02] sm:bottom-5 sm:right-5 sm:w-[210px] lg:w-[250px]'
                  : 'absolute inset-0 overflow-hidden rounded-3xl border-4 border-[#041026] bg-black shadow-2xl transition-all duration-300'
              }
            >
              {isDirectMp4 ? (
                <video
                  ref={videoRef}
                  src={videoUrl}
                  poster="/images/video-cover.jpg"
                  autoPlay
                  loop
                  playsInline
                  controls={!isFloating}
                  onVolumeChange={(e) => {
                    const v = e.currentTarget;
                    setIsMuted(v.muted || v.volume === 0);
                  }}
                  preload="auto"
                  className="h-full w-full object-contain"
                />
              ) : (
                <iframe
                  src={videoUrl}
                  className="h-full w-full"
                  allow="autoplay; encrypted-media"
                  allowFullScreen
                  title="FORZ Energia Solar - Como funciona o Feirão"
                />
              )}

              {/* Controles rápidos sobrepostos no player flutuante */}
              {isDirectMp4 && isFloating && (
                <>
                  <button
                    type="button"
                    data-video-control="true"
                    onClick={handleDismissFloating}
                    aria-label="Minimizar vídeo flutuante"
                    className="absolute right-1.5 top-1.5 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-white shadow transition-colors hover:bg-black"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>

                  <div className="pointer-events-none absolute inset-x-1.5 bottom-1.5 z-10 flex items-center justify-between gap-1">
                    <button
                      type="button"
                      data-video-control="true"
                      onClick={toggleMute}
                      aria-label={
                        isMuted ? 'Ativar som do vídeo' : 'Silenciar vídeo'
                      }
                      className={`pointer-events-auto flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-[9px] font-black uppercase shadow-md transition-transform hover:scale-105 sm:px-2.5 sm:text-[10px] ${
                        isMuted
                          ? 'animate-pulse bg-[#FFB800] text-[#041026]'
                          : 'bg-[#041026]/85 text-[#FFB800] border border-[#FFB800]/50'
                      }`}
                    >
                      {isMuted ? (
                        <>
                          <VolumeX className="h-3 w-3" />
                          <span>Ativar som</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3 w-3" />
                          <span>Desativar som</span>
                        </>
                      )}
                    </button>

                    <span className="flex items-center gap-1 rounded-full bg-black/75 px-2 py-1 text-[10px] font-bold text-white backdrop-blur-sm">
                      <Maximize2 className="h-2.5 w-2.5 text-[#FFB800]" />
                      <span className="hidden sm:inline">Expandir</span>
                    </span>
                  </div>
                </>
              )}

              {/* Botão sempre visível no card principal para ativar ou desativar o som */}
              {isDirectMp4 && !isFloating && (
                <button
                  type="button"
                  data-video-control="true"
                  onClick={toggleMute}
                  aria-label={
                    isMuted ? 'Ativar som do vídeo' : 'Desativar som do vídeo'
                  }
                  className={`absolute right-2.5 top-2.5 z-10 flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider shadow-lg backdrop-blur-sm transition-transform hover:scale-105 ${
                    isMuted
                      ? 'animate-pulse border-[#FFB800] bg-[#FFB800] text-[#041026]'
                      : 'border-[#FFB800]/70 bg-[#041026]/90 text-[#FFB800]'
                  }`}
                >
                  {isMuted ? (
                    <>
                      <VolumeX className="h-3.5 w-3.5" />
                      <span>Ativar som</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>Desativar som</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Botão abaixo do vídeo */}
          <button
            type="button"
            onClick={onGoToForm}
            className="flex w-full max-w-[380px] cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[#FFB800] px-6 py-4 text-center font-black uppercase tracking-wide text-[#041026] shadow-lg shadow-[#FFB800]/25 transition-all hover:bg-[#ffc933] active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066FF]"
          >
            <span className="text-xs sm:text-sm md:text-base">
              GARANTIR MINHA VAGA NO GRUPO VIP
            </span>
            <ArrowRight className="h-5 w-5 shrink-0" />
          </button>
        </div>
      </div>
    </section>
  );
}
