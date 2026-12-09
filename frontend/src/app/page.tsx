'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'motion/react';
import Image from 'next/image';
import PhotoPreview from '@/components/PhotoPreview';
import UploadForm, { type UploadData } from '@/components/UploadForm';
import ProcessingStatus from '@/components/ProcessingStatus';
import ResultDownload from '@/components/ResultDownload';
import Icon from '@/components/Icon';

const steps = ['Upload', 'Match', 'Download'] as const;
type Step = typeof steps[number];
const api = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export default function Home() {
  const [step, setStep] = useState<Step>('Upload');
  const [result, setResult] = useState<{ resultZipPath: string; matchCount: number; userName: string }>();
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const hasStarted = useRef(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (hasStarted.current) {
      panel.current?.focus({ preventScroll: true });
      panel.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [step]);

  async function matchPhotos(data: UploadData) {
    hasStarted.current = true;
    setError('');
    setUploading(false);
    setStep('Match');
    try {
      const response = await fetch(`${api}/api/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload) throw new Error(payload?.error || 'Could not process your photos. Try again.');
      setResult({ resultZipPath: payload.resultZipPath, matchCount: payload.matchCount, userName: data.userName });
      setStep('Download');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not process your photos. Try again.');
      setStep('Upload');
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="site">
        <header className="masthead">
          <div className="brand">
            <Image width={36} height={36} src="/photo-sort.svg" alt="" />
            Among
          </div>
          <ol className="steps" aria-label="Photo sorting progress">
            {steps.map((label, index) => (
              <li key={label} aria-current={step === label ? 'step' : undefined}
                data-complete={steps.indexOf(step) > index}>
                <span aria-hidden="true">{steps.indexOf(step) > index ? <Icon name="check" /> : index + 1}</span>
                {label}
              </li>
            ))}
          </ol>
        </header>

        <main className="workspace">
          <section className="intro" aria-labelledby="title">
            <h1 id="title">Find yourself<br />in the frame.</h1>
            <p>Upload an event album and a portrait. Download just the photos you’re in.</p>
            <PhotoPreview />
          </section>

          <section className="bench" aria-label={step === 'Upload' ? 'Upload files' : step === 'Match' ? 'Matching photos' : 'Download results'}
            ref={panel} tabIndex={-1}>
            <div className="bench-rail">
              <Icon name={step === 'Upload' ? 'archive' : step === 'Match' ? 'focus' : 'download'} />
              <span>{step === 'Upload' && uploading ? 'Uploading' : step}</span>
            </div>
            <div className="bench-body">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.div key={step} className="bench-state"
                  initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.18 }}>
                    {error && step === 'Upload' && (
                      <div className="notice" role="alert">
                        <p>{error}</p>
                        <button type="button" onClick={() => setError('')}>Dismiss</button>
                      </div>
                    )}
                    {step === 'Upload' && (
                      <UploadForm api={api} onUploadSuccess={matchPhotos} onUploading={setUploading} />
                    )}
                  {step === 'Match' && <ProcessingStatus />}
                  {step === 'Download' && result && (
                    <ResultDownload resultUrl={`${api}/api/download/${encodeURIComponent(result.resultZipPath)}`}
                      userName={result.userName} matchCount={result.matchCount}
                      onReset={() => { setResult(undefined); setStep('Upload'); }} />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </section>
        </main>
      </div>
    </MotionConfig>
  );
}
