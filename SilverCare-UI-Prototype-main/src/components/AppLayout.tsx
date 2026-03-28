import { Outlet } from "react-router-dom";
import BottomNav from "./BottomNav";

const AppLayout = () => (
  <div className="max-w-md mx-auto min-h-screen bg-background relative pb-20">
    <Outlet />
    <BottomNav />
  </div>
);

export default AppLayout;
