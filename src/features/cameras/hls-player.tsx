import { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';

interface HlsPlayerProps {
  src: string;
  className?: string;
  poster?: string;
  controls?: boolean;
}

export function HlsPlayer({ src, className, poster, controls = false }: HlsPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    setError(null);

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
      return () => {
        video.removeAttribute('src');
        video.load();
      };
    }

    if (!Hls.isSupported()) {
      setError('HLS não suportado neste navegador');
      return undefined;
    }

    const hls = new Hls({ lowLatencyMode: true, enableWorker: true });
    hls.attachMedia(video);
    hls.loadSource(src);

    const onHlsError = (_event: unknown, data: { fatal: boolean; type: string }) => {
      if (data.fatal) {
        setError(`Falha no stream HLS (${data.type})`);
      }
    };
    hls.on(Hls.Events.ERROR, onHlsError);

    return () => {
      hls.off(Hls.Events.ERROR, onHlsError);
      hls.destroy();
    };
  }, [src]);

  if (error) {
    return (
      <div
        className={
          className ??
          'flex aspect-video w-full items-center justify-center bg-black/80 text-xs text-white/70'
        }
      >
        {error}
      </div>
    );
  }

  return (
    <video
      ref={videoRef}
      className={className ?? 'aspect-video w-full object-cover'}
      autoPlay
      muted
      playsInline
      controls={controls}
      poster={poster}
    />
  );
}
