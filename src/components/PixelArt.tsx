import React, { useState } from 'react';

export const STITCH_BG_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrBbSFOhediATinFTzZ_oU-JiCcByYmvZ0wB3nLt7lBWgxzcONqdxHct61a_rIxmDhMwBdb34ky21sC1VWNkG0_VzWrfhMERb26tDOaQkOYFJ4-1NJJ_3DU6eGXnSNScqggq57xvNOsmVfPl_AkAc2t7JaIMLRQoUaiH8lBNuA0qJxtTEMQPFuAmM5pxva-e10gy35qoTbBkHtnQd3mlGzzN913IO8nxfmRBdxvS5EUIxgBPTEL1IN86G1a7';

export function StitchSkyBackdrop({ dimmed = false }: { dimmed?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <img
      src={STITCH_BG_URL}
      alt="Bright sunny sky-blue pixel landscape with white clouds, green rolling hills, and a distant castle"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`pixel-art absolute inset-0 w-full h-full object-cover object-center z-0 pointer-events-none ${
        dimmed ? 'opacity-80' : ''
      }`}
    />
  );
}

export function PixelCoinSvg({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true" className="shrink-0">
      <rect x="3" y="1" width="6" height="1" fill="#3B1E0E" />
      <rect x="2" y="2" width="1" height="2" fill="#3B1E0E" />
      <rect x="9" y="2" width="1" height="2" fill="#3B1E0E" />
      <rect x="1" y="4" width="1" height="4" fill="#3B1E0E" />
      <rect x="10" y="4" width="1" height="4" fill="#3B1E0E" />
      <rect x="2" y="8" width="1" height="2" fill="#3B1E0E" />
      <rect x="9" y="8" width="1" height="2" fill="#3B1E0E" />
      <rect x="3" y="10" width="6" height="1" fill="#3B1E0E" />
      <rect x="3" y="2" width="6" height="8" fill="#F4B41B" />
      <rect x="2" y="4" width="8" height="4" fill="#F4B41B" />
      <rect x="3" y="3" width="2" height="2" fill="#FFFDF5" />
      <rect x="5" y="4" width="2" height="4" fill="#9B7000" />
      <rect x="5" y="4" width="1" height="4" fill="#FFFDF5" />
    </svg>
  );
}

export function PixelGemSvg({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true" className="shrink-0">
      <rect x="3" y="1" width="4" height="1" fill="#3B1E0E" />
      <rect x="2" y="2" width="6" height="1" fill="#5CC8FF" />
      <rect x="1" y="3" width="8" height="3" fill="#5CC8FF" />
      <rect x="2" y="3" width="2" height="2" fill="#FFFDF5" />
      <rect x="2" y="6" width="6" height="1" fill="#2F88FF" />
      <rect x="3" y="7" width="4" height="1" fill="#2F88FF" />
      <rect x="4" y="8" width="2" height="1" fill="#3B1E0E" />
    </svg>
  );
}

export function PixelCursorArrow({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden="true" className="animate-cursor shrink-0">
      <rect x="1" y="1" width="2" height="6" fill="#D95B16" />
      <rect x="3" y="2" width="2" height="4" fill="#D95B16" />
      <rect x="5" y="3" width="2" height="2" fill="#D95B16" />
    </svg>
  );
}

