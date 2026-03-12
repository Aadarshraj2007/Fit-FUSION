import { useEffect, useState } from "react";
import { Trash2, Plus } from "lucide-react";
import api from "../api";

interface Tip {
  id: number;
  content: string;
  userId: string;
  createdAt: string;
  user: { id: string; name: string | null };
}

interface User {
  id: string;
  name: string | null;
  role?: string;
}

export default function Tips() {
  const [tips, setTips] = useState<Tip[]>([]);
  const [newTip, setNewTip] = useState("");
  const [tipToDelete, setTipToDelete] = useState<number | null>(null);

  const loggedInUser: User | null = JSON.parse(localStorage.getItem("user") || "null");
  const isAdmin = loggedInUser?.role === "admin";

  const fetchTips = async () => {
    try {
      const res = await api.get("/tips");
      setTips(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const addTip = async () => {
    if (!newTip.trim()) return;
    try {
      await api.post("/tips", { content: newTip });
      setNewTip("");
      fetchTips();
    } catch (err) {
      console.error(err);
      alert("Failed to add tip");
    }
  };

  const deleteTip = async () => {
    if (!tipToDelete) return;
    try {
      await api.delete(`/tips/${tipToDelete}`);
      setTipToDelete(null);
      fetchTips();
    } catch (err) {
      console.error(err);
      alert("Failed to delete tip");
    }
  };

  useEffect(() => {
    fetchTips();
  }, []);

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-[#1e1e1e] via-[#121212] to-black text-white">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-extrabold mb-8 text-center bg-clip-text bg-gradient-to-r from-[#00E5FF] to-[#FF6D00]">
          Expert Tips
        </h2>

        {/* Add Tip Section (Admin only) */}
        {isAdmin && (
          <div className="bg-[#212121]/80 backdrop-blur-lg rounded-2xl p-6 mb-8 border border-[#333] shadow-xl">
            <h3 className="text-2xl font-semibold mb-4">Add New Tip</h3>
            <div className="flex gap-3">
              <input
                className="border border-[#333] p-3 rounded-2xl flex-1 bg-[#1e1e1e]/80 text-white placeholder-gray-400 focus:ring-2 focus:ring-[#FF6D00] outline-none"
                placeholder="Tip content"
                value={newTip}
                onChange={(e) => setNewTip(e.target.value)}
              />
              <button
                onClick={addTip}
                className="bg-[#FF6D00] hover:bg-orange-600 text-white px-6 py-3 rounded-2xl font-semibold shadow-md transition flex items-center gap-2"
              >
                <Plus size={16} /> Add
              </button>
            </div>
          </div>
        )}

        {/* Tips List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {tips.map((tip) => (
            <div
              key={tip.id}
              className="bg-[#212121]/80 backdrop-blur-lg p-6 rounded-2xl shadow-xl hover:shadow-2xl transition-all border border-[#333] relative"
            >
              <p className="text-gray-100 mb-2 whitespace-pre-wrap text-xl">{tip.content}</p>
              <p className="text-gray-500 text-sm mb-4">
                By: {tip.user.name || "Unknown"} • {new Date(tip.createdAt).toLocaleDateString()}
              </p>

              {/* Delete button (Admin or Owner) */}
              {(isAdmin || loggedInUser?.id === tip.userId) && (
                <button
                  onClick={() => setTipToDelete(tip.id)}
                  className="absolute top-5 right-5 bg-gray-500 hover:bg-gray-600 text-white px-3 py-1 rounded-xl shadow-sm flex items-center gap-1 font-medium transition"
                >
                  <Trash2 size={16} /> Delete
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Delete Modal */}
      {tipToDelete && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-[#212121] p-6 rounded-2xl shadow-lg max-w-sm w-full">
            <h3 className="text-xl font-bold mb-4 text-white">Delete Tip</h3>
            <p className="text-gray-300 mb-6">
              Are you sure you want to delete this tip? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setTipToDelete(null)}
                className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-2xl shadow-md transition"
              >
                Cancel
              </button>
              <button
                onClick={deleteTip}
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