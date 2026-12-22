/**
 * AM DEVS contact configuration and messaging helpers.
 */

// Replace these with your actual business details.
export const CONTACT_EMAIL = "aurashadow89@gmail.com";

// Include country code, digits only. Example: 919876543210
export const CONTACT_WHATSAPP_NUMBER = "919391042567";

export const CONTACT_RESPONSE_TIME = "Within one business day";

/**
 * Creates a WhatsApp URL with a prefilled message.
 */
export function buildWhatsAppUrl(
  message: string,
  phoneNumber: string = CONTACT_WHATSAPP_NUMBER,
): string {
  const digits = phoneNumber.replace(/\D/g, "");

  const baseUrl = digits
    ? `https://wa.me/${digits}`
    : "https://wa.me/";

  return `${baseUrl}?text=${encodeURIComponent(message)}`;
}

/**
 * Creates an email URL with a prefilled subject and message.
 */
export function buildEmailUrl(
  message: string,
  subject = "Website enquiry — AM DEVS",
  recipient = CONTACT_EMAIL,
): string {
  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
}