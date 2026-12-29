
import axios from "axios";
import { redirect } from "react-router";

const API_URL = "http://localhost:3000/api/merchant";

export const merchantNoStoreLoader = async () => {
  try {
    // 1. Authentication check
    const token = localStorage.getItem("token");

    if (!token) {
      return redirect("/login");
    }

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };

    // 2. Fetch merchant application profile
    const profileResponse = await axios.get(
      `${API_URL}/profile`,
      config
    );

    const application = profileResponse?.data?.application;

    // 3. Check application approval
    if (!application || application.status !== "approved") {
      return redirect("/merchant/application-status");
    }

    // 4. Fetch merchant store profile
    const storeResponse = await axios.get(
      `${API_URL}/store/profile`,
      config
    );

    const storeData = storeResponse.data;

    // 5. Normalize store existence
    const hasStore =
      storeData.hasStore === null &&
      storeData.message === "Merchant store does not exist."
        ? false
        : storeData.hasStore;

    // Validate backend response
    if (typeof hasStore !== "boolean") {
      throw new Error("Invalid store profile response from server.");
    }

    // 6. Redirect if store already exists
    if (hasStore) {
      return redirect("/merchant/dashboard");
    }

    // 7. Approved merchant without a store
    return {
      profileResponse: profileResponse.data,
      application,
      hasStore,
    };

  } catch (error) {
    console.error("Merchant No Store Loader Error:", error);

    const status = error.response?.status;

    if (status === 401) {
      return redirect("/login");
    }

    if (status === 403) {
      return redirect("/merchant/application-status");
    }

    throw error;
  }
};
