import actions from "@/logos/actions.svg";
import appProtection from "@/logos/app-protection.svg";
import arc from "@/logos/arc.svg";
import automation from "@/logos/automation.svg";
import autoscaling from "@/logos/autoscaling.svg";
import awsDark from "@/logos/aws-dark.svg";
import aws from "@/logos/aws.svg";
import azure from "@/logos/azure.svg";
import backup from "@/logos/backup.svg";
import blob from "@/logos/blob.svg";
import cloudformation from "@/logos/cloudformation.svg";
import cloudwatch from "@/logos/cloudwatch.svg";
import companyPortal from "@/logos/company-portal.webp";
import compliance from "@/logos/compliance.svg";
import conditional from "@/logos/conditional.svg";
import defender from "@/logos/defender.webp";
import dlp from "@/logos/dlp.svg";
import ec2 from "@/logos/ec2.svg";
import elb from "@/logos/elb.svg";
import entra from "@/logos/entra.svg";
import exchange from "@/logos/exchange.webp";
import fis from "@/logos/fis.svg";
import functions from "@/logos/functions.svg";
import gophishDark from "@/logos/gophish-dark.webp";
import gophish from "@/logos/gophish.webp";
import graph from "@/logos/graph.webp";
import healthchecks from "@/logos/healthchecks.svg";
import homebrew from "@/logos/homebrew.svg";
import intune from "@/logos/intune.svg";
import keyvault from "@/logos/keyvault.svg";
import labels from "@/logos/labels.svg";
import microsoft from "@/logos/microsoft.svg";
import nginx from "@/logos/nginx.svg";
import onedrive from "@/logos/onedrive.webp";
import outlook from "@/logos/outlook.webp";
import pim from "@/logos/pim.svg";
import powershell from "@/logos/powershell.svg";
import purview from "@/logos/purview.svg";
import rds from "@/logos/rds.svg";
import retention from "@/logos/retention.svg";
import route53 from "@/logos/route53.svg";
import s3 from "@/logos/s3.svg";
import secretsManager from "@/logos/secrets-manager.svg";
import sharepoint from "@/logos/sharepoint.webp";
import table from "@/logos/table.svg";
import teams from "@/logos/teams.webp";
import terraform from "@/logos/terraform.svg";
import waf from "@/logos/waf.svg";
import windows from "@/logos/windows.svg";
import winget from "@/logos/winget.webp";

/**
 * Every logo the diagrams use, unchanged from its owner: AWS architecture icons, Microsoft's product
 * logos and Azure icons, and the projects' own marks. The names are trademarks of their owners.
 * To add one, put the file in src/logos/ and give it a line here.
 */
const PICTURES = {
  actions: { src: actions.src },
  "app-protection": { src: appProtection.src },
  arc: { src: arc.src },
  automation: { src: automation.src },
  autoscaling: { src: autoscaling.src },
  aws: { src: aws.src, dark: awsDark.src },
  azure: { src: azure.src },
  backup: { src: backup.src },
  blob: { src: blob.src },
  cloudformation: { src: cloudformation.src },
  cloudwatch: { src: cloudwatch.src },
  "company-portal": { src: companyPortal.src },
  compliance: { src: compliance.src },
  conditional: { src: conditional.src },
  defender: { src: defender.src },
  dlp: { src: dlp.src },
  ec2: { src: ec2.src },
  elb: { src: elb.src },
  entra: { src: entra.src },
  exchange: { src: exchange.src },
  fis: { src: fis.src },
  functions: { src: functions.src },
  gophish: { src: gophish.src, dark: gophishDark.src },
  graph: { src: graph.src },
  healthchecks: { src: healthchecks.src, plate: true },
  homebrew: { src: homebrew.src },
  intune: { src: intune.src },
  keyvault: { src: keyvault.src },
  labels: { src: labels.src },
  microsoft: { src: microsoft.src },
  nginx: { src: nginx.src },
  onedrive: { src: onedrive.src },
  outlook: { src: outlook.src },
  pim: { src: pim.src },
  powershell: { src: powershell.src },
  purview: { src: purview.src },
  rds: { src: rds.src },
  retention: { src: retention.src },
  route53: { src: route53.src },
  s3: { src: s3.src },
  "secrets-manager": { src: secretsManager.src },
  sharepoint: { src: sharepoint.src },
  table: { src: table.src },
  teams: { src: teams.src },
  terraform: { src: terraform.src },
  waf: { src: waf.src },
  windows: { src: windows.src },
  winget: { src: winget.src },
} satisfies Record<string, Picture>;

