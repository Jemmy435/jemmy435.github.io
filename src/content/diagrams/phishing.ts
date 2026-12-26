import type { Arch } from "@/types/content";

export const phishing: Arch = {
  description:
    "The operator reaches GoPhish on an AWS EC2 server through an SSH tunnel. GoPhish sends through Exchange Online, and advanced delivery in Defender for Office 365 lets the campaign through to the inbox. A click ends on a training page behind nginx on the same server. Reported messages go to an internal mailbox the operator watches.",
  caption: "The simulation's infrastructure: one server on AWS, and a marked path through the mail filter.",
  nodes: {
    operator: { logo: "person", name: "Operator", note: "SSH tunnel, kill\nswitch at hand" },
    gophish: { logo: "gophish", name: "GoPhish", note: "campaign and results,\nnever public", core: true },
    landing: { logo: "nginx", name: "Training page", brief: "Training\npage", note: "explains the\nwarning signs" },
    exchange: { logo: "exchange", name: "Exchange Online", brief: "Exchange", note: "mail carries a\ncampaign header" },
    defender: { logo: "defender", name: "Defender for\nOffice 365", brief: "Defender", note: "advanced delivery" },
    inbox: { logo: "outlook", name: "Outlook inbox", brief: "Inbox", note: "delivered like\nany other mail" },
    reports: { logo: "mail", name: "Report mailbox", brief: "Report\nmailbox", note: "internal, watched\nduring each wave" },
    staff: { logo: "people", name: "Staff", note: "click or report" },
  },
  zones: {
    m365: { title: "Microsoft 365 tenant", logo: "microsoft" },
    aws: { title: "AWS EC2", logo: "aws" },
  },
  pipes: {
    operate: { step: 1 },
    send: { step: 2 },
    filter: {},
    deliver: { step: 3 },
    open: {},
    click: { step: 4 },
    results: {},
    report: { step: 5 },
  },
  wide: {
    size: [980, 484],
    zones: { m365: [166, 0, 814, 206], aws: [166, 268, 408, 216] },
    nodes: {
      operator: [54, 366],
      exchange: [278, 84], defender: [464, 84], inbox: [670, 84], reports: [876, 84],
      gophish: [278, 366], landing: [464, 366], staff: [670, 366],
    },
    pipes: {
      operate: "operator.r gophish.l @0.42",
      send: "gophish.t exchange.b",
      filter: "exchange.r defender.l",
      deliver: "defender.r inbox.l",
      open: "inbox.b staff.t",
      click: "staff.l landing.r",
      results: "landing.l gophish.r",
      report: "staff.r reports.b @0.3",
    },
  },
  tall: {
    size: [300, 644],
    zones: { aws: [0, 92, 300, 146, "top right"], m365: [0, 294, 270, 230, "top right"] },
    nodes: {
      operator: [60, 26, "right"], gophish: [60, 170], landing: [226, 170],
      exchange: [60, 356], defender: [60, 462], reports: [196, 356], inbox: [196, 462],
      staff: [196, 596],
    },
    pipes: {
      operate: "operator.b gophish.t @0.42",
      send: "gophish.b exchange.t @0.4",
      filter: "exchange.b defender.t",
      deliver: "defender.r inbox.l",
      open: "inbox.b staff.t",
      report: "staff.r x250 reports.r @0.45",
      click: "staff.r x288 y264 landing.b @0.42",
      results: "landing.l gophish.r",
    },
  },
  steps: [
    "GoPhish runs on one EC2 server behind nginx. Its admin page is reachable only through an SSH tunnel.",
    "The mail leaves through Exchange Online and carries a campaign header.",
    "Advanced delivery in Defender lets exactly this campaign through, so it isn't quarantined or pulled back.",
    "A click ends on a training page with the warning signs and a quiz.",
    "Reported mail goes to an internal mailbox instead of Microsoft, so nobody shuts the campaign down by accident.",
  ],
  also: [
    { label: "Plan", items: ["Test run with briefed testers", "Sent in waves", "Follow-up training", "Everything cleaned up at the end"] },
  ],
};
