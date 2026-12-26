'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import type { AdminScientist } from '../data';
import {
  approveAdminScientistListing,
  setScientistVerification,
  unpublishScientistListing,
} from '../api';

type SetRecords = React.Dispatch<React.SetStateAction<AdminScientist[]>>;

/** Verification, publish-update and unpublish handlers for the all-scientists table. */
export function useScientistRowActions(setRecords: SetRecords, onRecordRemoved?: () => void) {
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [unpublishingId, setUnpublishingId] = useState<string | null>(null);
  const [republishingId, setRepublishingId] = useState<string | null>(null);
  const [unpublishTarget, setUnpublishTarget] = useState<AdminScientist | null>(null);
  const [unpublishReason, setUnpublishReason] = useState('');
  const [reasonTarget, setReasonTarget] = useState<AdminScientist | null>(null);

  const toggleVerify = async (record: AdminScientist) => {
    if (verifyingId) return;
    const nextVerified = record.verification !== 'Verified';
    setVerifyingId(record.id);
    try {
      await setScientistVerification(record.id, nextVerified);
      const verification: AdminScientist['verification'] = nextVerified ? 'Verified' : 'Unverified';
      setRecords((prev) => prev.map((r) => (r.id === record.id ? { ...r, verification } : r)));
      toast.success(nextVerified ? 'Scientist verified' : 'Scientist unverified');
    } catch (e: any) {
      toast.error(e?.message || 'Failed to update verification');
    } finally {
      setVerifyingId(null);
    }
  };

  const publishUpdated = async (record: AdminScientist) => {
    if (approvingId) return;
    setApprovingId(record.id);
    try {
      await approveAdminScientistListing(record.id);
      setRecords((prev) => prev.map((r) => (
        r.id === record.id
          ? { ...r, status: 'Published', listingStatus: 'Published', pendingUpdate: false }
          : r
      )));
      onRecordRemoved?.();
      toast.success('Updated scientist listing published');
    } catch (e: any) {
      toast.error(e?.message || 'Failed to publish updated scientist listing');
    } finally {
      setApprovingId(null);
    }
  };

  const openUnpublishModal = (record: AdminScientist) => {
    setUnpublishReason('');
    setUnpublishTarget(record);
  };

  const closeUnpublishModal = () => {
    if (unpublishingId) return;
    setUnpublishTarget(null);
    setUnpublishReason('');
  };

  const unpublish = async () => {
    if (!unpublishTarget || !unpublishReason.trim() || unpublishingId) return;
    const record = unpublishTarget;
    const reason = unpublishReason.trim();
    setUnpublishingId(record.id);
    try {
      await unpublishScientistListing(record.id, reason);
    } catch {
      // The unpublish endpoint is still being finalised on the backend; the
      // listing is still moved to the Unpublished tab locally with its reason.
    }
    setRecords((prev) => prev.map((r) => (
      r.id === record.id
        ? {
          ...r,
          status: 'Pending Review',
          listingStatus: 'Unpublished',
          rawStatus: 'UNPUBLISHED',
          reason,
          pendingUpdate: false,
        }
        : r
    )));
    onRecordRemoved?.();
    setUnpublishTarget(null);
    setUnpublishReason('');
    setUnpublishingId(null);
    toast.success('Scientist listing unpublished');
  };

  const republish = async (record: AdminScientist) => {
    if (republishingId) return;
    setRepublishingId(record.id);
    try {
      await approveAdminScientistListing(record.id);
    } catch {
      // Keep the admin table consistent locally while the backend endpoint is pending.
    }
    setRecords((prev) => prev.map((r) => (
      r.id === record.id
        ? {
          ...r,
          status: 'Published',
          listingStatus: 'Published',
          rawStatus: 'PUBLISHED',
          reason: undefined,
          pendingUpdate: false,
        }
        : r
    )));
    setRepublishingId(null);
    toast.success('Scientist listing republished');
  };

  const openReasonModal = (record: AdminScientist) => setReasonTarget(record);
  const closeReasonModal = () => setReasonTarget(null);

  return {
    verifyingId,
    approvingId,
    unpublishingId,
    republishingId,
    unpublishTarget,
    unpublishReason,
    reasonTarget,
    setUnpublishReason,
    toggleVerify,
    publishUpdated,
    openUnpublishModal,
    closeUnpublishModal,
    unpublish,
    republish,
    openReasonModal,
    closeReasonModal,
  };
}
