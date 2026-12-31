export function displayName(input: {
  profileName?: string;
  accountName?: string | null;
  guest?: boolean;
}) {
  return (
    input.profileName?.trim() ||
    input.accountName?.trim() ||
    (input.guest ? "Guest" : "Your profile")
  );
}

export function displayEmail(profileEmail?: string, accountEmail?: string | null) {
  return accountEmail?.trim() || profileEmail?.trim() || "";
}

const UK_POSTCODE = /\b([A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2})\b/i;

export function displayLocation(address?: string) {
  const value = address?.trim() ?? "";
  if (!value) return "";
  const match = value.match(UK_POSTCODE);
  if (!match) return value;
  return match[1].toUpperCase().replace(/\s+/g, " ");
}
