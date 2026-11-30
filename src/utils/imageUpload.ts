/**
 * Reads an image file and resizes it to a crisp square-friendly resolution (max 760px)
 * so it stays sharp on 2x PNG exports while fitting comfortably in localStorage.
 */
export function readAndResizePortraitFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('이미지 파일을 읽을 수 없습니다.'));
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const img = new Image();
      img.onerror = () => reject(new Error('유효한 이미지 형식이 아닙니다.'));
      img.onload = () => {
        const maxSide = 760;
        let targetW = img.naturalWidth;
        let targetH = img.naturalHeight;

        if (targetW > maxSide || targetH > maxSide) {
          const ratio = Math.min(maxSide / targetW, maxSide / targetH);
          targetW = Math.round(targetW * ratio);
          targetH = Math.round(targetH * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL('image/jpeg', 0.92));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
