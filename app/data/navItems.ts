/**
 * Static navigation (rendered on the server and used until/unless the API returns
 * items). Kept free of the axios client so the public Navbar can import it.
 */

export interface NavDropdownItem {
  label: string;
  path?: string;
  href?: string;
  order?: number;
}

export interface NavItem {
  _id?: string;
  id?: string | number;
  label?: string;
  name?: string;
  title?: string;
  path?: string;
  href?: string;
  url?: string;
  link?: string;
  order?: number;
  isActive?: boolean;
  hasDropDown?: boolean;
  dropDown?: NavDropdownItem[];
}

export const DEFAULT_NAV_ITEMS: NavItem[] = [
  {
    id: "nav-services",
    label: "Services",
    path: "/services",
    order: 1,
    isActive: true,
    hasDropDown: true,
    dropDown: [
      { label: "Web Development", path: "/services/web-development", order: 1 },
      { label: "Mobile App Development", path: "/services/mobile-app-development", order: 2 },
      { label: "Native Android Development", path: "/services/android-development", order: 3 },
      { label: "API & Cloud Infrastructure", path: "/services/api-cloud", order: 4 },
      { label: "WordPress & CMS", path: "/services/wordpress-cms", order: 5 },
      { label: "AI & Automation", path: "/services/ai-automation", order: 6 },
      { label: "Product & UI Design", path: "/services/ui-ux-design", order: 7 },
      { label: "Custom Software", path: "/services/custom-software", order: 8 },
    ],
  },
  {
    id: "nav-portfolio",
    label: "Portfolio",
    path: "/portfolio",
    order: 2,
    isActive: true,
    hasDropDown: false,
    dropDown: [],
  },
  {
    id: "nav-about",
    label: "About",
    path: "/about/company",
    order: 3,
    isActive: true,
    hasDropDown: true,
    dropDown: [
      { label: "Our Company", path: "/about/company", order: 1 },
      { label: "Engineering Team", path: "/about/team", order: 2 },
      { label: "Careers", path: "/about/careers", order: 3 },
    ],
  },
  {
    id: "nav-contact",
    label: "Contact",
    path: "/contact",
    order: 4,
    isActive: true,
    hasDropDown: false,
    dropDown: [],
  },
];
