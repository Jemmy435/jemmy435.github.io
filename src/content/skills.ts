import type { SectionHead, SkillGroup } from "@/types/content";

export const skillsHead: SectionHead = {
  id: "skills",
  title: "Skills",
  intro: "What I use in production, and what I'm learning now.",
};

export const skillGroups: SkillGroup[] = [
  {
    title: "Cloud and infrastructure",
    skills: [
      { name: "AWS EC2 and IAM", level: "prod" },
      { name: "Amazon ECR", level: "prod" },
      { name: "Docker and Compose", level: "prod" },
      { name: "Nginx and TLS", level: "prod" },
      { name: "OpenVPN", level: "prod" },
      { name: "ELK logging", level: "prod" },
      { name: "Linux hardening", level: "prod" },
      { name: "Azure Blob Storage", level: "prod" },
      { name: "Azure Automation", level: "prod" },
      { name: "Domains and DNS", level: "prod" },
      { name: "Terraform", level: "learn" },
    ],
  },
  {
    title: "Microsoft 365 and security",
    skills: [
      { name: "Intune", level: "prod" },
      { name: "Defender for Endpoint", level: "prod" },
      { name: "Apple Business enrollment", level: "prod" },
      { name: "Entra ID and Conditional Access", level: "prod" },
      { name: "PIM and passkeys", level: "prod" },
      { name: "Exchange Online", level: "prod" },
      { name: "Defender for Office 365", level: "prod" },
      { name: "Purview labels and DLP", level: "prod" },
      { name: "Mail-flow rules", level: "prod" },
      { name: "Phishing simulation (GoPhish)", level: "prod" },
      { name: "ISO/IEC 27001 procedures", level: "prod" },
    ],
  },
  {
    title: "CI/CD and tooling",
    skills: [
      { name: "Jenkins", level: "prod" },
      { name: "AWS CLI", level: "prod" },
      { name: "Azure CLI", level: "prod" },
      { name: "Git workflows", level: "learn" },
    ],
  },
  {
    title: "Scripting and languages",
    skills: [
      { name: "PowerShell", level: "prod" },
      { name: "Bash", level: "learn" },
      { name: "SQL", level: "learn" },
    ],
  },
];