export function StoneTrutLogo() {
  return (
    <div className="w-full max-w-[300px] px-1" role="img" aria-label="TRUT game title carved in stone with gold outline">
      <svg viewBox="0 0 160 54" className="w-full h-auto" shapeRendering="crispEdges">
        <g transform="translate(3, 3)" fill="#3B1E0E">
          <rect x="4" y="4" width="32" height="12" />
          <rect x="14" y="16" width="12" height="28" />
          <rect x="42" y="2" width="32" height="42" />
          <rect x="80" y="5" width="32" height="39" />
          <rect x="118" y="3" width="34" height="12" />
          <rect x="129" y="15" width="12" height="29" />
        </g>

        <g transform="translate(0, 1)">
          <rect x="2" y="2" width="36" height="14" fill="#3B1E0E" />
          <rect x="12" y="16" width="16" height="30" fill="#3B1E0E" />
          <rect x="4" y="4" width="32" height="10" fill="#F4B41B" />
          <rect x="14" y="14" width="12" height="30" fill="#F4B41B" />
          <rect x="4" y="4" width="32" height="2" fill="#FFFDF5" />
          <rect x="4" y="12" width="10" height="2" fill="#9B7000" />
          <rect x="26" y="12" width="10" height="2" fill="#9B7000" />
          <rect x="6" y="6" width="28" height="6" fill="#9BA5AE" />
          <rect x="16" y="12" width="8" height="30" fill="#9BA5AE" />
          <rect x="6" y="6" width="28" height="2" fill="#CBD3DA" />
          <rect x="16" y="12" width="2" height="30" fill="#CBD3DA" />
          <rect x="22" y="12" width="2" height="30" fill="#5D6872" />
          <rect x="6" y="10" width="10" height="2" fill="#5D6872" />
          <rect x="24" y="10" width="10" height="2" fill="#5D6872" />
          <rect x="16" y="40" width="8" height="2" fill="#5D6872" />
          <rect x="10" y="6" width="2" height="2" fill="#3B1E0E" />
          <rect x="12" y="8" width="2" height="2" fill="#3B1E0E" />
          <rect x="14" y="8" width="2" height="2" fill="#CBD3DA" />
        </g>

        <g transform="translate(0, -1)">
          <rect x="40" y="2" width="34" height="44" fill="#3B1E0E" />
          <rect x="42" y="4" width="30" height="40" fill="#F4B41B" />
          <rect x="42" y="4" width="30" height="2" fill="#FFFDF5" />
          <rect x="44" y="6" width="26" height="36" fill="#9BA5AE" />
          <rect x="52" y="12" width="10" height="8" fill="#3B1E0E" />
          <rect x="52" y="28" width="10" height="14" fill="#3B1E0E" />
          <rect x="62" y="22" width="8" height="4" fill="#3B1E0E" />
          <rect x="64" y="26" width="6" height="2" fill="#F4B41B" />
          <rect x="44" y="6" width="26" height="2" fill="#CBD3DA" />
          <rect x="44" y="6" width="2" height="36" fill="#CBD3DA" />
          <rect x="68" y="6" width="2" height="16" fill="#5D6872" />
          <rect x="68" y="28" width="2" height="14" fill="#5D6872" />
          <rect x="44" y="40" width="8" height="2" fill="#5D6872" />
          <rect x="62" y="40" width="8" height="2" fill="#5D6872" />
          <rect x="64" y="6" width="2" height="3" fill="#3B1E0E" />
          <rect x="62" y="9" width="2" height="3" fill="#3B1E0E" />
          <rect x="64" y="9" width="2" height="2" fill="#CBD3DA" />
        </g>

        <g transform="translate(0, 2)">
          <rect x="78" y="2" width="36" height="44" fill="#3B1E0E" />
          <rect x="80" y="4" width="32" height="40" fill="#F4B41B" />
          <rect x="80" y="4" width="12" height="2" fill="#FFFDF5" />
          <rect x="100" y="4" width="12" height="2" fill="#FFFDF5" />
          <rect x="82" y="6" width="28" height="36" fill="#9BA5AE" />
          <rect x="92" y="4" width="8" height="30" fill="#3B1E0E" />
          <rect x="90" y="2" width="12" height="2" fill="#3B1E0E" />
          <rect x="90" y="6" width="2" height="28" fill="#F4B41B" />
          <rect x="100" y="6" width="2" height="28" fill="#F4B41B" />
          <rect x="90" y="32" width="12" height="2" fill="#F4B41B" />
          <rect x="82" y="6" width="2" height="36" fill="#CBD3DA" />
          <rect x="82" y="6" width="8" height="2" fill="#CBD3DA" />
          <rect x="102" y="6" width="8" height="2" fill="#CBD3DA" />
          <rect x="82" y="40" width="28" height="2" fill="#5D6872" />
          <rect x="108" y="6" width="2" height="36" fill="#5D6872" />
        </g>

        <g transform="translate(0, 0)">
          <rect x="118" y="2" width="38" height="14" fill="#3B1E0E" />
          <rect x="129" y="16" width="16" height="30" fill="#3B1E0E" />
          <rect x="120" y="4" width="34" height="10" fill="#F4B41B" />
          <rect x="131" y="14" width="12" height="30" fill="#F4B41B" />
          <rect x="120" y="4" width="34" height="2" fill="#FFFDF5" />
          <rect x="120" y="12" width="11" height="2" fill="#9B7000" />
          <rect x="143" y="12" width="11" height="2" fill="#9B7000" />
          <rect x="122" y="6" width="30" height="6" fill="#9BA5AE" />
          <rect x="133" y="12" width="8" height="30" fill="#9BA5AE" />
          <rect x="122" y="6" width="30" height="2" fill="#CBD3DA" />
          <rect x="133" y="12" width="2" height="30" fill="#CBD3DA" />
          <rect x="139" y="12" width="2" height="30" fill="#5D6872" />
          <rect x="133" y="40" width="8" height="2" fill="#5D6872" />
          <rect x="137" y="22" width="2" height="2" fill="#3B1E0E" />
          <rect x="135" y="24" width="2" height="2" fill="#3B1E0E" />
        </g>
      </svg>
    </div>
  );
}

