import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ToastProvider } from '../src';
import { FrameSample, Gallery } from './Gallery';
import './gallery.css';

createRoot(document.getElementById('gallery') as HTMLElement).render(
  <StrictMode>
    <ToastProvider>
      {/* `?frame`: the toast beside an AppFrame's rail, which the gallery page has none of. */}
      {new URLSearchParams(location.search).has('frame') ? <FrameSample /> : <Gallery />}
    </ToastProvider>
  </StrictMode>,
);
