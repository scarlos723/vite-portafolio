import { meData } from "./me";

/*
 * Contenido en inglés. Lo que no depende del idioma (nombre, LinkedIn, enlaces
 * de certificados, tipo de estudio, tecnologías) se hereda de `meData`; aquí
 * solo van los textos traducidos, en el mismo orden que el array en español.
 */
const experience = [
  {
    description: `I design, build, secure and operate cloud infrastructure on AWS with Terraform, integrating security (IAM, Security Hub) and CI/CD. I use AI tools in the DevOps workflow.`,
    dates: "2022 - present",
    jobs: [
      `AWS infrastructure design and administration with Terraform: VPC, ECS (Fargate/EC2), ALB and API Gateway, across multiple environments depending on the client or company.`,
      `Cloud security: IAM with RBAC, SSO access to Bedrock, Security Hub, secrets management and remediation of findings.`,
      `CI/CD pipelines and repositories on GitHub; API and Lambda development.`,
      `Resource and cost analysis (FinOps) and cross-layer troubleshooting.`,
      `Integration of AI tools (code assistants, agents, MCP) into the DevOps workflow, with human review.`,
    ],
  },
  {
    title: "Frontend Engineer",
    description: `I was in charge of frontend development and supported the main web application project. It is built with Vite.js and we follow structured workflows through GitHub. One of the biggest challenges was building the application's dashboard system, since the project changed constantly given its nature as a startup.`,
    dates: "2022 - 2025",
    jobs: [
      `I led the frontend development of the web application, using Vite.js and following structured workflows through GitHub.`,
      `I implemented an organized, modular file architecture to make the project easier to maintain and scale.`,
    ],
  },
  {
    title: "Frontend Developer",
    description: `I took part in projects using technologies such as React, Next.js, Node.js, Webpack, Solidity and Vite.js. I highlight my work on Filmcoin, where my team and I implemented cryptocurrency payments and I built animations with Three.js. My tasks included research, documentation and applying what I learned, facing the challenge of learning Blockchain and smart contracts with Solidity and Ethereum.`,
    dates: "2021 - 2022",
    jobs: [
      `Development and maintenance of web applications.`,
      `Project administration on GitHub, including branch management, pull requests and conflict resolution.`,
    ],
  },
  {
    title: "Junior Web Developer",
    description: `I supported a website built on Odoo, an e-commerce platform that required advanced features. This experience let me get familiar with the technology. I also learned React.js by building pages for different clients.`,
    dates: "2021 - 2022",
    jobs: [
      `Development and maintenance of an Odoo website, implementing custom features to improve the user experience.`,
      `Frontend changes with CSS and JavaScript to adapt the site to the client's needs.`,
    ],
  },
] satisfies Partial<(typeof meData.experience)[number]>[];

const education = [
  {
    title: "Master's in Software Engineering and Computer Systems",
    description:
      "Deepening software engineering fundamentals, with a double degree in Artificial Intelligence for Software and DevOps.",
    dates: "2025 – ongoing",
  },
  {
    title: "Electronics and Telecommunications Engineering",
    description:
      "I earned my degree in Electronics and Telecommunications Engineering with an emphasis on Telematics. I gained solid knowledge of electronics, telecommunications, programming and networking.",
  },
  {},
  { title: "Solidity Smart Contract Developer" },
  {
    title: "Machine Learning with Python — From Linear Models to Deep Learning",
    institution: "Massachusetts Institute of Technology, MITx",
  },
  {
    title: "Web Programming with Python and JavaScript",
    institution: "Harvard University, HarvardX",
  },
  {
    title: "Introduction to Artificial Intelligence with Python",
    institution: "Harvard University, HarvardX",
  },
  { title: "Introduction to the Laravel Framework" },
] satisfies Partial<(typeof meData.education)[number]>[];

export const meDataEn: typeof meData = {
  ...meData,
  title: `Electronics and Telecommunications Engineer. Cloud & DevSecOps
            Engineer | AWS Cloud Architect | Full Stack Developer`,
  experience: meData.experience.map((exp, i) => ({
    ...exp,
    ...experience[i],
  })),
  education: meData.education.map((edu, i) => ({
    ...edu,
    ...education[i],
  })) as typeof meData.education,
  skills: {
    ...meData.skills,
    description: {
      title: "Skills",
      intro: `My path began building websites in weeks with React and
              JavaScript, but real business needs pushed me to become skilled
              in cloud architectures and services.`,
      enjoy: `I enjoy working with multidisciplinary teams, sharing knowledge
              and building solutions that balance delivery speed with
              operational robustness.`,
      personal: `I'm always learning, since I like using recent tools and
              technologies for development. Outside work I enjoy skateboarding,
              which has strengthened my discipline, perseverance and focus on
              overcoming complex challenges. I'm open to connecting with
              professionals who value technical proactivity and mutual growth.`,
      ai: `I use AI tools (code assistants, agents and MCP) integrated into the
              DevOps workflow: to generate and review IaC and pipelines, analyze
              security findings and write documentation, always with human
              review before applying changes.`,
    },
  },
};
