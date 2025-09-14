import React, { useState, useEffect } from "react";
import { Layout } from "antd";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import Navbar from "./components/Navbar";
import FooterBar from "./components/Footer";
import Login from "./components/Login";
import AdminDashboard from "./components/AdminDashboard";
import VoterDashboard from "./components/VoterDashboard";

const { Content } = Layout;

function App() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  // Auto logout check
  useEffect(() => {
    const checkExpiry = () => {
      const tokenExpiry = localStorage.getItem("tokenExpiry");
      if (!tokenExpiry || Date.now() > +tokenExpiry) {
        if (user) toast.info("Session expired. Logging out...");
        localStorage.clear();
        setUser(null);
        navigate("/");
      }
    };

    checkExpiry(); // initial check

    const interval = setInterval(checkExpiry, 1000); // check every second for testing

    return () => clearInterval(interval);
  }, [user, navigate]);

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Navbar setUser={setUser} />
      <Content style={{ padding: "20px" }}>
        {!user ? (
          <Login setUser={setUser} />
        ) : user.role === "admin" ? (
          <AdminDashboard user={user} />
        ) : (
          <VoterDashboard user={user} />
        )}
      </Content>
      <FooterBar />
    </Layout>
  );
}

export default App;
