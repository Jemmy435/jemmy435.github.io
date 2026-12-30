import type { Job, SectionHead } from "@/types/content";

export const experienceHead: SectionHead = {
  id: "experience",
  title: "Experience",
  intro: "Where I've worked and studied.",
};

export const experience: Job[] = [
  {
    when: "2024 – now",
    title: "Logistics company",
    org: "Australia",
    points: [],
    roles: [
      {
        title: "DevOps Engineer",
        points: [
          "Design, build and run cloud infrastructure on AWS (EC2, VPC, load balancing, Auto Scaling) and Azure, with Terraform (infrastructure as code).",
          "Follow the six pillars of the AWS Well-Architected Framework, with private networks and least-privilege access.",
          "Design, build and maintain Jenkins CI/CD pipelines that build, test and deploy applications.",
          "Containerize applications with Docker, so they run the same way in development, staging and production.",
          "Administer and harden Ubuntu and Red Hat servers for high availability and security.",
          "Turn client requirements into detailed cloud architecture diagrams.",
          "Automate routine operations to improve performance and cut manual work and downtime.",
          "Work with other teams so the infrastructure fits what the business needs.",
        ],
      },
      {
        title: "Sysadmin, Microsoft 365 and Intune Security Engineer",
        points: [
          "Manage over 150 Windows laptops and Macs in Intune. New ones set themselves up at first sign-in, through Autopilot and Apple Business.",
          "Built the compliance policies (disk encryption, Defender for Endpoint, update deadlines) and the Conditional Access policies that let only compliant devices into Microsoft 365.",
          "Maintain the core ISO/IEC 27001:2022 policies, standards and procedures of the information security management system (ISMS), and run the systems behind them: AWS infrastructure, identity and access, endpoint management, and email and data protection.",
          "Lead moves from Google Workspace to Microsoft 365 and Intune, for mail and for devices.",
          "Automated the regional email signatures of a client with offices in several countries. A PowerShell job updates every mailbox each night.",
          "Planned and ran an authorized phishing simulation for a client, with follow-up training.",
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
