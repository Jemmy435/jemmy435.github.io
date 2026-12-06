import type { Project, SectionHead } from "@/types/content";

export const work: SectionHead = {
  id: "work",
  title: "Selected work",
  intro: "Projects from my work and my studies.",
};

export const projects: Project[] = [
  /* ------------------------------------------------------------------ */
  {
    id: "signatures",
    layout: "featured",
    tag: "Microsoft 365 automation",
    status: { label: "In production", tone: "live" },
    title: "Automated regional email signatures for a five-country Microsoft 365 tenant",
    lead:
      "Every mailbox gets a branded signature for its own office, built from the person's directory profile, in Outlook on the web, new Outlook and Outlook mobile. Nobody has to set anything up, and a new job title or phone number shows up the next morning.",
    facts: [
      { value: "5", label: "regional templates" },
      { value: "15", label: "mail-flow rules for phone mail" },
      { value: "69", label: "offline tests" },
      { value: "0", label: "steps for users" },
    ],
    diagram: {
      description:
        "Directory data, one config file and five templates feed a nightly PowerShell job. It pushes signatures to Outlook on the web and maintains mail-flow rules for phone mail, so the recipient sees the regional signature. Images are served from Azure Blob Storage.",
      rows: [
        {
          kind: "flow",
          label: "Nightly run",
          items: [
            {
              caption: "Inputs",
              nodes: [
                { title: "Entra ID profiles", text: "Name, job title, phones and usage location" },
                { title: "One config file", text: "Regions, links, main line and holiday banner dates" },
                { title: "5 HTML templates", text: "SG, MY, TW, US and CN; empty fields hide themselves" },
              ],
            },
            {
              caption: "Job",
              nodes: [
                {
                  title: "PowerShell script",
                  variant: "job",
                  meta: { icon: "clock", text: "Azure Automation, certificate sign-in" },
                  steps: [
                    "Check the tenant, target group and every image",
                    "Pick the region from usage location",
                    "Fill the template: mobile, else office phone, else main line",
                    "Skip unchanged mailboxes, back up, push",
                    "Stamp the region for the mail-flow rules",
                  ],
                },
              ],
            },
            {
              caption: "Delivery",
              nodes: [
                { title: "Outlook on the web and new Outlook", text: "Signature pushed into each mailbox" },
                { title: "Outlook mobile and classic", text: "15 mail-flow rules pick the card by region; a marker stops doubles" },
              ],
            },
            {
              caption: "Result",
              nodes: [
                {
                  title: "Recipient's inbox",
                  variant: "result",
                  text: "Name, title, contact lines, animated banner, office card and social links",
                },
              ],
            },
          ],
        },
        {
          kind: "flow",
          label: "Images",
          items: [
            { title: "Azure Blob Storage", text: "Banners, office cards and icons with versioned names, never overwritten" },
            { title: "Opened email", text: "Images load when the email is opened, so old emails keep theirs" },
          ],
        },
      ],
    },
    pointsTitle: "How it's automated",
    points: [
      { icon: "clock", title: "Runs every night", text: "A scheduled job rebuilds signatures from Entra ID, so new hires, promotions and phone changes need no tickets." },
      { icon: "globe", title: "Picks the region itself", text: "The mailbox's usage location chooses one of five templates. Unknown locations fall back to the head office." },
      { icon: "layers", title: "Covers every Outlook", text: "Pushed signatures for web and new Outlook, plus mail-flow rules for phones and classic Outlook, with no double cards." },
      { icon: "calendar", title: "Switches holiday banners by date", text: "Event banners turn on and off across all regions on schedule, with nobody online." },
      { icon: "shield", title: "Fails safe", text: "Locked to one tenant and one target group, dry runs first, original signatures backed up, and one command to roll back." },
    ],
    stack: ["PowerShell", "Exchange Online", "Entra ID", "Mail-flow rules", "Azure Blob Storage", "Azure Automation", "Azure CLI"],
  },

  /* ------------------------------------------------------------------ */
  {
    id: "phishing",
    layout: "featured",
    tag: "Security awareness",
    status: { label: "Completed", tone: "live" },
    title: "Authorized phishing simulation for a client's Microsoft 365 tenant",
    lead:
      "A four-week campaign that tested how staff respond to a fake Microsoft 365 MFA enrollment email, matching impersonation attempts the client had really seen. Signed authorization, a canary test before launch and a kill switch kept it safe.",
    facts: [
      { value: "4", label: "weeks, end to end" },
      { value: "10", label: "canary checks before launch" },
      { value: "3", label: "launch waves" },
      { value: "48", label: "hours to full cleanup" },
    ],
    diagram: {
      description:
        "GoPhish on EC2 sends through Exchange Online; Defender for Office 365 advanced delivery lets it reach the inbox; the link leads to a fake sign-in page and then a training page. Reports go to an internal mailbox watched by the operator. A four-week plan runs underneath.",
      rows: [
        {
          kind: "flow",
          label: "Delivery",
          items: [
            { title: "GoPhish on EC2", text: "Behind nginx with TLS; admin only through an SSH tunnel" },
            { title: "Exchange Online", text: "Authenticated sending mailbox, tagged campaign header" },
            { title: "Defender for Office 365", text: "Advanced delivery and a mail-flow rule keep it out of quarantine" },
            { title: "Inbox", text: "Arrives with the usual external-sender banner" },
            { title: "Landing page", text: "Fake sign-in, then a training page with red flags and a quiz" },
          ],
        },
        {
          kind: "flow",
          label: "Reports",
          items: [
            { title: "Report button", text: "Built into Outlook, no extra prompts" },
            { title: "Internal mailbox", text: "Kept from Microsoft during the campaign, so simulation mail isn't purged" },
            { title: "Operator", text: "GoPhish, message trace and Defender alerts checked every 30 minutes" },
          ],
        },
        {
          kind: "steps",
          label: "Plan",
          items: [
            "Week 1: warm-up and canary test",
            "Weeks 2 and 3: launch to 10%, 30%, then 60%",
            "Password resets within 24 hours",
            "Cleanup and debrief within 48 hours",
          ],
        },
      ],
    },
    points: [
      { icon: "flask", title: "Canary first", text: "Two briefed testers checked ten things end to end, from inbox placement and headers to reporting, before any mass send." },
      { icon: "power", title: "Phased, with a kill switch", text: "Three waves with monitoring between them, written stop conditions, and a one-command stop for sending and landing pages." },
      { icon: "key", title: "Results handled safely", text: "Anyone who entered a password is reset within 24 hours. Captured data is purged and every temporary setting reverted within 48." },
      { icon: "book", title: "Teaching, not blaming", text: "The landing page explains what gave the email away, and individual results feed targeted training rather than blame." },
    ],
    result: "36% of recipients clicked the link and 8% submitted credentials.",
    stack: ["GoPhish", "AWS EC2", "Nginx", "Let's Encrypt", "Exchange Online", "Defender for Office 365", "Mail-flow rules"],
  },

  /* ------------------------------------------------------------------ */
  {
    id: "disaster-recovery",
    layout: "featured",
    tag: "Disaster recovery",
    status: { label: "Completed", tone: "live" },
    title: "Multi-region disaster recovery for WordPress on AWS",
    lead:
      "Grew out of my thesis, where I built and tested Pilot Light and Warm Standby across two AWS regions. This production design keeps a ready copy of the site in us-west-2 and switches to it automatically when us-east-1 fails, without relying on the region that's down.",
    failover: {
      description:
        "Route 53 sends users through AWS WAF and a load balancer to us-east-1. The database, secrets and media replicate to us-west-2. If us-east-1 fails, a failover plan running in us-west-2 promotes the replica, starts the warm pool, shifts traffic and reports the recovery time.",
      edge: [
        { title: "Route 53", text: "Failover records, one per region" },
        { title: "AWS WAF and load balancer", text: "HTTPS with ACM certificates, WordPress rule set" },
      ],
      primary: {
        code: "us-east-1",
        role: "primary",
        items: [
          { name: "WordPress servers", note: "Private subnets, golden AMI" },
          { name: "RDS MySQL", note: "Writer, KMS-encrypted" },
          { name: "Secrets Manager", note: "Database credentials" },
          { name: "S3", note: "Media uploads" },
        ],
      },
      recovery: {
        code: "us-west-2",
        role: "recovery",
        items: [
          { name: "Warm pool", note: "Stopped servers, ready to start", after: { step: 3, note: "Servers running" } },
          { name: "RDS read replica", note: "Kept in sync", after: { step: 2, note: "Promoted, now the writer" } },
          { name: "Secrets Manager", note: "Replica of the secret" },
          { name: "S3", note: "Cross-region replica" },
        ],
      },
      link: "replicated",
      steps: ["Alarm in us-west-2", "Promote replica", "Start warm pool", "Shift traffic", "RTO report"],
      trafficAfterStep: 4,
      stepsNote:
        "An ARC Region switch plan. It runs from the region it activates, so an outage in us-east-1 can't stop its own recovery.",
      around: ["AWS Backup copies with Vault Lock", "One template for both regions, from a pipeline", "Scheduled AWS FIS game days"],
      messages: {
        normal: "us-east-1 is serving traffic",
        running: "us-east-1 is down, failing over",
        done: "us-west-2 is serving traffic",
      },
    },
    pointsTitle: "What it does",
    points: [
      { icon: "globe", title: "Recovers from the healthy side", text: "The failover plan runs in the recovery region and is triggered by an alarm there, so nothing depends on the region that failed." },
      { icon: "database", title: "Keeps taking writes", text: "The read replica is promoted to the new primary, and a fresh replica is created afterwards for failing back." },
      { icon: "bolt", title: "Fast without paying for idle servers", text: "A warm pool of stopped, pre-built servers skips the install at failover; while they wait, you pay for their disks, not compute." },
      { icon: "lock", title: "Private and encrypted", text: "Only the load balancer is public. Servers and the database sit in private subnets, credentials live in Secrets Manager, and data is encrypted with KMS." },
    ],
    stack: [
      "Route 53", "AWS WAF", "Application Load Balancer", "EC2 Auto Scaling warm pools", "RDS MySQL",
      "Cross-region read replica", "Secrets Manager", "S3 replication", "ARC Region switch", "AWS Backup", "AWS FIS", "CloudFormation",
    ],
  },
];
