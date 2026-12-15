import { createBrowserRouter } from "react-router";
import MainLayout from "../layouts/MainLayout";
import Home from "../pages/public/Home";
import Login from "../pages/auth/Login";
import MerchantDashboardScreen from "../merchant/MerchantDashboardScreen";
import MerchantApplicationStatus from "../merchant/MerchantApplicationStatus";
import { merchantDashboardLoader } from "../merchant/merchantDashboardLoader";
import { MerchantNoStoreView } from "../pages/merchant/MerchantNoStoreView";
import { MerchantCreateStoreProfile } from "../pages/merchant/MerchantCreateStoreProfile";
import MerchantRegistration from "../pages/auth/MerchantRegistration";

// import HelloBangladesh from "../../code";

const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "/register/merchant",
        element: <MerchantRegistration />,
      },
      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/merchant/application-status",
        element: <MerchantApplicationStatus />,
      },
      {
        path: "/merchant/no-store",
        element: <MerchantNoStoreView />,
      },
      {
        path: "/merchant/create-store",
        element: <MerchantCreateStoreProfile />,
      },
      {
        path: "/merchant/dashboard",
        element: <MerchantDashboardScreen />,
        loader: merchantDashboardLoader,
      },
    ],
  },
]);

export default router;
