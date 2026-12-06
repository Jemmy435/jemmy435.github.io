import type { Job, SectionHead } from "@/types/content";

export const experienceHead: SectionHead = {
  id: "experience",
  title: "Experience",
  intro: "Where I've worked and studied.",
};

export const experience: Job[] = [
  {
    when: "2025 – now",
    duration: "18 months",
    title: "DevOps Engineer (sysadmin, Microsoft 365 and MDM security)",
    org: "OneByOne Logistical, Melbourne, Australia",
    points: [
      "Wrote four ISO/IEC 27001:2022 procedures and run the systems behind them: AWS infrastructure, identity and access, endpoint management, and email and data protection.",
      "Moved company laptops from Google Workspace device management to Microsoft Intune, and am leading the move from Google Workspace to Microsoft 365.",
      "Built a nightly PowerShell automation that gives every mailbox in a client's five-country Microsoft 365 tenant its regional email signature.",
      "Planned and ran an authorized phishing simulation for a client, from canary test and phased launch to password resets and cleanup.",
    ],
  },
  {
    when: "2024 – 2025",
    duration: "6 months",
    title: "DevOps engineer (internship)",
    org: "Pundi Mas Berjaya",
    points: [
      "Deployed and maintained web servers on AWS EC2.",
      "Set up Jenkins jobs to build and deploy applications.",
      "Managed domains and DNS records.",
    ],
  },
  {
    when: "2021 – 2025",
    title: "Bachelor's degree in Information Technology",
    org: "Universitas Internasional Batam",
    points: [
      "Graduated with a 4.00 GPA.",
      "Thesis: designed, built and tested multi-region disaster recovery on AWS, comparing Pilot Light and Warm Standby.",
    ],
  },
];
