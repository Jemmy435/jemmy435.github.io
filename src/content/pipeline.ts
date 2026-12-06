import type { Pipeline } from "@/types/content";

export const pipeline: Pipeline = {
  title: "How I ship",
  intro: "An interactive demo of a CI/CD pipeline. Run it to watch a change go from commit to a live deploy, one stage at a time.",
  idle: 'Ready. Press "Run pipeline" to watch a deploy.',
  stages: [
    {
      name: "Commit",
      tool: "Git",
      icon: "git",
      tip: "A push to the main branch starts the pipeline. No manual steps.",
      log: [[{ tone: "cmd", text: "$ git push origin main" }], [{ tone: "dim", text: "  main -> main ({sha}) Add health check endpoint" }]],
    },
    {
      name: "Build and test",
      tool: "Jenkins",
      icon: "gear",
      tip: "Jenkins compiles the code and runs the tests. A failing test stops the release.",
      log: [
        [{ tone: "tag", text: "[jenkins]   " }, { text: "Build #128 started by push" }],
        [{ tone: "tag", text: "[test]      " }, { text: "14 passed, 0 failed " }, { tone: "dim", text: "(2.1s)" }],
      ],
    },
    {
      name: "Package",
      tool: "Docker",
      icon: "box",
      tip: "The app is built into a container image, so it runs the same everywhere.",
      log: [
        [{ tone: "tag", text: "[docker]    " }, { text: "Built image app:{sha}" }],
        [{ tone: "tag", text: "[docker]    " }, { text: "Pushed to registry " }, { tone: "dim", text: "(18.4 MB)" }],
      ],
    },
    {
      name: "Provision",
      tool: "Terraform",
      icon: "layers",
      tip: "Network and servers are defined as code, so the whole setup can be rebuilt from Git.",
      log: [
        [{ tone: "tag", text: "[terraform] " }, { text: "Plan: 0 to add, 1 to change, 0 to destroy" }],
        [{ tone: "tag", text: "[terraform] " }, { text: "Apply complete" }],
      ],
    },
    {
      name: "Deploy",
      tool: "AWS EC2",
      icon: "server",
      tip: "The new image rolls out to the server, and a health check confirms it is up.",
      log: [
        [{ tone: "tag", text: "[deploy]    " }, { text: "Rolling out app:{sha} to web-1" }],
        [{ tone: "tag", text: "[deploy]    " }, { text: "Health check /healthz " }, { tone: "ok", text: "200 OK" }],
      ],
    },
    {
      name: "Serve",
      tool: "Nginx and DNS",
      icon: "globe",
      tip: "Traffic reaches the app over HTTPS on its own domain.",
      log: [
        [{ tone: "tag", text: "[nginx]     " }, { text: "Config reloaded, TLS certificate valid" }],
        [{ tone: "tag", text: "[dns]       " }, { text: "app.example.com " }, { tone: "ok", text: "responding" }],
      ],
    },
  ],
};
