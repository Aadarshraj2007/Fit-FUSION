import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Dumbbell, ChevronDown, ChevronUp } from "lucide-react";
import api from "../api";

type Exercise = { name: string; sets: number; reps: string; details?: string };
type DayPlan = { day: string; exercises: Exercise[] };
type WeekPlan = { week: number; days: DayPlan[] };

type Plan = { id: string; title: string };

export default function AiSuggestions() {
  const [goal, setGoal] = useState("");
  const [prefs, setPrefs] = useState("");
  const [plan, setPlan] = useState<WeekPlan[]>(() => {
    const saved = localStorage.getItem("aiPlan");
    return saved ? JSON.parse(saved) : [];
  });
  const [plans, setPlans] = useState<Plan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [expandedWeek, setExpandedWeek] = useState<number | null>(null);
  const [expandedDay, setExpandedDay] = useState<{ [key: string]: boolean }>({});
  const [selected, setSelected] = useState<{ [key: string]: boolean }>({});
  const [saving, setSaving] = useState(false);

  // Persist only AI-generated plan in localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("aiPlan", JSON.stringify(plan));
  }, [plan]);

  // Fetch user's plans
  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await api.get("/plans", { headers: { Authorization: `Bearer ${token}` } });
        setPlans(res.data);
      } catch (err) {
        console.error("Failed to fetch plans", err);
      }
    };
    fetchPlans();
  }, []);

  // Get AI-generated workouts
  const getSuggestions = async () => {
    if (!goal.trim()) return;
    setLoading(true);
    setPlan([]);
    setSelected({});
    try {
      const token = localStorage.getItem("token");
      const res = await api.post(
        "/ai/workout",
        { goal, preferences: prefs },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setPlan(res.data.plan.weeks || []);
    } catch (err) {
      console.error("Failed to generate AI plan:", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = (weekIdx: number, dayIdx: number, exName: string) => {
    const key = `${weekIdx}-${dayIdx}-${exName}`;
    setSelected((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Save selected workouts under chosen plan (database)
  const saveSelected = async () => {
    if (!selectedPlan) return alert("Select a plan to save exercises");

    const toSave: any[] = [];
    plan.forEach((week, i) => {
      week.days.forEach((day, j) => {
        day.exercises.forEach((ex) => {
          const key = `${i}-${j}-${ex.name}`;
          if (selected[key]) {
            toSave.push({
              name: ex.name,
              sets: ex.sets,
              reps: String(ex.reps),
              details: ex.details || "",
              week: week.week,
              day: day.day,
            });
          }
        });
      });
    });

    if (!toSave.length) return alert("Select at least one exercise to save");

    setSaving(true);
    try {
      await Promise.all(
        toSave.map((ex) =>
          api.post(`/plans/${selectedPlan}/workouts`, ex, {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
          })
        )
      );
      alert("Selected exercises saved to plan successfully!");
      setSelected({});
    } catch (err) {
      console.error("Failed to save exercises:", err);
      alert("Failed to save exercises");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1e1e1e] via-[#121212] to-black p-6 text-white">
      <h2 className="text-4xl md:text-5xl font-extrabold mb-6 text-center bg-clip-text bg-gradient-to-r from-[#00E5FF] to-[#FF6D00] drop-shadow-lg">
        💪 AI Workout Planner
      </h2>

      {/* Input Section */}
      <div className="flex flex-col md:flex-row gap-3 mb-8 justify-center items-center">
        <input
          className="flex-1 bg-[#212121]/80 text-white border border-[#333] p-3 rounded-2xl focus:ring-2 focus:ring-[#00E5FF] outline-none shadow-lg"
          placeholder="Goal (e.g. strength, fat loss)"
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
        />
        <input
          className="flex-1 bg-[#212121]/80 text-white border border-[#333] p-3 rounded-2xl focus:ring-2 focus:ring-[#00E5FF] outline-none shadow-lg"
          placeholder="Preferences (e.g. yoga, HIIT)"
          value={prefs}
          onChange={(e) => setPrefs(e.target.value)}
        />
        <select
          value={selectedPlan}
          onChange={(e) => setSelectedPlan(e.target.value)}
          className="bg-[#212121]/80 text-white border border-[#333] p-3 rounded-2xl shadow-lg"
        >
          <option value="">Select Plan</option>
          {plans.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
        <button
          onClick={getSuggestions}
          disabled={loading}
          className={`${
            loading ? "bg-[#00E5FF]/60" : "bg-[#00E5FF] hover:bg-[#00B8FF]"
          } text-black px-6 py-3 rounded-2xl font-semibold shadow-md transform transition-all hover:scale-105`}
        >
          {loading ? "Generating..." : "Get Plan"}
        </button>
      </div>

      {/* Placeholder */}
      {!loading && plan.length === 0 && (
        <div className="text-center mt-16">
          <motion.div
            className="inline-block bg-[#212121]/80 p-6 rounded-2xl shadow-xl"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <Dumbbell className="mx-auto text-[#00E5FF]" size={48} />
            <p className="mt-4 text-gray-300 text-lg">
              Enter your goal and preferences, then click "Get Plan" to generate your personalized workout plan!
            </p>
          </motion.div>
        </div>
      )}

      {/* Skeleton Loader */}
      {loading && (
        <div className="space-y-4 mt-8">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse bg-[#212121]/80 h-28 rounded-2xl shadow-lg"></div>
          ))}
        </div>
      )}

      {/* Workout Plan */}
      {plan.length > 0 && (
        <div className="space-y-6 mt-4">
          {plan.map((week, i) => (
            <motion.div
              key={i}
              className="bg-[#212121]/80 p-5 rounded-2xl shadow-xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              {/* Week Header */}
              <div
                className="flex justify-between items-center cursor-pointer"
                onClick={() => setExpandedWeek(expandedWeek === i ? null : i)}
              >
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Dumbbell /> Week {week.week}
                </h3>
                {expandedWeek === i ? <ChevronUp /> : <ChevronDown />}
              </div>

              {/* Days */}
              {expandedWeek === i && (
                <div className="mt-4 space-y-3">
                  {week.days.map((day, j) => {
                    const key = `${i}-${j}`;
                    return (
                      <motion.div
                        key={key}
                        className="bg-[#1e1e1e]/80 p-4 rounded-2xl shadow-md hover:shadow-xl transition"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <div
                          className="flex justify-between items-center cursor-pointer"
                          onClick={() =>
                            setExpandedDay((prev) => ({ ...prev, [key]: !prev[key] }))
                          }
                        >
                          <h4 className="font-semibold text-[#FF6D00]">{day.day}</h4>
                          {expandedDay[key] ? <ChevronUp /> : <ChevronDown />}
                        </div>

                        {expandedDay[key] && (
                          <ul className="mt-2 grid md:grid-cols-2 gap-3">
                            {day.exercises.map((ex, k) => {
                              const exKey = `${i}-${j}-${ex.name}`;
                              return (
                                <li
                                  key={k}
                                  className={`flex flex-col bg-[#212121]/90 p-3 rounded-xl shadow-md hover:shadow-lg transition ${
                                    selected[exKey] ? "ring-2 ring-[#00E5FF]" : ""
                                  }`}
                                >
                                  <div className="flex justify-between items-center">
                                    <span className="font-medium text-white">{ex.name}</span>
                                    <button
                                      onClick={() => toggleSelect(i, j, ex.name)}
                                      className={`px-3 py-1 rounded-xl font-medium text-white ${
                                        selected[exKey]
                                          ? "bg-[#00C853] hover:bg-green-700"
                                          : "bg-[#FF6D00] hover:bg-orange-600"
                                      }`}
                                    >
                                      {selected[exKey] ? "Selected" : "Select"}
                                    </button>
                                  </div>
                                  <span className="text-gray-300 text-sm mt-1">
                                    {ex.sets ?? 3} sets × {ex.reps ?? 10} reps
                                    {ex.details && ` • ${ex.details}`}
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          ))}

          {/* Save Selected Button */}
          <div className="text-center mt-6">
            <button
              onClick={saveSelected}
              disabled={saving || !selectedPlan}
              className="bg-[#00E5FF] hover:bg-[#00B8FF] text-black px-6 py-3 rounded-2xl font-bold shadow-md"
            >
              {saving ? "Saving..." : "Save Selected Exercises"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}