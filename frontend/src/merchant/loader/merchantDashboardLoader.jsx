import axios from "axios";

const merchantDashboardLoader = async () => {
  try {
    const token = localStorage.getItem("token");

    if (!token) {
      throw new Response("Unauthorized. Please log in again.", {
        status: 401,
      });
    }

    const response = await axios.get(
      "http://localhost:3000/api/merchant/products",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    // console.log(response.data)

    return {
      products: response.data.products || [],
    };
  } catch (error) {
    console.error("Failed to load merchant products:", error);

    if (error.response?.status === 401) {
      throw new Response("Your session has expired. Please log in again.", {
        status: 401,
      });
    }

    throw new Response(
      error.response?.data?.message || "Failed to load merchant products.",
      {
        status: error.response?.status || 500,
      },
    );
  }
};

export default merchantDashboardLoader;
