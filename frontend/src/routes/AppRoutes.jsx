import { createBrowserRouter } from "react-router";

import MainLayout from "../layouts/MainLayout";
import Home from "../pages/public/Home";
import Login from "../pages/auth/Login";

import MerchantApplicationStatus from "../merchant/MerchantApplicationStatus";
import { MerchantNoStoreView } from "../pages/merchant/MerchantNoStoreView";
import { MerchantCreateStoreProfile } from "../pages/merchant/MerchantCreateStoreProfile";
import MerchantRegistration from "../pages/auth/MerchantRegistration";

import { merchantNoStoreLoader } from "../merchant/loader/merchantNoStoreLoader";
import merchantCreateStoreLoader from "../merchant/loader/merchantCreateStoreLoader";
import MerchantDashboardScreen from "../merchant/MerchantDashboardScreen";
import { merchantDashboardLoader } from "../merchant/loader/merchantDashboardLoader";
// import { merchantDashboardLoader } from "../merchant/loader/merchantDashboardLoader";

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
        loader: merchantNoStoreLoader,
      },
      {
        path: "/merchant/create-store",
        element: <MerchantCreateStoreProfile />,
        loader: merchantCreateStoreLoader,
      },
      {
        path: "/merchant/dashboard",
        element: <MerchantDashboardScreen/>,
        loader: merchantDashboardLoader,
      },
    ],
  },
]);

export default router;
