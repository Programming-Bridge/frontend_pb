import { StoreProvider } from "../StoreProvider";

// Redux is only used by the admin area (dashboard, login), so the store lives here
// instead of the root layout and stays out of the public pages' JavaScript.
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <StoreProvider>{children}</StoreProvider>;
}
