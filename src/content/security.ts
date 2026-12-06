import type { SecurityProgram } from "@/types/content";

export const security: SecurityProgram = {
  id: "security",
  title: "Infrastructure and security",
  intro:
    "A project where I wrote four procedures for an ISO/IEC 27001:2022 security program and ran the systems behind them: AWS infrastructure, identity and access, laptops and phones, and email and data in Microsoft 365. The organization isn't named and some details are generalised.",
  facts: [
    { value: "4", label: "procedures written and run" },
    { value: "37", label: "ISO 27001 Annex A controls covered" },
    { value: "4", label: "platforms: AWS, Microsoft 365, Windows, macOS" },
  ],
  gazette: {
    masthead: "The Annex Gazette",
    motto: "Every control on the record",
    established: "2025",
    issue: "Vol. II, No. 4",
    place: "Batam, Indonesia",
    edition: "ISO/IEC 27001:2022 edition",
  },
  areas: [
    /* ---------------------------------------------------------------- */
    {
      id: "infra",
      tab: { label: "AWS infrastructure", short: "AWS", icon: "cloud" },
      title: "AWS infrastructure and deployments",
      lead:
        "Development, staging and production run in separate AWS accounts. Every admin path sits behind a VPN, only HTTPS is public, and every server and release is built the same way.",
      status: { label: "Procedure written", tone: "live" },
      diagram: {
        description:
          "Deploy path: GitHub to Jenkins to Amazon ECR to an EC2 host running Docker Compose, serving users over HTTPS. Admin access: engineers connect through an OpenVPN gateway to SSH, logging and the credential vault. Below, the AWS account baseline.",
        rows: [
          {
            kind: "flow",
            label: "Deploy path",
            items: [
              { title: "GitHub", text: "Source code" },
              { title: "Jenkins", text: "Builds the image and tags it with the commit", pill: { label: "VPN only", tone: "private" } },
              { title: "Amazon ECR", text: "Immutable tags, scan on push, last 30 kept for rollback" },
              {
                title: "EC2 host",
                text: "Docker Compose, pulls with its IAM role",
                stack: [
                  { name: "nginx", note: "public", accent: true },
                  { name: "app", note: "private" },
                  { name: "DB", note: "no port" },
                ],
              },
              { title: "Users", text: "HTTPS only, TLS 1.2 and 1.3, HSTS", pill: { label: "Public", tone: "public" } },
            ],
          },
          {
            kind: "flow",
            label: "Admin access",
            items: [
              { title: "Engineers", text: "One certificate per person, approved by management" },
              { title: "OpenVPN gateway", text: "Certificates revoked by a leaver's last day", pill: { label: "Private zone", tone: "private" } },
              {
                nodes: [
                  { title: "SSH", text: "Keys only, no root, from the VPN subnet" },
                  { title: "ELK logging", text: "Central host and container logs" },
                  { title: "Passbolt", text: "Encrypted vault for shared team credentials" },
                ],
              },
            ],
          },
          {
            kind: "chips",
            label: "Account baseline",
            items: [
              "CloudTrail in every region", "EBS encrypted by default", "Public S3 blocked", "IMDSv2 required",
              "IAM roles, no keys on servers", "Snapshots for production", "Budget alerts",
            ],
          },
        ],
      },
      points: [
        { icon: "lock", title: "Private by default", text: "SSH, Jenkins, logs and the vault are reachable only over the VPN. Databases never get a public port." },
        { icon: "refresh", title: "Same release every time", text: "Jenkins builds, tags by commit and pushes to ECR; servers pull with short-lived role tokens. Rolling back means deploying the previous tag." },
        { icon: "check", title: "Hardening you can verify", text: "Every new server gets keys-only SSH, a host firewall and automatic security updates, then a list of checks with expected output." },
        { icon: "shield", title: "Account guardrails", text: "Audit trail in every region, encryption and public-access blocks on by default, and quarterly checks saved as evidence." },
      ],
      annex: {
        controls: [
          { id: "A.8.20", name: "Networks security" },
          { id: "A.8.22", name: "Segregation of networks" },
          { id: "A.8.5", name: "Secure authentication" },
          { id: "A.8.9", name: "Configuration management" },
          { id: "A.8.31", name: "Separation of environments" },
          { id: "A.8.32", name: "Change management" },
        ],
        more: 6,
      },
    },

    /* ---------------------------------------------------------------- */
    {
      id: "identity",
      tab: { label: "Identity", icon: "user" },
      title: "Identity, access and the joiner-to-leaver lifecycle",
      lead:
        "I rewrote the access-control procedure around Microsoft Entra ID. Sign-in is passwordless where possible, every grant is approved and recorded, and a leaver loses every system by the end of their last day.",
      status: { label: "Procedure written", tone: "live" },
      diagram: {
        description:
          "Sign-in: a staff member uses a passkey or Authenticator, Entra ID checks the password rules, Conditional Access checks MFA, device and location, then Microsoft 365. Lifecycle: joiner, mover, leaver, then deletion at day 30. Below, privileged access and access reviews.",
        rows: [
          {
            kind: "flow",
            label: "Sign-in",
            items: [
              { title: "Staff member", text: "Passkey, or Authenticator with number matching. No SMS or voice codes" },
              { title: "Entra ID", text: "Banned-password list, smart lockout, users can't consent to apps" },
              {
                title: "Conditional Access",
                text: "Every policy runs in report-only first",
                outcomes: [
                  { text: "MFA for everyone", ok: true },
                  { text: "Legacy sign-in blocked", ok: true },
                  { text: "Compliant laptop or protected app", ok: true },
                  { text: "Approved countries only", ok: true },
                ],
              },
              { title: "Microsoft 365", text: "And every app that supports single sign-on" },
            ],
          },
          {
            kind: "flow",
            label: "Lifecycle",
            items: [
              { title: "Joiner", text: "Accounts ready before day one; one-time pass after an identity check" },
              { title: "Mover", text: "Every system re-checked within 5 working days" },
              { title: "Leaver", text: "All access removed by the end of the last day; shared secrets rotated" },
              { title: "Day 30", text: "Account deleted; mail and files kept by retention" },
            ],
          },
          {
            kind: "chips",
            label: "Admins",
            items: [
              "Separate admin accounts", "Roles activated through PIM with a reason", "Admin sessions expire after 4 hours",
              "Global Administrators kept to a handful", "Break-glass accounts with sealed keys, tested quarterly",
            ],
          },
          {
            kind: "chips",
            label: "Reviews",
            items: [
              "One access register for every system", "Approver is never the requester",
              "Inactive accounts checked monthly", "Every system reviewed quarterly and countersigned",
            ],
          },
        ],
      },
      points: [
        { icon: "key", title: "Passwordless sign-in", text: "Passkeys and Authenticator with number matching. New staff start with a one-time pass, handed over only after an identity check." },
        { icon: "logout", title: "Same-day leavers", text: "One checklist covers every system, from Microsoft 365 to the VPN and the code host. Anything shared the leaver could read is rotated." },
        { icon: "shield", title: "Least privilege for admins", text: "Admin rights are eligible, not standing: activated through PIM with MFA and a reason, with short sessions and audited break-glass." },
        { icon: "list", title: "Every grant traceable", text: "Each grant has a ticket, an approver and a row in the access register, and managers confirm their team's access every quarter." },
      ],
      annex: {
        controls: [
          { id: "A.5.15", name: "Access control" },
          { id: "A.5.16", name: "Identity management" },
          { id: "A.5.17", name: "Authentication information" },
          { id: "A.5.18", name: "Access rights" },
          { id: "A.8.2", name: "Privileged access rights" },
          { id: "A.6.5", name: "Responsibilities after termination" },
        ],
        more: 2,
      },
    },

    /* ---------------------------------------------------------------- */
    {
      id: "endpoint",
      tab: { label: "Endpoints", icon: "laptop" },
      title: "Endpoint management with Microsoft Intune",
      lead:
        "Every laptop that touches work data is known, encrypted, patched and can be wiped. Windows and Mac laptops moved from Google Workspace device management to Intune, and phones are protected at the app level.",
      status: { label: "Live", tone: "live" },
      diagram: {
        description:
          "Laptops: Windows joins Entra ID and Macs enroll through Apple Business, Intune applies the baseline, a compliance check decides, and Conditional Access allows or blocks Microsoft 365. Phones: Outlook and Teams under app protection, also checked by Conditional Access. Below, the device lifecycle.",
        rows: [
          {
            kind: "flow",
            label: "Laptops",
            items: [
              {
                nodes: [
                  { title: "Windows 11", text: "Entra join at first sign-in" },
                  { title: "Mac", text: "Apple Business zero-touch enrollment" },
                ],
              },
              { title: "Intune baseline", text: "Disk encryption with escrowed keys, Defender for Endpoint, rotating admin password, USB storage blocked, update deadlines" },
              { title: "Compliance check", text: "Encrypted, patched, firewall on, Defender risk medium or lower" },
              {
                title: "Conditional Access",
                text: "Checked at every sign-in",
                outcomes: [
                  { text: "Compliant: allowed", ok: true },
                  { text: "Not compliant: blocked after 3 days", ok: false },
                ],
              },
              { title: "Microsoft 365", text: "Mail, Teams, OneDrive, SharePoint" },
            ],
          },
          {
            kind: "flow",
            label: "Phones",
            items: [
              { title: "Outlook and Teams", text: "Phones are not enrolled" },
              { title: "App protection", text: "App PIN, encryption, no copy to personal apps, wiped after 90 days offline" },
              { title: "Conditional Access", text: "Native mail apps can't connect" },
              { title: "Microsoft 365", text: "Company data stays in managed apps" },
            ],
          },
          {
            kind: "steps",
            label: "Lifecycle",
            items: [
              "Asset register", "Issue with signed form", "Admin rights by ticket, password rotated after",
              "Lost device: lock or wipe", "Disposal with certificate",
            ],
          },
        ],
      },
      points: [
        { icon: "laptop", title: "Zero-touch setup", text: "A new Mac or Windows laptop enrolls itself at first sign-in, with the user as a standard user and IT holding a rotating admin account." },
        { icon: "lock", title: "Encrypted, keys escrowed", text: "BitLocker and FileVault turn on silently, recovery keys are stored before encryption, and every view of a key needs a ticket." },
        { icon: "shield", title: "Compliance gates access", text: "An out-of-compliance laptop gets an email at once and loses Microsoft 365 after 3 days. Active threats are isolated in Defender straight away." },
        { icon: "refresh", title: "Patched on a deadline", text: "Windows and macOS updates install within 7 days, and urgent fixes can be expedited to every laptop within a day." },
      ],
      annex: {
        controls: [
          { id: "A.8.1", name: "User endpoint devices" },
          { id: "A.8.7", name: "Protection against malware" },
          { id: "A.8.8", name: "Technical vulnerabilities" },
          { id: "A.8.24", name: "Use of cryptography" },
          { id: "A.7.10", name: "Storage media" },
          { id: "A.7.14", name: "Secure disposal" },
        ],
        more: 10,
      },
    },

    /* ---------------------------------------------------------------- */
    {
      id: "mail",
      tab: { label: "Email and data", short: "Email", icon: "mail" },
      title: "Email security and data protection in Microsoft 365",
      lead:
        "A staged move from Google Workspace to Microsoft 365. Mail is authenticated and filtered on the way in, and files are labelled, checked for leaks and kept for a set period.",
      status: { label: "In progress", tone: "wip" },
      diagram: {
        description:
          "Mail flow during migration: senders reach the Google Workspace MX, mail is delivered to Gmail and copied to Exchange Online with Defender for Office 365, then to Outlook. Data protection: sensitivity labels, data loss prevention, sharing rules and retention. Below, mailbox hardening.",
        rows: [
          {
            kind: "flow",
            label: "Mail flow",
            items: [
              { title: "Sender", text: "Any mail to the organization's domain" },
              { title: "Google Workspace", text: "MX during the move. SPF, DKIM, DMARC at reject" },
              {
                nodes: [
                  { title: "Gmail", text: "Until the user's cutover" },
                  { title: "Exchange Online", text: "Copy for migrated users, filtered by Defender for Office 365" },
                ],
              },
              { title: "Outlook", text: "Safe Links, Safe Attachments, Report button" },
            ],
            note: "Users move one at a time. At the final cutover the MX moves to Exchange Online and SPF lists Microsoft only.",
          },
          {
            kind: "flow",
            label: "Data protection",
            items: [
              {
                title: "Sensitivity labels",
                text: "Mandatory, Internal by default",
                stack: [
                  { name: "Public" },
                  { name: "Internal", accent: true },
                  { name: "Confidential", note: "encrypted" },
                  { name: "Restricted", note: "by name" },
                ],
              },
              { title: "Data loss prevention", text: "Financial data, national IDs and credentials leaving the organization. Two weeks in simulation, then block with override" },
              { title: "Sharing", text: "Specific people only, no Anyone links, guests expire after 30 days" },
              { title: "Retention", text: "5 years across mail, files and Teams; leavers' mailboxes kept inactive" },
            ],
          },
          {
            kind: "chips",
            label: "Hardening",
            items: [
              "SMTP AUTH off", "POP and IMAP off", "No auto-forwarding outside", "External sender tag",
              "Mailbox auditing on", "Impersonation protection", "Monthly DMARC and config review",
            ],
          },
        ],
      },
      points: [
        { icon: "mail", title: "Migration without a big bang", text: "Split delivery copies each migrated user's mail into Exchange Online, so people move to Outlook one at a time before the final cutover." },
        { icon: "shield", title: "Spoofing and phishing blocked", text: "DMARC at reject, Defender for Office 365 presets, stricter rules for admins and finance, and weekly triage of reported messages." },
        { icon: "tag", title: "Data labelled and watched", text: "Four classification levels with encryption on the top two, and DLP tested in simulation before it blocks anything." },
        { icon: "calendar", title: "Reviewed every month", text: "DLP overrides, label downgrades, external sharing, quarantine releases and DMARC reports go into one monthly review." },
      ],
      annex: {
        controls: [
          { id: "A.5.12", name: "Classification of information" },
          { id: "A.5.13", name: "Labelling of information" },
          { id: "A.5.14", name: "Information transfer" },
          { id: "A.8.12", name: "Data leakage prevention" },
          { id: "A.5.33", name: "Protection of records" },
          { id: "A.8.7", name: "Protection against malware" },
        ],
        more: 4,
      },
    },
  ],
};
