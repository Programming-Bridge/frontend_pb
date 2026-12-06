/**
 * Owner: review these answers before publishing.
 *
 * Every answer is drawn from facts already stated elsewhere on the site
 * (home page, company page, service pages, contact section). Do not add prices,
 * timelines, guarantees, team size or years here without the owner's sign-off.
 */

export interface Faq {
  question: string;
  answer: string;
}

export const generalFaqs: Faq[] = [
  {
    question: "Who owns the code and designs?",
    answer:
      "You do. Repositories, designs, cloud accounts and documentation are in your name from day one, so there is no lock-in and your next developer can pick the work up.",
  },
  {
    question: "Will you sign an NDA?",
    answer: "Yes. We're happy to sign an NDA before our first call, so you can talk about your idea openly.",
  },
  {
    question: "How do you price a project?",
    answer:
      "We break the work into clear milestones and agree a fixed scope and price for each one before work starts. You get this in a written proposal after a short call, so there are no surprises later.",
  },
  {
    question: "How will I know how the project is going?",
    answer:
      "You see working software in a demo every two weeks and get clear written progress updates, even when the news is a delay. You talk directly to the people building your product, not an account manager.",
  },
  {
    question: "Do you work with clients in other countries?",
    answer:
      "Yes. We work remotely with founders and businesses around the world, keeping in touch by email, WhatsApp and calls, with regular demos so you can see progress.",
  },
  {
    question: "Can you work with our existing team?",
    answer:
      "Yes. We can handle the whole product, from design to launch, or plug into the team you already have for design, web, mobile or AI work.",
  },
  {
    question: "What happens after launch?",
    answer:
      "We handle the release, monitor it closely after launch, and stay on for fixes, updates and new features as you grow.",
  },
  {
    question: "How do we get started?",
    answer:
      "Send a few lines through the contact form, email official@programmingbridge.org or message us on WhatsApp. We reply within one business day, then set up a short call about your goals, timeline and budget.",
  },
];

/** Keyed by canonical service slug (see app/services/[slug]/page.tsx). */
export const serviceFaqs: Record<string, Faq[]> = {
  "web-development": [
    {
      question: "What do you build web applications with?",
      answer:
        "Usually Next.js, React and TypeScript on the front end, Node.js and Express on the back end, and PostgreSQL or MongoDB for data, styled with Tailwind CSS.",
    },
    {
      question: "Will the site work on phones and tablets?",
      answer: "Yes. Interfaces are built to look right and stay fast on phones, tablets and desktops.",
    },
    {
      question: "Where will my web app be hosted?",
      answer:
        "We set up automated testing and deployment on AWS or Vercel, with monitoring in place before go-live. The accounts are in your name.",
    },
  ],
  "mobile-app-development": [
    {
      question: "Do I need separate apps for iPhone and Android?",
      answer:
        "Not usually. We build one Flutter or React Native codebase that feels native on both platforms, so you don't pay for two separate apps.",
    },
    {
      question: "Can the app work without an internet connection?",
      answer: "Yes. Data can be saved on the device and synced when the connection comes back.",
    },
    {
      question: "Do you handle App Store and Google Play submission?",
      answer: "Yes. We prepare the listings, screenshots and builds, and handle App Store and Google Play review.",
    },
  ],
  "android-development": [
    {
      question: "When should I choose a native Android app?",
      answer:
        "When you need the best performance or deep access to device hardware, such as sensors, Bluetooth or background tasks, or when your product serves a very large Android audience.",
    },
    {
      question: "What do you build Android apps with?",
      answer:
        "Kotlin and Jetpack Compose with Material 3, a clean MVVM/MVI structure with Hilt, plus Coroutines, Room and Retrofit.",
    },
    {
      question: "Do you handle the Play Store release?",
      answer: "Yes: signed builds, staged rollouts and crash reporting from day one.",
    },
  ],
  "api-cloud": [
    {
      question: "Our app keeps slowing down or going offline. Can you help?",
      answer:
        "Yes, this service is meant for exactly that. We set up monitoring, alerts, backups, logging and access controls so problems are caught early, and automate releases so shipping updates is routine.",
    },
    {
      question: "Which cloud do you use?",
      answer:
        "We set up AWS infrastructure with Docker and Terraform, so it can be rebuilt or scaled on demand. We also work with Kubernetes, Node.js, FastAPI, PostgreSQL and Redis.",
    },
    {
      question: "Can you connect our product to tools we already use?",
      answer: "Yes. We build well-documented REST or GraphQL APIs and connect them to the third-party tools you already use.",
    },
  ],
  "wordpress-cms": [
    {
      question: "Will my team be able to edit the site without a developer?",
      answer: "Yes. Themes are built to be easy to edit in the WordPress dashboard.",
    },
    {
      question: "Can you build an online store?",
      answer: "Yes. We set up WooCommerce with payments, shipping and a fast, simple checkout.",
    },
    {
      question: "Do you use ready-made templates?",
      answer:
        "No. Themes are designed for your brand, and we build custom plugins when off-the-shelf ones fall short. We also build headless setups with a Next.js front end.",
    },
  ],
  "ai-automation": [
    {
      question: "Can an AI assistant answer questions from our own documents?",
      answer: "Yes. We build chat assistants that answer using your own files and knowledge base, and show their sources.",
    },
    {
      question: "Can you add AI features to our existing app?",
      answer: "Yes, for example summaries, smart search and recommendations added to the product you already have.",
    },
    {
      question: "What kind of work can be automated?",
      answer: "Repetitive tasks such as data entry, report generation and email triage.",
    },
  ],
  "ui-ux-design": [
    {
      question: "What do I receive at the end of a design project?",
      answer:
        "Polished screens in Figma with clickable prototypes, a design system of reusable components, colours and type styles, and organised specs and assets for your developers.",
    },
    {
      question: "Do you do user research?",
      answer: "Yes. We talk to your users and sketch the key flows before anything is polished.",
    },
    {
      question: "Can you improve a product our users find confusing?",
      answer: "Yes. Existing products that users find confusing are one of the main things this service is for.",
    },
  ],
  "custom-software": [
    {
      question: "Can you modernise our old system without stopping the business?",
      answer:
        "Yes. We move legacy applications to a modern, maintainable stack step by step and without downtime.",
    },
    {
      question: "Will we be able to maintain the software later?",
      answer:
        "Yes. We write automated tests and clear documentation, and hand over the source code, documentation and accounts with training for your team.",
    },
    {
      question: "How do you make sure the software fits how we work?",
      answer: "We start by learning how your team works today, then design the software to fit it.",
    },
  ],
};

/** FAQs for a service slug; empty array for unknown slugs. */
export function getServiceFaqs(slug: string): Faq[] {
  return serviceFaqs[slug] ?? [];
}
