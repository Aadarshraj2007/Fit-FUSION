import { useEffect, useState } from "react";
import api from "../api";

interface Challenge {
  id: string;
  title: string;
  description: string;
  participants?: { userId: string; completed: boolean }[];
}

interface User {
  id: string;
  email: string;
  name: string;
  role?: string;
}

export default function Challenges() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [joinedChallenges, setJoinedChallenges] = useState<string[]>([]);
  const [completedChallenges, setCompletedChallenges] = useState<string[]>([]);
  const [challengeToDelete, setChallengeToDelete] = useState<string | null>(null); // Modal

  const loggedInUser: User | null = JSON.parse(localStorage.getItem("user") || "null");
  const isAdmin = loggedInUser?.role === "admin";

  const fetchChallenges = async () => {
    try {
      const res = await api.get("/challenges");
      setChallenges(res.data);

      const joined: string[] = [];
      const completed: string[] = [];

      res.data.forEach((c: Challenge) => {
        const participant = c.participants?.find((p) => p.userId === loggedInUser?.id);
        if (participant) {
          joined.push(c.id);
          if (participant.completed) completed.push(c.id);
        }
      });

      setJoinedChallenges(joined);
      setCompletedChallenges(completed);
    } catch (err) {
      console.error(err);
    }
  };

  const saveChallenge = async () => {
    if (!isAdmin) return alert("Only admin can add or edit challenges");
    try {
      if (editingId) {
        await api.put(`/challenges/${editingId}`, { title, description });
        setEditingId(null);
      } else {
        await api.post("/challenges", { title, description });
      }
      setTitle("");
      setDescription("");
      fetchChallenges();
    } catch (err) {
      alert("Action failed");
    }
  };

  const confirmDeleteChallenge = async () => {
    if (!challengeToDelete) return;
    try {
      await api.delete(`/challenges/${challengeToDelete}`);
      setChallengeToDelete(null);
      fetchChallenges();
    } catch (err) {
      alert("Action failed");
    }
  };

  const editChallenge = (c: Challenge) => {
    setEditingId(c.id);
    setTitle(c.title);
    setDescription(c.description);
  };

  const joinChallenge = async (id: string) => {
    try {
      await api.post(`/challenges/${id}/join`);
      setJoinedChallenges([...joinedChallenges, id]);
    } catch (err) {
      console.error(err);
    }
  };

  const completeChallenge = async (id: string) => {
    if (!joinedChallenges.includes(id)) return;
    try {
      await api.post(`/challenges/${id}/complete`);
      setCompletedChallenges([...completedChallenges, id]);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchChallenges();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1e1e1e] via-[#121212] to-black text-white p-6">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-extrabold mb-8 text-center bg-clip-text bg-gradient-to-r from-[#00E5FF] to-[#FF6D00]">
          Challenges
        </h2>

        {/* Admin Add/Edit Section */}
        {isAdmin && (
          <div className="bg-[#212121]/80 backdrop-blur-lg rounded-2xl p-6 mb-8 border border-[#333] shadow-xl">
            <h3 className="text-2xl font-semibold mb-4">
              {editingId ? "Edit Challenge" : "Add New Challenge"}
            </h3>
            <div className="flex flex-col md:flex-row gap-3">
              <input
                className="border border-[#333] p-3 rounded-2xl flex-1 bg-[#1e1e1e]/80 text-white placeholder-gray-400 focus:ring-2 focus:ring-[#FF6D00] outline-none"
                placeholder="Challenge title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <input
                className="border border-[#333] p-3 rounded-2xl flex-1 bg-[#1e1e1e]/80 text-white placeholder-gray-400 focus:ring-2 focus:ring-[#FF6D00] outline-none"
                placeholder="Challenge description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <button
                onClick={saveChallenge}
                className="bg-[#FF6D00] hover:bg-orange-600 text-white px-6 py-3 rounded-2xl font-semibold shadow-md transition"
              >
                {editingId ? "Update" : "Add"}
              </button>
            </div>
          </div>
        )}

        {/* Challenges List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {challenges.map((c) => (
            <div
              key={c.id}
              className={`bg-[#212121]/80 backdrop-blur-lg p-6 rounded-2xl shadow-xl hover:shadow-2xl hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(0,229,255,0.4)] transition-all border border-[#333] relative ${
                completedChallenges.includes(c.id) ? "opacity-80" : ""
              }`}
            >
              <h4 className="text-xl font-bold text-[#00E5FF] mb-2">{c.title}</h4>
              <p className="text-gray-100 mb-4">{c.description}</p>

              {/* Join/Complete Actions */}
              <div className="flex gap-2 flex-wrap">
                {!joinedChallenges.includes(c.id) && (
                  <button
                    onClick={() => joinChallenge(c.id)}
                    className="bg-[#FF6D00] text-white px-4 py-2 rounded-2xl hover:bg-orange-600 shadow-md font-medium transition"
                  >
                    Join Challenge
                  </button>
                )}
                {joinedChallenges.includes(c.id) && !completedChallenges.includes(c.id) && (
                  <button
                    onClick={() => completeChallenge(c.id)}
                    className="bg-[#00C853] text-white px-4 py-2 rounded-2xl hover:bg-green-700 shadow-md font-medium transition"
                  >
                    Complete Challenge
                  </button>
                )}
                {completedChallenges.includes(c.id) && (
                  <span className="text-[#00C853] font-semibold flex items-center gap-1">
                    ✅ Completed
                  </span>
                )}
              </div>

              {/* Admin Actions */}
              {isAdmin && (
                <div className="absolute top-5 right-5 flex gap-2">
                  <button
                    onClick={() => editChallenge(c)}
                    className="bg-yellow-500 text-black px-3 py-1 rounded-xl hover:bg-yellow-600 shadow-sm font-medium transition"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setChallengeToDelete(c.id)}
                    className="bg-gray-500 text-white px-3 py-1 rounded-xl hover:bg-gray-600 shadow-sm font-medium transition"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Delete Challenge Modal */}
      {challengeToDelete && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-[#212121] p-6 rounded-2xl shadow-lg max-w-sm w-full">
            <h3 className="text-xl font-bold mb-4 text-white">Delete Challenge</h3>
            <p className="text-gray-300 mb-6">
              Are you sure you want to delete this challenge? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setChallengeToDelete(null)}
                className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-2xl shadow-md transition"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteChallenge}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-2xl shadow-md transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}