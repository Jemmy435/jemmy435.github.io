import type { Arch } from "@/types/content";

export const signatures: Arch = {
  description:
    "Every night a PowerShell runbook in Azure Automation reads each person's profile from Entra ID, fills in the template for their office and puts the signature into their mailbox for Outlook on the web and the new Outlook. It also keeps the mail-flow rules in Exchange Online, which add the signature to mail from phones and classic Outlook on its way to the recipient. The pictures come from Azure Blob Storage when the mail is opened.",
  nodes: {
    entra: { logo: "entra", name: "Entra ID", note: "names, titles, phones,\ncountry" },
    outlook: { logo: "outlook", name: "Outlook", note: "on the web and the new\nOutlook: set per mailbox" },
    exchange: { logo: "exchange", name: "Exchange Online", brief: "Exchange", note: "mail-flow rules for\nphones and classic Outlook" },
    recipient: { logo: "mail", name: "Recipient", note: "sees the signature of\nthe sender's office" },
    templates: { logo: "documents", name: "Templates", note: "one per region, and\none config file" },
    runbook: { logo: "automation", name: "Azure Automation", brief: "Azure\nAutomation", note: "PowerShell, every night,\nsigns in with a certificate", core: true },
    blob: { logo: "blob", name: "Blob Storage", brief: "Blob\nStorage", note: "banners, office cards,\nicons" },
  },
  zones: {
    m365: { title: "Microsoft 365 tenant", logo: "microsoft" },
    azure: { title: "Azure", logo: "azure" },
  },
  pipes: {
    fill: {},
    profiles: { step: 1, label: "profiles" },
    push: { step: 2, label: "signature" },
    rules: { step: 3, label: "rules" },
    write: {},
    deliver: { step: 4, label: "mail" },
    pictures: { step: 5, label: "pictures" },
  },
  wide: {
    size: [980, 472],
    zones: { m365: [0, 0, 716, 204], azure: [0, 266, 716, 206] },
    nodes: {
      entra: [112, 82], outlook: [346, 82], exchange: [596, 82], recipient: [872, 82],
      templates: [112, 354], runbook: [330, 354], blob: [596, 354],
    },
    pipes: {
      fill: "templates.r runbook.l",
      profiles: "entra.b y236 runbook.t-16 @0.5",
      push: "runbook.t+16 outlook.b @0.45",
      rules: "runbook.r x488 y236 exchange.b @0.64",
      write: "outlook.r exchange.l",
      deliver: "exchange.r recipient.l",
      pictures: "blob.r recipient.b @0.42",
    },
  },
  tall: {
    size: [300, 420],
    zones: { m365: [0, 0, 300, 116], azure: [0, 164, 300, 164] },
    nodes: {
      entra: [50, 60], outlook: [150, 60], exchange: [250, 60],
      templates: [50, 242], runbook: [150, 242], blob: [250, 242], recipient: [250, 382],
    },
    pipes: {
      fill: "templates.r runbook.l",
      profiles: "entra.b y140 runbook.t-12 @0.36",
      push: "runbook.t+12 outlook.b+12",
      rules: "runbook.r x204 y140 exchange.b @0.7",
      write: "outlook.r exchange.l",
      deliver: "exchange.r x292 recipient.r @0.42",
      pictures: "blob.b recipient.t",
    },
  },
  steps: [
    "Every night, Azure Automation reads each person's name, job title, phones and country from Entra ID.",
    "It fills in the template of their office and puts the signature into their mailbox, for Outlook on the web and the new Outlook.",
    "It keeps the mail-flow rules up to date, three for each region.",
    "Mail from phones and classic Outlook has no signature yet, so Exchange Online adds it on the way out. A hidden marker stops doubles.",
    "The pictures load from Blob Storage when the mail is opened. Published files are never overwritten, so old mail keeps its look.",
  ],
};
