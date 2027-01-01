import { redirect } from "react-router";
import axios from "axios";

const API_URL = "http://localhost:3000/api/buyer";

const buyerLoader = async () => {
  // 1. Authentication check
  const token = localStorage.getItem("token");

  if (!token) {
    return redirect("/login");
  }

  try {
    // 2. Verify token and buyer access through backend
    const response = await axios.get(`${API_URL}/profile`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    // console.log(response.data.data);

    // 3. Return buyer data
    return response.data.data;
  } catch (error) {
    console.error("Buyer loader error:", error);

    // 4. Handle unauthorized access
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      return redirect("/login");
    }

    // 5. Handle other errors
    throw error;
  }
};

export default buyerLoader;
