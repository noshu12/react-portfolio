import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const settings: Record<string, string> = {
  name: "NOUSHAD ALAM",
  tagline: "Blockchain · Full-Stack · Data Engineering",
  heroIntro:
    "Software developer building across three fields — smart contracts on-chain, full-stack products people use, and data pipelines that move information where it needs to go.",
  about:
    "I build software end to end: the contract, the product around it, and the data underneath it. My work sits where blockchain, full-stack development and data engineering meet, and I like systems that are provable — tested, measured and honest about what they do.",
  aboutBullets: [
    "Software Developer Intern at SMIT, working on KUCIP, a satellite-data tree-mapping platform.",
    "21 smart contract projects deployed and tested, including a live cross-chain bridge proof.",
    "Built Asan Tijarat, a B2B wholesale marketplace with escrow-based payments, as a capstone product.",
    "Working style: build it properly, test it, then show the proof.",
  ].join("\n"),
  email: "alamnoushad081@gmail.com",
  github: "https://github.com/noshu12",
  linkedin: "https://www.linkedin.com/in/noushad-alam-9a1aab25b/",
  twitter: "",
  availability: "Open to opportunities",
  cvUrl: "",
  photoUrl: "/noushad.jpg",
  statContracts: "21",
  statTests: "152",
  fieldsJson: "[{\"name\": \"Blockchain\", \"blurb\": \"Smart contracts that hold real logic: tokens, marketplaces, multisig, upgradeable systems and cross-chain bridges \\u2014 tested with Foundry and proven on testnets.\", \"points\": [\"Solidity & Foundry\", \"ERC-20 / ERC-721\", \"Chainlink CCIP & VRF\", \"UUPS upgradeable contracts\"]}, {\"name\": \"Full-Stack\", \"blurb\": \"Complete products, not demos: marketplaces with escrow payments, admin panels, APIs and interfaces people can actually use every day.\", \"points\": [\"React & Next.js\", \"Node.js REST APIs\", \"MongoDB & PostgreSQL\", \"Admin panels & dashboards\"]}, {\"name\": \"Data Engineering\", \"blurb\": \"Pipelines that move and model data reliably \\u2014 from satellite imagery and APIs into warehouses that reporting can trust.\", \"points\": [\"Python & SQL\", \"Apache Airflow ETL\", \"Snowflake & Databricks\", \"Google Earth Engine\"]}]",
  headingWork: "Selected Work",
  headingArchive: "More builds",
  headingAbout: "About me",
  headingExperience: "Experience & credentials",
  headingContact: "Contact",
  footerText: "Systems, not screens",
  marqueeWords: "Blockchain\nFull-Stack\nData Engineering\nLive CCIP Bridge\nEscrow Systems\nSatellite Data",
  roleWords: "Full-Stack Developer\nBlockchain Developer\nData Engineer\nSystem Builder",
  statSelectedOverride: "",
  statFieldsOverride: "",
  statSelectedLabel: "Selected projects",
  statSelectedSub: "selected work",
  statFieldsLabel: "Fields",
  statFieldsSub: "",
  statContractsLabel: "Smart contracts",
  statContractsSub: "deployed & tested",
  statTestsLabel: "Passing tests",
  statTestsSub: "smart-contract test suite",
};

