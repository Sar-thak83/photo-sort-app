'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Icon from './Icon';

export type UploadData = {
  eventPhotosPath: string;
  portraitPath: string;
  userName: string;
};

type FileKind = 'archive' | 'portrait';

function FileField({ kind, file, disabled, onSelect }: {
  kind: FileKind;
  file: File | null;
  disabled: boolean;
  onSelect: (file: File) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState('');
  const [dragging, setDragging] = useState(false);
  const archive = kind === 'archive';
  const title = archive ? 'Event album' : 'Your portrait';
  const help = archive ? 'ZIP archive, up to 50 MB' : 'Use a clear photo of your face';

  useEffect(() => {
    if (archive || !file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [archive, file]);

  return (
    <div className="file-field" data-dragging={dragging} data-selected={Boolean(file)}
      onDragOver={(event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = disabled ? 'none' : 'copy';
        if (!disabled) setDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        const dropped = event.dataTransfer.files[0];
        if (!disabled && dropped) onSelect(dropped);
      }}>
      <div className="file-icon">
        {!archive && file && preview
          ? <Image src={preview} alt="" width={42} height={42} unoptimized />
          : <Icon name={kind} />}
      </div>
      <div className="file-copy">
        <span>{title}</span>
        <span id={`${kind}-detail`} className="file-detail" data-filename={Boolean(file)} title={file?.name} aria-live="polite">{file?.name || help}</span>
      </div>
      <input ref={input} type="file" hidden disabled={disabled}
        accept={archive ? '.zip' : 'image/*'}
        onChange={(event) => {
          const selected = event.target.files?.[0];
          if (selected) onSelect(selected);
          event.target.value = '';
        }} />
      <button type="button" className="file-action" disabled={disabled} onClick={() => input.current?.click()}
        aria-label={`${file ? 'Replace' : 'Choose'} ${title.toLowerCase()}`}
        aria-describedby={`${kind}-detail`}>
        {file ? 'Replace' : 'Choose file'}
      </button>
    </div>
  );
}

function uploadFiles(api: string, formData: FormData, onProgress: (value: number | null) => void) {
  return new Promise<UploadData>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open('POST', `${api}/api/upload`);
    request.responseType = 'json';
    request.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) onProgress(Math.round(event.loaded / event.total * 100));
    };
    request.onload = () => {
      if (request.status >= 200 && request.status < 300 && request.response) {
        const { eventPhotosPath, portraitPath, userName } = request.response;
        resolve({ eventPhotosPath, portraitPath, userName });
      } else {
        reject(new Error(request.response?.error || 'The upload failed. Try again.'));
      }
    };
    request.onerror = () => reject(new Error('Could not reach the server. Try again.'));
    request.send(formData);
  });
}

export default function UploadForm({ api, onUploadSuccess, onUploading }: {
  api: string;
  onUploadSuccess: (data: UploadData) => void;
  onUploading: (uploading: boolean) => void;
}) {
  const [files, setFiles] = useState<Partial<Record<FileKind, File>>>({});
  const [userName, setUserName] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState('');
  const ready = Boolean(files.archive && files.portrait && userName.trim());

  function selectFile(kind: FileKind, file: File) {
    if (file.size > 50 * 1024 * 1024) {
      setError('Choose a file that’s 50 MB or smaller.');
      return;
    }
    if (kind === 'archive' && !/\.zip$/i.test(file.name)) {
      setError('Choose a ZIP archive for the event album.');
      return;
    }
    if (kind === 'portrait' && !file.type.startsWith('image/')) {
      setError('Choose an image for your portrait.');
      return;
    }
    setFiles((current) => ({ ...current, [kind]: file }));
    setError('');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !ready || !files.archive || !files.portrait) return;
    setBusy(true);
    onUploading(true);
    setProgress(null);
    setError('');
    const data = new FormData();
    data.append('eventPhotos', files.archive);
    data.append('portrait', files.portrait);
    data.append('userName', userName.trim());

    try {
      onUploadSuccess(await uploadFiles(api, data, setProgress));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The upload failed. Try again.');
      setBusy(false);
      onUploading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="upload-form">
      <div className="state-heading">
        <h2>Set up your search</h2>
        <p>Choose or drop your files below.</p>
      </div>
      <div className="file-list">
        <FileField kind="archive" file={files.archive ?? null} disabled={busy} onSelect={(file) => selectFile('archive', file)} />
        <FileField kind="portrait" file={files.portrait ?? null} disabled={busy} onSelect={(file) => selectFile('portrait', file)} />
      </div>
      <label className="name-field">
        Your name
        <input required autoComplete="name" placeholder="Enter your name" value={userName} disabled={busy}
          onChange={(event) => setUserName(event.target.value)} />
      </label>
      {error && <p role="alert" className="notice">{error}</p>}
      {busy && (
        <div className="upload-progress">
          <p role="status">{progress === 100 ? 'Waiting for the server…' : 'Uploading your files…'}</p>
          <progress max={100} value={progress ?? undefined} aria-label="Upload progress" />
        </div>
      )}
      <div className="actions">
        <button className="quiet-action" type="button" disabled={busy || !(files.archive || files.portrait || userName || error)}
          onClick={() => { setFiles({}); setUserName(''); setError(''); }}>Reset</button>
        <button className="primary-action" type="submit" disabled={!ready || busy}>
          {busy ? 'Uploading…' : 'Find my photos'}<Icon name="arrow" />
        </button>
      </div>
    </form>
  );
}
