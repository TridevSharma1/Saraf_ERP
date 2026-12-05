'use client';

import { useContext } from 'react';
import { ErpContext } from '../contexts/erpContextInstance';

export function useErp() {
  const ctx = useContext(ErpContext);
  if (!ctx) {
    throw new Error('useErp must be used inside ErpProvider');
  }
  return ctx;
}