const projects = [
  {
    title: "Asan Tijarat — B2B Wholesale Marketplace",
    slug: "asan-tijarat",
    description:
      "A direct shopkeeper-to-supplier wholesale marketplace that cuts out the middlemen of the traditional mandi system. Escrow-based payments, order management and structured dispute handling, built as a complete product.",
    category: "Full-Stack",
    techStack: "React, Node.js, Express, MongoDB, REST APIs",
    liveUrl: "",
    codeUrl: "",
    featured: true,
    sortOrder: 1,
  },
  {
    title: "KUCIP — Urban Tree Mapping Platform",
    slug: "kucip",
    description:
      "A satellite-data platform that maps heat, green cover and the right places to plant trees across the city. Data pipelines and APIs built on Google Earth Engine and PostgreSQL, with 152 satellite-checked planting points.",
    category: "Data Engineering",
    techStack: "Google Earth Engine, PostgreSQL, Next.js, Python, FastAPI",
    liveUrl: "",
    codeUrl: "",
    featured: true,
    sortOrder: 2,
  },
  {
    title: "Blockchain Smart Contract Portfolio",
    slug: "blockchain-portfolio",
    description:
      "21 smart contract projects with 152 passing tests — ERC-20, ERC-721, an NFT marketplace, a multisig wallet and UUPS upgradeable contracts. Includes a Chainlink CCIP cross-chain token bridge with a live Sepolia-to-Fuji testnet transfer proof.",
    category: "Blockchain",
    techStack: "Solidity, Foundry, OpenZeppelin, Chainlink CCIP, Chainlink VRF",
    liveUrl: "",
    codeUrl: "",
    featured: true,
    sortOrder: 3,
  },
  {
    title: "End-to-End Data Pipeline for AtliQon Company",
    slug: "atliqon-data-pipeline",
    description:
      "Consolidated sales data from a parent company and its newly acquired subsidiary into one reporting model — cleaned, transformed and modelled for analysis using Python, SQL and cloud data tools.",
    category: "Data Engineering",
    techStack: "Python, SQL, ETL, Data Modeling",
    liveUrl: "",
    codeUrl: "",
    featured: true,
    sortOrder: 4,
  },
  {
    title: "Weather ETL Pipeline — Apache Airflow + Docker",
    slug: "weather-etl-pipeline",
    description:
      "A complete Extract, Transform, Load pipeline orchestrated with Apache Airflow 2.8 and run in Docker, with scheduled, automated processing from source to warehouse.",
    category: "Data Engineering",
    techStack: "Apache Airflow, Docker, Python, SQL",
    liveUrl: "",
    codeUrl: "",
    featured: true,
    sortOrder: 5,
  },
  {
    title: "Snowflake SCD Implementation",
    slug: "snowflake-scd",
    description:
      "Continuous ingestion and transformation into Snowflake, implementing Change Data Capture (CDC) and Slowly Changing Dimensions (SCD) so historical changes are tracked correctly over time.",
    category: "Data Engineering",
    techStack: "Snowflake, SQL, CDC, SCD Type 2",
    liveUrl: "",
    codeUrl: "",
    featured: true,
    sortOrder: 6,
  },
  // ---- More builds (archive) ----
  {
    title: "Preloved Kicks",
    slug: "preloved-kicks",
    description: "An e-commerce storefront for pre-loved sneakers, with product browsing and checkout flow.",
    category: "Full-Stack",
    techStack: "React, Node.js, MongoDB",
    liveUrl: "https://preloved-kicks-website.vercel.app",
    codeUrl: "",
    featured: false,
    sortOrder: 11,
  },
  {
    title: "CryptoPulse",
    slug: "cryptopulse",
    description: "A crypto market tracker pulling live coin data into a clean, fast dashboard.",
    category: "Full-Stack",
    techStack: "React, REST APIs",
    liveUrl: "",
    codeUrl: "",
    featured: false,
    sortOrder: 12,
  },
  {
    title: "E-commerce Product Scraper",
    slug: "ecommerce-product-scraper",
    description: "Scraped and structured 50K+ products from Amazon, Daraz and AliExpress into an analysable dataset.",
    category: "Data Engineering",
    techStack: "Python, Web Scraping, SQL",
    liveUrl: "",
    codeUrl: "",
    featured: false,
    sortOrder: 13,
  },
  {
    title: "Netflix Data Pipeline on AWS",
    slug: "netflix-aws-pipeline",
    description: "An AWS data pipeline moving Netflix catalogue data through S3 and Glue into Redshift for QuickSight reporting.",
    category: "Data Engineering",
    techStack: "AWS S3, Glue, Redshift, QuickSight",
    liveUrl: "",
    codeUrl: "",
    featured: false,
    sortOrder: 14,
  },
  {
    title: "Scrape2Insights",
    slug: "scrape2insights",
    description: "From raw scraped data to warehouse insights: Snowflake, dbt transformations and Airflow scheduling.",
    category: "Data Engineering",
    techStack: "Snowflake, dbt, Apache Airflow",
    liveUrl: "",
    codeUrl: "",
    featured: false,
    sortOrder: 15,
  },
  {
    title: "Real-Time Stock Market Pipeline with Kafka",
    slug: "stock-kafka-pipeline",
    description: "Streaming stock-market data through Kafka into storage for real-time analysis.",
    category: "Data Engineering",
    techStack: "Apache Kafka, Python, SQL",
    liveUrl: "",
    codeUrl: "",
    featured: false,
    sortOrder: 16,
  },
  {
    title: "SQL Analytics Pipeline",
    slug: "sql-analytics-pipeline",
    description: "Analytics engineering pipeline: Snowflake warehouse, dbt models and Airflow orchestration.",
    category: "Data Engineering",
    techStack: "Snowflake, dbt, Apache Airflow, SQL",
    liveUrl: "",
    codeUrl: "",
    featured: false,
    sortOrder: 17,
  },
  {
    title: "Job Scraper",
    slug: "job-scraper",
    description: "Automated job-listing scraper that collects and structures openings for analysis.",
    category: "Data Engineering",
    techStack: "Python, Web Scraping",
    liveUrl: "",
    codeUrl: "",
    featured: false,
    sortOrder: 18,
  },
];

