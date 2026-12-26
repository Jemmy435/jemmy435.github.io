import type { Arch } from "@/types/content";

export const email: Arch = {
  description:
    "Mail to the domain is checked for fake senders. Defender for Office 365 checks links and attachments, then Exchange Online delivers it to Outlook, where people report suspicious mail to IT with one button. In Microsoft Purview, sensitivity labels mark mail and files, data loss prevention checks what goes to people outside, and retention keeps it all for a set period.",
  caption: "What mail goes through on its way in, and what guards the data after that.",
  nodes: {
    sender: { logo: "mail", name: "Sender", note: "any mail to\nthe domain" },
    defender: { logo: "defender", name: "Defender for\nOffice 365", brief: "Defender", note: "links and attachments\nchecked", step: 2 },
    exchange: { logo: "exchange", name: "Exchange Online", brief: "Exchange", note: "mailboxes and\nmail-flow rules", core: true },
    outlook: { logo: "outlook", name: "Outlook", note: "with a Report button" },
    it: { logo: "person", name: "IT", note: "reviews what\npeople report" },
    retention: { logo: "retention", name: "Retention", note: "mail, files and Teams\nfor a set period" },
    labels: { logo: "labels", name: "Sensitivity labels", brief: "Labels", note: "the most sensitive\ndata is encrypted" },
    dlp: { logo: "dlp", name: "Data loss prevention", brief: "Data loss\nprevention", note: "financial data, IDs and\npasswords stay inside" },
    outside: { logo: "people", name: "People outside", brief: "Outside", note: "get only what\nmay leave" },
  },
  zones: {
    m365: { title: "Microsoft 365 tenant", logo: "microsoft" },
    purview: { title: "Microsoft Purview", logo: "purview" },
  },
  pipes: {
    arrive: { step: 1 },
    clean: {},
    read: {},
    report: { step: 3 },
    keep: { step: 4 },
    guard: { step: 5 },
    classify: {},
    leave: {},
  },
  wide: {
    size: [980, 484],
    zones: { m365: [144, 0, 660, 226], purview: [144, 276, 660, 208, "bottom left"] },
    nodes: {
      sender: [52, 108], defender: [250, 108], exchange: [474, 108], outlook: [698, 108], it: [908, 108],
      retention: [250, 346], labels: [474, 346], dlp: [698, 346], outside: [908, 346],
    },
    pipes: {
      arrive: "sender.r defender.l @0.36",
      clean: "defender.r exchange.l",
      read: "exchange.r outlook.l",
      report: "outlook.r it.l @0.68",
      keep: "exchange.b-15 y251 retention.t",
      guard: "exchange.b+15 y251 dlp.t",
      classify: "labels.r dlp.l",
      leave: "dlp.r outside.l @0.68",
    },
  },
  tall: {
    size: [300, 516],
    zones: { m365: [0, 84, 300, 140, "top"], purview: [0, 286, 300, 138, "top"] },
    nodes: {
      sender: [50, 26, "right"], it: [250, 26, "left"],
      defender: [50, 160], exchange: [150, 160], outlook: [250, 160],
      retention: [50, 350], labels: [150, 350], dlp: [250, 350],
      outside: [250, 482, "left"],
    },
    pipes: {
      arrive: "sender.b defender.t @0.42",
      clean: "defender.r exchange.l",
      read: "exchange.r outlook.l",
      report: "outlook.t it.b @0.58",
      keep: "exchange.b-10 y254 retention.t @0.45",
      guard: "exchange.b+10 y254 dlp.t @0.45",
      classify: "labels.r dlp.l",
      leave: "dlp.b outside.t",
    },
  },
  steps: [
    "Mail arrives. SPF, DKIM and DMARC are checked first, so mail that fakes the domain is rejected.",
    "Defender for Office 365 checks links and attachments and looks for impersonation. What is clean goes on to the mailbox.",
    "If something looks wrong, one button in Outlook reports it to IT.",
    "Retention keeps mail, files and Teams for a set period, also after someone leaves.",
    "Labels say how sensitive something is, and data loss prevention checks what leaves. New rules run in simulation before they block anything.",
  ],
  also: [
    { label: "Sharing", items: ["Named people only, no links for anyone", "Guest access expires by itself"] },
    { label: "Hardening", items: ["SMTP AUTH, POP and IMAP off", "No forwarding outside", "External sender tag", "Mailbox auditing on", "Impersonation protection", "Regular DMARC and config review"] },
  ],
};
