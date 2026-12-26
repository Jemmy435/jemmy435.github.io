import type { Arch } from "@/types/content";

export const identity: Arch = {
  description:
    "Staff sign in to Entra ID with a passkey or Authenticator. Conditional Access checks MFA, device and location before Microsoft 365 and the single sign-on apps open. Admins use separate accounts and activate a role in Privileged Identity Management before an admin center opens. HR reports joiners, movers and leavers, and every grant is recorded in one access register.",
  caption: "One front door for everyone, and a separate one for admins.",
  nodes: {
    staff: { logo: "people", name: "Staff", note: "passkey, or Authenticator\nwith number matching" },
    hr: { logo: "person", name: "HR and managers", brief: "HR", note: "joiners, movers,\nleavers" },
    admins: { logo: "person", name: "Admins", note: "separate accounts" },
    entra: { logo: "entra", name: "Entra ID", note: "banned passwords,\nsmart lockout", core: true },
    access: { logo: "conditional", name: "Conditional Access", brief: "Conditional\nAccess", note: "MFA, known device,\napproved country" },
    pim: { logo: "pim", name: "Privileged Identity\nManagement", brief: "PIM", note: "a role for a while,\nwith a reason" },
    apps: { logo: "microsoft-365", name: "Microsoft 365", brief: "Microsoft\n365", note: "and every app with\nsingle sign-on" },
    register: { logo: "documents", name: "Access register", brief: "Access\nregister", note: "who has what, and\nwho approved it" },
    centers: { logo: "microsoft", name: "Admin centers", brief: "Admin\ncenters", note: "short sessions" },
  },
  zones: {
    people: { title: "People" },
    entraZone: { title: "Microsoft Entra", logo: "entra" },
    systems: { title: "Systems" },
  },
  pipes: {
    signin: { step: 1 },
    check: { step: 2 },
    open: { step: 3 },
    lifecycle: { step: 4 },
    record: { step: 5 },
    elevate: { step: 6 },
    admin: {},
  },
  wide: {
    size: [980, 496],
    zones: { people: [0, 0, 196, 496], entraZone: [256, 0, 432, 496], systems: [776, 0, 204, 496] },
    nodes: {
      staff: [98, 84], hr: [98, 240], admins: [98, 384],
      entra: [352, 162], access: [576, 84], pim: [576, 384],
      apps: [878, 84], register: [878, 240], centers: [878, 384],
    },
    pipes: {
      signin: "staff.r x226 entra.l-14 @0.19",
      check: "entra.r x464 access.l @0.5 left",
      open: "access.r apps.l",
      lifecycle: "hr.r x226 entra.l+14 @0.19",
      record: "entra.b y310 x732 register.l @0.4 below",
      elevate: "admins.r pim.l",
      admin: "pim.r centers.l",
    },
  },
  tall: {
    size: [300, 650],
    zones: { people: [0, 0, 300, 112], entraZone: [0, 164, 300, 286], systems: [0, 512, 300, 138, "bottom left"] },
    nodes: {
      hr: [50, 58], staff: [150, 58], admins: [250, 58],
      entra: [150, 236], pim: [250, 236], access: [150, 378],
      register: [50, 560], apps: [150, 560], centers: [250, 560],
    },
    pipes: {
      lifecycle: "hr.b y136 entra.t-14 @0.4",
      signin: "staff.b entra.t @0.42",
      elevate: "admins.b pim.t",
      check: "entra.b access.t",
      record: "entra.l x34 y490 register.t @0.6",
      open: "access.b apps.t",
      admin: "pim.b centers.t",
    },
  },
  steps: [
    "People sign in with a passkey, or with Authenticator and number matching. There are no SMS or voice codes.",
    "Conditional Access wants MFA from everyone, a compliant laptop or a protected app, and an approved country. Old sign-in methods are blocked.",
    "Then Microsoft 365 opens, and every app that supports single sign-on.",
    "HR and managers report joiners, movers and leavers. Accounts are ready before day one and gone by the end of the last day.",
    "Every grant has a ticket, an approver who isn't the requester, and a row in one register.",
    "Admins activate a role only when they need it, with a reason.",
  ],
  also: [
    { label: "Lifecycle", items: ["Mover: every system checked again", "Leaver: shared secrets rotated too", "Account deleted later, mail and files kept by retention"] },
    { label: "Break-glass", items: ["Sealed keys, tested regularly", "As few Global Administrators as possible"] },
    { label: "Reviews", items: ["Inactive accounts", "Access to every system, countersigned"] },
  ],
};
