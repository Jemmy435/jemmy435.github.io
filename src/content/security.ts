import type { AnnexControl, SecurityProgram } from "@/types/content";
import { email } from "./diagrams/email";
import { endpoints } from "./diagrams/endpoints";
import { hardening } from "./diagrams/hardening";
import { identity } from "./diagrams/identity";
import { phishing } from "./diagrams/phishing";

/** The fourth procedure I wrote. It has no section of its own, but its controls count. */
const awsProcedure = [
  "A.5.9", "A.5.17", "A.5.37", "A.8.3", "A.8.5", "A.8.9", "A.8.15", "A.8.19", "A.8.20", "A.8.21", "A.8.22", "A.8.24", "A.8.31", "A.8.32",
];

const areas: SecurityProgram["areas"] = [
  /* ---------------------------------------------------------------- */
  {
    id: "hardening",
    tab: { label: "Security hardening", short: "Hardening", icon: "shield" },
    title: "Hardening Microsoft 365 as code",
    lead:
      "I audit the tenant first, then build its Windows and macOS baselines and Conditional Access as code. Every policy is tested in a reference tenant and goes to a pilot group, with a dry run and a way back for each change.",
    made: "Audit and code",
    diagram: hardening,
    points: [
      { icon: "shield", title: "Locked to one tenant", text: "Scripts check the signed-in tenant ID and domain before reading or changing anything, and the risky ones ask for a typed confirmation." },
      { icon: "refresh", title: "Dry run and rollback", text: "Every change script shows its plan first, logs each object it creates, and undoes only its own changes." },
      { icon: "layers", title: "Ported, not retyped", text: "Baselines move from the reference tenant as JSON, and the import refuses any file still holding a reference value, even inside an encoded payload." },
      { icon: "user", title: "Pilot first", text: "Policies are created unassigned and go to a pilot group only. New Conditional Access policies start in report-only, with the break-glass accounts left out." },
      { icon: "list", title: "Mapped to ISO 27001", text: "Every Windows, macOS and Conditional Access policy is mapped to the Annex A controls it supports, so the work doubles as audit evidence." },
    ],
    annex: {
      controls: [
        { id: "A.8.9", name: "Configuration management" },
        { id: "A.8.1", name: "User endpoint devices" },
        { id: "A.8.5", name: "Secure authentication" },
        { id: "A.8.16", name: "Monitoring activities" },
        { id: "A.5.36", name: "Compliance with policies" },
        { id: "A.5.28", name: "Collection of evidence" },
      ],
      also: [
        "A.5.9", "A.5.12", "A.5.13", "A.5.14", "A.5.15", "A.5.16", "A.5.17", "A.5.18", "A.5.19",
        "A.5.23", "A.5.24", "A.5.33", "A.6.7", "A.6.8", "A.7.10", "A.8.2", "A.8.7", "A.8.8",
        "A.8.12", "A.8.15", "A.8.20", "A.8.23", "A.8.24", "A.8.31", "A.8.32",
      ],
      where: "in the project",
    },
  },

  /* ---------------------------------------------------------------- */
  {
    id: "identity",
    tab: { label: "Identity", icon: "user" },
    title: "Identity, access and the joiner-to-leaver lifecycle",
    lead:
      "Access control built around Microsoft Entra ID. Sign-in is passwordless where possible, every grant is approved and recorded, and leavers lose every system on their last day.",
    made: "Procedure",
    diagram: identity,
    points: [
      { icon: "key", title: "Passwordless sign-in", text: "Passkeys and Authenticator with number matching. New staff start with a one-time pass, handed over only after an identity check." },
      { icon: "logout", title: "Same-day leavers", text: "One checklist covers every system, from Microsoft 365 to the VPN and the code host. Anything shared the leaver could read is rotated." },
      { icon: "shield", title: "Least privilege for admins", text: "Admin rights are eligible, not standing: activated through PIM with MFA and a reason, with short sessions and audited break-glass." },
      { icon: "list", title: "Every grant traceable", text: "Each grant has a ticket, an approver and a row in the access register, and managers confirm their team's access regularly." },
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
      also: ["A.8.1", "A.8.3", "A.8.5"],
    },
  },

  /* ---------------------------------------------------------------- */
  {
    id: "endpoint",
    tab: { label: "Endpoints", icon: "laptop" },
    title: "Endpoint management with Microsoft Intune",
    lead:
      "Every laptop that touches work data is known, encrypted, patched and can be wiped. On phones, work data is protected inside the apps.",
    made: "Procedure and setup",
    diagram: endpoints,
    points: [
      { icon: "laptop", title: "Zero-touch setup", text: "A new Mac or Windows laptop enrolls itself at first sign-in, with the user as a standard user and IT holding a rotating admin account." },
      { icon: "lock", title: "Encrypted, keys escrowed", text: "BitLocker and FileVault turn on silently, recovery keys are stored before encryption, and every view of a key needs a ticket." },
      { icon: "shield", title: "Compliance gates access", text: "The user of a laptop that falls out of compliance gets a warning, then the laptop loses Microsoft 365. One with an active threat is isolated in Defender." },
      { icon: "refresh", title: "Patched on a deadline", text: "Windows and macOS updates install before a fixed deadline, and urgent fixes can go to every laptop at once." },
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
      also: ["A.5.9", "A.5.10", "A.5.11", "A.5.32", "A.6.7", "A.7.9", "A.8.2", "A.8.5", "A.8.9", "A.8.10", "A.8.18", "A.8.19", "A.8.23", "A.8.32"],
    },
  },

  /* ---------------------------------------------------------------- */
  {
    id: "mail",
    tab: { label: "Email and data", short: "Email", icon: "mail" },
    title: "Email security and data protection in Microsoft 365",
    lead:
      "Mail is authenticated and filtered on the way in. Mail and files are labelled, checked for leaks and kept for a set period.",
    made: "Procedure and setup",
    diagram: email,
    points: [
      { icon: "shield", title: "Spoofing and phishing blocked", text: "Mail that fakes the domain is rejected, links and attachments are checked, admins and finance get stricter rules, and reported messages are reviewed." },
      { icon: "tag", title: "Data labelled and watched", text: "Mail and files carry a sensitivity label, the most sensitive ones are encrypted, and DLP rules run in simulation before they block anything." },
      { icon: "calendar", title: "Reviewed regularly", text: "DLP overrides, label downgrades, external sharing, quarantine releases and DMARC reports go into one regular review." },
      { icon: "mail", title: "Moves without a big bang", text: "When a company comes from another mail system, split delivery lets people move one at a time instead of everyone on the same day." },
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
      also: ["A.5.23", "A.5.34", "A.8.10", "A.8.24"],
    },
  },

  /* ---------------------------------------------------------------- */
  {
    id: "phishing",
    tab: { label: "Phishing simulation", short: "Phishing", icon: "flask" },
    title: "An authorized phishing simulation, end to end",
    lead:
      "I ran an authorized simulation, with follow-up training. Written permission, a test run before launch and a kill switch kept it safe.",
    made: "Runbook",
    diagram: phishing,
    points: [
      { icon: "flask", title: "Test run first", text: "Briefed testers check the whole chain, from delivery to reporting, before anyone else gets a mail." },
      { icon: "power", title: "In waves, with a kill switch", text: "Mails go out in waves with monitoring between them, written stop conditions and one command that stops everything." },
      { icon: "key", title: "Results handled safely", text: "Affected passwords are reset, collected data is deleted and every temporary setting is reverted." },
      { icon: "book", title: "Teaching, not blaming", text: "The training page explains the warning signs, and results lead to training rather than blame." },
    ],
    annex: {
      controls: [
        { id: "A.6.3", name: "Awareness and training" },
        { id: "A.6.8", name: "Security event reporting" },
        { id: "A.8.34", name: "Protection during audit tests" },
        { id: "A.5.17", name: "Authentication information" },
        { id: "A.8.10", name: "Information deletion" },
        { id: "A.8.7", name: "Protection against malware" },
      ],
    },
  },
];

/** Every control once, however many documents name it. */
const covered = new Set([
  ...awsProcedure,
  ...areas.flatMap((a) => [...a.annex.controls.map((c: AnnexControl) => c.id), ...(a.annex.also ?? [])]),
]);

export const security: SecurityProgram = {
  id: "security",
  title: "Infrastructure and security",
  intro:
    "How I build security under ISO/IEC 27001:2022: hardening Microsoft 365, identity, laptops and phones, email and data, and phishing simulations. These are general designs. Names, settings, results and the current state of any organization are left out on purpose.",
  facts: [
    { value: "5", label: "procedures and runbooks written" },
    { value: String(covered.size), label: "ISO 27001 Annex A controls covered" },
    { value: "4", label: "platforms: AWS, Microsoft 365, Windows, macOS" },
  ],
  gazette: {
    masthead: "The Annex Gazette",
    motto: "Every control on the record",
    established: "2025",
    issue: "Vol. II, No. 5",
    place: "Batam, Indonesia",
    edition: "ISO/IEC 27001:2022 edition",
  },
  areas,
};
