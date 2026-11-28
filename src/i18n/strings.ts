/** Textos de interfaz (lo que no vive en `src/data/me*.ts`). */
const es = {
  switcher: {
    label: "Idioma",
    names: { es: "Español", en: "English" },
  },
  experience: {
    label: "Experiencia",
    cmd: "cat experience.log",
    responsibilities: "responsabilidades",
  },
  skills: {
    label: "Skills",
    cmd: "cat skills.md",
  },
  education: {
    label: "Educación",
    cmd: "ls ./educacion",
    path: "~/educacion",
    dir: { academia: "academia", complementario: "complementario" },
    badge: { academia: "ACADEMIA", complementario: "COMPLEMENTARIO" },
    certificate: "certificado",
  },
  footer: {
    echo: "¿Hablamos?",
    contact: "./contactar --linkedin",
    modalPath: "~/contacto/send_message.sh",
    heading: "Enviar mensaje",
    redirect: "Te redirigiremos a LinkedIn",
    messageLabel: "# tu mensaje (se copiará automáticamente)",
    defaultMessage: "Hola Carlos, vi tu portfolio y me gustaría contactarte...",
    cancel: "[ cancelar ]",
    submit: "[ abrir linkedin ]",
    hint: "El mensaje se copiará al portapapeles para que lo pegues fácilmente",
  },
  seo: {
    title: "Carlos Sánchez - Cloud & DevSecOps Engineer | Full Stack Developer",
    titleTemplate: "%s | Portafolio",
    description:
      "Cloud & DevSecOps Engineer y Full Stack Developer con +4 años en AWS, Terraform, CI/CD y seguridad cloud (IAM, Security Hub). Arquitecturas cloud-native, infraestructura como código e IA aplicada al flujo DevOps.",
    language: "Spanish",
    inLanguage: "es-ES",
    ogLocale: "es_ES",
    ogLocaleAlt: "en_US",
    keywords: [
      "Microservicios",
      "Arquitectura Cloud",
      "Infraestructura como Código",
      "IA en DevOps",
      "Ingeniero Electrónica",
      "Máster Ingeniería Software",
    ],
    knowsAbout: ["IA aplicada a DevOps"],
  },
};

export type Strings = typeof es;

const en: Strings = {
  switcher: {
    label: "Language",
    names: { es: "Español", en: "English" },
  },
  experience: {
    label: "Experience",
    cmd: "cat experience.log",
    responsibilities: "responsibilities",
  },
  skills: {
    label: "Skills",
    cmd: "cat skills.md",
  },
  education: {
    label: "Education",
    cmd: "ls ./education",
    path: "~/education",
    dir: { academia: "academic", complementario: "supplementary" },
    badge: { academia: "ACADEMIC", complementario: "SUPPLEMENTARY" },
    certificate: "certificate",
  },
  footer: {
    echo: "Let's talk?",
    contact: "./contact --linkedin",
    modalPath: "~/contact/send_message.sh",
    heading: "Send message",
    redirect: "We'll redirect you to LinkedIn",
    messageLabel: "# your message (it will be copied automatically)",
    defaultMessage: "Hi Carlos, I saw your portfolio and I'd like to get in touch...",
    cancel: "[ cancel ]",
    submit: "[ open linkedin ]",
    hint: "The message will be copied to your clipboard so you can paste it easily",
  },
  seo: {
    title: "Carlos Sánchez - Cloud & DevSecOps Engineer | Full Stack Developer",
    titleTemplate: "%s | Portfolio",
    description:
      "Cloud & DevSecOps Engineer and Full Stack Developer with 4+ years in AWS, Terraform, CI/CD and cloud security (IAM, Security Hub). Cloud-native architectures, infrastructure as code and AI applied to the DevOps workflow.",
    language: "English",
    inLanguage: "en-US",
    ogLocale: "en_US",
    ogLocaleAlt: "es_ES",
    keywords: [
      "Microservices",
      "Cloud Architecture",
      "Infrastructure as Code",
      "AI in DevOps",
      "Electronics Engineer",
      "Master's in Software Engineering",
    ],
    knowsAbout: ["AI applied to DevOps"],
  },
};

export const strings = { es, en };