/** Marks whose owners use them in plain black or white: drawn in the colour of the text, so they work on every page. */
const MARKS = {
  github: {
    box: 24,
    path:
      "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
  },
  apple: {
    box: 24,
    path:
      "M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701",
  },
  person: {
    box: 48,
    path:
      "M6.025 44c.499-9.915 8.37-17.822 17.975-17.822 3.248 0 6.43.914 9.205 2.644 5.149 3.211 8.448 8.961 8.769 15.178zm8.167-30.122c0-5.446 4.4-9.878 9.809-9.878 5.407 0 9.806 4.432 9.806 9.878 0 5.447-4.399 9.879-9.806 9.879-5.409 0-9.809-4.432-9.809-9.879m20.071 13.247a19.4 19.4 0 0 0-5.565-2.354 11.89 11.89 0 0 0 7.109-10.893C35.807 7.329 30.51 2 24.001 2c-6.512 0-11.809 5.329-11.809 11.878 0 4.877 2.938 9.072 7.125 10.9C10.545 26.981 4 35.2 4 45a1 1 0 0 0 1 1h38a1 1 0 0 0 1-1c0-7.281-3.731-14.13-9.737-17.875",
  },
  people: {
    box: 48,
    path:
      "M28.639 9.286c0-2.915 2.413-5.286 5.38-5.286s5.378 2.371 5.378 5.286-2.412 5.286-5.378 5.286-5.38-2.371-5.38-5.286m11.524 7.048a11.7 11.7 0 0 0-2.035-1.001c1.97-1.31 3.269-3.531 3.269-6.047 0-4.017-3.31-7.286-7.378-7.286-4.069 0-7.38 3.269-7.38 7.286 0 2.51 1.293 4.728 3.256 6.039a11.9 11.9 0 0 0-3.546 2.1l1.303 1.518A9.77 9.77 0 0 1 34 16.572c1.802 0 3.569.505 5.109 1.461 2.74 1.702 4.538 4.692 4.844 7.967H34v2h11a1 1 0 0 0 1-1c0-4.343-2.236-8.43-5.837-10.666M8.639 9.286C8.639 6.371 11.052 4 14.019 4s5.378 2.371 5.378 5.286-2.412 5.286-5.378 5.286-5.38-2.371-5.38-5.286M14 26H4.046C4.53 20.717 8.81 16.572 14 16.572c1.802 0 3.569.505 5.109 1.461.432.269.849.575 1.24.91l1.303-1.517a11.7 11.7 0 0 0-3.524-2.093c1.97-1.31 3.269-3.531 3.269-6.047 0-4.017-3.31-7.286-7.378-7.286-4.069 0-7.38 3.269-7.38 7.286 0 2.515 1.298 4.737 3.268 6.046C5.302 17.071 2 21.638 2 27a1 1 0 0 0 1 1h11zm.046 18c.484-5.283 4.764-9.428 9.954-9.428 1.802 0 3.569.505 5.109 1.461 2.74 1.702 4.538 4.692 4.844 7.967zm4.593-16.714c0-2.915 2.413-5.286 5.38-5.286s5.378 2.371 5.378 5.286-2.412 5.286-5.378 5.286-5.38-2.371-5.38-5.286m11.524 7.048a11.7 11.7 0 0 0-2.035-1.001c1.97-1.31 3.269-3.531 3.269-6.047 0-4.017-3.31-7.286-7.378-7.286-4.069 0-7.38 3.269-7.38 7.286 0 2.515 1.298 4.737 3.268 6.046C15.302 35.071 12 39.638 12 45a1 1 0 0 0 1 1h22a1 1 0 0 0 1-1c0-4.343-2.236-8.43-5.837-10.666",
  },
  documents: {
    box: 48,
    path:
      "m40.708 17.292-2.874-2.874-1.414 1.414 2.581 2.581V44h-24v-2h-2v3a1 1 0 0 0 1 1h26a1 1 0 0 0 1-1V17.999c0-.265-.106-.52-.293-.707M33 38V12.999h-7.999a1 1 0 0 1-1-1V4H9v34zm-6.999-27.001h5.585l-5.585-5.585zM34 40H8a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1h17.001c.266 0 .519.105.707.293l8.999 8.999a1 1 0 0 1 .293.707V39a1 1 0 0 1-1 1M13.001 18H23v-2h-9.999zm0 12H23v-2h-9.999zm0-6.001H27v-2H13.001z",
  },
  mail: {
    box: 48,
    path:
      "M31.482 23.533 44 13.225v20.74zm-13.394 1.294L24 29.695l5.911-4.868L42.358 35.2H5.642zm-1.57-1.294L4 33.965v-20.74zM24 27.104 5.66 12h36.68zM2 10.646v25.907c0 .357.29.647.646.647h42.707c.358 0 .647-.29.647-.647V10.646a.646.646 0 0 0-.647-.646H2.646a.646.646 0 0 0-.646.646",
  },
  phone: {
    box: 48,
    path:
      "M19.603 6.109a.308.308 0 1 1 0 .616.308.308 0 0 1 0-.616m0 2.115a1.81 1.81 0 0 0 1.808-1.807 1.81 1.81 0 0 0-1.808-1.808 1.81 1.81 0 0 0-1.808 1.808 1.81 1.81 0 0 0 1.808 1.807m3.409-.823h5.362v-2h-5.362zm9.161 36.425H15.812c-.999 0-1.812-.797-1.812-1.776v-1.409h19.986v1.409c0 .979-.814 1.776-1.813 1.776M14 10.802h19.986v27.839H14zM16.646 4h14.693c1.459 0 2.647 1.167 2.647 2.6v2.202H14V6.6C14 5.167 15.187 4 16.646 4m14.708-2H16.646C14.084 2 12 4.064 12 6.6v35.45c0 2.082 1.71 3.776 3.812 3.776h16.361c2.103 0 3.813-1.694 3.813-3.776V6.597c0-2.53-2.076-4.589-4.632-4.597",
  },
} satisfies Record<string, Mark>;

interface Picture {
  src: string;
  /** The owner's own version for dark backgrounds, where the normal one can't be seen. */
  dark?: string;
  /** Has no version for dark backgrounds: gets a light plate at night. */
  plate?: boolean;
}
interface Mark { box: number; path: string }

/** Several logos in one place: the Microsoft 365 apps, and computers of both kinds. */
const GROUPS = {
  "microsoft-365": ["outlook", "teams", "sharepoint", "onedrive"],
  "windows-mac": ["windows", "apple"],
} as const satisfies Record<string, readonly (keyof typeof PICTURES | keyof typeof MARKS)[]>;

export type LogoName = keyof typeof PICTURES | keyof typeof MARKS | keyof typeof GROUPS;

export const picture = (name: LogoName): Picture | null => (name in PICTURES ? PICTURES[name as keyof typeof PICTURES] : null);
export const mark = (name: LogoName): Mark | null => (name in MARKS ? MARKS[name as keyof typeof MARKS] : null);
export const group = (name: LogoName): readonly LogoName[] | null => (name in GROUPS ? GROUPS[name as keyof typeof GROUPS] : null);
