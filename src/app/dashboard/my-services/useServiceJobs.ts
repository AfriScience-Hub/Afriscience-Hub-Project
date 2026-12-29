'use client';

import { useEffect, useState } from 'react';
import {
  readServiceJobs,
  runAutoCompletion,
  subscribeServiceJobs,
  type ServiceJob,
} from '@/lib/serviceJobs';
import { readCompletionNotices, subscribeReviewData, type CompletionNotice } from '@/lib/reviewMandates';

/** Service jobs with a 48-hour auto-completion sweep for pending notices. */
export function useServiceJobs(): ServiceJob[] {
  const [jobs, setJobs] = useState<ServiceJob[]>([]);

  useEffect(() => {
    const sweep = () => {
      runAutoCompletion();
      setJobs(readServiceJobs());
    };
    sweep();
    const unsubscribe = subscribeServiceJobs(sweep);
    const timer = window.setInterval(sweep, 60_000);
    return () => {
      unsubscribe();
      window.clearInterval(timer);
    };
  }, []);

  return jobs;
}

/** Completion notices for the client, re-read whenever the notice store changes. */
export function useServiceNotices(): CompletionNotice[] {
  const [notices, setNotices] = useState<CompletionNotice[]>([]);

  useEffect(() => {
    const sync = () => {
      runAutoCompletion();
      setNotices(readCompletionNotices());
    };
    sync();
    const unsubscribe = subscribeReviewData(sync);
    const timer = window.setInterval(sync, 60_000);
    return () => {
      unsubscribe();
      window.clearInterval(timer);
    };
  }, []);

  return notices;
}
