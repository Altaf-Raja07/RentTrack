import { formatIsoDate, isIsoDate } from "@/lib/date";
import { formatCurrency } from "@/lib/format";
import type { EmergencyContact, IsoDate } from "@/types/rent";
import type {
  ResidentField,
  ResidentFieldErrors,
  ResidentFormValues,
} from "@/types/residents";

/**
 * Pure resident form validation.
 *
 * Shared by the client form (instant, inline feedback) and the server service
 * (authoritative check). Both sides run the exact same rules, so a value that
 * passes in the browser is never rejected for formatting on the server.
 */

export const RESIDENT_NAME_MAX_LENGTH = 80;
export const RESIDENT_ROOM_MAX_LENGTH = 12;
export const RESIDENT_EMAIL_MAX_LENGTH = 254;
export const MAX_MONTHLY_RENT = 1_000_000;
export const MAX_SECURITY_DEPOSIT = 1_000_000;

export const RESIDENT_FIELD_ORDER: readonly ResidentField[] = [
  "name",
  "phone",
  "email",
  "roomNumber",
  "monthlyRent",
  "securityDeposit",
  "joinedOn",
  "emergencyContactName",
  "emergencyContactPhone",
];

const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u;
const ROOM_PATTERN = /^[A-Za-z0-9][A-Za-z0-9/-]*$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
const PHONE_ALLOWED_PATTERN = /^[+0-9().\s-]+$/;
const MAX_FORM_VALUE_LENGTH = 320;

const MOBILE_ERROR =
  "Enter a valid 10-digit Indian mobile number starting with 6, 7, 8 or 9.";

export interface ResidentValidatedInput {
  name: string;
  /** E.164 form, e.g. "+919876543210". */
  phone: string;
  email: string | null;
  roomNumber: string;
  monthlyRent: number;
  securityDeposit: number;
  joinedOn: IsoDate;
  emergencyContact: EmergencyContact | null;
}

export type ResidentValidationResult =
  | { ok: true; data: ResidentValidatedInput }
  | { ok: false; fieldErrors: ResidentFieldErrors };

export function emptyResidentFormValues(): ResidentFormValues {
  return {
    name: "",
    phone: "",
    email: "",
    roomNumber: "",
    monthlyRent: "",
    securityDeposit: "",
    joinedOn: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
  };
}

/**
 * Coerce untrusted input (form state sent to a server action) into string
 * fields only. Unknown keys are dropped; missing or non-string values become
 * empty strings and fail validation with the usual required messages.
 */
export function sanitizeResidentFormValues(input: unknown): ResidentFormValues {
  const source =
    typeof input === "object" && input !== null
      ? (input as Record<string, unknown>)
      : {};
  const fallback = emptyResidentFormValues();
  const read = (field: ResidentField): string => {
    const value = source[field];
    return typeof value === "string"
      ? value.slice(0, MAX_FORM_VALUE_LENGTH)
      : fallback[field];
  };

  return {
    name: read("name"),
    phone: read("phone"),
    email: read("email"),
    roomNumber: read("roomNumber"),
    monthlyRent: read("monthlyRent"),
    securityDeposit: read("securityDeposit"),
    joinedOn: read("joinedOn"),
    emergencyContactName: read("emergencyContactName"),
    emergencyContactPhone: read("emergencyContactPhone"),
  };
}

/** First field (in visual order) that has an error, for focus management. */
export function getFirstErrorField(
  fieldErrors: ResidentFieldErrors,
): ResidentField | null {
  return (
    RESIDENT_FIELD_ORDER.find((field) => Boolean(fieldErrors[field])) ?? null
  );
}

/**
 * Normalise an Indian mobile number to E.164 (`+91XXXXXXXXXX`).
 * Accepts plain 10-digit numbers plus common `+91`, `91` and leading `0`
 * prefixes with optional spaces, hyphens, dots or brackets. Returns `null`
 * when the number is not a valid 10-digit mobile starting with 6–9.
 */
export function normalizeIndianMobile(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || !PHONE_ALLOWED_PATTERN.test(trimmed)) return null;

  let digits = trimmed.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }

  return /^[6-9]\d{9}$/.test(digits) ? `+91${digits}` : null;
}

function validateName(
  raw: string,
  emptyMessage: string,
): { value: string } | { error: string } {
  const value = raw.trim().replace(/\s+/g, " ");
  if (!value) return { error: emptyMessage };
  if (value.length < 2) return { error: "Name must be at least 2 characters." };
  if (value.length > RESIDENT_NAME_MAX_LENGTH) {
    return {
      error: `Name must be ${RESIDENT_NAME_MAX_LENGTH} characters or fewer.`,
    };
  }
  if (!NAME_PATTERN.test(value)) {
    return { error: "Use letters, spaces, apostrophes or hyphens only." };
  }
  return { value };
}

/** Parse a whole-rupee amount, tolerating "₹", commas and spaces. */
function parseWholeRupees(raw: string): number | null {
  const cleaned = raw.trim().replace(/[₹,\s]/g, "");
  if (!/^\d+$/.test(cleaned)) return null;
  const value = Number(cleaned);
  return Number.isSafeInteger(value) ? value : null;
}

