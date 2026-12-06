/**
 * Generates crisp Polaroid-ready images either from a live HTMLVideoElement
 * or from an illustrated airport traveler scene when running in Demo Preview mode.
 */
export function capturePhotoFromVideoOrDemo(
  video: HTMLVideoElement | null,
  shotNumber: number
): string {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 540;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  if (video && video.readyState >= 2 && video.videoWidth > 0) {
    // Mirror horizontally so preview matches natural selfie mirror
    ctx.save();
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);

    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const targetRatio = canvas.width / canvas.height;
    const sourceRatio = vw / vh;

    let sx = 0;
    let sy = 0;
    let sw = vw;
    let sh = vh;

    if (sourceRatio > targetRatio) {
      sw = vh * targetRatio;
      sx = (vw - sw) / 2;
    } else {
      sh = vw / targetRatio;
      sy = (vh - sh) / 2;
    }

    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    ctx.restore();
    return canvas.toDataURL('image/jpeg', 0.9);
  }

  // Fallback illustrated airport lounge scene with distinct poses per shot
  const skyGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  skyGrad.addColorStop(0, '#bae6fd');
  skyGrad.addColorStop(0.55, '#e0f2fe');
  skyGrad.addColorStop(1, '#f1f5f9');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Airport terminal window mullions
  ctx.strokeStyle = 'rgba(15, 41, 66, 0.14)';
  ctx.lineWidth = 5;
  for (let x = 120; x < canvas.width; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 340);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 340);
  ctx.lineTo(canvas.width, 340);
  ctx.stroke();

  // Distant airplane silhouette outside window
  const planeOffset = (shotNumber % 3) * 80;
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.moveTo(470 + planeOffset, 105);
  ctx.lineTo(540 + planeOffset, 92);
  ctx.lineTo(525 + planeOffset, 114);
  ctx.closePath();
  ctx.fill();

  // Soft clouds outside
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(170, 120, 34, 0, Math.PI * 2);
  ctx.arc(205, 112, 42, 0, Math.PI * 2);
  ctx.arc(245, 122, 30, 0, Math.PI * 2);
  ctx.fill();

  // Floor
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 340, canvas.width, 200);

  // Two friendly travelers (parent + child / friends) waving with subtle pose variation
  const tilt = shotNumber === 2 ? -6 : shotNumber === 3 ? 6 : 0;

  // Adult traveler
  ctx.save();
  ctx.translate(300, 320);
  ctx.rotate((tilt * Math.PI) / 180);
  // Body
  ctx.fillStyle = '#006564';
  ctx.beginPath();
  ctx.roundRect(-55, -20, 110, 145, 32);
  ctx.fill();
  // Head
  ctx.fillStyle = '#fbd3b6';
  ctx.beginPath();
  ctx.arc(0, -68, 42, 0, Math.PI * 2);
  ctx.fill();
  // Hair
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(0, -82, 42, Math.PI, 0);
  ctx.fill();
  // Eyes & smile
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(-14, -68, 4.5, 0, Math.PI * 2);
  ctx.arc(14, -68, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -56, 14, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Waving hand for shot 2 or 3
  if (shotNumber !== 1) {
    ctx.strokeStyle = '#006564';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(-50, 10);
    ctx.lineTo(-96, shotNumber === 2 ? -65 : -35);
    ctx.stroke();
  }
  ctx.restore();

  // Young traveler / child next to them
  ctx.save();
  ctx.translate(435, 365);
  ctx.rotate((-tilt * Math.PI) / 180);
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.roundRect(-42, -10, 84, 115, 26);
  ctx.fill();
  ctx.fillStyle = '#fde0c8';
  ctx.beginPath();
  ctx.arc(0, -48, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.arc(0, -60, 34, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(-11, -48, 4, 0, Math.PI * 2);
  ctx.arc(11, -48, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -37, 11, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();

  // Carry-on suitcase
  ctx.fillStyle = '#0f2942';
  ctx.beginPath();
  ctx.roundRect(145, 340, 74, 120, 14);
  ctx.fill();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(168, 340);
  ctx.lineTo(168, 290);
  ctx.lineTo(196, 290);
  ctx.lineTo(196, 340);
  ctx.stroke();

  return canvas.toDataURL('image/jpeg', 0.9);
}
