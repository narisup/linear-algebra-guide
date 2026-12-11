import React from 'react';
import { Box } from 'lucide-react';

interface Scene3DFallbackProps {
  height?: number;
  label?: string;
}

export const Scene3DFallback: React.FC<Scene3DFallbackProps> = ({
  height = 350,
  label = 'Loading 3D scene…',
}) => (
  <div
    className="flex w-full items-center justify-center"
    style={{
      height,
      backgroundColor: 'var(--bg-elevated)',
      color: 'var(--text-muted)',
    }}
    role="status"
    aria-live="polite"
  >
    <div
      className="flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
        color: 'var(--text-muted)',
      }}
    >
      <Box className="h-3.5 w-3.5 animate-pulse" style={{ color: 'var(--accent-text)' }} />
      <span>{label}</span>
    </div>
  </div>
);