export interface ValidateResidentOptions {
  /** Reference date used to reject joining dates in the future. */
  asOfDate: IsoDate;
}

export function validateResidentFormValues(
  values: ResidentFormValues,
  options: ValidateResidentOptions,
): ResidentValidationResult {
  const errors: ResidentFieldErrors = {};

  // Full name
  const name = validateName(values.name, "Full name is required.");
  if ("error" in name) errors.name = name.error;

  // Phone
  const phoneTrimmed = values.phone.trim();
  const phone = phoneTrimmed ? normalizeIndianMobile(phoneTrimmed) : null;
  if (!phoneTrimmed) {
    errors.phone = "Phone number is required.";
  } else if (!phone) {
    errors.phone = MOBILE_ERROR;
  }

  // Email (optional)
  const emailTrimmed = values.email.trim();
  let email: string | null = null;
  if (emailTrimmed) {
    if (
      emailTrimmed.length > RESIDENT_EMAIL_MAX_LENGTH ||
      !EMAIL_PATTERN.test(emailTrimmed)
    ) {
      errors.email = "Enter a valid email address, like name@example.com.";
    } else {
      email = emailTrimmed.toLowerCase();
    }
  }

  // Room number
  const roomNumber = values.roomNumber.trim();
  if (!roomNumber) {
    errors.roomNumber = "Room number is required.";
  } else if (
    roomNumber.length > RESIDENT_ROOM_MAX_LENGTH ||
    !ROOM_PATTERN.test(roomNumber)
  ) {
    errors.roomNumber = `Enter a room number using letters, numbers or hyphens (up to ${RESIDENT_ROOM_MAX_LENGTH} characters).`;
  }

  // Monthly rent
  const rentRaw = values.monthlyRent.trim();
  let monthlyRent: number | null = null;
  if (!rentRaw) {
    errors.monthlyRent = "Monthly rent is required.";
  } else {
    monthlyRent = parseWholeRupees(rentRaw);
    if (monthlyRent === null) {
      errors.monthlyRent = "Enter monthly rent as a whole rupee amount, e.g. 8500.";
    } else if (monthlyRent < 1) {
      errors.monthlyRent = "Monthly rent must be at least ₹1.";
    } else if (monthlyRent > MAX_MONTHLY_RENT) {
      errors.monthlyRent = `Monthly rent can't exceed ${formatCurrency(MAX_MONTHLY_RENT)}.`;
    }
  }

  // Security deposit
  const depositRaw = values.securityDeposit.trim();
  let securityDeposit: number | null = null;
  if (!depositRaw) {
    errors.securityDeposit =
      "Security deposit is required. Enter 0 if no deposit was collected.";
  } else {
    securityDeposit = parseWholeRupees(depositRaw);
    if (securityDeposit === null) {
      errors.securityDeposit =
        "Enter the security deposit as a whole rupee amount, e.g. 10000.";
    } else if (securityDeposit > MAX_SECURITY_DEPOSIT) {
      errors.securityDeposit = `Security deposit can't exceed ${formatCurrency(MAX_SECURITY_DEPOSIT)}.`;
    }
  }

  // Joining date
  const joinedOn = values.joinedOn.trim();
  if (!joinedOn) {
    errors.joinedOn = "Joining date is required.";
  } else if (!isIsoDate(joinedOn)) {
    errors.joinedOn = "Enter a valid joining date.";
  } else if (joinedOn > options.asOfDate) {
    errors.joinedOn = `Joining date can't be after ${formatIsoDate(options.asOfDate, "medium")}.`;
  }

  // Emergency contact (optional, but name and phone travel together)
  const contactNameRaw = values.emergencyContactName.trim();
  const contactPhoneRaw = values.emergencyContactPhone.trim();
  let emergencyContact: EmergencyContact | null = null;

  if (contactNameRaw || contactPhoneRaw) {
    const contactName = contactNameRaw
      ? validateName(contactNameRaw, "Enter the emergency contact's name.")
      : null;
    const contactPhone = contactPhoneRaw
      ? normalizeIndianMobile(contactPhoneRaw)
      : null;

    if (!contactNameRaw) {
      errors.emergencyContactName =
        "Add an emergency contact name, or leave both fields blank.";
    } else if (contactName && "error" in contactName) {
      errors.emergencyContactName = contactName.error;
    }

    if (!contactPhoneRaw) {
      errors.emergencyContactPhone =
        "Add an emergency contact phone number, or leave both fields blank.";
    } else if (!contactPhone) {
      errors.emergencyContactPhone = MOBILE_ERROR;
    }

    if (
      contactName &&
      !("error" in contactName) &&
      contactPhone
    ) {
      emergencyContact = { name: contactName.value, phone: contactPhone };
    }
  }

  if (
    Object.keys(errors).length > 0 ||
    "error" in name ||
    !phone ||
    !monthlyRent ||
    securityDeposit === null
  ) {
    return { ok: false, fieldErrors: errors };
  }

  return {
    ok: true,
    data: {
      name: name.value,
      phone,
      email,
      roomNumber,
      monthlyRent,
      securityDeposit,
      joinedOn,
      emergencyContact,
    },
  };
}
