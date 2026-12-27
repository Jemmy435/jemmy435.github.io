import type { Project, SectionHead } from "@/types/content";
import { appUpdates } from "./diagrams/app-updates";
import { disasterRecovery } from "./diagrams/disaster-recovery";
import { expiryWatcher } from "./diagrams/expiry-watcher";
import { signatures } from "./diagrams/signatures";

export const work: SectionHead = {
  id: "work",
  title: "Selected work",
  intro: "Projects from my work and my studies.",
};

export const projects: Project[] = [
  /* ------------------------------------------------------------------ */
  {
    id: "app-updates",
    layout: "featured",
    tag: "Endpoint automation",
    status: { label: "Built and tested", tone: "live" },
    title: "Automatic app updates for Windows and Mac with Intune and GitHub Actions",
    lead:
      "Intune installs apps, but with Business Premium it doesn't keep them up to date. This pipeline does that for a short list of approved apps: it finds new versions, tests each one on a clean machine, asks a person to approve it and rolls it out to a pilot group first, then to everyone. The repository also compares it with ready-made tools and says when to choose one of those.",
    facts: [
      { value: "2", label: "platforms: Windows and macOS" },
      { value: "3", label: "good days in the pilot group first" },
      { value: "0", label: "servers and stored passwords" },
    ],
    diagram: appUpdates,
    pointsTitle: "How it stays safe",
    points: [
      { icon: "shield", title: "Four checks first", text: "The file has to come from the vendor's fixed address, match its approved SHA-256, carry the expected signature and install cleanly on a test machine." },
      { icon: "user", title: "A person approves", text: "The bot can only propose. Merging the pull request is the approval, and Git keeps who approved what, and when." },
      { icon: "flask", title: "Pilot first", text: "One failure in the pilot group stops the rollout, and Teams shows the error code. Nobody else gets the update." },
      { icon: "key", title: "No stored password", text: "GitHub signs in to Entra ID with a short-lived token, which is accepted only from the main branch." },
      { icon: "clock", title: "Nobody loses work", text: "If the app is open, the update waits and tries again later. That doesn't count as a failure." },
      { icon: "refresh", title: "A way back", text: "Reverting the pull request ends the rollout and puts the old version back into Company Portal." },
    ],
    stack: ["Microsoft Intune", "GitHub Actions", "PowerShell", "Microsoft Graph", "Entra ID", "winget", "Homebrew", "Teams"],
    link: { label: "Code on GitHub", href: "https://github.com/Jemmy435/intune-app-pipeline" },
  },

  /* ------------------------------------------------------------------ */
  {
    id: "expiry-watcher",
    layout: "featured",
    tag: "Monitoring",
    status: { label: "Built, rollout next", tone: "wip" },
    title: "A daily watch over expiring secrets, certificates and Apple tokens in Microsoft 365",
    lead:
      "When an app secret or a certificate expires, an integration stops overnight. Entra ID shows the dates, but nobody looks at them every day. This small Azure Function does: it checks every morning and sends a Teams card only when something gets more urgent.",
    facts: [
      { value: "30", label: "days of warning, 60 for SAML and Apple" },
      { value: "$1", label: "a month or less" },
      { value: "0", label: "passwords of its own" },
    ],
    diagram: expiryWatcher,
    pointsTitle: "What makes it dependable",
    points: [
      { icon: "lock", title: "Read-only", text: "It may read the expiry dates and change nothing. Its managed identity has no password that could expire or leak." },
      { icon: "list", title: "Quiet until it matters", text: "Each credential warns once per stage, not every day. A digest on Monday lists everything that still needs attention." },
      { icon: "power", title: "Watched itself", text: "Healthchecks.io expects a ping after every run and sends an email when it stays away, even if Azure is the problem." },
      { icon: "refresh", title: "Knows about renewals", text: "If a newer secret already exists, the card says so and asks you to check that the app really uses it." },
      { icon: "shield", title: "Names can't trick you", text: "Anyone who registers an app picks its name, so links and formatting in names are disarmed before they reach Teams." },
      { icon: "layers", title: "Built from code", text: "Terraform creates the Azure side and GitHub Actions deploys the code, so another tenant can get the same setup." },
    ],
    stack: ["Azure Functions", "PowerShell", "Microsoft Graph", "Entra ID", "Intune", "Terraform", "Key Vault", "Table Storage", "GitHub Actions", "Healthchecks.io"],
    link: { label: "Code on GitHub", href: "https://github.com/Jemmy435/Entra-Expiry-Watcher-" },
  },

  /* ------------------------------------------------------------------ */
  {
    id: "signatures",
    layout: "featured",
    tag: "Microsoft 365 automation",
    status: { label: "In production", tone: "live" },
    title: "Automated regional email signatures for a multi-country Microsoft 365 tenant",
    lead:
      "Every mailbox gets a branded signature for its own office, built from the person's directory profile, in Outlook on the web, new Outlook and Outlook mobile. Nobody has to set anything up, and a new job title or phone number shows up the next morning.",
    facts: [
      { value: "1", label: "template per region" },
      { value: "3", label: "mail-flow rules per region" },
      { value: "0", label: "steps for users" },
    ],
    diagram: signatures,
    pointsTitle: "How it's automated",
    points: [
      { icon: "clock", title: "Runs every night", text: "A scheduled job rebuilds signatures from Entra ID, so new hires, promotions and phone changes need no tickets." },
      { icon: "globe", title: "Picks the region itself", text: "The mailbox's usage location chooses the template. Unknown locations get a default one." },
      { icon: "layers", title: "Covers every Outlook", text: "Pushed signatures for web and new Outlook, plus mail-flow rules for phones and classic Outlook, with no double cards." },
      { icon: "calendar", title: "Switches holiday banners by date", text: "Event banners turn on and off across all regions on schedule, with nobody online." },
      { icon: "shield", title: "Fails safe", text: "Locked to one tenant and one target group, dry runs first, original signatures backed up, and one command to roll back." },
    ],
    stack: ["PowerShell", "Exchange Online", "Entra ID", "Mail-flow rules", "Azure Blob Storage", "Azure Automation", "Azure CLI"],
  },

  /* ------------------------------------------------------------------ */
  {
    id: "disaster-recovery",
    layout: "featured",
    tag: "Disaster recovery",
    status: { label: "Completed", tone: "live" },
    title: "Multi-region disaster recovery for app servers on AWS",
    lead:
      "Grew out of my thesis, where I built and tested Pilot Light and Warm Standby across two AWS regions. This production design keeps a ready copy of the site in us-west-2 and switches to it automatically when us-east-1 fails, without relying on the region that's down.",
    failover: disasterRecovery,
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
