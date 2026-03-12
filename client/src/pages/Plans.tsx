import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import api from "../api";

type Workout = {
  id: string;
  name: string;
  sets?: number;
  reps?: number;
  details?: string;
};

type Meal = {
  meal: string;
  items: string[];
  calories?: number;
};

type Diet = {
  id: string;
  goal: string;
  preferences: string | null;
  calories: number | null;
  meals: Meal[];
};

type Plan = {
  id: string;
  title: string;
  workouts: Workout[];
  diet: Diet[];
  isActive?: boolean;
  startDate?: string;
};

export default function Plans() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [title, setTitle] = useState("");
  const [expandedDietMeals, setExpandedDietMeals] = useState<{ [key: string]: boolean }>({});
  const [expandedWorkouts, setExpandedWorkouts] = useState<{ [key: string]: boolean }>({});
  const [planToDelete, setPlanToDelete] = useState<string | null>(null);
  const [dietToDelete, setDietToDelete] = useState<string | null>(null);
  const [workoutToDelete, setWorkoutToDelete] = useState<string | null>(null);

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

  const addPlan = async () => {
    if (!title.trim()) return;
    try {
      const token = localStorage.getItem("token");
      await api.post("/plans", { title }, { headers: { Authorization: `Bearer ${token}` } });
      setTitle("");
      fetchPlans();
    } catch (err) {
      console.error("Failed to add plan", err);
    }
  };

  const togglePlanActive = async (planId: string, currentState: boolean) => {
    try {
      const token = localStorage.getItem("token");
      await api.put(
        `/plans/${planId}/active`,
        { active: !currentState },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchPlans();
    } catch (err) {
      console.error("Failed to toggle plan active state", err);
      alert("Failed to update plan status ❌");
    }
  };

  const confirmDeletePlan = async () => {
    if (!planToDelete) return;
    try {
      const token = localStorage.getItem("token");
      await api.delete(`/plans/${planToDelete}`, { headers: { Authorization: `Bearer ${token}` } });
      setPlanToDelete(null);
      fetchPlans();
    } catch (err) {
      console.error(err);
      alert("Failed to delete plan ❌");
    }
  };

  const confirmDeleteDiet = async () => {
    if (!dietToDelete) return;
    try {
      const token = localStorage.getItem("token");
      await api.delete(`/diet/${dietToDelete}`, { headers: { Authorization: `Bearer ${token}` } });
      setDietToDelete(null);
      fetchPlans();
    } catch (err) {
      console.error(err);
      alert("Failed to delete diet ❌");
    }
  };

  const confirmDeleteWorkout = async () => {
    if (!workoutToDelete) return;
    try {
      const token = localStorage.getItem("token");
      await api.delete(`/workouts/${workoutToDelete}`, { headers: { Authorization: `Bearer ${token}` } });
      setWorkoutToDelete(null);
      fetchPlans();
    } catch (err) {
      console.error(err);
      alert("Failed to delete workout ❌");
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1e1e1e] via-[#121212] to-black text-white py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-extrabold mb-10 text-center bg-clip-text bg-gradient-to-r from-[#FF6D00] to-[#00E5FF]">
          📋 Workout & Diet Plans
        </h2>

        {/* Add new plan */}
        <div className="flex gap-3 mb-8 justify-center">
          <input
            className="border p-3 rounded-2xl shadow-sm focus:ring-2 focus:ring-[#FF6D00] outline-none flex-1 max-w-sm bg-[#212121]/80 text-white placeholder-gray-400"
            placeholder="Plan title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <button
            onClick={addPlan}
            className="bg-[#FF6D00] hover:bg-orange-600 text-white px-6 py-3 rounded-2xl shadow-md transition font-semibold"
          >
            Add
          </button>
        </div>

        {/* Plans List */}
        <div className="grid md:grid-cols-2 gap-6">
          {plans.map((plan, index) => (
            <div
              key={plan.id}
              className="bg-[#212121]/80 backdrop-blur-lg p-6 rounded-2xl shadow-xl border border-[#333] 
                         hover:shadow-2xl hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(0,229,255,0.4)]
                         transition-all flex flex-col justify-between h-full"
            >
              <div>
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-2xl font-semibold mb-1 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
                      {index + 1}. {plan.title}
                    </h3>
                    {plan.startDate && (
                      <p className="text-gray-400 text-sm">Start Date: {new Date(plan.startDate).toLocaleDateString()}</p>
                    )}
                  </div>
                  <button
                    onClick={() => togglePlanActive(plan.id, !!plan.isActive)}
                    className={`px-3 py-1 rounded-2xl font-semibold shadow-md transition ${
                      plan.isActive ? "bg-green-600 hover:bg-green-700" : "bg-gray-600 hover:bg-gray-700"
                    }`}
                  >
                    {plan.isActive ? "Active" : "Inactive"}
                  </button>
                </div>

                {/* Workouts */}
                {plan.workouts?.length > 0 && (
                  <div className="mb-4">
                    <h4 className="font-bold text-blue-400 mb-2">💪 Workouts</h4>
                    <ul className="space-y-2">
                      {plan.workouts.map((w) => {
                        const workoutKey = w.id;
                        const expanded = !!expandedWorkouts[workoutKey];
                        return (
                          <li key={w.id} className="p-3 rounded-xl bg-[#1e1e1e]/70 border border-[#333] shadow-sm">
                            <div
                              className="flex justify-between items-center cursor-pointer"
                              onClick={() =>
                                setExpandedWorkouts((prev) => ({
                                  ...prev,
                                  [workoutKey]: !prev[workoutKey],
                                }))
                              }
                            >
                              <span>{w.name}</span>
                              {expanded ? <ChevronUp /> : <ChevronDown />}
                            </div>
                            {expanded && (
                              <div className="mt-2 ml-4 text-gray-200 space-y-1">
                                {w.sets !== undefined && <p>Sets: {w.sets}</p>}
                                {w.reps !== undefined && <p>Reps: {w.reps}</p>}
                                {w.details && <p>Details: {w.details}</p>}
                                <button
                                  onClick={() => setWorkoutToDelete(w.id)}
                                  className="mt-1 bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-2xl shadow-md transition text-sm"
                                >
                                  Delete Workout
                                </button>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                {/* Diets */}
                {plan.diet?.length > 0 && (
                  <div className="mb-4">
                    <h4 className="font-bold text-green-400 mb-2">🥗 Diets</h4>
                    <ul className="space-y-2">
                      {plan.diet.map((d) => {
                        const totalCalories = Array.isArray(d.meals)
                          ? d.meals.reduce((sum, m) => sum + (m.calories || 0), 0)
                          : 0;
                        return (
                          <li key={d.id} className="p-4 rounded-2xl bg-[#1e1e1e]/70 border border-[#333] shadow-md">
                            <p><strong>Goal:</strong> {d.goal}</p>
                            <p><strong>Preferences:</strong> {d.preferences || "-"}</p>
                            <p><strong>Calories:</strong> {d.calories ?? "-"}</p>

                            {Array.isArray(d.meals) && d.meals.length > 0 && (
                              <div className="mt-2">
                                {d.meals.map((meal, idx) => {
                                  const mealKey = `${d.id}-meal-${idx}`;
                                  const expandedMeal = !!expandedDietMeals[mealKey];
                                  return (
                                    <div key={mealKey} className="mb-2">
                                      <div
                                        className="flex justify-between items-center cursor-pointer bg-[#212121]/70 p-2 rounded-xl"
                                        onClick={() =>
                                          setExpandedDietMeals((prev) => ({
                                            ...prev,
                                            [mealKey]: !prev[mealKey],
                                          }))
                                        }
                                      >
                                        <span className="font-semibold text-green-400">{meal.meal}</span>
                                        {expandedMeal ? <ChevronUp /> : <ChevronDown />}
                                      </div>
                                      {expandedMeal && (
                                        <ul className="mt-1 ml-4 space-y-1 text-gray-200">
                                          {meal.items.map((item, j) => (
                                            <li key={j}>- {item}</li>
                                          ))}
                                          {meal.calories && (
                                            <li className="text-gray-400 text-sm">Calories: {meal.calories}</li>
                                          )}
                                        </ul>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            {totalCalories > 0 && (
                              <p className="font-bold text-green-400 mt-1">Total Calories: {totalCalories}</p>
                            )}

                            <button
                              onClick={() => setDietToDelete(d.id)}
                              className="mt-3 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-2xl shadow-md transition"
                            >
                              Delete Diet
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>

              {/* Delete Plan button at bottom */}
              <div className="flex justify-end mt-4">
                <button
                  onClick={() => setPlanToDelete(plan.id)}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-2xl shadow-md transition"
                >
                  Delete Plan
                </button>
              </div>

              {!plan.workouts?.length && !plan.diet?.length && (
                <p className="text-gray-400 italic mt-2">No workouts or diets added yet.</p>
              )}
            </div>
          ))}
        </div>

        {plans.length === 0 && (
          <p className="mt-6 text-center text-gray-400">No plans yet. Create your first plan!</p>
        )}
      </div>

      {/* Modals */}
      {planToDelete && (
        <Modal
          title="Delete Plan"
          message="Are you sure you want to delete this plan? This action cannot be undone."
          onCancel={() => setPlanToDelete(null)}
          onConfirm={confirmDeletePlan}
        />
      )}
      {dietToDelete && (
        <Modal
          title="Delete Diet"
          message="Are you sure you want to delete this diet? This action cannot be undone."
          onCancel={() => setDietToDelete(null)}
          onConfirm={confirmDeleteDiet}
        />
      )}
      {workoutToDelete && (
        <Modal
          title="Delete Workout"
          message="Are you sure you want to delete this workout? This action cannot be undone."
          onCancel={() => setWorkoutToDelete(null)}
          onConfirm={confirmDeleteWorkout}
        />
      )}
    </div>
  );
}

function Modal({ title, message, onCancel, onConfirm }: any) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-[#212121] p-6 rounded-2xl shadow-lg max-w-sm w-full">
        <h3 className="text-xl font-bold mb-4 text-white">{title}</h3>
        <p className="text-gray-300 mb-6">{message}</p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-2xl shadow-md transition"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-2xl shadow-md transition"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}