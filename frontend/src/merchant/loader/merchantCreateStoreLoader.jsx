import axios from "axios";
import { redirect } from "react-router";

const merchantCreateStoreLoader = async () => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw redirect("/login");
  }

  try {
    const response = await axios.get(
      "http://localhost:3000/api/merchant/profile",
      { headers: { Authorization: `Bearer ${token}` } },
    );

    return response.data.application;
  } catch (err) {
    if (err.response?.status === 401) {
      throw redirect("/login");
    }

    throw new Error(
      err.response?.data?.message || "Failed to load merchant profile.",
    );
  }
};

export default merchantCreateStoreLoader;
