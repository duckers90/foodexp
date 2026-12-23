import { LabStorageState } from '../types/lab';

const STORAGE_KEY = 'dgut_food_chem_virtual_lab_v1';

export const DEFAULT_STORAGE_STATE: LabStorageState = {
  profile: {
    name: '',
    studentId: '',
    className: '',
  },
  records: {},
  mistakes: [],
};

export function loadLabState(): LabStorageState {
  if (typeof window === 'undefined') return DEFAULT_STORAGE_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STORAGE_STATE;
    const parsed = JSON.parse(raw) as Partial<LabStorageState>;
    return {
      profile: {
        name: typeof parsed.profile?.name === 'string' ? parsed.profile.name : '',
        studentId: typeof parsed.profile?.studentId === 'string' ? parsed.profile.studentId : '',
        className: typeof parsed.profile?.className === 'string' ? parsed.profile.className : '',
      },
      records: parsed.records && typeof parsed.records === 'object' ? parsed.records : {},
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
    };
  } catch {
    return DEFAULT_STORAGE_STATE;
  }
}

export function saveLabState(state: LabStorageState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function clearLabState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage issues gracefully
  }
}
