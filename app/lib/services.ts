export type Service = {
  title: string;
  icon: string;
  summary: string;
  scope: string[];
};

export const services: Service[] = [
  {
    title: "Engineering consultancy",
    icon: "engineering",
    summary: "Technical assessments, inspections and engineering support for informed project decisions.",
    scope: [
      "Engineering assessments and technical reviews",
      "Quality checks and inspections",
      "Requirements definition and technical coordination",
      "Recommendations for remedial or improvement works",
    ],
  },
  {
    title: "Business process optimization",
    icon: "process",
    summary: "Improve operational performance through process redesign, controls and automation.",
    scope: [
      "End-to-end process mapping and analysis",
      "Root cause analysis and operational improvement",
      "Workflow redesign and automation opportunities",
      "Performance measurement and control design",
    ],
  },
  {
    title: "Project management",
    icon: "project",
    summary: "Structured coordination, planning and oversight from project initiation to delivery.",
    scope: [
      "Scope definition and project planning",
      "Schedule, resource and dependency coordination",
      "Progress monitoring and risk management",
      "Delivery verification and project closeout",
    ],
  },
  {
    title: "Construction services",
    icon: "construction",
    summary: "Support for construction, improvement works and general contracting requirements.",
    scope: [
      "Construction planning and coordination",
      "Renovation and improvement works",
      "Contractor and worksite coordination",
      "Quality and completion checks",
    ],
  },
  {
    title: "Electrical and plumbing",
    icon: "electrical",
    summary: "Installation, maintenance and technical coordination for building service systems.",
    scope: [
      "Electrical and plumbing project coordination",
      "Installation and maintenance support",
      "Fault assessment and corrective work planning",
      "Specialist contractor coordination where required",
    ],
  },
  {
    title: "Procurement",
    icon: "procurement",
    summary: "Sourcing and procurement support aligned with technical requirements and budgets.",
    scope: [
      "Requirements and specification development",
      "Supplier sourcing and quotation comparison",
      "Procurement and delivery coordination",
      "Material and equipment verification",
    ],
  },
  {
    title: "Facilities management",
    icon: "facility",
    summary: "Practical maintenance planning and operational support for buildings and facilities.",
    scope: [
      "Facility condition assessments",
      "Preventive maintenance planning",
      "Maintenance and service provider coordination",
      "Operational improvement recommendations",
    ],
  },
];

export const otherService = "Other / multidisciplinary project";
export const serviceOptions = [...services.map(({ title }) => title), otherService];