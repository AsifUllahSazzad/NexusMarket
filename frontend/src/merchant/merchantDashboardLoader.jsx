import axios from "axios";
import { redirect } from "react-router";

const API_URL = "http://localhost:3000/api/merchant";

export const merchantDashboardLoader = async () => {
  try {
    const token = localStorage.getItem("token");

    // Authentication check
    if (!token) {
      return redirect("/login");
    }

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };

    // Check merchant application profile
    const profileResponse = await axios.get(`${API_URL}/profile`, config);

    const application = profileResponse?.data?.application;

    // Check application status
    if (!application || application.status !== "approved") {
      return redirect("/merchant/application-status");
    }

    // Check merchant store
    const storeResponse = await axios.get(`${API_URL}/store/profile`, config);

    const { hasStore } = storeResponse.data;

    // Merchant has no store
    if (!hasStore) {
      return redirect("/merchant/no-store");
    }

    // Approved merchant with store
    return {
      profileResponse,
      hasStore,
    };
  } catch (error) {
    if (error.response?.status === 401) {
      return redirect("/login");
    }

    if (error.response?.status === 403) {
      return redirect("/merchant/application-status");
    }

    throw error;
  }
};
