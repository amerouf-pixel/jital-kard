export function SideVideo() {
  return (
    <video
      aria-hidden="true"
      src="/VKARD-Carte-de-visite-digitale-et-connectee_e5e62021_1080p.mp4"
      autoPlay
      loop
      muted
      playsInline
      className="pointer-events-none fixed right-[1vw] top-1/2 z-0 hidden h-[82vh] w-[36vw] -translate-y-1/2 object-contain xl:block"
      style={{
        mixBlendMode: 'lighten',
        filter: 'contrast(1.2) brightness(0.95)',
        WebkitMaskImage: 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 62%, transparent 100%)',
        maskImage: 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 62%, transparent 100%)',
      }}
    />
  );
}