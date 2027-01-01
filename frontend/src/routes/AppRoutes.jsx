import { createBrowserRouter } from "react-router";

import MainLayout from "../layouts/MainLayout";
import Home from "../pages/public/Home";
import Login from "../pages/auth/Login";

import MerchantApplicationStatus from "../merchant/MerchantApplicationStatus";
import { MerchantNoStoreView } from "../pages/merchant/MerchantNoStoreView";
import { MerchantCreateStoreProfile } from "../pages/merchant/MerchantCreateStoreProfile";

import { merchantNoStoreLoader } from "../merchant/loader/merchantNoStoreLoader";
import merchantCreateStoreLoader from "../merchant/loader/merchantCreateStoreLoader";
import MerchantDashboardScreen from "../merchant/MerchantDashboardScreen";
import merchantDashboardLoader from "../merchant/loader/merchantDashboardLoader";
import Registration from "../pages/auth/Registration";
import MerchantRegistration from "../pages/auth/MerchantRegistration";
import BuyerRegistration from "../pages/auth/BuyerRegistration";
import BuyerMainScreen from "../pages/buyer/BuyerMainScreen";
import buyerLoader from "../buyer/loader/buyerLoader";

const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "/register",
        element: <Registration />,
      },
      {
        path: "/register/merchant",
        element: <MerchantRegistration />,
      },
      {
        path: "/register/buyer",
        element: <BuyerRegistration />,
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
        element: <MerchantDashboardScreen />,
        loader: merchantDashboardLoader,
      },
      {
        path: "/buyer",
        element: <BuyerMainScreen />,
        loader: buyerLoader,
        children: [
          {
            path: "profile",
            element: null,
          },
          {
            pathl: "orders",
            element: null,
          },
          {
            path: "addresses",
            element: null,
          },
        ],
      },
    ],
  },
]);

export default router;
