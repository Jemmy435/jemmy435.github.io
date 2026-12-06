import type { Job, SectionHead } from "@/types/content";

export const experienceHead: SectionHead = {
  id: "experience",
  title: "Experience",
  intro: "Where I've worked and studied.",
};

export const experience: Job[] = [
  {
    when: "2024 – now",
    title: "OneByOne Logistical",
    org: "Melbourne, Australia",
    points: [],
    roles: [
      {
        title: "DevOps Engineer",
        points: [
          "Design and maintain CI/CD pipelines in Jenkins that build, test and deploy applications automatically.",
          "Architect and run AWS infrastructure on EC2, VPC, load balancing and Auto Scaling, following the six pillars of the AWS Well-Architected Framework.",
          "Containerize applications with Docker so they run the same way in development, staging and production.",
          "Administer and harden Linux servers on Ubuntu and Red Hat for availability and security.",
          "Turn client requirements into AWS infrastructure diagrams, and automate routine operations to cut manual work and downtime.",
        ],
      },
      {
        title: "Sysadmin, Microsoft 365 and Intune Security Engineer",
        points: [
          "Enroll Windows laptops through Windows Autopilot and Macs through Apple Business zero-touch enrollment, so new devices set themselves up at first sign-in.",
          "Build Intune configuration profiles and compliance policies (disk encryption, Defender for Endpoint, update deadlines) and the Conditional Access policies in Entra ID that gate Microsoft 365 on them.",
          "Wrote four ISO/IEC 27001:2022 procedures and run the systems behind them: AWS infrastructure, identity and access, endpoint management, and email and data protection.",
          "Moved company laptops from Google Workspace device management to Intune, and am leading the move from Google Workspace to Microsoft 365.",
          "Built a nightly PowerShell automation that gives every mailbox in a client's five-country Microsoft 365 tenant its regional email signature.",
          "Planned and ran an authorized phishing simulation for a client, from canary test and phased launch to password resets and cleanup.",
        ],
      },
    ],
  },
  {
    when: "2023 – 2024",
    title: "Front-end developer (internship)",
    org: "Pundi Mas Berjaya",
    points: [],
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
