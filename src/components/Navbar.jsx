import React from "react";
import { Layout, Button } from "antd";

const { Header } = Layout;

export default function Navbar({ setUser }) {
  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
  };

  return (
    <Header style={{ color: "white", fontSize: "20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <span>🗳️ Nepal Poll App</span>
      <Button type="primary" onClick={handleLogout}>
        Logout
      </Button>
    </Header>
  );
}
