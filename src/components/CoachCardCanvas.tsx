import { useEffect, useRef, useState } from 'react';
import {
  CoachProfile,
  CuratedResult,
  RenderMetrics,
  RenderSettings,
} from '../types/coach';
import {
  CARD_LOGICAL_WIDTH,
  getCardLogicalHeight,
  loadImage,
  renderProfileCardToCanvas,
} from '../utils/renderProfileCanvas';

interface CoachCardCanvasProps {
  coach: CoachProfile;
  curated: CuratedResult;
  settings: RenderSettings;
  previewScale?: number;
  className?: string;
  onMetricsChange?: (metrics: RenderMetrics) => void;
}

export function CoachCardCanvas({
  coach,
  curated,
  settings,
  previewScale = 1.5,
  className = '',
  onMetricsChange,
}: CoachCardCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fontsReady, setFontsReady] = useState(false);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const logicalHeight = getCardLogicalHeight(settings);

  useEffect(() => {
    let active = true;
    document.fonts.ready.then(() => {
      if (active) setFontsReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (!coach.photoDataUrl) {
      setLoadedImg(null);
      return;
    }
    loadImage(coach.photoDataUrl).then((img) => {
      if (active) setLoadedImg(img);
    });
    return () => {
      active = false;
    };
  }, [coach.photoDataUrl]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const metrics = renderProfileCardToCanvas(
      canvas,
      coach,
      curated,
      settings,
      loadedImg,
      previewScale
    );
    onMetricsChange?.(metrics);
  }, [coach, curated, settings, loadedImg, fontsReady, previewScale, onMetricsChange]);

  return (
    <canvas
      ref={canvasRef}
      width={CARD_LOGICAL_WIDTH * previewScale}
      height={logicalHeight * previewScale}
      aria-label={`${coach.name} ${coach.title} 프로필 카드 미리보기`}
      className={`block w-full h-auto bg-white ${className}`}
    />
  );
}
