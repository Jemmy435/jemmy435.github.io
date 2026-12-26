import type { Arch } from "@/types/content";

export const endpoints: Arch = {
  description:
    "Windows laptops join Entra ID at the first sign-in and Macs enroll through Apple Business. Intune applies the baseline and checks compliance, with the risk level from Defender for Endpoint. On phones, Outlook and Teams carry an app protection policy. Conditional Access lets compliant laptops and protected apps into Microsoft 365 and blocks the rest.",
  caption: "Laptops prove they're healthy, phones carry protected apps, and one check decides.",
  nodes: {
    windows: { logo: "windows", name: "Windows 11", note: "joins Entra ID at\nthe first sign-in" },
    mac: { logo: "apple", name: "Mac", note: "Apple Business,\nzero-touch" },
    phone: { logo: "phone", name: "Phones", note: "iOS and Android" },
    intune: { logo: "intune", name: "Intune baseline", brief: "Intune\nbaseline", note: "encryption, updates,\nadmin password, USB", core: true },
    compliance: { logo: "compliance", name: "Compliance", note: "encrypted, patched,\nfirewall on" },
    protection: { logo: "app-protection", name: "App protection", brief: "App\nprotection", note: "PIN, encryption, no copying\ninto personal apps" },
    defender: { logo: "defender", name: "Defender for Endpoint", brief: "Defender", note: "risk of each laptop" },
    access: { logo: "conditional", name: "Conditional Access", brief: "Conditional\nAccess", note: "checked at every\nsign-in" },
    apps: { logo: "microsoft-365", name: "Microsoft 365", brief: "Microsoft\n365", note: "mail, Teams, OneDrive,\nSharePoint" },
  },
  zones: {
    devices: { title: "Devices" },
    management: { title: "Microsoft Intune", logo: "intune" },
  },
  pipes: {
    joinWindows: { step: 1 },
    joinMac: {},
    baseline: { step: 2 },
    risk: { step: 3 },
    healthy: {},
    protect: { step: 4 },
    app: {},
    allow: { step: 5, label: "allowed" },
  },
  wide: {
    size: [980, 492],
    zones: { devices: [0, 0, 190, 492], management: [250, 0, 380, 492] },
    nodes: {
      windows: [95, 84], mac: [95, 240], phone: [95, 398],
      intune: [340, 162], compliance: [532, 162], protection: [440, 398],
      defender: [724, 76], access: [724, 270], apps: [898, 270],
    },
    pipes: {
      joinWindows: "windows.r x220 intune.l-13 @0.19",
      joinMac: "mac.r x220 intune.l+13",
      baseline: "intune.r compliance.l",
      risk: "defender.l compliance.t @0.4",
      healthy: "compliance.r x648 access.l-13",
      protect: "phone.r protection.l",
      app: "protection.r x648 access.l+13",
      allow: "access.r apps.l",
    },
  },
  tall: {
    size: [300, 584],
    zones: { devices: [0, 0, 300, 112], management: [0, 160, 300, 292, "top"] },
    nodes: {
      windows: [40, 58], mac: [128, 58], phone: [246, 58],
      intune: [70, 236], protection: [246, 236], compliance: [70, 384],
      defender: [44, 518], access: [146, 518], apps: [252, 518],
    },
    pipes: {
      joinWindows: "windows.b y136 intune.t-13 @0.3",
      joinMac: "mac.b y136 intune.t+13",
      baseline: "intune.b compliance.t",
      protect: "phone.b protection.t",
      risk: "defender.l x12 y384 compliance.l @0.5",
      healthy: "compliance.b+30 y472 access.t-10",
      app: "protection.b y472 access.t+10",
      allow: "access.r apps.l",
    },
  },
  steps: [
    "A new laptop enrolls itself, with its user as a standard user.",
    "Intune turns on disk encryption after storing the recovery key, sets update deadlines, rotates the admin password and blocks USB storage.",
    "A laptop counts as compliant while it is encrypted, patched and behind its firewall, and Defender sees no serious risk on it.",
    "On phones, Outlook and Teams ask for a PIN, encrypt their data and delete it when the phone stays offline too long.",
    "Conditional Access lets compliant laptops and protected apps in, and blocks the rest.",
  ],
  also: [
    { label: "Lifecycle", items: ["Asset register", "Issued with a signed form", "Admin rights by ticket, password rotated after", "Lost: locked or wiped", "Disposal with a certificate"] },
  ],
};