export function CourierSpriteSvg({ scarfColor = '#D92B2B', capColor = '#D95B16', packColor = '#C97A34' }) {
  return (
    <div className="animate-courier" aria-label="Pixel art courier character with red scarf and backpack running">
      <svg width="44" height="44" viewBox="0 0 16 16" shapeRendering="crispEdges">
        <rect x="1" y="6" width="4" height="2" fill="#3B1E0E" />
        <rect x="2" y="6" width="3" height="1" fill={scarfColor} />
        <rect x="0" y="7" width="3" height="2" fill="#3B1E0E" />
        <rect x="1" y="7" width="2" height="1" fill={scarfColor} />
        <rect x="3" y="6" width="4" height="5" fill="#3B1E0E" />
        <rect x="4" y="7" width="2" height="3" fill={packColor} />
        <rect x="4" y="8" width="1" height="1" fill="#F4B41B" />
        <rect x="6" y="1" width="6" height="5" fill="#3B1E0E" />
        <rect x="7" y="2" width="4" height="2" fill={capColor} />
        <rect x="10" y="3" width="3" height="1" fill="#3B1E0E" />
        <rect x="7" y="4" width="4" height="2" fill="#FFDBCD" />
        <rect x="10" y="4" width="1" height="1" fill="#3B1E0E" />
        <rect x="6" y="6" width="5" height="2" fill={scarfColor} />
        <rect x="6" y="8" width="5" height="3" fill="#3B1E0E" />
        <rect x="7" y="8" width="3" height="3" fill="#FFF4D6" />
        <rect x="9" y="8" width="2" height="2" fill="#FFDBCD" />
        <rect x="5" y="11" width="3" height="3" fill="#3B1E0E" />
        <rect x="6" y="11" width="1" height="2" fill="#5D6872" />
        <rect x="5" y="13" width="2" height="1" fill="#8C4918" />
        <rect x="9" y="11" width="3" height="2" fill="#3B1E0E" />
        <rect x="10" y="11" width="1" height="1" fill="#5D6872" />
        <rect x="10" y="12" width="2" height="1" fill="#8C4918" />
      </svg>
    </div>
  );
}

