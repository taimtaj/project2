import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Logout() {
  const navigate = useNavigate();

  useEffect(() => {
    // ১️⃣ localStorage থেকে admin data মুছে ফেলো
    localStorage.removeItem("isAdmin");
    localStorage.removeItem("adminEmail");

    // ২️⃣ Backend এ ইচ্ছা করলে logout message পাঠাও (optional)
    fetch("http://localhost/project2/backend/form/logout.php")
      .then((res) => res.json())
      .then((data) => console.log("Logout:", data.message))
      .catch((err) => console.error(err));

    // ৩️⃣ তারপর redirect করো login page এ
    navigate("/admin-login");
  }, [navigate]);

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h2>Logging out...</h2>
    </div>
  );
}
