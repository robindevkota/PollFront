import React, { useState, useEffect } from "react";
import { Form, Input, Button, Space, message } from "antd";

const API_URL = import.meta.env.VITE_API_URL;
export default function CreatePollForm({ refresh, close, poll }) {
  const [form] = Form.useForm();

  const [options, setOptions] = useState([{ text: "", count: 0 }, { text: "", count: 0 }]);

  // Reset form and options when modal opens or poll changes
  useEffect(() => {
    if (poll) {
      form.setFieldsValue({
        title: poll.title,
        description: poll.description
      });
      setOptions(poll.options.map(o => ({ ...o })));
    } else {
      form.resetFields();
      setOptions([{ text: "", count: 0 }, { text: "", count: 0 }]); // reset for new poll
    }
  }, [poll, form]);

  const handleAddOption = () => setOptions([...options, { text: "", count: 0 }]);
  const handleRemoveOption = (index) => {
    const newOptions = [...options];
    newOptions.splice(index, 1);
    setOptions(newOptions);
  };

const onFinish = async (values) => {
  const token = localStorage.getItem("token"); // get token from storage
  const newPoll = {
    title: values.title,
    description: values.description,
    options: options
      .filter(o => o.text.trim() !== "")
      .map(o => ({ text: o.text, count: 0 }))
  };

  try {
    const url = poll ? `${API_URL}/polls/${poll._id}` : `${API_URL}/polls`;
    const method = poll ? "PATCH" : "POST";

    await fetch(url, {
      method,
      headers: { 
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}` // <-- include token here
      },
      body: JSON.stringify(newPoll),
    });

    message.success(poll ? "Poll updated" : "Poll created");

    if (!poll) {
      form.resetFields();
      setOptions([{ text: "", count: 0 }, { text: "", count: 0 }]);
    }

    refresh();
    close();
  } catch (err) {
    console.error(err);
    message.error("Error saving poll");
  }
};


  return (
    <Form form={form} onFinish={onFinish} layout="vertical">
      <Form.Item name="title" label="Poll Title" rules={[{ required: true }]}>
        <Input placeholder="Enter title" />
      </Form.Item>

      <Form.Item name="description" label="Description" rules={[{ required: true }]}>
        <Input.TextArea rows={3} placeholder="Add description about poll" />
      </Form.Item>

      <div>
        <strong>Options:</strong>
        {options.map((opt, index) => (
          <Space key={index} style={{ display: "flex", marginBottom: 8 }}>
            <Input
              value={opt.text}
              onChange={(e) => {
                const newOpts = [...options];
                newOpts[index].text = e.target.value;
                setOptions(newOpts);
              }}
              placeholder={`Option ${index + 1}`}
            />
            {options.length > 1 && (
              <Button danger onClick={() => handleRemoveOption(index)}>
                Remove
              </Button>
            )}
          </Space>
        ))}
        <Button type="dashed" onClick={handleAddOption} block>
          + Add Option
        </Button>
      </div>

      <Button type="primary" htmlType="submit" style={{ marginTop: 16 }}>
        {poll ? "Update Poll" : "Create Poll"}
      </Button>
    </Form>
  );
}
