import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Apple,
  UtensilsCrossed,
  ChevronDown,
  ChevronUp,
  CheckSquare,
  Square,
} from "lucide-react";
import api from "../api";

type Meal = { meal: string; items: string[]; calories: number };
type Plan = { id: string; title: string };

export default function Diet() {
  const [goal, setGoal] = useState("");
  const [prefs, setPrefs] = useState("");
  const [calories, setCalories] = useState("");
  const [plan, setPlan] = useState<{ meals: Meal[]; totalCalories: number } | null>(() => {
    const saved = localStorage.getItem("aiDietPlan");
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);
  const [expandedMeal, setExpandedMeal] = useState<{ [key: string]: boolean }>({});
  const [selectedMeals, setSelectedMeals] = useState<Meal[]>([]);
  const [saving, setSaving] = useState(false);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState("");

  // Persist only AI-generated diet plan
  useEffect(() => {
    if (plan) {
      localStorage.setItem("aiDietPlan", JSON.stringify(plan));
    }
  }, [plan]);

  const fetchPlans = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await api.get("/plans?includeDiets=true", {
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

  const getDiet = async () => {
    if (!goal.trim()) return;
    setLoading(true);
    setPlan(null);
    setSelectedMeals([]);
    try {
      const token = localStorage.getItem("token");
      const res = await api.post(
        "/ai/diet",
        { goal, preferences: prefs || "", calories: calories ? parseInt(calories) : undefined },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const generatedPlan = {
        meals: Array.isArray(res.data.plan.meals) ? res.data.plan.meals : [],
        totalCalories: res.data.plan.totalCalories || 0,
      };
      setPlan(generatedPlan);
    } catch (err) {
      console.error(err);
      alert("Failed to generate diet ❌");
    } finally {
      setLoading(false);
    }
  };

  const toggleMeal = (meal: Meal) => {
    setSelectedMeals((prev) => {
      const exists = prev.find((m) => m.meal === meal.meal);
      if (exists) return prev.filter((m) => m.meal !== meal.meal);
      return [...prev, meal];
    });
  };

  const saveDiet = async () => {
    if (!selectedMeals.length) return alert("Select at least one meal to save");
    if (!selectedPlanId) return alert("Please select a plan to save the diet");

    setSaving(true);
    try {
      const token = localStorage.getItem("token");
      const mealsToSend = selectedMeals.map((m) => ({
        meal: m.meal || "",
        items: Array.isArray(m.items) ? m.items : [],
        calories: typeof m.calories === "number" ? m.calories : null,
      }));

      await api.post(
        `/diet/${selectedPlanId}`,
        { goal: goal || "", preferences: prefs || null, calories: calories ? parseInt(calories) : null, meals: mealsToSend },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("Diet saved successfully ✅");
      setSelectedMeals([]);
      //setPlan(null);
      setGoal("");
      setPrefs("");
      setCalories("");
      setSelectedPlanId("");
      fetchPlans();
    } catch (error) {
      console.error("Save diet error:", (error as any).response?.data || (error as any).message);
      alert("Failed to save diet ❌");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-[#1e1e1e] via-[#121212] to-black text-white">
      <h2 className="text-4xl md:text-5xl font-extrabold mb-6 text-center bg-clip-text bg-gradient-to-r from-[#00E5FF] to-[#FF6D00]">
        🥗 AI Diet Planner
      </h2>

      {/* Input Section */}
      <div className="flex flex-col md:flex-row gap-3 mb-6 justify-center items-center">
        <input
          className="flex-1 border border-[#333] p-3 rounded-2xl bg-[#212121]/80 text-white shadow-sm focus:ring-2 focus:ring-[#00E5FF] outline-none"
          placeholder="Goal (e.g. fat loss, muscle gain)"
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
        />
        <input
          className="flex-1 border border-[#333] p-3 rounded-2xl bg-[#212121]/80 text-white shadow-sm focus:ring-2 focus:ring-[#FF6D00] outline-none"
          placeholder="Preferences (e.g. vegetarian, keto)"
          value={prefs}
          onChange={(e) => setPrefs(e.target.value)}
        />
        <input
          className="w-40 border border-[#333] p-3 rounded-2xl bg-[#212121]/80 text-white shadow-sm focus:ring-2 focus:ring-[#00E5FF] outline-none"
          type="number"
          placeholder="Calories"
          value={calories}
          onChange={(e) => setCalories(e.target.value)}
        />
        <button
          onClick={getDiet}
          disabled={loading}
          className={`${
            loading ? "bg-[#00C853]" : "bg-[#00C853] hover:bg-green-700"
          } text-white px-6 py-3 rounded-2xl shadow-lg font-semibold transition-all hover:scale-105`}
        >
          {loading ? "Generating..." : "Get Plan"}
        </button>
      </div>

      {/* Plan Selection */}
      {plans.length > 0 && (
        <div className="mb-4 flex justify-center">
          <select
            className="border border-[#333] p-3 rounded-2xl bg-[#212121]/80 text-white shadow-sm focus:ring-2 focus:ring-[#FFEB3B] outline-none"
            value={selectedPlanId}
            onChange={(e) => setSelectedPlanId(e.target.value)}
          >
            <option value="">Select Plan to Save</option>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* No plan yet */}
      {!loading && !plan && (
        <div className="text-center mt-16">
          <motion.div
            className="inline-block bg-[#212121]/80 backdrop-blur-lg p-6 rounded-2xl shadow-xl border border-[#333]"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <UtensilsCrossed className="mx-auto text-[#00E5FF]" size={48} />
            <p className="mt-4 text-gray-300 text-lg">
              Enter your goal, preferences, and calories, then click "Get Plan" to generate your personalized diet!
            </p>
          </motion.div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="space-y-4 mt-8">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse bg-[#212121]/80 h-28 rounded-2xl shadow-xl border border-[#333]"></div>
          ))}
        </div>
      )}

      {/* Diet Plan */}
      {plan && (
        <div className="space-y-6 mt-4">
          {plan.meals.map((meal, i) => {
            const key = `meal-${i}`;
            const isSelected = !!selectedMeals.find((m) => m.meal === meal.meal);
            return (
              <motion.div
                key={key}
                className={`bg-[#212121]/80 backdrop-blur-lg p-5 rounded-2xl shadow-xl border border-[#333] cursor-pointer ${
                  isSelected ? "ring-2 ring-[#00C853]" : ""
                }`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <div
                  className="flex justify-between items-center"
                  onClick={() =>
                    setExpandedMeal((prev) => ({ ...prev, [key]: !prev[key] }))
                  }
                >
                  <h3 className="text-xl font-bold text-[#00E5FF] flex items-center gap-2">
                    {isSelected ? <CheckSquare className="text-[#00C853]" /> : <Square />}
                    <Apple /> {meal.meal} 🍽️
                  </h3>
                  {expandedMeal[key] ? <ChevronUp /> : <ChevronDown />}
                </div>

                {expandedMeal[key] && (
                  <div className="mt-4">
                    <ul className="grid md:grid-cols-2 gap-3">
                      {meal.items.map((item, j) => (
                        <li
                          key={j}
                          className="flex items-center gap-2 bg-[#1e1e1e]/80 p-3 rounded-xl shadow hover:shadow-md transition"
                        >
                          <Apple className="text-[#00E5FF]" size={16} />
                          <span className="font-medium text-gray-200">{item}</span>
                        </li>
                      ))}
                    </ul>
                    <button
                      onClick={() => toggleMeal(meal)}
                      className={`mt-4 px-4 py-2 rounded-xl text-white ${
                        isSelected ? "bg-[#E53935] hover:bg-red-700" : "bg-[#00C853] hover:bg-green-700"
                      }`}
                    >
                      {isSelected ? "Remove from selection" : "Select this meal"}
                    </button>
                  </div>
                )}

                <p className="mt-3 text-right text-sm text-[#00C853] font-semibold">
                  Total Calories: {meal.calories}
                </p>
              </motion.div>
            );
          })}

          {/* Total Calories Summary */}
          <motion.div
            className="mt-6 p-4 bg-[#212121]/80 backdrop-blur-lg rounded-2xl text-center shadow-xl border border-[#333]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <p className="font-bold text-[#00C853] text-lg">
              🔥 Total Daily Calories: {plan.totalCalories}
            </p>
          </motion.div>

          {/* Save Button */}
          {selectedMeals.length > 0 && (
            <div className="text-center mt-6">
              <button
                onClick={saveDiet}
                disabled={saving}
                className={`px-6 py-3 rounded-2xl shadow-lg text-white ${
                  saving ? "bg-[#00C853]" : "bg-[#00C853] hover:bg-green-700"
                }`}
              >
                {saving ? "Saving..." : "Save Selected Meals to Plan"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}