import React, { useState, useEffect } from "react";
import { Tabs, Form, Input, Button, Card } from "antd";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";

const API_URL = import.meta.env.VITE_API_URL;

export default function Login({ setUser }) {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Restore session if still valid
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const tokenExpiry = localStorage.getItem("tokenExpiry");

    if (savedUser && tokenExpiry && Date.now() < +tokenExpiry) {
      const u = JSON.parse(savedUser);
      setUser(u);
      navigate(u.role === "admin" ? "/admin" : "/voter");
    } else {
      localStorage.clear();
      setUser(null);
      navigate("/");
    }
  }, [setUser, navigate]);

  const handleLogin = async (values, type) => {
    setLoading(true);
    try {
      const payload = type === "admin" 
        ? { username: values.username, password: values.password }
        : { citizenship: values.citizenship };

      const res = await fetch(`${API_URL}/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok && data.user && data.user.role === type) {
        setUser(data.user);
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("token", data.token);

        // Set 5 seconds expiry for testing
        const expiry = Date.now() + 5 * 60 * 1000; 
        localStorage.setItem("tokenExpiry", expiry);

        toast.success(`${type === "admin" ? "Admin" : "Voter"} login successful`);
        navigate(type === "admin" ? "/admin" : "/voter");
      } else {
        toast.error(data.message || "Invalid credentials");
      }
    } catch (err) {
      toast.error("Error logging in");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "70vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Card style={{ width: 400 }}>
        <Tabs defaultActiveKey="voter" centered>
          <Tabs.TabPane tab="Voter Login" key="voter">
            <Form onFinish={(values) => handleLogin(values, "voter")} layout="vertical">
              <Form.Item
                name="citizenship"
                label="Citizenship Number"
                rules={[{ required: true, message: "Please input your citizenship number!" }]}
              >
                <Input placeholder="Enter your citizenship number" />
              </Form.Item>
              <Button type="primary" htmlType="submit" loading={loading} block>
                Login
              </Button>
            </Form>
          </Tabs.TabPane>

          <Tabs.TabPane tab="Admin Login" key="admin">
            <Form onFinish={(values) => handleLogin(values, "admin")} layout="vertical">
              <Form.Item
                name="username"
                label="Username"
                rules={[{ required: true, message: "Please input your username!" }]}
              >
                <Input placeholder="Enter your username" />
              </Form.Item>
              <Form.Item
                name="password"
                label="Password"
                rules={[{ required: true, message: "Please input your password!" }]}
              >
                <Input.Password placeholder="Enter your password" />
              </Form.Item>
              <Button type="primary" htmlType="submit" loading={loading} block>
                Login
              </Button>
            </Form>
          </Tabs.TabPane>
        </Tabs>
      </Card>
    </div>
  );
}
