/**
 * Shared user-facing error text.
 *
 * Backend responses often contain terse or technical messages ("No token
 * provided", "Validation failed", "Request failed with status code 500").
 * Everything shown to a user goes through here so the wording is plain English
 * and action-oriented.
 */

export const NETWORK_MESSAGE =
  "We couldn't connect to the server. Check your internet connection and try again.";
export const TIMEOUT_MESSAGE =
  'The request took too long. Check your connection and try again.';
export const SERVER_MESSAGE =
  'The server is having trouble right now. Please try again in a moment.';
export const SESSION_MESSAGE =
  'Your session has expired. Please sign in again.';

type ErrorPayload = {
  message?: unknown;
  error?: unknown;
  errors?: unknown;
  details?: unknown;
};

const LOWERCASE_CODE_MESSAGE = /^[A-Z0-9_]{3,}$/;

function asText(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return '';
}

/** Flattens backend `errors` / `details` into a readable sentence. */
function detailText(value: unknown): string {
  if (!value) return '';
  if (typeof value === 'string') return value.trim();
  if (Array.isArray(value)) {
    return value
      .map((entry) => {
        if (typeof entry === 'string') return entry.trim();
        if (entry && typeof entry === 'object') {
          const record = entry as Record<string, unknown>;
          const field = asText(record.field ?? record.path ?? record.name);
          const message = asText(record.message ?? record.msg ?? record.error);
          if (message) return field ? `${field}: ${message}` : message;
        }
        return '';
      })
      .filter(Boolean)
      .join(' ');
  }
  if (typeof value === 'object') {
    const record = value as Record<string, unknown>;
    return Object.entries(record)
      .map(([field, message]) => {
        const text = Array.isArray(message) ? message.join(', ') : asText(message);
        return text ? `${field}: ${text}` : '';
      })
      .filter(Boolean)
      .join(' ');
  }
  return '';
}

/** Converts one backend message into a plain-English sentence. */
function translateMessage(raw: string, status?: number): string | null {
  const text = raw.trim();
  if (!text) return null;
  const lower = text.toLowerCase();

  if (
    /no token|token (is )?required|token provided|refresh token|invalid token|jwt|unauthori[sz]ed|unauthenticated|session expired/.test(lower)
  ) {
    return SESSION_MESSAGE;
  }

  if (
    /failed to fetch|fetch failed|network ?error|network request failed|load failed|connection (refused|reset|closed)|econn|enotfound|etimedout|socket hang up|offline/.test(lower)
  ) {
    return NETWORK_MESSAGE;
  }

  if (/timed? ?out|timeout/.test(lower)) return TIMEOUT_MESSAGE;

  if (
    /internal server error|server error|status code 5\d\d|service unavailable|bad gateway|gateway timeout|something went wrong on (our|the) (server|side)/.test(lower)
  ) {
    return SERVER_MESSAGE;
  }

  if (
    /invalid credentials|incorrect (email|password|phone)|wrong password|invalid (email|phone).*password/.test(
      lower,
    )
  ) {
    return 'The email/phone or password you entered is incorrect. Please try again.';
  }

  if (/user.*not found|account.*not found|no account/.test(lower)) {
    return "We couldn't find an account with those details. Check your email or phone number and try again.";
  }

  if (/email.*(already|exist)|account.*exist|user.*already/.test(lower)) {
    return 'An account with these details already exists. Try signing in instead.';
  }

  if (/not verified|verify your (email|account)|email verification/.test(lower)) {
    return 'Please verify your email address before signing in.';
  }

  if (/duplicate|already exist/.test(lower)) {
    return 'This item already exists. Please check the details and try again.';
  }

  if (/forbidden|permission|not allowed|not authori[sz]ed/.test(lower)) {
    return "You don't have permission to do that. Contact an administrator if you believe this is a mistake.";
  }

  if (/not found|does not exist|no longer available/.test(lower)) {
    return "We couldn't find that item. It may have been removed or is no longer available.";
  }

  if (/too many|rate limit/.test(lower)) {
    return 'Too many requests. Please wait a moment and try again.';
  }

  if (/file.*(too large|size)|payload too large/.test(lower)) {
    return 'That file is too large. Please choose a smaller file and try again.';
  }

  if (/validation|invalid (input|payload|request)|bad request|malformed/.test(lower)) {
    return 'Some of the information you entered is not valid. Check the form and try again.';
  }

  if (
    /objectid|cast to|sql|prisma|sequelize|mongo|e11000|typeerror|referenceerror|cannot read propert|stack trace|node_modules/.test(
      lower,
    )
  ) {
    return 'Something went wrong while processing your request. Please check the details and try again.';
  }

  if (/insufficient|not enough|low balance|wallet balance/.test(lower)) {
    return 'Your wallet balance is too low for this action. Top up your wallet and try again.';
  }

  // A technical code with no useful sentence.
  if (LOWERCASE_CODE_MESSAGE.test(text)) return null;

  // Generic/garbled server text is not useful to a user.
  if (
    /^(error|request failed|failed|bad request|unknown error|unexpected error)$/i.test(text) ||
    /request failed \(\d+\)/i.test(text) ||
    /^request failed with status code \d+$/i.test(text)
  ) {
    return null;
  }

  return text;
}

