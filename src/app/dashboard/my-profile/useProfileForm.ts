'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useAuth } from '@/app/context/AuthContext';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchFullProfile, fetchProfileCompletion, saveProfile, submitProfileCompletion } from '@/store/profileSlice';
import { fetchWalletBalance } from '@/store/walletSlice';
import { toast } from 'sonner';
import { isNoGraduationClassLevel } from './educationLevels';
import { uploadFile } from '@/lib/upload';
import { normalizeFileSrc } from '@/lib/files';
/**
 * Extracts the storage key for the `/profile` endpoints.
 *
 * `POST /upload` returns keys in the form `"uploads/<userId>/<fileId>.<ext>"`.
 * If `value` is a signed or unsigned S3 bucket URL, this extracts the key
 * portion after the bucket host while preserving the `"uploads/..."` prefix.
 * If `value` is already a key, it is returned as-is (trimmed, without leading
 * slashes).
 */
function toProfileFileKey(value?: string | null): string | null {
  if (!value) return null;
  let v = value.trim();
  if (!v) return null;
  if (/^(blob:|data:)/i.test(v)) return null;

  if (!/^https?:\/\//i.test(v) && /^https?%3A%2F%2F/i.test(v)) {
    try {
      v = decodeURIComponent(v);
    } catch {
      // keep raw
    }
  }

  if (!/^https?:\/\//i.test(v)) {
    return v.replace(/^\/+/, '') || null;
  }

  const clean = v.split(/[?#]/)[0];

  const legacy = clean.match(/^https?:\/\/uploads\/(.+)$/i);
  if (legacy) return `uploads/${legacy[1].replace(/^(?:uploads\/)+/i, '')}`;

  const s3Match = clean.match(/^https?:\/\/afriscience-buckset\.s3\.[^/]+\/(.+)$/i);
  if (s3Match) {
    try {
      return decodeURIComponent(s3Match[1]).replace(/^\/+/, '');
    } catch {
      return s3Match[1].replace(/^\/+/, '');
    }
  }

  const uploadsMatch = clean.match(/\/(uploads\/.+)$/i);
  if (uploadsMatch) {
    try {
      return decodeURIComponent(uploadsMatch[1]);
    } catch {
      return uploadsMatch[1];
    }
  }

  try {
    const pathname = new URL(clean).pathname.replace(/^\/+/, '');
    return pathname ? decodeURIComponent(pathname) : null;
  } catch {
    return v.replace(/^\/+/, '') || null;
  }
}
import { fetchCurrentUser, setUser } from '@/store/authSlice';
import type { ProfileTab } from './profileCompletion';

function uid() { return crypto.randomUUID(); }

/** Trim a text field and return null when nothing was entered. */
function nullableText(value?: string | null): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

/** True when a URL already carries an http:// or https:// scheme. */
function hasHttpScheme(value: string): boolean {
  return /^https?:\/\//i.test(value.trim());
}

/** Adds https:// to a link that was typed without a scheme. */
function withHttpScheme(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  return hasHttpScheme(trimmed) ? trimmed : `https://${trimmed.replace(/^\/+/, '')}`;
}

/** Last path segment of a stored file key/URL (e.g. "certificates/degree-certificate.pdf" → "degree-certificate.pdf"). */
function fileNameOf(v?: string) { if (!v) return ''; const parts = v.split(/[?#]/)[0].split('/'); return parts[parts.length - 1] || ''; }

function readAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read the selected image'));
    reader.readAsDataURL(file);
  });
}

const GENDER_MAP: Record<string, string> = { Male: 'MALE', Female: 'FEMALE', Other: 'OTHER' };
const GENDER_REV: Record<string, string> = { MALE: 'Male', FEMALE: 'Female', OTHER: 'Other' };
const EMP_MAP: Record<string, string> = { 'Student': 'STUDENT', 'Employed (full time)': 'EMPLOYED', 'Self Employed (business owner)': 'SELF_EMPLOYED', 'Unemployed': 'UNEMPLOYED' };
const EMP_REV: Record<string, string> = { STUDENT: 'Student', EMPLOYED: 'Employed (full time)', SELF_EMPLOYED: 'Self Employed (business owner)', UNEMPLOYED: 'Unemployed' };
const PROF_MAP: Record<string, string> = { Beginner: 'BEGINNER', Intermediate: 'INTERMEDIATE', Advanced: 'ADVANCED', Native: 'NATIVE' };
const PROF_REV: Record<string, string> = { BEGINNER: 'Beginner', INTERMEDIATE: 'Intermediate', ADVANCED: 'Advanced', NATIVE: 'Native' };
/** The API only accepts these enum values for idCardType. */
const ID_CARD_MAP: Record<string, string> = {
  'National ID': 'NATIONAL_ID',
  "Driver's License": 'DRIVERS_LICENSE',
  'International Passport': 'PASSPORT',
  "Voter's Card": 'VOTERS_CARD',
  'Other': 'OTHER',
};
const ID_CARD_REV: Record<string, string> = {
  NATIONAL_ID: 'National ID',
  DRIVERS_LICENSE: "Driver's License",
  PASSPORT: 'International Passport',
  VOTERS_CARD: "Voter's Card",
  OTHER: 'Other',
};

export interface SaveResult {
  ok: boolean;
  submitted: boolean;
  status: string | null;
}

export function useProfileForm() {
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const profile = useAppSelector(s => s.profile);
  const fetchedRef = useRef({ full: false });
  // Certificate already persisted on the server, kept so a save without a new
  // pick (or a clear) doesn't wipe it from the payload.
  const savedDegreeCertRef = useRef('');
  // Existing stored file values. PUT /profile replaces whole sections, so the
  // current key/URL must be sent back when the user has not picked a new file.
  const savedFileRef = useRef({ idCard: '', avatar: '', cv: '' });

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState(''); const [gender, setGender] = useState(''); const [dateOfBirth, setDateOfBirth] = useState('');
  const [idCardType, setIdCardType] = useState(''); const [idCardNumber, setIdCardNumber] = useState('');
  const [idCardFile, setIdCardFile] = useState<File | null>(null); const [idCardFileName, setIdCardFileName] = useState('');
  const [idCardUrl, setIdCardUrl] = useState('');
  const [idCardKey, setIdCardKey] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [avatarKey, setAvatarKey] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarFileName, setAvatarFileName] = useState('');
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [bio, setBio] = useState(''); const [email, setEmail] = useState(user?.email || ''); const [phone, setPhone] = useState('');
  const [altPhone, setAltPhone] = useState(''); const [address, setAddress] = useState(''); const [city, setCity] = useState('');
  const [stateOfResidence, setStateOfResidence] = useState(''); const [localGovt, setLocalGovt] = useState('');
  const [country, setCountry] = useState(''); const [zipCode, setZipCode] = useState(''); const [website, setWebsite] = useState('');
  const [employmentStatus, setEmploymentStatus] = useState('');
  const [educationLevel, setEducationLevel] = useState(''); const [educationLevelOther, setEducationLevelOther] = useState('');
  const [graduationClass, setGraduationClass] = useState(''); const [graduationClassOther, setGraduationClassOther] = useState('');
  const [courseOfStudy, setCourseOfStudy] = useState(''); const [institution, setInstitution] = useState('');
  const [yearOfGraduation, setYearOfGraduation] = useState('');   const [degreeCertFile, setDegreeCertFile] = useState<File | null>(null);
  const [degreeCertFileName, setDegreeCertFileName] = useState('');
  const [degreeCertUrl, setDegreeCertUrl] = useState('');
  const [degreeCertKey, setDegreeCertKey] = useState('');
  const [otherCerts, setOtherCerts] = useState<Array<{ id: string; title: string; issuer: string; year: string; file: File | null; fileName: string; fileKey: string; fileUrl?: string }>>([]);
  const [role, setRole] = useState(''); const [industry, setIndustry] = useState(''); const [industryOther, setIndustryOther] = useState('');
  const [company, setCompany] = useState(''); const [workCountry, setWorkCountry] = useState('');
  const [resumptionDate, setResumptionDate] = useState(''); const [roleDescription, setRoleDescription] = useState('');
  const [pastJobs, setPastJobs] = useState<Array<{ id: string; organization: string; role: string; industry: string; country: string; startDate: string; endDate: string; roleDescription: string }>>([]);
  const [skills, setSkills] = useState<Array<{ id: string; name: string }>>([]);
  const [languages, setLanguages] = useState<Array<{ id: string; name: string; proficiency: string }>>([]);
  const [portfolioLinks, setPortfolioLinks] = useState<Array<{ id: string; url: string; label: string }>>([]);
  const [cvFile, setCvFile] = useState<File | null>(null); const [cvFileName, setCvFileName] = useState('');
  const [cvUrl, setCvUrl] = useState('');
  const [cvKey, setCvKey] = useState('');
  const [oldPassword, setOldPassword] = useState(''); const [newPassword, setNewPassword] = useState('');
  const [showOldPassword, setShowOldPassword] = useState(false); const [showNewPassword, setShowNewPassword] = useState(false);
  const [securityQuestion, setSecurityQuestion] = useState("What is your mother's maiden name?"); const [securityAnswer, setSecurityAnswer] = useState('');
  const [personalLoaded, setPersonalLoaded] = useState(false);

  // Single fetch on mount: GET /profile hydrates every tab, plus
  // GET /profile/completion for the header percentage.
  useEffect(() => {
    if (fetchedRef.current.full) return;
    fetchedRef.current.full = true;
    dispatch(fetchFullProfile()).unwrap().catch(() => {}).finally(() => setPersonalLoaded(true));
    dispatch(fetchProfileCompletion());
  }, [dispatch]);

  // Sync personal info from Redux into local state.
  useEffect(() => {
    const p = profile.personal; if (!p) return;
    setFullName(p.fullName || [p.firstname, p.middlename, p.surname].filter(Boolean).join(' ') || user?.name || '');
    setUsername(p.username || ''); setGender(GENDER_REV[p.gender] || p.gender || ''); setDateOfBirth(p.dateOfBirth || '');
    setIdCardType(ID_CARD_REV[p.idCardType] || p.idCardType || ''); setIdCardNumber(p.idCardNumber || ''); setBio(p.bio || '');
    if (p.email) setEmail(p.email);
    const rawAvatar = p.avatar || p.displayPhoto || p.displayPhotoUrl || p.avatarUrl || p.photo;
    // Signed URL from the API, else the one captured when the file was uploaded.
    const avatarSrc = normalizeFileSrc(rawAvatar);
    // Keep an unsaved local preview (data: URL) so a refetch doesn't wipe the pick.
    setAvatarUrl(prev => (prev.startsWith('data:') ? prev : avatarSrc || prev));
    setPhone(p.phone || ''); setAltPhone(p.alternativePhone || ''); setAddress(p.address || ''); setCity(p.city || '');
    // Stored docs: prefer the API's signed URL, else the upload-time one. A bare
    // storage key never renders — it 403s against the private bucket.
    const idCardRaw = p.idCardUrl || p.idCardFile;
    const idCardSrc = normalizeFileSrc(p.idCardUrl) || normalizeFileSrc(p.idCardFile);
    if (idCardSrc) setIdCardUrl(prev => prev || idCardSrc);
    if (idCardRaw) setIdCardFileName(prev => prev || fileNameOf(idCardRaw));
    const cvRaw = p.cvUrl || p.cvFile || p.cv;
    const cvSrc = normalizeFileSrc(p.cvUrl) || normalizeFileSrc(p.cvFile) || normalizeFileSrc(p.cv);
    if (cvSrc) setCvUrl(prev => prev || cvSrc);
    if (cvRaw) setCvFileName(prev => prev || fileNameOf(cvRaw));
    setStateOfResidence(p.state || ''); setLocalGovt(p.lga || ''); setCountry(p.country || '');
    setZipCode(p.postalCode || ''); setEmploymentStatus(EMP_REV[p.employmentStatus] || p.employmentStatus || ''); setWebsite(p.website || '');

    savedFileRef.current = {
      idCard: toProfileFileKey(p.idCardFile || p.idCardUrl) || '',
      avatar: toProfileFileKey(p.displayPhoto || p.avatar || p.displayPhotoUrl || p.avatarUrl || p.photo) || '',
      cv: toProfileFileKey(p.cvFile || p.cv || p.cvUrl) || '',
    };
  }, [profile.personal, user?.name]);

  useEffect(() => { setSkills(profile.skills.map(s => ({ id: s.id, name: s.name }))); }, [profile.skills]);
  useEffect(() => {
    const e: any = profile.education[0];
    const degRaw = e?.degreeCertificate || e?.degreeCertificateUrl || '';
    setEducationLevel(e?.educationLevel || ''); setGraduationClass(e?.graduationClass || '');
    setCourseOfStudy(e?.courseOfStudy || ''); setInstitution(e?.institution || '');
    setYearOfGraduation(e?.yearOfGraduation ? String(e.yearOfGraduation) : '');
    savedDegreeCertRef.current = toProfileFileKey(degRaw) || '';
    setDegreeCertUrl(normalizeFileSrc(degRaw) || degRaw);
    setDegreeCertFileName(fileNameOf(degRaw));
  }, [profile.education]);
  useEffect(() => {
    const c = profile.experience.find(e => e.isCurrent);
    setRole(c?.role || ''); setIndustry(c?.industry || ''); setCompany(c?.organization || '');
    setWorkCountry(c?.country || ''); setResumptionDate(c?.startDate || ''); setRoleDescription(c?.roleDescription || '');
    setPastJobs(profile.experience.filter(e => !e.isCurrent).map(e => ({
      id: e.id, organization: e.organization || '', role: e.role || '',
      industry: e.industry || '', country: e.country || '', startDate: e.startDate || '', endDate: e.endDate || '', roleDescription: e.roleDescription || '',
    })));
  }, [profile.experience]);
  useEffect(() => { setLanguages(profile.languages.map(l => ({ id: l.id, name: l.language, proficiency: PROF_REV[l.proficiency] || l.proficiency }))); }, [profile.languages]);
  useEffect(() => { setPortfolioLinks(profile.portfolio.map(p => ({ id: p.id, url: p.link, label: p.label }))); }, [profile.portfolio]);
  useEffect(() => {
    setOtherCerts(profile.certs.map((c: any) => {
      const fRaw = c.file || c.fileUrl || '';
      return {
        id: c.id,
        title: c.title || '',
        issuer: c.issuer || '',
        year: c.year ? String(c.year) : '',
        file: null,
        fileName: fileNameOf(fRaw),
        fileKey: toProfileFileKey(fRaw) || fRaw,
        fileUrl: normalizeFileSrc(c.fileUrl || fRaw) || '',
      };
    }));
  }, [profile.certs]);

  /**
   * Discards every unsaved change across all tabs and restores the form from
   * the last saved profile in Redux. Covers typed fields, added/removed rows
   * (skills, jobs, languages, certificates, portfolio links) and file picks.
   */
  const resetUnsavedChanges = useCallback(() => {
    const p: any = profile.personal;
    const rawAvatar = p?.avatar || p?.displayPhoto || p?.displayPhotoUrl || p?.avatarUrl || p?.photo;

    // Personal information
    setFullName(p?.fullName || [p?.firstname, p?.middlename, p?.surname].filter(Boolean).join(' ') || user?.name || '');
    setUsername(p?.username || '');
    setGender(GENDER_REV[p?.gender] || p?.gender || '');
    setDateOfBirth(p?.dateOfBirth || '');
    setIdCardType(ID_CARD_REV[p?.idCardType] || p?.idCardType || '');
    setIdCardNumber(p?.idCardNumber || '');
    setBio(p?.bio || '');
    setEmail(p?.email || user?.email || '');
    setPhone(p?.phone || '');
    setAltPhone(p?.alternativePhone || '');
    setAddress(p?.address || '');
    setCity(p?.city || '');
    setStateOfResidence(p?.state || '');
    setLocalGovt(p?.lga || '');
    setCountry(p?.country || '');
    setZipCode(p?.postalCode || '');
    setWebsite(p?.website || '');
    setEmploymentStatus(EMP_REV[p?.employmentStatus] || p?.employmentStatus || '');

    // Uploaded / selected files go back to what the server has.
    setAvatarFile(null); setAvatarFileName(''); setAvatarKey('');
    setAvatarUrl(normalizeFileSrc(rawAvatar) || '');
    setIdCardFile(null); setIdCardKey('');
    setIdCardUrl(normalizeFileSrc(p?.idCardUrl) || normalizeFileSrc(p?.idCardFile) || '');
    const idCardRaw = p?.idCardUrl || p?.idCardFile;
    setIdCardFileName(idCardRaw ? fileNameOf(idCardRaw) : '');
    setCvFile(null); setCvKey('');
    setCvUrl(normalizeFileSrc(p?.cvUrl) || normalizeFileSrc(p?.cvFile) || normalizeFileSrc(p?.cv) || '');
    const cvRaw = p?.cvUrl || p?.cvFile || p?.cv;
    setCvFileName(cvRaw ? fileNameOf(cvRaw) : '');
    savedFileRef.current = {
      idCard: toProfileFileKey(p?.idCardFile || p?.idCardUrl) || '',
      avatar: toProfileFileKey(p?.displayPhoto || p?.avatar || p?.displayPhotoUrl || p?.avatarUrl || p?.photo) || '',
      cv: toProfileFileKey(p?.cvFile || p?.cv || p?.cvUrl) || '',
    };

    // Education & certifications
    const e: any = profile.education[0];
    const degRaw = e?.degreeCertificate || e?.degreeCertificateUrl || '';
    setEducationLevel(e?.educationLevel || '');
    setEducationLevelOther('');
    setGraduationClass(e?.graduationClass || '');
    setGraduationClassOther('');
    setCourseOfStudy(e?.courseOfStudy || '');
    setInstitution(e?.institution || '');
    setYearOfGraduation(e?.yearOfGraduation ? String(e.yearOfGraduation) : '');
    setDegreeCertFile(null); setDegreeCertKey('');
    savedDegreeCertRef.current = toProfileFileKey(degRaw) || '';
    setDegreeCertUrl(normalizeFileSrc(degRaw) || degRaw);
    setDegreeCertFileName(fileNameOf(degRaw));
    setOtherCerts(profile.certs.map((c: any) => {
      const fRaw = c.file || c.fileUrl || '';
      return {
        id: c.id,
        title: c.title || '',
        issuer: c.issuer || '',
        year: c.year ? String(c.year) : '',
        file: null,
        fileName: fileNameOf(fRaw),
        fileKey: toProfileFileKey(fRaw) || fRaw,
        fileUrl: normalizeFileSrc(c.fileUrl || fRaw) || '',
      };
    }));

    // Experience, skills, languages & portfolio links
    const current = profile.experience.find(exp => exp.isCurrent);
    setRole(current?.role || '');
    setIndustry(current?.industry || '');
    setIndustryOther('');
    setCompany(current?.organization || '');
    setWorkCountry(current?.country || '');
    setResumptionDate(current?.startDate || '');
    setRoleDescription(current?.roleDescription || '');
    setPastJobs(profile.experience.filter(exp => !exp.isCurrent).map(exp => ({
      id: exp.id,
      organization: exp.organization || '',
      role: exp.role || '',
      industry: exp.industry || '',
      country: exp.country || '',
      startDate: exp.startDate || '',
      endDate: exp.endDate || '',
      roleDescription: exp.roleDescription || '',
    })));
    setSkills(profile.skills.map(s => ({ id: s.id, name: s.name })));
    setLanguages(profile.languages.map(l => ({ id: l.id, name: l.language, proficiency: PROF_REV[l.proficiency] || l.proficiency })));
    setPortfolioLinks(profile.portfolio.map(link => ({ id: link.id, url: link.link, label: link.label })));
  }, [profile, user?.name, user?.email]);

  const hasPersonalInfo = !!profile.personal;

  const handleIdCardUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setIdCardFile(f);
      setIdCardFileName(f.name);
      // A fresh pick invalidates the previous upload key so save re-uploads it.
      setIdCardKey('');
      toast.success('ID card selected');
    }
    e.target.value = '';
  };
  const handleDegreeCertUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setDegreeCertFile(f);
      setDegreeCertFileName(f.name);
      // A fresh pick invalidates any previously stored key/url so save re-uploads it.
      setDegreeCertKey('');
      toast.success('Degree certificate selected');
    }
    e.target.value = '';
  };
  const handleCvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setCvFile(f);
      setCvFileName(f.name);
      setCvKey('');
      setCvUrl('');
      toast.success('CV selected');
    }
    e.target.value = '';
  };
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setAvatarFile(f);
    setAvatarFileName(f.name);
    // A new pick invalidates any previously uploaded key so save() re-uploads.
    setAvatarKey('');
    try {
      // Immediate local preview so the header image swaps the moment a file is picked.
      setAvatarUrl(await readAsDataURL(f));
      toast.success('Profile image selected — save to publish it');
    } catch {
      toast.error('Could not preview the selected image');
    }
  };
  const clearIdCard = () => { setIdCardFile(null); setIdCardFileName(''); setIdCardUrl(''); setIdCardKey(''); savedFileRef.current.idCard = ''; };
  const clearDegreeCert = () => { setDegreeCertFile(null); setDegreeCertFileName(''); setDegreeCertUrl(''); setDegreeCertKey(''); savedDegreeCertRef.current = ''; };
  const clearCv = () => { setCvFile(null); setCvFileName(''); setCvUrl(''); setCvKey(''); savedFileRef.current.cv = ''; };
  const clearAvatar = () => { setAvatarFile(null); setAvatarFileName(''); setAvatarUrl(''); setAvatarKey(''); savedFileRef.current.avatar = ''; };

  const addOtherCert = () => setOtherCerts(p => [...p, { id: uid(), title: '', issuer: '', year: '', file: null, fileName: '', fileKey: '', fileUrl: '' }]);
  const removeOtherCert = (id: string) => setOtherCerts(p => p.filter(c => c.id !== id));
  const updateOtherCert = (id: string, field: string, value: string | File | null) => setOtherCerts(p => p.map(c => c.id !== id ? c : field === 'file'
    ? { ...c, file: value as File | null, fileName: (value as File)?.name || '', fileKey: '', fileUrl: '' }
    : { ...c, [field]: value as string }));
  const addPastJob = () => setPastJobs(p => [...p, { id: uid(), organization: '', role: '', industry: '', country: '', startDate: '', endDate: '', roleDescription: '' }]);
  const removePastJob = (id: string) => setPastJobs(p => p.filter(j => j.id !== id));
  const updatePastJob = (id: string, field: string, value: string) => setPastJobs(p => p.map(j => j.id === id ? { ...j, [field]: value } : j));
  const addSkill = () => setSkills(p => [...p, { id: uid(), name: '' }]); const removeSkill = (id: string) => setSkills(p => p.filter(s => s.id !== id));
  const updateSkillLocal = (id: string, value: string) => setSkills(p => p.map(s => s.id === id ? { ...s, name: value } : s));
  const addLanguage = () => setLanguages(p => [...p, { id: uid(), name: '', proficiency: '' }]); const removeLanguage = (id: string) => setLanguages(p => p.filter(l => l.id !== id));
  const updateLanguageLocal = (id: string, field: string, value: string) => setLanguages(p => p.map(l => l.id === id ? { ...l, [field]: value } : l));
  const addPortfolioLink = () => setPortfolioLinks(p => [...p, { id: uid(), url: '', label: '' }]); const removePortfolioLink = (id: string) => setPortfolioLinks(p => p.filter(x => x.id !== id));
  const updatePortfolioLink = (id: string, field: string, value: string) => setPortfolioLinks(p => p.map(x => x.id === id ? { ...x, [field]: value } : x));

  const uploadPersonalFiles = useCallback(async () => {
    let idCard = savedFileRef.current.idCard;
    let avatar = savedFileRef.current.avatar;
    let cv = savedFileRef.current.cv;
    let avatarDisplayUrl = avatarUrl;

    if (idCardFile && !idCardKey) {
      const uploaded = await uploadFile(idCardFile);
      if (!uploaded.key) throw new Error('Upload did not return a storage key.');
      idCard = uploaded.key;
      setIdCardKey(uploaded.key);
      setIdCardUrl(uploaded.url);
      savedFileRef.current.idCard = idCard;
    }
    if (avatarFile && !avatarKey) {
      setAvatarUploading(true);
      try {
        const uploaded = await uploadFile(avatarFile);
        if (!uploaded.key) throw new Error('Upload did not return a storage key.');
        avatar = uploaded.key;
        avatarDisplayUrl = uploaded.url;
        setAvatarKey(uploaded.key);
        setAvatarUrl(uploaded.url);
        savedFileRef.current.avatar = avatar;
      } finally {
        setAvatarUploading(false);
      }
    }
    if (cvFile && !cvKey) {
      const uploaded = await uploadFile(cvFile);
      if (!uploaded.key) throw new Error('Upload did not return a storage key.');
      cv = uploaded.key;
      setCvKey(uploaded.key);
      setCvUrl(uploaded.url);
      savedFileRef.current.cv = cv;
    }

    return { idCard, avatar, cv, avatarDisplayUrl };
  }, [idCardFile, idCardKey, avatarFile, avatarKey, cvFile, cvKey, avatarUrl]);

  const buildPersonalPayload = useCallback((keys: { idCard: string; avatar: string; cv: string }) => ({
    personal: {
      username,
      gender: GENDER_MAP[gender] || gender || null,
      dateOfBirth: dateOfBirth || null,
      bio: bio || null,
      phone: phone || null,
      alternativePhone: altPhone || null,
      address: address || null,
      city: city || null,
      state: stateOfResidence || null,
      lga: localGovt || null,
      country: country || null,
      postalCode: zipCode || null,
      idCardType: idCardType ? (ID_CARD_MAP[idCardType] || 'OTHER') : null,
      idCardNumber: idCardNumber || null,
      employmentStatus: EMP_MAP[employmentStatus] || employmentStatus || null,
      website: website.trim() || null,
      idCardFile: toProfileFileKey(keys.idCard),
      displayPhoto: toProfileFileKey(keys.avatar),
      cvFile: toProfileFileKey(keys.cv),
    },
  }), [username, gender, dateOfBirth, bio, phone, altPhone, address, city, stateOfResidence, localGovt, country, zipCode, idCardType, idCardNumber, employmentStatus, website]);

  const buildEducationPayload = useCallback(async () => {
    let certKey = toProfileFileKey(degreeCertKey || savedDegreeCertRef.current || '') || '';
    if (degreeCertFile && !degreeCertKey) {
      const uploaded = await uploadFile(degreeCertFile);
      if (!uploaded.key) throw new Error('Upload did not return a storage key.');
      certKey = uploaded.key;
      setDegreeCertKey(uploaded.key);
      setDegreeCertUrl(uploaded.url || certKey);
      savedDegreeCertRef.current = certKey;
    }

    const noGrad = isNoGraduationClassLevel(educationLevel);
    const graduationYear = Number(yearOfGraduation);
    const education = {
      educationLevel: educationLevel === 'Other'
        ? nullableText(educationLevelOther) || 'Other'
        : nullableText(educationLevel),
      graduationClass: noGrad ? null : nullableText(graduationClass === 'Other' ? graduationClassOther : graduationClass),
      courseOfStudy: noGrad ? null : nullableText(courseOfStudy),
      institution: nullableText(institution),
      yearOfGraduation: yearOfGraduation.trim() && Number.isFinite(graduationYear) ? graduationYear : null,
      degreeCertificate: certKey || null,
    };

    const certificates: Record<string, unknown>[] = [];
    for (const cert of otherCerts) {
      if (!cert.title.trim() && !cert.issuer.trim() && !cert.year.trim() && !cert.file && !cert.fileKey) continue;
      let fileKey = toProfileFileKey(cert.fileKey || '') || '';
      if (cert.file && !fileKey) {
        const uploaded = await uploadFile(cert.file);
        if (!uploaded.key) throw new Error('Upload did not return a storage key.');
        fileKey = uploaded.key;
        setOtherCerts(prev => prev.map(c => c.id === cert.id ? { ...c, fileKey, fileUrl: uploaded.url, fileName: c.fileName || uploaded.originalName } : c));
      }
      const certYear = Number(cert.year);
      certificates.push({
        title: nullableText(cert.title),
        issuer: nullableText(cert.issuer),
        year: cert.year.trim() && Number.isFinite(certYear) ? certYear : null,
        file: fileKey || null,
      });
    }

    const hasEducation = !!(educationLevel || educationLevelOther || institution || courseOfStudy || yearOfGraduation || certKey);
    // The UI edits only the first education record. Preserve any additional
    // server records so a section replacement does not delete them.
    const additionalEducation = profile.education.slice(1).map(e => ({
      educationLevel: nullableText(e.educationLevel),
      graduationClass: nullableText(e.graduationClass),
      courseOfStudy: nullableText(e.courseOfStudy),
      institution: nullableText(e.institution),
      yearOfGraduation: e.yearOfGraduation || null,
      degreeCertificate: toProfileFileKey(e.degreeCertificate),
    }));
    return { education: [...(hasEducation ? [education] : []), ...additionalEducation], certificates };
  }, [profile.education, educationLevel, educationLevelOther, graduationClass, graduationClassOther, courseOfStudy, institution, yearOfGraduation, degreeCertKey, degreeCertFile, otherCerts]);

  const buildExperiencePayload = useCallback(() => {
    const experiences: Record<string, unknown>[] = [];
    const hasCurrent = [company, role, industry, workCountry, resumptionDate, roleDescription].some(v => v.trim());
    if (hasCurrent) {
      experiences.push({
        organization: nullableText(company),
        role: nullableText(role),
        industry: industry === 'Other' ? nullableText(industryOther) : nullableText(industry),
        country: nullableText(workCountry),
        startDate: nullableText(resumptionDate),
        roleDescription: nullableText(roleDescription),
        isCurrent: true,
      });
    }
    for (const job of pastJobs) {
      if (!job.organization.trim() && !job.role.trim()) continue;
      experiences.push({
        organization: nullableText(job.organization),
        role: nullableText(job.role),
        industry: nullableText(job.industry),
        country: nullableText(job.country),
        startDate: nullableText(job.startDate),
        endDate: nullableText(job.endDate),
        roleDescription: nullableText(job.roleDescription),
        isCurrent: false,
      });
    }

    return {
      experiences,
      skills: skills.filter(s => s.name.trim()).map(s => ({ name: s.name.trim() })),
      languages: languages.filter(l => l.name.trim()).map(l => ({
        language: l.name.trim(),
        proficiency: l.proficiency ? (PROF_MAP[l.proficiency] || l.proficiency.toUpperCase()) : null,
      })),
      // Links are normalised so a typed "example.com" is saved as a valid URL.
      portfolio: portfolioLinks
        .filter(p => p.url.trim())
        .map(p => ({ label: nullableText(p.label), link: withHttpScheme(p.url) })),
    };
  }, [company, role, industry, industryOther, workCountry, resumptionDate, roleDescription, pastJobs, skills, languages, portfolioLinks]);

  /**
   * The website must be a full URL. Returns true when it is safe to save, and
   * shows a plain-English message when it is not.
   */
  const websiteIsValid = useCallback(() => {
    const value = website.trim();
    if (!value || hasHttpScheme(value)) return true;
    toast.error('Website must start with https:// (for example https://example.com).');
    return false;
  }, [website]);

  const failSave = useCallback((e: unknown) => {
    const error: any = e;
    const message = typeof e === 'string' ? e : error?.message || 'Failed to save profile';
    if (error?.status === 409) {
      toast.error('This profile was changed elsewhere. Reload the page before saving again.');
    } else {
      toast.error(message);
    }
    return { ok: false, submitted: false, status: null } as SaveResult;
  }, []);

  const runSave = useCallback(async (payload: Record<string, unknown>): Promise<SaveResult> => {
    try {
      const result = await dispatch(saveProfile({ payload, updatedAt: profile.updatedAt })).unwrap();
      if (result.submitted || result.walletId || result.walletCreated) dispatch(fetchWalletBalance());
      return { ok: true, submitted: result.submitted, status: result.status ?? null };
    } catch (e) {
      return failSave(e);
    }
  }, [dispatch, profile.updatedAt, failSave]);

  const saveDraft = useCallback(async (tab: ProfileTab): Promise<SaveResult> => {
    if (tab === 'personal' && !websiteIsValid()) {
      return { ok: false, submitted: false, status: null };
    }
    try {
      let payload: Record<string, unknown>;
      let avatarDisplayUrl = '';
      if (tab === 'personal') {
        const keys = await uploadPersonalFiles();
        payload = buildPersonalPayload(keys);
        avatarDisplayUrl = keys.avatarDisplayUrl;
      } else if (tab === 'education') {
        payload = await buildEducationPayload();
      } else {
        payload = buildExperiencePayload();
      }

      const result = await runSave(payload);
      if (result.ok) {
        if (tab === 'personal') {
          setAvatarFile(null);
          const newAvatar = normalizeFileSrc(avatarDisplayUrl);
          if (newAvatar) {
            setAvatarUrl(newAvatar);
            const base = user ?? { name: fullName, email: '', phone: '' };
            dispatch(setUser({ ...base, avatar: newAvatar }));
          }
          dispatch(fetchCurrentUser());
        }
        dispatch(fetchProfileCompletion({ force: true }));
        toast.success(result.submitted ? 'Profile completed and submitted!' : 'Draft saved');
      }
      return result;
    } catch (e) {
      return failSave(e);
    }
  }, [uploadPersonalFiles, buildPersonalPayload, buildEducationPayload, buildExperiencePayload, runSave, user, fullName, dispatch, failSave, websiteIsValid]);

  const submitProfile = useCallback(async (tab?: ProfileTab): Promise<SaveResult> => {
    if ((!tab || tab === 'personal') && !websiteIsValid()) {
      return { ok: false, submitted: false, status: null };
    }
    try {
      let payload: Record<string, unknown>;
      let avatarDisplayUrl = '';
      if (tab === 'personal') {
        const keys = await uploadPersonalFiles();
        payload = buildPersonalPayload(keys);
        avatarDisplayUrl = keys.avatarDisplayUrl;
      } else if (tab === 'education') {
        payload = await buildEducationPayload();
      } else if (tab === 'experience') {
        payload = buildExperiencePayload();
      } else {
        const keys = await uploadPersonalFiles();
        const education = await buildEducationPayload();
        avatarDisplayUrl = keys.avatarDisplayUrl;
        payload = {
          ...buildPersonalPayload(keys),
          ...education,
          ...buildExperiencePayload(),
        };
      }

      // First persist any unsaved edits on the active tab (or all tabs) via PUT /profile,
      // then trigger POST /profile/completion to formally submit the profile & create the wallet.
      const saved = await runSave(payload);
      if (!saved.ok) return saved;

      if (!tab || tab === 'personal') {
        setAvatarFile(null);
        const newAvatar = normalizeFileSrc(avatarDisplayUrl);
        if (newAvatar) {
          setAvatarUrl(newAvatar);
          const base = user ?? { name: fullName, email: '', phone: '' };
          dispatch(setUser({ ...base, avatar: newAvatar }));
        }
        dispatch(fetchCurrentUser());
      }

      try {
        const completionRes: any = await dispatch(submitProfileCompletion()).unwrap();
        const isCompleted =
          completionRes?.completed === true ||
          completionRes?.submitted === true ||
          completionRes?.status === 'COMPLETED' ||
          saved.submitted;
        dispatch(fetchWalletBalance());
        dispatch(fetchProfileCompletion({ force: true }));
        dispatch(fetchFullProfile({ force: true }));
        toast.success(
          isCompleted
            ? 'Profile submitted successfully!'
            : 'Section submitted! Complete any remaining required sections to finalize your profile.',
        );
        return {
          ok: true,
          submitted: true,
          status: completionRes?.status ?? saved.status ?? null,
        };
      } catch (postErr: any) {
        // If POST /profile/completion rejects because other required tabs aren't filled yet,
        // the current tab's changes are already persisted on the server.
        dispatch(fetchProfileCompletion({ force: true }));
        dispatch(fetchFullProfile({ force: true }));
        if (saved.submitted) {
          toast.success('Profile submitted successfully!');
          return { ok: true, submitted: true, status: saved.status };
        }
        const msg = typeof postErr === 'string' ? postErr : postErr?.message;
        toast.info(msg || 'Changes saved. Complete all required sections to finalize profile submission.');
        return { ok: true, submitted: true, status: saved.status };
      }
    } catch (e) {
      return failSave(e);
    }
  }, [uploadPersonalFiles, buildPersonalPayload, buildEducationPayload, buildExperiencePayload, runSave, user, fullName, dispatch, failSave, websiteIsValid]);

  const displayName = fullName || user?.name || '';
  const localPct = (() => { const fields = [fullName, username, gender, dateOfBirth, idCardType, idCardNumber, bio, email, phone, address, city, stateOfResidence, country, educationLevel, institution, courseOfStudy, yearOfGraduation, employmentStatus]; return Math.round((fields.filter(f => f?.trim()).length / fields.length) * 100); })();
  const completionPct = profile.completionLoading && !profile.profileLoaded ? localPct : (profile.completion > 0 ? profile.completion : localPct);

  return {
    user, fullName: displayName, setFullName, completionPct, hasPersonalInfo, personalLoaded, personalLoading: profile.personalLoading,
    avatarUrl, avatarKey, avatarFile, avatarFileName, handleAvatarUpload, avatarUploading, clearAvatar, username, setUsername,
    gender, setGender, dateOfBirth, setDateOfBirth, idCardType, setIdCardType, idCardNumber, setIdCardNumber,
    idCardFile, idCardFileName, idCardKey, handleIdCardUpload, clearIdCard, bio, setBio, email, setEmail, phone, setPhone,
    altPhone, setAltPhone, address, setAddress, city, setCity, stateOfResidence, setStateOfResidence,
    localGovt, setLocalGovt, country, setCountry, zipCode, setZipCode, website, setWebsite,
    educationLevel, setEducationLevel, educationLevelOther, setEducationLevelOther,
    graduationClass, setGraduationClass, graduationClassOther, setGraduationClassOther,
    courseOfStudy, setCourseOfStudy, institution, setInstitution, yearOfGraduation, setYearOfGraduation,
    degreeCertFile, degreeCertFileName, degreeCertKey, degreeCertUrl, handleDegreeCertUpload, clearDegreeCert,
    cvFile, cvFileName, cvKey, cvUrl, handleCvUpload, clearCv,
    idCardUrl,
    employmentStatus, setEmploymentStatus, role, setRole, industry, setIndustry, industryOther, setIndustryOther,
    company, setCompany, workCountry, setWorkCountry, resumptionDate, setResumptionDate,
    roleDescription, setRoleDescription, pastJobs, addPastJob, removePastJob, updatePastJob,
    skills, addSkill, removeSkill, updateSkill: updateSkillLocal,
    languages, addLanguage, removeLanguage, updateLanguage: updateLanguageLocal,
    portfolioLinks, addPortfolioLink, removePortfolioLink, updatePortfolioLink,
    otherCerts, addOtherCert, removeOtherCert, updateOtherCert,
    oldPassword, setOldPassword, newPassword, setNewPassword,
    showOldPassword, setShowOldPassword, showNewPassword, setShowNewPassword,
    securityQuestion, setSecurityQuestion, securityAnswer, setSecurityAnswer,
    saveDraft, submitProfile, resetUnsavedChanges,
  };
}
