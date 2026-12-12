import { services } from "@/app/lib/services";

export type SiteContent = {
  theme: { ink: string; muted: string; paper: string; accent: string; accentDark: string; sage: string; dark: string };
  brand: { name: string; descriptor: string; ariaLabel: string };
  navigation: {
    ariaLabel: string;
    home: string;
    services: string;
    about: string;
    approach: string;
    contact: string;
    start: string;
    openMenu: string;
    closeMenu: string;
  };
  metadata: { title: string; description: string; socialTitle: string; socialDescription: string };
  hero: {
    eyebrow: string;
    headingLead: string;
    headingConnector: string;
    headingAccent: string;
    description: string;
    primaryAction: string;
    secondaryAction: string;
    artworkAlt: string;
    captionLead: string;
    captionEnd: string;
  };
  focus: { ariaLabel: string; items: { title: string; description: string }[] };
  services: {
    eyebrow: string;
    title: string;
    description: string;
    explore: string;
    ctaEyebrow: string;
    ctaTitle: string;
    ctaDescription: string;
    ctaAction: string;
    dialogEyebrow: string;
    dialogClose: string;
    dialogAction: string;
    otherOption: string;
    items: typeof services;
  };
  about: {
    eyebrow: string;
    headingLead: string;
    headingEnd: string;
    paragraphs: string[];
    action: string;
  };
  principles: { number: string; title: string; description: string }[];
  approach: {
    eyebrow: string;
    title: string;
    description: string;
    steps: { number: string; title: string; description: string }[];
  };
  contact: { eyebrow: string; title: string; description: string; company: string; location: string; email: string; phone: string };
  form: {
    title: string;
    description: string;
    nameLabel: string;
    namePlaceholder: string;
    companyLabel: string;
    companyPlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    serviceLabel: string;
    servicePlaceholder: string;
    detailsLabel: string;
    detailsPlaceholder: string;
    submit: string;
    sending: string;
    success: string;
    error: string;
    notice: string;
  };
  footer: { copyright: string; note: string; services: string; about: string; contact: string };
};

