<script lang="ts">
  // Port dari Mark.dc.html — logo "wajah" helloibe.
  interface Props {
    /** Ukuran sisi logo dalam px. */
    size?: number;
    /** Versi monokrom: tanpa badge, wajah polos (dipakai di atas bg gelap). */
    mono?: boolean;
    /** Versi flat: tanpa badge, dipakai saat sudah ada bg sendiri (mis. avatar). */
    flat?: boolean;
    /** Versi watermark: tanpa badge + transparan, dipakai di atas foto/konten. */
    watermark?: boolean;
  }

  let { size = 64, mono = false, flat = false, watermark = false }: Props = $props();

  const badgeBg = "oklch(80% 0.10 30)";

  let showBadge = $derived(!(mono || flat || watermark));
  let faceColor = $derived(showBadge ? "oklch(97% 0.01 80)" : "oklch(96% 0.01 80)");
  let badgeRadius = $derived(size * 0.28);
  let strokeW = $derived(Math.max(1.5, size * 0.09));
  let eyeSize = $derived(Math.max(2, size * 0.11));
  let eyeGap = $derived(size * 0.28);
  let smileWidth = $derived(size * 0.5);
  let smileHeight = $derived(size * 0.24);
  let gapV = $derived(size * 0.06);
  let noseW = $derived(Math.max(1.5, size * 0.075));
  let noseH = $derived(Math.max(1.5, size * 0.045));

  let outerStyle = $derived(
    `width:${size}px;height:${size}px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;` +
      `background:${showBadge ? badgeBg : "transparent"};border-radius:${showBadge ? badgeRadius : 0}px;flex-shrink:0;`
  );
  let faceWrapStyle = $derived(
    `display:flex;flex-direction:column;align-items:center;justify-content:center;gap:${gapV}px;`
  );
  let eyesRowStyle = $derived(`display:flex;gap:${eyeGap}px;`);
  let eyeStyle = $derived(`width:${eyeSize}px;height:${eyeSize}px;border-radius:50%;background:${faceColor};`);
  let noseStyle = $derived(
    `width:${noseW}px;height:${noseH}px;border-radius:${noseH / 2}px;background:${faceColor};` +
      `transform:rotate(-22deg) translateX(${size * 0.03}px);`
  );
  let smileStyle = $derived(
    `width:${smileWidth}px;height:${smileHeight}px;box-sizing:border-box;border:${strokeW}px solid ${faceColor};` +
      `border-top:none;border-radius:0 0 ${smileWidth}px ${smileWidth}px;`
  );
</script>

<div style={outerStyle} class:watermark aria-hidden="true">
  <div style={faceWrapStyle}>
    <div style={eyesRowStyle}>
      <div style={eyeStyle}></div>
      <div style={eyeStyle}></div>
    </div>
    <div style={noseStyle}></div>
    <div style={smileStyle}></div>
  </div>
</div>

<style>
  .watermark {
    opacity: 0.85;
  }
</style>
