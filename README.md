# Jemmy's portfolio

**[jemmy435.github.io](https://jemmy435.github.io)**

<p><a href="https://jemmy435.github.io">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="docs/start-day.webp">
    <img src="docs/start-night.webp" alt="The top of the site: Jemmy, DevOps and security engineer, next to a glowing orb that switches between the night and the day theme.">
  </picture>
</a></p>

I'm a DevOps and security engineer based in Batam, Indonesia. My portfolio shows the systems I've built, how they work, and my security work.

## What's in it

### Projects

| Project | What it does | Status |
|---|---|---|
| **App updates for Windows laptops and Macs** ([code](https://github.com/Jemmy435/intune-app-pipeline)) | Finds new versions of approved apps, tries each one on a clean machine and asks a person to approve it. Microsoft Intune then gives it to a pilot group first, and after three good days to everyone. The repository compares it with ready-made tools and says when to choose one of those. | Built and tested |
| **Expiry watcher for Microsoft 365** ([code](https://github.com/Jemmy435/Entra-Expiry-Watcher-)) | Checks every morning which app secrets, certificates and Apple tokens are about to expire, and warns in Teams before something stops working. | Built, rollout next |
| **Regional email signatures** | Gives every mailbox in a multi-country Microsoft 365 tenant the signature of its own office, and keeps it up to date every night. | In production |
| **Disaster recovery on AWS** | Keeps a ready copy of a website in a second region and switches to it when the first one fails. On the site you can cause that failure yourself and watch what takes over. | Completed |

Every project has a diagram of its architecture, with numbers that show what happens in which order. This is the one for the app updates:

<p><picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/diagram-day.webp">
  <img src="docs/diagram-night.webp" alt="Architecture of the app updates: a daily search compares the approved apps with winget and Homebrew, a clean Windows machine or Mac tries the new version, a person merges the pull request, and the deploy job hands the app to Intune, which gives it to the pilot group first and then to everyone.">
</picture></p>

### Security work

This part reads like a newspaper with five sections:

- hardening a Microsoft 365 tenant
- identity and access
- laptops and phones
- email and data protection
- phishing simulations

Each section shows how the work is done and which ISO/IEC 27001:2022 controls it covers. These are general designs: names, settings, results and the current state of any organization are left out.

### Experience, certifications and skills

Where I've worked and studied, the certifications I hold, such as AWS Certified Solutions Architect – Associate and RHCSA, and what I use in production or am still learning.

## Day and night

The switch at the top right changes the look: Ousia is the night theme, Pneuma the day theme. The emblem in the site's mark is from Genshin Impact by HoYoverse. The artwork and the two themes are fan-made, inspired by the game. This is a personal, non-commercial site and isn't connected to HoYoverse.

## Contact

[jemmychen435@gmail.com](mailto:jemmychen435@gmail.com)

---

How the site is made and how to change it: [docs/site.md](docs/site.md)
