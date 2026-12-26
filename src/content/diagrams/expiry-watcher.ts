import type { Arch } from "@/types/content";

export const expiryWatcher: Arch = {
  description:
    "Every day at 09:00 Singapore time an Azure Function signs in with its managed identity and takes the alert addresses from Key Vault. Through Microsoft Graph it reads every app secret and certificate in Entra ID and the Apple tokens in Intune, and compares them with the last run in Table Storage. Teams gets a card when something becomes more urgent, and Healthchecks.io gets a ping and emails if the watcher itself stops. Terraform builds the Azure side.",
  nodes: {
    entra: { logo: "entra", name: "Entra ID", note: "app secrets, certificates,\nSAML signing" },
    intune: { logo: "intune", name: "Intune", note: "Apple push certificate,\nADE and VPP tokens" },
    graph: { logo: "graph", name: "Microsoft Graph", brief: "Microsoft\nGraph", note: "read-only" },
    watcher: { logo: "functions", name: "Azure Function", brief: "Azure\nFunction", note: "PowerShell, every day\nat 09:00", core: true },
    vault: { logo: "keyvault", name: "Key Vault", note: "alert addresses" },
    table: { logo: "table", name: "Table Storage", brief: "Table\nStorage", note: "the last run" },
    teams: { logo: "teams", name: "Teams", note: "a card when something\ngets more urgent" },
    health: { logo: "healthchecks", name: "Healthchecks.io", note: "emails if the watcher\nitself goes quiet" },
    actions: { logo: "actions", name: "GitHub Actions", note: "deploys the code" },
    terraform: { logo: "terraform", name: "Terraform", note: "builds Azure" },
  },
  zones: {
    m365: { title: "Microsoft 365 tenant", logo: "microsoft" },
    azure: { title: "Azure", logo: "azure" },
    build: { title: "Built from code", logo: "github" },
  },
  pipes: {
    wake: { step: 1 },
    secrets: {},
    apple: {},
    read: { step: 2, label: "read" },
    compare: { step: 3 },
    alert: { step: 4 },
    ping: { step: 5 },
    deploy: { rare: true },
  },
  wide: {
    size: [980, 470],
    zones: { m365: [0, 0, 402, 322], azure: [462, 0, 268, 470], build: [0, 362, 402, 108] },
    nodes: {
      entra: [92, 82], intune: [92, 232], graph: [306, 157],
      watcher: [596, 157], vault: [542, 384], table: [650, 384],
      teams: [882, 82], health: [882, 262],
      actions: [48, 424, "right"], terraform: [252, 424, "right"],
    },
    pipes: {
      wake: "vault.t watcher.b-54",
      secrets: "entra.r x200 graph.l",
      apple: "intune.r x200 graph.l",
      read: "graph.r watcher.l",
      compare: "watcher.b+54 table.t",
      alert: "watcher.r x790 teams.l @0.62 left",
      ping: "watcher.r x790 health.l @0.62 left",
      deploy: "build.r azure.l+181",
    },
  },
  tall: {
    size: [300, 566],
    zones: { m365: [0, 0, 300, 132], azure: [0, 184, 300, 244] },
    nodes: {
      entra: [50, 60], graph: [150, 60], intune: [250, 60],
      watcher: [150, 262], vault: [50, 366], table: [250, 366],
      teams: [70, 524], health: [230, 524],
    },
    pipes: {
      secrets: "entra.r graph.l",
      apple: "intune.l graph.r",
      read: "graph.b watcher.t",
      wake: "vault.t watcher.l @0.45",
      compare: "watcher.r table.t @0.55",
      alert: "watcher.b y460 teams.t @0.7",
      ping: "watcher.b y460 health.t @0.7",
    },
  },
  steps: [
    "At 09:00 Singapore time the function wakes up and signs in with its managed identity, so there is no password to lose or renew.",
    "Through Microsoft Graph it reads every app secret and certificate in Entra ID, plus the Apple tokens that Intune depends on.",
    "It compares the days left with the last run in Table Storage.",
    "Teams gets a card only when something gets more urgent: 30, 14 or 7 days left, or expired.",
    "Healthchecks.io gets a ping after every full run, and sends an email if one doesn't come.",
  ],
};