function statusMessage(status?: number): string {
  switch (status) {
    case 0:
      return NETWORK_MESSAGE;
    case 400:
      return 'Some of the information you entered is not valid. Check the form and try again.';
    case 401:
      return SESSION_MESSAGE;
    case 403:
      return "You don't have permission to do that. Contact an administrator if you believe this is a mistake.";
    case 404:
      return "We couldn't find that item. It may have been removed or is no longer available.";
    case 408:
      return TIMEOUT_MESSAGE;
    case 409:
      return 'This item already exists or was changed elsewhere. Refresh the page and try again.';
    case 413:
      return 'That file is too large. Please choose a smaller file and try again.';
    case 422:
      return 'Some of the information you entered is not valid. Check the form and try again.';
    case 429:
      return 'Too many requests. Please wait a moment and try again.';
    case 500:
    case 502:
    case 503:
    case 504:
      return SERVER_MESSAGE;
    default:
      return status && status >= 500 ? SERVER_MESSAGE : 'Something went wrong. Please try again.';
  }
}

/** Builds the final user-facing message from an API payload and status code. */
export function friendlyApiMessage(payload: unknown, status?: number): string {
  const record = (payload && typeof payload === 'object' ? payload : {}) as ErrorPayload;
  const summary = asText(record.message) || asText(record.error);
  const summaryIsGeneric =
    /^(validation failed|invalid (input|payload|request)|bad request|error|failed|request failed)$/i.test(
      summary,
    );
  const translatedSummary = summary ? translateMessage(summary, status) : null;

  if (translatedSummary && !summaryIsGeneric) return translatedSummary;

  // Surface field-level validation details when the summary was generic.
  for (const details of [detailText(record.errors), detailText(record.details)]) {
    const translated = details ? translateMessage(details, status) : null;
    if (translated) return translated;
  }

  return translatedSummary || statusMessage(status);
}

/** Detects a browser/network failure rather than an HTTP error. */
export function isNetworkError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  if (error.name === 'AbortError') return false;
  if (error.name === 'TypeError') return true;
  return /failed to fetch|fetch failed|network ?error|load failed|connection (refused|reset|closed)|econn|enotfound|offline/i.test(
    error.message,
  );
}

/** Converts any thrown value into a plain-English message. */
export function friendlyErrorMessage(error: unknown, status?: number): string {
  if (typeof error === 'string') {
    return translateMessage(error, status) || statusMessage(status);
  }
  if (!(error instanceof Error)) return statusMessage(status);
  if (error.name === 'AbortError') return TIMEOUT_MESSAGE;
  if (isNetworkError(error)) return NETWORK_MESSAGE;
  return (
    translateMessage(error.message, status) ||
    (status ? statusMessage(status) : 'Something went wrong. Please try again.')
  );
}
