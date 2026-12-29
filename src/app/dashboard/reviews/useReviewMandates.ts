'use client';

import { useEffect, useState } from 'react';
import {
  getPendingMandates,
  readCompletionNotices,
  subscribeReviewData,
  type CompletionNotice,
  type ReviewMandate,
} from '@/lib/reviewMandates';

/** Pending mandatory reviews that should block the Reviews section. */
export function usePendingMandates(): ReviewMandate[] {
  const [mandates, setMandates] = useState<ReviewMandate[]>([]);

  useEffect(() => {
    const sync = () => setMandates(getPendingMandates());
    sync();
    return subscribeReviewData(sync);
  }, []);

  return mandates;
}

/** Completion notices awaiting approval (and the review submitted with them). */
export function useCompletionNotices(): CompletionNotice[] {
  const [notices, setNotices] = useState<CompletionNotice[]>([]);

  useEffect(() => {
    const sync = () => setNotices(readCompletionNotices());
    sync();
    return subscribeReviewData(sync);
  }, []);

  return notices;
}
