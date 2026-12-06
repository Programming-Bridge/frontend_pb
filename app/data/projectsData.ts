import type { Project } from "@/app/services/projectService";

export const defaultProjects: Project[] = [
  {
    id: "proj-enaam-app",
    title: "Enaam – Skill Prize & Competition Suite",
    slug: "enaam-skill-prize-competition-suite",
    badge: "Mobile & Gamification",
    category: "Mobile Apps",
    client: "Amanah Mall",
    description:
      "A high-engagement mobile gamification and prize competition ecosystem engineered for seamless digital ticketing, skill-based live quiz trivia, real-time winner verification, and automated shopping festival lucky draws for 500k+ active shoppers.",
    shortDescription:
      "High-concurrency mobile gamification platform featuring live skill-based trivia tournaments, QR invoice verification, automated lucky draws, and real-time winner broadcasts.",
    technologies: ["Flutter", "Kotlin", "Node.js", "Redis", "Firebase FCM", "PostgreSQL", "REST APIs"],
    image: "/projects/enaam.webp",
    liveUrl: "https://play.google.com/store/apps/details?id=com.app.enaam",
    liveLink: "https://play.google.com/store/apps/details?id=com.app.enaam",
    githubUrl: "https://github.com/Programming-Bridge/enaam-prize-competition-app",
    gitLink: "https://github.com/Programming-Bridge/enaam-prize-competition-app",
    featured: true,
    status: "Completed",
    order: 1,
    isActive: true,
  },
  {
    id: "proj-running-tribe",
    title: "Running Tribe – GPS Running & Community",
    slug: "running-tribe-gps-fitness-community",
    badge: "Fitness & Geo-Tracking",
    category: "Mobile Apps",
    client: "RUNNING TRIBE LTD",
    description:
      "A modern GPS-enabled running and social fitness platform engineered for high-precision real-time route discovery, event hosting, club feeds, telemetry analytics, and community leaderboards across iOS and Android.",
    shortDescription:
      "Real-time GPS route exploration and running community platform with live telemetry stats, event scheduling, and runner club feeds.",
    technologies: ["React Native", "Mapbox SDK", "FastAPI", "PostGIS", "Redis", "Firebase", "WebSockets"],
    image: "/projects/running_tribe.webp",
    liveUrl: "https://play.google.com/store/apps/details?id=com.runningtribe",
    liveLink: "https://play.google.com/store/apps/details?id=com.runningtribe",
    githubUrl: "https://github.com/Programming-Bridge/running-tribe-mobile-app",
    gitLink: "https://github.com/Programming-Bridge/running-tribe-mobile-app",
    featured: true,
    status: "Completed",
    order: 2,
    isActive: true,
  },
  {
    id: "proj-fitness-freak",
    title: "Fitness Freak – Workout & Nutrition Planner",
    slug: "fitness-freak-workout-nutrition-planner",
    badge: "Workout & Nutrition",
    category: "Mobile Apps",
    client: "WEBEVIS TECHNOLOGIES",
    description:
      "A cross-platform home fitness and macro nutrition ecosystem engineered with 3D animated exercise guides, targeted muscle activation analytics, custom meal diet plans, offline workout caching, and automated progression logging.",
    shortDescription:
      "All-in-one home workout and diet planner featuring animated exercise guides, reps countdown timers, macro nutrition tracker, and offline caching.",
    technologies: ["Flutter", "Jetpack Compose", "Node.js", "MongoDB", "Lottie", "Firebase FCM", "Room DB"],
    image: "/projects/fitness_freak.webp",
    liveUrl: "https://play.google.com/store/apps/details?id=com.fitnessfreak",
    liveLink: "https://play.google.com/store/apps/details?id=com.fitnessfreak",
    githubUrl: "https://github.com/Programming-Bridge/fitness-freak-workout-app",
    gitLink: "https://github.com/Programming-Bridge/fitness-freak-workout-app",
    featured: true,
    status: "Completed",
    order: 3,
    isActive: true,
  },
  // Only real client projects with real imagery belong here. This list is shown
  // when the API is unreachable, so never pad it with stock photos or placeholder clients.
];