export const defaultSiteContent: SiteContent = {
  theme: {
    ink: "#252c28",
    muted: "#616860",
    paper: "#f8f6f0",
    accent: "#aa623b",
    accentDark: "#874629",
    sage: "#dce2d5",
    dark: "#202b26",
  },
  brand: {
    name: "BuildLink",
    descriptor: "Solutions Limited",
    ariaLabel: "BuildLink Solutions home",
  },
  navigation: {
    ariaLabel: "Main navigation",
    home: "Home",
    services: "Services",
    about: "About us",
    approach: "Our approach",
    contact: "Contact",
    start: "Start here",
    openMenu: "Open navigation",
    closeMenu: "Close navigation",
  },
  metadata: {
    title: "BuildLink Solutions Limited | Connecting Ideas to Execution",
    description: "Engineering, business consultancy and contracting services in Jamaica. BuildLink helps turn plans into measurable outcomes.",
    socialTitle: "BuildLink Solutions Limited",
    socialDescription: "Engineering, consultancy and contracting in Jamaica.",
  },
  hero: {
    eyebrow: "Engineering · Consultancy · Contracting",
    headingLead: "Connecting ideas",
    headingConnector: "to",
    headingAccent: "execution.",
    description: "Practical engineering and business solutions. From improving the way your operations work to delivering your next project, BuildLink helps turn plans into measurable outcomes.",
    primaryAction: "Start your project",
    secondaryAction: "Explore services",
    artworkAlt: "Architectural concept illustration with structural frameworks and technical grid",
    captionLead: "Built on clarity.",
    captionEnd: "Delivered with purpose.",
  },
  focus: {
    ariaLabel: "Our focus",
    items: [
      { title: "Engineering expertise", description: "Technical and practical solutions" },
      { title: "Operational improvement", description: "Better processes and systems" },
      { title: "Project execution", description: "Structured delivery and coordination" },
    ],
  },
  services: {
    eyebrow: "What we do",
    title: "Solutions for every stage.",
    description: "Integrated services to support businesses, property owners and project teams. Select a service to explore its scope.",
    explore: "Explore service",
    ctaEyebrow: "Have a specific requirement?",
    ctaTitle: "Let’s define the right solution.",
    ctaDescription: "Combine services around your project objectives, rather than treating each requirement in isolation.",
    ctaAction: "Discuss your project",
    dialogEyebrow: "Service overview",
    dialogClose: "Close service details",
    dialogAction: "Enquire about this service",
    otherOption: "Other / multidisciplinary project",
    items: services,
  },
  about: {
    eyebrow: "About BuildLink",
    headingLead: "Technical expertise.",
    headingEnd: "Business understanding.",
    paragraphs: [
      "BuildLink Solutions Limited brings engineering, business consultancy and contracting services together to address practical challenges across industries.",
      "Our focus is to understand the requirement, identify the right solution and support disciplined execution, with quality, efficiency and accountability at the centre of the work.",
    ],
    action: "How we work",
  },
  principles: [
    { number: "01 /", title: "Quality and standards", description: "Define requirements, assess risks and align work with applicable technical and professional standards." },
    { number: "02 /", title: "Efficiency and value", description: "Identify practical improvements that reduce waste, improve performance and support sound investment decisions." },
    { number: "03 /", title: "Accountable execution", description: "Establish a clear scope, responsibilities, milestones and measurable deliverables." },
  ],
  approach: {
    eyebrow: "Our approach",
    title: "From requirement to results.",
    description: "A structured delivery approach designed to establish clarity before committing resources.",
    steps: [
      { number: "01", title: "Understand", description: "Discuss your objectives, current challenges, constraints and expected outcomes." },
      { number: "02", title: "Assess & design", description: "Evaluate requirements and develop an appropriate solution, scope and delivery plan." },
      { number: "03", title: "Execute", description: "Coordinate agreed activities, manage dependencies and monitor delivery against milestones." },
      { number: "04", title: "Verify & improve", description: "Review deliverables, validate outcomes and identify opportunities for improvement." },
    ],
  },
  contact: {
    eyebrow: "Start here",
    title: "Tell us what you want to achieve.",
    description: "Whether you have a defined project or need help assessing the options, share your requirements and start the conversation.",
    company: "BuildLink Solutions Limited",
    location: "Jamaica · Engineering and business solutions",
    email: "",
    phone: "",
  },
  form: {
    title: "Project enquiry",
    description: "Share a few details and our team can follow up with you.",
    nameLabel: "Full name *",
    namePlaceholder: "Your name",
    companyLabel: "Company / organisation",
    companyPlaceholder: "Company name",
    emailLabel: "Email address *",
    emailPlaceholder: "you@example.com",
    phoneLabel: "Phone number",
    phonePlaceholder: "Your phone number",
    serviceLabel: "Service required *",
    servicePlaceholder: "Select a service",
    detailsLabel: "Project requirements *",
    detailsPlaceholder: "Briefly describe your project, location, timeline and expected outcomes.",
    submit: "Send project enquiry",
    sending: "Sending...",
    success: "Thanks. Your enquiry has been received.",
    error: "We could not submit your enquiry. Please try again shortly.",
    notice: "Your enquiry details will be used to follow up about your project.",
  },
  footer: {
    copyright: "BuildLink Solutions Limited.",
    note: "Engineering and business solutions · Jamaica",
    services: "Services",
    about: "About",
    contact: "Contact",
  },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mergeValue(defaultValue: unknown, savedValue: unknown): unknown {
  if (Array.isArray(defaultValue)) return Array.isArray(savedValue) ? savedValue : defaultValue;
  if (isRecord(defaultValue)) {
    const savedRecord = isRecord(savedValue) ? savedValue : {};
    return Object.fromEntries(
      Object.entries(defaultValue).map(([key, value]) => [key, mergeValue(value, savedRecord[key])]),
    );
  }
  return typeof savedValue === typeof defaultValue ? savedValue : defaultValue;
}

export function mergeSiteContent(savedValue: unknown): SiteContent {
  return mergeValue(defaultSiteContent, savedValue) as SiteContent;
}