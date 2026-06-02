import React from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Alert01FreeIcons } from '@hugeicons/core-free-icons';

export default function SmallScreenWarning() {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-surface p-6 text-center md:hidden">
      <HugeiconsIcon icon={Alert01FreeIcons} size={64} strokeWidth={1.5} className="text-danger mb-4" />
      <h2 className="text-lg font-semibold text-text-primary mb-2">Screen too small</h2>
      <p className="text-sm text-text-secondary max-w-xs">
        The query builder is not fully responsive and requires a larger screen for the best experience. 
        Please use a desktop device to manage your queries.
      </p>
    </div>
  );
}
