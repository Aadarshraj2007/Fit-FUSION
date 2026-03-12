import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Edit2, Trash2 } from "lucide-react";
import api from "../api";

interface Thread {
  id: string;
  title: string;
  userId: string;
  user: { id: string; name: string; email: string };
  createdAt: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  role?: string;
}

export default function Threads() {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [title, setTitle] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editedTitle, setEditedTitle] = useState("");
  const [threadToDelete, setThreadToDelete] = useState<string | null>(null);

  const loggedInUser: User | null = JSON.parse(localStorage.getItem("user") || "null");
  const isAdmin = loggedInUser?.role === "admin";

  const fetchThreads = async () => {
    try {
      const res = await api.get("/community/threads");
      setThreads(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const addThread = async () => {
    if (!title.trim()) return;
    try {
      await api.post("/community/threads", { title });
      setTitle("");
      fetchThreads();
    } catch (err) {
      console.error("Failed to add thread", err);
    }
  };

  const saveEdit = async () => {
    if (!editingId) return;
    try {
      await api.put(`/community/threads/${editingId}`, { title: editedTitle });
      setEditingId(null);
      fetchThreads();
    } catch (err) {
      console.error("Failed to update thread", err);
    }
  };

  const confirmDeleteThread = async () => {
    if (!threadToDelete) return;
    try {
      await api.delete(`/community/threads/${threadToDelete}`);
      setThreadToDelete(null);
      fetchThreads();
    } catch (err) {
      console.error("Failed to delete thread", err);
      alert("Failed to delete thread ❌");
    }
  };

  const canEditOrDelete = (thread: Thread) =>
    loggedInUser && (thread.userId === loggedInUser.id || isAdmin);

  useEffect(() => {
    fetchThreads();
  }, []);

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-[#1e1e1e] via-[#121212] to-black text-white">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-extrabold mb-8 text-center bg-clip-text bg-gradient-to-r from-[#00E5FF] to-[#FF6D00]">
          Community Threads
        </h2>

        {/* Add Thread */}
        <div className="bg-[#212121]/80 backdrop-blur-lg rounded-2xl p-6 mb-8 border border-[#333] shadow-xl flex gap-3">
          <input
            className="border border-[#333] p-3 rounded-2xl flex-1 bg-[#1e1e1e]/80 text-white placeholder-gray-400 focus:ring-2 focus:ring-[#FF6D00] outline-none"
            placeholder="Thread title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <button
            onClick={addThread}
            className="bg-[#FF6D00] hover:bg-orange-600 text-white px-6 py-3 rounded-2xl font-semibold shadow-md transition"
          >
            Post
          </button>
        </div>

        {/* Threads List */}
        <div className="grid grid-cols-1 gap-6">
          {threads.map((thread) => (
            <motion.div
              key={thread.id}
              whileHover={{ scale: 1.02 }}
              className="bg-[#212121]/80 backdrop-blur-lg p-6 rounded-2xl shadow-xl hover:shadow-2xl transition-all border border-[#333] relative"
            >
              {editingId === thread.id ? (
                <div className="flex flex-col gap-3">
                  <input
                    className="border border-gray-600 p-2 rounded-md bg-[#333] text-white placeholder-gray-400 focus:ring-2 focus:ring-[#00E5FF] outline-none"
                    value={editedTitle}
                    onChange={(e) => setEditedTitle(e.target.value)}
                  />
                  <div className="flex gap-2 justify-end mt-2">
                    <button
                      onClick={saveEdit}
                      className="bg-[#00C853] hover:bg-green-700 text-white px-4 py-2 rounded-xl font-semibold"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="bg-[#FF6D00] hover:bg-orange-700 text-white px-4 py-2 rounded-xl font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h3 className="text-xl font-bold text-[#00E5FF] mb-2">{thread.title}</h3>
                  <p className="text-gray-400 text-sm mb-2">
                    Posted by {thread.user.name || "Anonymous"} on{" "}
                    {new Date(thread.createdAt).toLocaleDateString()}
                  </p>

                  {/* Admin / Creator Actions */}
                  {canEditOrDelete(thread) && (
                    <div className="absolute top-5 right-5 flex gap-2">
                      <button
                        onClick={() => {
                          setEditingId(thread.id);
                          setEditedTitle(thread.title);
                        }}
                        className="bg-yellow-500 text-black px-3 py-1 rounded-xl hover:bg-yellow-600 shadow-sm font-medium"
                      >
                        <Edit2 size={16} /> Edit
                      </button>
                      <button
                        onClick={() => setThreadToDelete(thread.id)}
                        className="bg-gray-500 text-white px-3 py-1 rounded-xl hover:bg-gray-600 shadow-sm font-medium"
                      >
                        <Trash2 size={16} /> Delete
                      </button>
                    </div>
                  )}
                </>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Delete Thread Modal */}
      {threadToDelete && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-[#212121] p-6 rounded-2xl shadow-lg max-w-sm w-full">
            <h3 className="text-xl font-bold mb-4 text-white">Delete Thread</h3>
            <p className="text-gray-300 mb-6">
              Are you sure you want to delete this thread? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setThreadToDelete(null)}
                className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-2xl"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteThread}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-2xl"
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