export function KnockedDownCourierSvg() {
  return (
    <div className="relative flex flex-col items-center" aria-label="Courier character knocked down with stars circling head">
      <div className="animate-stars -mb-2 z-10">
        <svg width="88" height="24" viewBox="0 0 44 12" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="4" y="4" width="4" height="4" fill="#F4B41B" />
          <rect x="5" y="2" width="2" height="8" fill="#F4B41B" />
          <rect x="3" y="5" width="6" height="2" fill="#F4B41B" />
          <rect x="5" y="5" width="2" height="2" fill="#FFFDF5" />
          <rect x="20" y="1" width="4" height="4" fill="#F4B41B" />
          <rect x="21" y="0" width="2" height="6" fill="#F4B41B" />
          <rect x="19" y="2" width="6" height="2" fill="#F4B41B" />
          <rect x="21" y="2" width="2" height="2" fill="#FFFDF5" />
          <rect x="35" y="5" width="4" height="4" fill="#F4B41B" />
          <rect x="36" y="3" width="2" height="8" fill="#F4B41B" />
          <rect x="34" y="6" width="6" height="2" fill="#F4B41B" />
          <rect x="36" y="6" width="2" height="2" fill="#FFFDF5" />
        </svg>
      </div>
      <svg width="108" height="48" viewBox="0 0 27 12" shapeRendering="crispEdges" aria-hidden="true">
        <rect x="2" y="9" width="23" height="3" fill="#3B1E0E" />
        <rect x="3" y="9" width="21" height="2" fill="#48B534" />
        <rect x="4" y="9" width="19" height="1" fill="#73DE61" />
        <rect x="4" y="6" width="5" height="3" fill="#3B1E0E" />
        <rect x="4" y="6" width="2" height="2" fill="#8C4918" />
        <rect x="6" y="7" width="3" height="1" fill="#5D6872" />
        <rect x="9" y="3" width="5" height="4" fill="#3B1E0E" />
        <rect x="10" y="4" width="3" height="2" fill="#C97A34" />
        <rect x="11" y="4" width="1" height="1" fill="#F4B41B" />
        <rect x="9" y="6" width="7" height="3" fill="#3B1E0E" />
        <rect x="10" y="6" width="5" height="2" fill="#FFF4D6" />
        <rect x="14" y="5" width="3" height="4" fill="#D92B2B" />
        <rect x="13" y="8" width="2" height="1" fill="#D92B2B" />
        <rect x="17" y="4" width="5" height="5" fill="#3B1E0E" />
        <rect x="18" y="5" width="3" height="3" fill="#FFDBCD" />
        <rect x="19" y="6" width="1" height="1" fill="#3B1E0E" />
        <rect x="21" y="4" width="2" height="4" fill="#D95B16" />
      </svg>
    </div>
  );
}

export function TornOopsBanner() {
  return (
    <div className="relative tilt-left-1 flex items-center justify-center w-full max-w-[260px]">
      <svg width="260" height="72" viewBox="0 0 130 36" shapeRendering="crispEdges" aria-hidden="true" className="block w-full h-auto">
        <g transform="translate(2, 2)" fill="#3B1E0E">
          <rect x="6" y="4" width="118" height="28" />
          <rect x="2" y="8" width="4" height="20" />
          <rect x="124" y="8" width="4" height="20" />
        </g>
        <rect x="6" y="2" width="118" height="30" fill="#3B1E0E" />
        <rect x="2" y="6" width="4" height="22" fill="#3B1E0E" />
        <rect x="124" y="6" width="4" height="22" fill="#3B1E0E" />
        <rect x="18" y="2" width="4" height="3" fill="#5CC8FF" />
        <rect x="96" y="29" width="5" height="3" fill="#5CC8FF" />
        <rect x="34" y="29" width="4" height="3" fill="#5CC8FF" />
        <rect x="8" y="4" width="114" height="26" fill="#FFF4D6" />
        <rect x="4" y="8" width="4" height="18" fill="#FFF4D6" />
        <rect x="122" y="8" width="4" height="18" fill="#FFF4D6" />
        <rect x="8" y="4" width="114" height="2" fill="#FFFDF5" />
        <rect x="8" y="28" width="114" height="2" fill="#D4B483" />
        <rect x="18" y="4" width="4" height="2" fill="#3B1E0E" />
        <rect x="34" y="28" width="4" height="2" fill="#3B1E0E" />
        <rect x="96" y="28" width="5" height="2" fill="#3B1E0E" />
        <rect x="4" y="12" width="2" height="4" fill="#3B1E0E" />
        <rect x="124" y="16" width="2" height="4" fill="#3B1E0E" />
      </svg>
      <h1 className="absolute font-display text-[28px] leading-[36px] text-light-error uppercase tracking-normal">
        OOPS!
      </h1>
    </div>
  );
}

export function PixelFlameSvg() {
  return (
    <svg width="16" height="18" viewBox="0 0 8 9" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="3" y="0" width="2" height="2" fill="#D92B2B" />
      <rect x="2" y="2" width="4" height="2" fill="#D92B2B" />
      <rect x="1" y="4" width="6" height="4" fill="#D95B16" />
      <rect x="2" y="8" width="4" height="1" fill="#3B1E0E" />
      <rect x="3" y="4" width="2" height="3" fill="#F4B41B" />
      <rect x="3" y="6" width="2" height="2" fill="#FFFDF5" />
    </svg>
  );
}
