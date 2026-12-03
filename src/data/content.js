// All the words on the site live here. Edit this file to change content;
// the page layout in src/pages/index.astro reads from it.

export const site = {
  name: 'Kripesh Badholiya',
  first: 'Kripesh',
  last: 'Badholiya',
  handle: 'bunnxr',
  title: 'Kripesh Badholiya · Cloud & DevOps Engineer',
  description:
    'Cloud and DevOps engineer. Kubernetes clusters, CI/CD pipelines, Docker and AWS, and cloud servers that are patched, monitored and kept up.',
  url: 'https://bunnxr.com',
  email: 'hello@bunnxr.com',
  github: 'https://github.com/bunnxr',
  githubLabel: 'github.com/bunnxr',
  resume: '/resume.pdf', // drop your exported CV into public/resume.pdf
  status: 'Open to CloudOps and DevOps roles',
  lead: 'Cloud and DevOps engineer. I run Kubernetes clusters, the cloud servers under them and the CI/CD pipelines that ship to them.',
  sub: 'Docker and AWS are where I spend most of my time: containerising apps, deploying them through pipelines, and keeping the servers they run on patched, monitored and secure.',
};

// Scrolling band under the hero
export const tools = [
  'Kubernetes', 'Docker', 'AWS', 'CI/CD', 'Linux', 'Compose', 'EC2', 'GitHub',
  'Cloudflare', 'Oracle Cloud', 'Proxmox VE', 'Tailscale', 'Nginx', 'Caddy',
  'Prometheus', 'Grafana', 'Uptime Kuma', 'Bash', 'PowerShell', 'Windows Server',
];

// Cards in the horizontal blue "What I do" section.
// icon: one of #i-k8s #i-pipe #i-box #i-cloud #i-server #i-bolt #i-home
export const expertise = [
  {
    icon: '#i-k8s',
    tag: 'Orchestration',
    title: 'Kubernetes clusters, built and managed',
    body: 'Setting up clusters and running workloads on them: Deployments and Services, rolling updates and rollbacks, scaling, config and secrets, and keeping nodes healthy.',
    stack: ['Kubernetes', 'kubectl', 'Deployments', 'Services', 'ConfigMaps', 'Secrets'],
  },
  {
    icon: '#i-pipe',
    tag: 'Delivery',
    title: 'Apps shipped through CI/CD',
    body: 'Pipelines that build, test and package apps into container images on every push, then deploy them to servers and clusters with no manual steps.',
    stack: ['CI/CD', 'Git', 'GitHub', 'Container images', 'Automated deploys'],
  },
  {
    icon: '#i-box',
    tag: 'Containers',
    title: 'Docker, everywhere',
    body: 'Nearly everything I run is containerised: Dockerfiles, Compose stacks, volumes and networks, from a single host up to a cluster.',
    stack: ['Docker', 'Compose', 'Dockerfiles', 'Volumes', 'Networking'],
  },
  {
    icon: '#i-cloud',
    tag: 'AWS',
    title: 'Running workloads on AWS',
    body: 'Launching and operating EC2 instances, deploying applications onto them, and keeping networking, access and storage in order.',
    stack: ['EC2', 'VPC', 'Security groups', 'IAM', 'S3'],
  },
  {
    icon: '#i-server',
    tag: 'Operations',
    title: 'Cloud servers, run and maintained',
    body: 'Provisioning, hardening, patching and monitoring Linux servers on AWS and Oracle Cloud. Origins sit behind Cloudflare and admin access goes over Tailscale only.',
    stack: ['Linux', 'AWS', 'Oracle Cloud', 'Nginx', 'Caddy', 'Tailscale'],
  },
  {
    icon: '#i-bolt',
    tag: 'Edge',
    title: 'Cloudflare at the edge',
    body: 'DNS, Workers and KV for small apps, R2 for storage, and Tunnels with Zero Trust Access in front of everything private.',
    stack: ['Workers', 'KV', 'R2', 'Tunnel', 'Access'],
  },
  {
    icon: '#i-home',
    tag: 'Homelab',
    title: 'A homelab that runs 24/7',
    body: 'A Proxmox VE server with Docker in LXC containers, VMs and a UniFi controller. It is where I test everything before it goes to the cloud.',
    stack: ['Proxmox VE', 'LXC', 'VMs', 'RAID', 'UniFi'],
  },
];

