/**
 * EDIT ME FIRST. Contact details and site-wide settings live here only.
 */
export const site = {
  name: "Front of House",
  owner: "Pawan Kamat",
  /** Shown on the hub and used by every email button. */
  email: "pawankamatw@gmail.com",
  /** Optional. Digits only with country code, e.g. "919800000000". Leave "" to hide the button. */
  whatsapp: "919324565729",
  portfolio: "https://www.pawankamat.com",
  location: "Near Mumbai, India",
  /** Your real turnaround promise. Shown on the hub, so only promise what you can keep. */
  turnaround: "10 working days",
  /** Used for share images and canonical links. */
  url: "https://www.pawankamat.com",
  emailSubject: "An event website for our client",
  emailBody:
    "Hi Pawan,\n\nWe have an event coming up.\n\nType of event:\nDate and city:\nRough guest count:\nWhen the site needs to be live:\n\n",
} as const;

export const mailto = `mailto:${site.email}?subject=${encodeURIComponent(site.emailSubject)}&body=${encodeURIComponent(site.emailBody)}`;
