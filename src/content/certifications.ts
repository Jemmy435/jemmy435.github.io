import type { Certifications } from "@/types/content";

export const certifications: Certifications = {
  id: "certifications",
  title: "Certifications",
  intro: "Certifications, course certificates and an award.",
  featured: [
    { name: "AWS Certified Solutions Architect – Associate", issuer: "Amazon Web Services" },
    { name: "Red Hat Certified System Administrator (RHCSA)", issuer: "Red Hat" },
  ],
  groups: [
    {
      title: "Certifications",
      items: [
        { name: "Microsoft Certified: Azure Fundamentals", issuer: "Microsoft" },
        { name: "MikroTik Certified Network Associate (MTCNA)", issuer: "MikroTik" },
      ],
    },
    {
      title: "Course certificates",
      items: [
        { name: "Red Hat System Administration I (RH124)", issuer: "Red Hat" },
        { name: "CCNA: Introduction to Networks", issuer: "Cisco" },
        { name: "CCNA: Switching, Routing, and Wireless Essentials", issuer: "Cisco" },
        { name: "CCNA: Enterprise Networking, Security, and Automation", issuer: "Cisco" },
        { name: "Google AI Essentials", issuer: "Google" },
      ],
    },
  ],
  award: {
    name: "1st place, Mobile Application Design",
    event: "1st International Engineering Festival Competition",
    issuer: "Universitas Internasional Batam",
  },
};
