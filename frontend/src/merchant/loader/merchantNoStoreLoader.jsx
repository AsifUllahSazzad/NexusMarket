import axios from "axios";
import { redirect } from "react-router";

const API_URL = "http://localhost:3000/api/merchant";

export const merchantNoStoreLoader = async () => {
  try {
    const token = localStorage.getItem("token");

    console.log("TOKEN:", token);
    console.log("TOKEN EXISTS:", Boolean(token));

    // 1. Authentication check
    if (!token) {
      //   console.log("before");
      return redirect("/login");
    }

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
    console.log("before");

    // 2. Check merchant application profile
    const profileResponse = await axios.get(`${API_URL}/profile`, config);

    const application = profileResponse?.data?.application;

    console.log(application);

    // 3. Application approval check
    if (!application || application.status !== "approved") {
      return redirect("/merchant/application-status");
    }

    // 4. Check merchant store
    const storeResponse = await axios.get(`${API_URL}/store/profile`, config);

    console.log(storeResponse);

    const { hasStore } = storeResponse.data;

    // 5. Redirect if store already exists
    if (hasStore) {
      return redirect("/merchant/dashboard");
    }

    // 6. Approved merchant without a store
    return {
      profileResponse: profileResponse.data,
      application,
      hasStore,
    };
  } catch (error) {
    console.error("LOADER ERROR:", error);
    console.error("API STATUS:", error.response?.status);
    console.error("API RESPONSE:", error.response?.data);

    if (error.response?.status === 401) {
      return redirect("/login");
    }

    if (error.response?.status === 403) {
      return redirect("/merchant/application-status");
    }

    throw error;
  }
};