// Project grid under "Things I've built".
// status: "Running", "Live" (green dot) or "In progress" (orange dot)
export const projects = [
  {
    tag: 'Cloud',
    status: 'Running',
    title: 'A locked-down cloud server',
    body: 'An Oracle Cloud instance with a minimal Docker and Compose install. Caddy sits behind the Cloudflare proxy, the origin only accepts Cloudflare, and admin is over Tailscale.',
    stack: ['Docker', 'Caddy', 'Cloudflare', 'Tailscale'],
  },
  {
    tag: 'Serverless',
    status: 'Live',
    title: 'Link shortener on Workers',
    body: 'Short links like bunnxr.com/00games served from a Worker and KV. The admin app sits behind Access SSO and deploys from git with Wrangler.',
    stack: ['Workers', 'KV', 'Access', 'Wrangler'],
  },
  {
    tag: 'Monitoring',
    status: 'Running',
    title: 'Uptime monitoring on two paths',
    body: 'A status page on Cloudflare Workers with Discord alerts, plus Uptime Kuma on a cloud server watching from a second network.',
    stack: ['Workers', 'Uptime Kuma', 'ntfy', 'Discord'],
  },
  {
    tag: 'Storage',
    status: 'Running',
    title: 'R2 as a network drive',
    body: 'An R2 bucket mounted with rclone in Docker and shared over SMB to Windows, macOS and iOS, with a web file manager behind a Cloudflare Tunnel.',
    stack: ['R2', 'rclone', 'Samba', 'Tunnel'],
  },
  {
    tag: 'Serverless',
    status: 'In progress',
    title: 'Direct-to-R2 uploads',
    body: 'A browser upload page behind Access SSO that sends files straight to R2 with multipart uploads, built for files over 5 GB.',
    stack: ['Workers', 'R2 multipart', 'Access'],
  },
  {
    tag: 'Network',
    status: 'In progress',
    title: 'OpenWrt APs, one controller',
    body: 'Three routers flashed with OpenWrt and run as PoE access points, adopted into a UniFi controller through openUF.',
    stack: ['OpenWrt', 'UniFi', 'PoE'],
  },
];

// "How it fits together" layers, top to bottom
export const layers = [
  {
    k: 'Delivery',
    name: 'Git to production',
    body: 'Code is pushed to Git, a pipeline builds and tests it into a container image, and the image is rolled out to Kubernetes or a Docker host.',
    chips: ['Git', 'CI/CD', 'Images', 'Kubernetes', 'Docker'],
  },
  {
    k: 'Edge',
    name: 'Cloudflare',
    body: 'Every public request comes in through Cloudflare: DNS, caching, Workers, and Access SSO in front of anything private.',
    chips: ['DNS', 'Workers', 'R2', 'Tunnel', 'Access'],
  },
  {
    k: 'Cloud',
    name: 'AWS and Oracle Cloud',
    body: 'Linux servers running containerised apps, hardened so the origin only answers Cloudflare, with Uptime Kuma and alerts watching them.',
    chips: ['EC2', 'Oracle Cloud', 'Docker', 'Caddy', 'Uptime Kuma'],
  },
  {
    k: 'Private network',
    name: 'Tailscale',
    body: 'A private mesh joining cloud servers, the homelab and my devices, so nothing admin-facing is exposed to the internet.',
    chips: ['Tailscale', 'SSH', 'Remote management'],
  },
  {
    k: 'Home',
    name: 'Homelab on Proxmox VE',
    body: 'Docker in LXC containers, VMs, a UniFi controller and self-hosted DNS. The test bench for everything above.',
    chips: ['Proxmox', 'LXC', 'Docker', 'UniFi', 'Technitium'],
  },
];

export const bench = [
  {
    t: 'Monitoring dashboards',
    d: 'Prometheus and Grafana across clusters and servers, alongside the existing uptime checks.',
  },
  {
    t: 'A better UI for the ISP router',
    d: 'A Dockerized API and web UI that wraps the router’s stock interface.',
  },
  {
    t: 'The next server',
    d: 'A compact box with 10G SFP+, running an OpenWrt router VM.',
  },
];

export const skills = [
  { h: 'Containers and orchestration', items: ['Kubernetes', 'Cluster management', 'kubectl', 'Docker', 'Docker Compose', 'Dockerfiles'] },
  { h: 'CI/CD and automation', items: ['CI/CD pipelines', 'Git', 'GitHub', 'Automated deploys', 'Bash', 'PowerShell', 'Wrangler'] },
  { h: 'Cloud', items: ['AWS EC2', 'VPC', 'IAM', 'S3', 'Oracle Cloud', 'Cloudflare Workers', 'R2', 'Zero Trust Access'] },
  { h: 'Servers and virtualization', items: ['Linux', 'Windows Server', 'Proxmox VE', 'LXC', 'Hypervisors', 'RAID'] },
  { h: 'Networking', items: ['DNS', 'Reverse proxies', 'Nginx', 'Caddy', 'Tailscale', 'OpenWrt', 'UniFi'] },
  { h: 'Monitoring', items: ['Prometheus', 'Grafana', 'Uptime Kuma', 'ntfy', 'Alerting'] },
];

export const studying = 'Working toward AWS Certified Solutions Architect, Associate';
