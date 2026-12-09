'use client';

import { useState, type PointerEvent } from 'react';
import Image from 'next/image';
import Icon from './Icon';

function tilt(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const scene = event.currentTarget;
  const bounds = scene.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;

  scene.style.setProperty('--tilt-x', `${-y * 12}deg`);
  scene.style.setProperty('--tilt-y', `${x * 15}deg`);
}

export default function PhotoPreview() {
  const [matched, setMatched] = useState(false);

  return (
    <figure className="photo-preview" data-matched={matched}>
      <div className="photo-scene" aria-hidden="true" onPointerMove={tilt}
        onPointerLeave={({ currentTarget }) => {
          currentTarget.style.removeProperty('--tilt-x');
          currentTarget.style.removeProperty('--tilt-y');
        }}>
        <div className="photo-stack">
          {['arrival', 'dance', 'portrait'].map((photo) => (
            <div className={`photo-print photo-print--${photo}`} key={photo}>
              <div className="photo-crop">
                <Image src="/contact-sheet.webp" width={1200} height={800} alt="" priority={photo === 'portrait'} />
                {photo === 'portrait' && <span className="face-frame"><Icon name="focus" /></span>}
              </div>
            </div>
          ))}
        </div>
      </div>
      <figcaption className="preview-controls">
        <span aria-live="polite">{matched ? 'Example portrait match' : 'Example event album'}</span>
        <button type="button" className="preview-toggle" onClick={() => setMatched(!matched)}>
          <Icon name={matched ? 'archive' : 'focus'} />
          {matched ? 'View album' : 'View match'}
        </button>
      </figcaption>
    </figure>
  );
}
