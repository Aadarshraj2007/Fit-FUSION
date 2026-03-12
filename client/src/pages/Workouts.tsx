import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Dumbbell, Edit2, Trash2, Play } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../api";

type Workout = {
  id: string;
  name: string;
  details?: string;
  week?: number;
  day?: string;
  sets?: number;
  reps?: number;
  createdAt: string;
};

type Plan = {
  id: string;
  title: string;
  workouts: Workout[];
};

export default function Workouts() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editedName, setEditedName] = useState("");
  const [editedDetails, setEditedDetails] = useState("");
  const [workoutToDelete, setWorkoutToDelete] = useState<string | null>(null);
  const navigate = useNavigate();

  const fetchPlans = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await api.get("/plans?includeWorkouts=true", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPlans(res.data);
    } catch (err) {
      console.error("Failed to fetch plans", err);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const toggleEdit = (w: Workout) => {
    setEditingId(w.id);
    setEditedName(w.name);
    setEditedDetails(w.details || "");
  };

  const saveEdit = async () => {
    if (!editingId) return;
    try {
      const token = localStorage.getItem("token");
      await api.put(
        `/workouts/${editingId}`,
        { name: editedName, details: editedDetails },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setEditingId(null);
      fetchPlans();
    } catch (err) {
      console.error("Failed to update workout", err);
    }
  };

  const confirmDeleteWorkout = async () => {
    if (!workoutToDelete) return;
    try {
      const token = localStorage.getItem("token");
      await api.delete(`/workouts/${workoutToDelete}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setWorkoutToDelete(null);
      fetchPlans();
    } catch (err) {
      console.error("Failed to delete workout", err);
      alert("Failed to delete workout ❌");
    }
  };

  // Helper to sort workouts by week ascending, then day ascending
  const sortWorkouts = (workouts: Workout[]) =>
    [...workouts].sort((a, b) => {
      const weekA = a.week ?? 0;
      const weekB = b.week ?? 0;
      if (weekA !== weekB) return weekA - weekB;

      const dayA = a.day?.replace(/\D/g, "") ? parseInt(a.day!.replace(/\D/g, "")) : 0;
      const dayB = b.day?.replace(/\D/g, "") ? parseInt(b.day!.replace(/\D/g, "")) : 0;
      return dayA - dayB;
    });

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-[#1e1e1e] via-[#121212] to-black text-white">
      <div className="max-w-6xl mx-auto">
        <motion.h2
          className="text-4xl md:text-5xl font-extrabold mb-10 text-center bg-clip-text bg-gradient-to-r from-[#00E5FF] to-[#FF6D00] flex items-center justify-center gap-3"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Dumbbell size={36} /> My Workouts
        </motion.h2>

        {plans.length === 0 && (
          <div className="text-center mt-20 text-gray-400 text-lg">
            You have no plans or workouts yet.
          </div>
        )}

        {plans.map((plan) => (
          <div key={plan.id} className="mb-10">
            {/* Plan Name */}
            <div className="bg-[#212121]/90 backdrop-blur-lg p-6 rounded-2xl shadow-xl border border-[#333] mb-6">
              <h3 className="text-2xl font-bold text-[#00E5FF] mb-4">{plan.title}</h3>

              {plan.workouts.length === 0 ? (
                <p className="text-gray-400 italic">No workouts in this plan yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {sortWorkouts(plan.workouts).map((w) => (
                    <motion.div
                      key={w.id}
                      whileHover={{ scale: 1.02 }}
                      className="bg-[#1e1e1e]/80 p-4 rounded-2xl shadow-md border border-[#333] flex flex-col justify-between"
                    >
                      <div>
                        <p className="text-sm uppercase font-bold text-black bg-[#facc15] px-3 py-1 rounded-full inline-block mb-2">
                          Week {w.week ?? 0} • {w.day?.includes("Day") ? w.day : `Day ${w.day ?? 1}`}
                        </p>

                        {editingId === w.id ? (
                          <div className="flex flex-col gap-3">
                            <input
                              className="border border-gray-600 p-2 rounded-md bg-[#333] text-white placeholder-gray-400 focus:ring-2 focus:ring-[#00E5FF] outline-none"
                              value={editedName}
                              onChange={(e) => setEditedName(e.target.value)}
                              placeholder="Workout Name"
                            />
                            <textarea
                              className="border border-gray-600 p-2 rounded-md bg-[#333] text-white placeholder-gray-400 focus:ring-2 focus:ring-[#00E5FF] outline-none"
                              value={editedDetails}
                              onChange={(e) => setEditedDetails(e.target.value)}
                              placeholder="Details, sets, reps, etc."
                            />
                            <div className="flex gap-2 justify-end mt-2">
                              <button
                                onClick={saveEdit}
                                className="bg-[#00C853] hover:bg-green-700 text-white px-4 py-2 rounded-xl font-semibold flex items-center gap-1"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => setEditingId(null)}
                                className="bg-[#FF6D00] hover:bg-orange-700 text-white px-4 py-2 rounded-xl font-semibold flex items-center gap-1"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div>
                            <h4 className="font-bold text-lg text-[#00E5FF] mb-1">{w.name}</h4>
                            <div className="text-gray-300 text-sm space-y-1 min-h-[80px]">
                              {w.sets !== undefined && <p>Sets: {w.sets}</p>}
                              {w.reps !== undefined && <p>Reps: {w.reps}</p>}
                              {w.details && <p className="whitespace-pre-wrap">{w.details}</p>}
                              <p className="text-gray-500 text-xs">
                                Created: {new Date(w.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2 mt-3 justify-center">
                        <button
                          onClick={() => toggleEdit(w)}
                          className="bg-[#FFEB3B] hover:bg-yellow-500 text-black px-3 py-1 rounded-xl flex items-center gap-1 font-medium"
                        >
                          <Edit2 size={16} /> Edit
                        </button>
                        <button
                          onClick={() => setWorkoutToDelete(w.id)}
                          className="bg-[#E53935] hover:bg-red-700 text-white px-3 py-1 rounded-xl flex items-center gap-1 font-medium"
                        >
                          <Trash2 size={16} /> Delete
                        </button>
                        <button
                          onClick={() => navigate(`/videos/${encodeURIComponent(w.name)}`)}
                          className="bg-[#00E5FF] hover:bg-[#00B8D4] text-black px-3 py-1 rounded-xl flex items-center gap-1 font-medium"
                        >
                          <Play size={16} /> Watch Videos
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Delete Workout Modal */}
        {workoutToDelete && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
            <div className="bg-[#212121] p-6 rounded-2xl shadow-lg max-w-sm w-full">
              <h3 className="text-xl font-bold mb-4 text-white">Delete Workout</h3>
              <p className="text-gray-300 mb-6">
                Are you sure you want to delete this workout? This action cannot be undone.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setWorkoutToDelete(null)}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-2xl shadow-md transition"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDeleteWorkout}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-2xl shadow-md transition"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}