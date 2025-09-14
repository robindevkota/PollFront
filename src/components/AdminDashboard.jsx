import React, { useState, useEffect } from "react";
import { Button, Modal } from "antd";
import PollTable from "./PollTable";
import CreatePollForm from "./CreatePollForm";
const API_URL = import.meta.env.VITE_API_URL;
export default function AdminDashboard() {
  const [polls, setPolls] = useState([]);
  const [showModal, setShowModal] = useState(false);

  // Fetch polls from backend
  const fetchPolls = async () => {
    try {
      const res = await fetch(`${API_URL}/polls`);
      const data = await res.json();
      setPolls(data);
    } catch (err) {
      console.error("Failed to fetch polls", err);
    }
  };

  useEffect(() => {
    fetchPolls();
  }, []);

  return (
    <>
      <Button
        type="primary"
        onClick={() => setShowModal(true)}
        style={{ marginBottom: 16 }}
      >
        Create Poll
      </Button>

      {/* Pass polls and fetchPolls to PollTable */}
      <PollTable polls={polls} refresh={fetchPolls} />

      <Modal
        title="Create Poll"
        open={showModal}
        onCancel={() => setShowModal(false)}
        footer={null}
      >
        <CreatePollForm
          refresh={fetchPolls} // ✅ refresh parent state after creation
          close={() => setShowModal(false)}
        />
      </Modal>
    </>
  );
}