const skillCategories = [
  {
    name: "Blockchain",
    skills: "Solidity, Foundry, OpenZeppelin, Chainlink CCIP, Chainlink VRF, ERC-20, ERC-721, UUPS Upgradeable Contracts, Remix",
    sortOrder: 1,
  },
  {
    name: "Full Stack Development",
    skills: "JavaScript, React, Next.js, Node.js, REST APIs, MongoDB, PostgreSQL",
    sortOrder: 2,
  },
  {
    name: "Data Engineering",
    skills: "Python, SQL, SQL Server, ETL Pipelines, Apache Airflow, Snowflake, Databricks, Data Modeling, Docker",
    sortOrder: 3,
  },
  {
    name: "Tools & Platforms",
    skills: "Git, GitHub, VS Code, Vercel, Render, Google Earth Engine",
    sortOrder: 4,
  },
];

async function main() {
  for (const [key, value] of Object.entries(settings)) {
    await prisma.setting.upsert({ where: { key }, update: {}, create: { key, value } });
  }

  for (const p of projects) {
    await prisma.project.upsert({
      where: { slug: p.slug },
      update: {},
      create: { ...p, imageUrl: "", videoUrl: "" },
    });
  }

  if ((await prisma.skillCategory.count()) === 0) {
    await prisma.skillCategory.createMany({ data: skillCategories });
  }

  if ((await prisma.experience.count()) === 0) {
    await prisma.experience.create({
      data: {
        role: "Software Developer Intern",
        org: "SMIT (Saylani Mass IT Training)",
        period: "10/2026 – Present",
        bullets: [
          "Working on KUCIP, a satellite-data tree-mapping platform, using Google Earth Engine, PostgreSQL and Next.js.",
          "Deployed 21 smart contract projects, including a Chainlink CCIP cross-chain bridge and an NFT marketplace.",
          "Tested student portal access control and permissions.",
          "Build web applications with React, Next.js, Node.js and MongoDB.",
        ].join("\n"),
        sortOrder: 1,
      },
    });
  }

  if ((await prisma.education.count()) === 0) {
    await prisma.education.createMany({
      data: [
        {
          degree: "BS — Computer Science",
          school: "Federal Urdu University of Arts, Science and Technology (FUUAST)",
          period: "02/2023 – 12/2026",
          bullets: [
            "Focus on Cloud Data Engineering.",
            "Capstone: Asan Tijarat, a B2B wholesale marketplace with escrow-based payments.",
          ].join("\n"),
          sortOrder: 1,
        },
        {
          degree: "Pre-Engineering",
          school: "Govt. Islamia Science College",
          period: "01/2021 – 12/2022",
          bullets: "",
          sortOrder: 2,
        },
      ],
    });
  }

  if ((await prisma.certification.count()) === 0) {
    await prisma.certification.createMany({
      data: [
        {
          name: "Cloud Data Engineer",
          issuer: "Saylani Mass IT Program",
          period: "07/2025 – 09/2026",
          description: "Training in cloud data engineering, ETL pipelines and data warehousing.",
          sortOrder: 1,
        },
        {
          name: "Snowflake Badges",
          issuer: "Snowflake",
          period: "05/2025 – 09/2026",
          description: "Hands-on badges in Snowflake data warehousing, SQL and data loading.",
          sortOrder: 2,
        },
        {
          name: "Certified Data Engineer",
          issuer: "micro1",
          period: "04/2026",
          description: "Certified in data engineering, SQL and pipeline development.",
          sortOrder: 3,
        },
      ],
    });
  }

  console.log("Seed complete:", {
    projects: await prisma.project.count(),
    skillCategories: await prisma.skillCategory.count(),
    experience: await prisma.experience.count(),
    education: await prisma.education.count(),
    certifications: await prisma.certification.count(),
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
