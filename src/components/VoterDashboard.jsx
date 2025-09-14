import { useEffect, useState } from "react";
import { Card, Button, Progress, Space, message } from "antd";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

const VoterDashboard = ({ user }) => {
  const [polls, setPolls] = useState([]);
  const [voted, setVoted] = useState({});
  const [loadingVote, setLoadingVote] = useState({});

  const token = localStorage.getItem("token"); // JWT token

  const fetchPollsAndVotes = async () => {
    try {
      const pollsRes = await axios.get(`${API_URL}/polls`);
      const votesRes = await axios.get(`${API_URL}/votes`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setPolls(pollsRes.data);

      // Mark polls the user already voted on
      const userVotedPolls = {};
      votesRes.data.forEach((v) => {
        if (v.citizenship === user.citizenship) {
          userVotedPolls[v.poll] = true;
        }
      });
      setVoted(userVotedPolls);
    } catch (err) {
      console.error("Error fetching polls or votes:", err);
      message.error("Failed to fetch polls or votes");
    }
  };

  useEffect(() => {
    if (token) fetchPollsAndVotes();
  }, [token]);


const handleVote = async (pollId, optionText) => {
  if (voted[pollId] || loadingVote[pollId]) return;
  setLoadingVote({ ...loadingVote, [pollId]: true });

  try {
    const token = localStorage.getItem("token"); // get JWT

    await axios.post(
      `${API_URL}/polls/vote/${pollId}`,
      { option: optionText }, // only send option
      {
        headers: {
          Authorization: `Bearer ${token}`, // send token
        },
      }
    );

    message.success("Vote recorded!");
    setVoted({ ...voted, [pollId]: true });
  } catch (error) {
    if (error.response?.data?.message === "You have already voted") {
      message.warning("You have already voted in this poll!");
      setVoted({ ...voted, [pollId]: true });
    } else if (error.response?.data?.message === "Invalid option") {
      message.error("Option not found. Please refresh.");
    } else {
      message.error("Error submitting vote");
    }
  } finally {
    setLoadingVote({ ...loadingVote, [pollId]: false });
    fetchPollsAndVotes();
  }
};


  return (
    <div style={{ padding: 20 }}>
      {polls.map((poll) => {
        const totalVotes = poll.options.reduce((sum, o) => sum + o.count, 0);

        return (
          <Card key={poll._id} style={{ marginBottom: 20, maxWidth: 600, margin: "0 auto" }}>
            <p><strong>Title:</strong> {poll.title}</p>
            <p><strong>Description:</strong> {poll.description}</p>

            <Space direction="vertical" style={{ width: "100%" }}>
              {poll.options.map((opt, idx) => {
                const percent = totalVotes ? Math.round((opt.count / totalVotes) * 100) : 0;

                return (
                  <div
                    key={idx}
                    style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: 10 }}
                  >
                    <Button
                      type="primary"
                      disabled={voted[poll._id]}
                      loading={loadingVote[poll._id]}
                      onClick={() => handleVote(poll._id, opt.text)}
                    >
                      {voted[poll._id] ? "Voted" : "Vote"}
                    </Button>
                    <div style={{ flex: 1 }}>
                      <Progress
                        percent={percent}
                        showInfo
                        strokeColor={{ "0%": "#108ee9", "100%": "#87d068" }}
                        format={() => `${percent}% (${opt.count})`}
                      />
                      <p style={{ margin: 0 }}>{opt.text}</p>
                    </div>
                  </div>
                );
              })}
            </Space>
          </Card>
        );
      })}
    </div>
  );
};

export default VoterDashboard;
