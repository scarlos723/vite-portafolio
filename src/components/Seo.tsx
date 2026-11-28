import { useEffect } from "react";
import { Helmet } from "react-helmet";
import { useI18n } from "../i18n/context";
import defaultImage from "/favicon_io/android-chrome-512x512.png";

interface SeoProps {
  title?: string;
  description?: string;
  keywords?: string[];
  imageUrl?: string;
}

interface Seo {
  title: string;
  description: string;
  titleTemplate: string;
  image: string;
  url: string;
}

export default function Seo({
  title: titleProp,
  description: descriptionProp,
  imageUrl,
  keywords,
}: SeoProps) {
  const { lang, t } = useI18n();
  const title = titleProp ?? t.seo.title;
  const description = descriptionProp ?? t.seo.description;

  // index.html trae una <meta description> estática (para crawlers sin JS, en
  // español). Helmet no toca etiquetas que no gestiona, así que al hidratar la
  // quitamos para que no convivan dos descripciones en idiomas distintos.
  useEffect(() => {
    document
      .querySelectorAll('meta[name="description"]:not([data-react-helmet])')
      .forEach((el) => el.remove());
  }, [lang]);
  //const { pathname } = useLocation()
  const url = "https://vite-portafolio-ten.vercel.app";

  const seo: Seo = {
    title,
    description,
    titleTemplate: t.seo.titleTemplate,
    image: imageUrl || defaultImage,
    // url: `${url}${pathname}`
    url: `${url}`,
  };
  const defaultKeywords = [
    "Carlos Sánchez",
    "DevSecOps Engineer",
    "Cloud & DevSecOps Engineer",
    "DevOps Engineer",
    "Cloud Security",
    "Platform Engineering",
    "FinOps",
    "SRE",
    "Full Stack Developer",
    "AWS Cloud Architect",
    "Terraform",
    "Docker",
    "Kubernetes",
    "CI/CD",
    "GitHub Actions",
    "React Developer",
    "TypeScript",
    "Node.js",
    "Cloud Native",
    "IaC",
    "Security Hub",
    "IAM",
    "ECS",
    "API Gateway",
    "MCP",
    "Web3",
    "Blockchain",
    ...t.seo.keywords,
  ];

  // Schema.org JSON-LD para SEO estructurado
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Carlos Sánchez",
    jobTitle: "Cloud & DevSecOps Engineer | Full Stack Developer",
    url: url,
    sameAs: [
      "https://github.com/scarlos723",
      "https://www.linkedin.com/in/carlos-sanchez-69b277196/",
      "https://twitter.com/723Cartman",
    ],
    knowsAbout: [
      "DevSecOps",
      "DevOps",
      "Cloud Security",
      "AWS IAM",
      "AWS Security Hub",
      "FinOps",
      ...t.seo.knowsAbout,
      "AWS",
      "Terraform",
      "Docker",
      "CI/CD",
      "React",
      "TypeScript",
      "Cloud Architecture",
      "Microservices",
    ],
    alumniOf: [
      {
        "@type": "Organization",
        name: "Universidad del Cauca",
      },
      {
        "@type": "Organization",
        name: "Universidad Internacional de la Rioja",
      },
    ],
    description: description,
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Carlos Sánchez - Portafolio",
    url: url,
    description: description,
    author: {
      "@type": "Person",
      name: "Carlos Sánchez",
    },
    inLanguage: t.seo.inLanguage,
  };

  return (
    <Helmet title={seo.title} titleTemplate={seo.titleTemplate}>
      <html lang={lang} />
      <meta name="description" content={seo.description} />
      <link rel="canonical" href={seo.url} />
      <meta
        name="keywords"
        content={keywords ? keywords.join(", ") : defaultKeywords.join(", ")}
      />

      {/* Datos estructurados Schema.org */}
      <script type="application/ld+json">{JSON.stringify(personSchema)}</script>
      <script type="application/ld+json">
        {JSON.stringify(websiteSchema)}
      </script>

      {/* Metadatos adicionales */}
      <meta name="author" content="Carlos Sánchez" />
      <meta name="language" content={t.seo.language} />
      <meta name="revisit-after" content="7 days" />
      <meta name="rating" content="general" />
      <meta httpEquiv="X-UA-Compatible" content="IE=edge" />

      {openGraph(seo, t.seo)}
      {twitterCard(seo, "@723Cartman")}
      {linkedIn()}
    </Helmet>
  );
}

/*
 * react-helmet solo lee elementos <meta>/<link>/<script> que sean hijos directos
 * de <Helmet>. Si estos grupos fueran componentes (<OpenGraph />), Helmet los
 * ignoraría y las etiquetas nunca llegarían al <head>. Por eso son funciones
 * que devuelven arrays de elementos con key.
 */
const openGraph = (
  seo: Seo,
  locale: { ogLocale: string; ogLocaleAlt: string },
  appFbId?: string,
) => [
  <meta key="og:title" property="og:title" content={seo.title} />,
  <meta
    key="og:description"
    property="og:description"
    content={seo.description}
  />,
  <meta
    key="og:site_name"
    property="og:site_name"
    content="Carlos Sánchez - Cloud & DevSecOps Engineer"
  />,
  <meta key="og:locale" property="og:locale" content={locale.ogLocale} />,
  <meta
    key="og:locale:alt"
    property="og:locale:alternate"
    content={locale.ogLocaleAlt}
  />,
  <meta key="og:url" property="og:url" content={seo.url} />,
  <meta key="og:image" property="og:image" content={seo.image} />,
  <meta
    key="og:image:secure_url"
    property="og:image:secure_url"
    content={seo.image}
  />,
  <meta key="og:image:width" property="og:image:width" content="1200" />,
  <meta key="og:image:height" property="og:image:height" content="630" />,
  <meta
    key="og:image:alt"
    property="og:image:alt"
    content="Carlos Sánchez - Cloud & DevSecOps Engineer | Full Stack Developer"
  />,
  <meta key="og:type" property="og:type" content="website" />,
  ...(appFbId
    ? [<meta key="fb:app_id" property="fb:app_id" content={appFbId} />]
    : []),
];

const twitterCard = (seo: Seo, tagUser: string) => [
  <meta key="tw:card" name="twitter:card" content="summary_large_image" />,
  <meta key="tw:site" name="twitter:site" content={tagUser} />,
  <meta key="tw:creator" name="twitter:creator" content={tagUser} />,
  <meta key="tw:title" name="twitter:title" content={seo.title} />,
  <meta
    key="tw:description"
    name="twitter:description"
    content={seo.description}
  />,
  <meta key="tw:image" name="twitter:image" content={seo.image} />,
  <meta
    key="tw:image:alt"
    name="twitter:image:alt"
    content="Carlos Sánchez - Cloud & DevSecOps Engineer | Full Stack Developer"
  />,
  <meta key="tw:url" property="twitter:url" content={seo.url} />,
];

// LinkedIn específico - evita duplicar meta tags de OpenGraph
const linkedIn = () => [
  <meta
    key="article:author"
    property="article:author"
    content="https://www.linkedin.com/in/carlos-sanchez-69b277196/"
  />,
];
