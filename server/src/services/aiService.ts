import { GoogleGenerativeAI } from "@google/generative-ai";
import { GEMINI_API_KEY, GEMINI_MODEL } from "../config";

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY!);
const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });

/* ---------------- Robust AI JSON Parser ---------------- */
const parseAIJson = (str: string) => {
  if (!str) return {};

  const jsonMatch = str.match(/\{[\s\S]*\}/);
  if (!jsonMatch) return { error: "No JSON found", raw: str };

  let clean = jsonMatch[0].replace(/,\s*([}\]])/g, "$1"); // remove trailing commas

  try {
    return JSON.parse(clean);
  } catch (err) {
    clean = clean.replace(/[\r\n]/g, "").replace(/\\"/g, '"');
    try {
      return JSON.parse(clean);
    } catch (err2) {
      console.error("❌ AI JSON parse error:", err2, clean);
      return { error: "Invalid JSON from AI", raw: str };
    }
  }
};

/* ---------------- Generate Workout Week-by-Week in Parallel ---------------- */
export const generateWorkout = async (goal: string, preferences = "") => {
  const weekPromises = Array.from({ length: 4 }, (_, i) => i + 1).map(async (weekNum) => {
    const prompt = `
Generate a workout plan for Week ${weekNum} for goal: "${goal}".
Preferences: ${preferences || "none"}.
⚠ Return ONLY valid JSON for this week:
{
  "week": ${weekNum},
  "days": [
    {
      "day": "Day 1",
      "exercises": [
        { "name": "Push-ups", "sets": 3, "reps": "12", "details": "Keep form strict" }
      ]
    }
  ]
}
`;
    const result = await model.generateContent(prompt);
    const content = result.response?.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";
    return parseAIJson(content);
  });

  const weeks = await Promise.all(weekPromises);
  return { weeks };
};

/* ---------------- Generate Diet Plan Meal-by-Meal in Parallel ---------------- */
export const generateDiet = async (
  goal: string,
  preferences = "",
  calories?: number
) => {
  const mealsOrder = ["Breakfast", "Lunch", "Dinner"];
  const mealPromises = mealsOrder.map(async (meal) => {
    const prompt = `
Generate a diet plan for "${meal}" for goal: "${goal}".
Preferences: ${preferences || "none"}.
Daily calories: ${calories ?? "unspecified"}.
⚠ Return ONLY valid JSON for this meal:
{
  "meal": "${meal}",
  "items": ["Oatmeal", "Eggs", "Banana"],
  "calories": 0
}
`;
    const result = await model.generateContent(prompt);
    const content = result.response?.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";
    return parseAIJson(content);
  });

  const meals = await Promise.all(mealPromises);
  const totalCalories = meals.reduce((sum, m) => sum + (m.calories || 0), 0);

  return { meals, totalCalories };
};