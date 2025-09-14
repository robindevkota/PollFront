import React, { useState } from "react";
import { Table, Button, Popconfirm, message, Modal } from "antd";
import CreatePollForm from "./CreatePollForm";

const API_URL = import.meta.env.VITE_API_URL;
export default function PollTable({ polls, refresh }) {
  const [selectedPoll, setSelectedPoll] = useState(null);
  const [showModal, setShowModal] = useState(false);


 const deletePoll = async (id) => {
  const token = localStorage.getItem("token"); // get token

  try {
    const res = await fetch(`${API_URL}/polls/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`, // include token
      },
    });

    if (!res.ok) throw new Error("Failed to delete poll");

    message.success("Poll deleted");
    refresh();
  } catch (err) {
    message.error("Failed to delete poll");
    console.error(err);
  }
};


  const columns = [
    { title: "Title", dataIndex: "title" },
    { title: "Description", dataIndex: "description" },
    {
      title: "Options",
      render: (record) => record.options.map((opt) => opt.text).join(", "),
    },
    {
      title: "Actions",
      render: (record) => (
        <>
          <Button
            size="small"
            onClick={() => {
              setSelectedPoll(record);
              setShowModal(true);
            }}
          >
            Edit
          </Button>{" "}
          <Popconfirm
            title="Are you sure delete this poll?"
            onConfirm={() => deletePoll(record._id)}
          >
            <Button danger size="small">
              Delete
            </Button>
          </Popconfirm>
        </>
      ),
    },
  ];

  return (
    <>
      <Table dataSource={polls} columns={columns} rowKey="_id" />
      <Modal
        title="Edit Poll"
        open={showModal}
        onCancel={() => setShowModal(false)}
        footer={null}
      >
        {selectedPoll && (
          <CreatePollForm
            poll={selectedPoll}
            refresh={refresh} // ✅ refresh parent state after update
            close={() => setShowModal(false)}
          />
        )}
      </Modal>
    </>
  );
}
