import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api";
import {
  Dumbbell,
  Trophy,
  Flag,
  CheckCircle,
  LogOut,
  Trash2,
  Edit,
  Save,
  X,
  User,
  Mail,
} from "lucide-react";

type Workout = {
  id: string;
  name: string;
  sets?: number;
  reps?: number;
  details?: string;
  day?: string;
  week?: number;
  planId?: string;
  planTitle?: string;
  completed?: boolean;
};

type Challenge = {
  id: string;
  title: string;
  description?: string;
  completed?: boolean;
  participants?: { userId: string; completed: boolean }[];
};

type LeaderboardUser = {
  id: string;
  name: string;
  score: number;
  badge: string;
};

type UserType = {
  id: string;
  name: string;
  email: string;
};

export default function Profile() {
  const [todayWorkouts, setTodayWorkouts] = useState<Workout[]>([]);
  const [todayChallenge, setTodayChallenge] = useState<Challenge | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [loggedInUser, setLoggedInUser] = useState<UserType | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const navigate = useNavigate();

  const getTodayDay = () => {
    const dayIndex = new Date().getDay();
    return `Day ${dayIndex === 0 ? 7 : dayIndex}`;
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  // Load logged-in user
  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (!userStr) return navigate("/login");

    const user = JSON.parse(userStr);
    setLoggedInUser(user);
    setEditName(user.name);
    setEditEmail(user.email);
  }, [navigate]);

  // Fetch workouts, challenges, leaderboard
  useEffect(() => {
    if (!loggedInUser) return;

    const fetchData = async () => {
      try {
        const [workoutsRes, challengesRes, leaderboardRes] = await Promise.all([
          api.get("/workouts/today"),
          api.get("/challenges"),
          api.get("/leaderboard"),
        ]);

        setTodayWorkouts(workoutsRes.data || []);

        // Pick today's challenge for this user
        const challenge =
          challengesRes.data.find((c: Challenge) =>
            c.participants?.some((p) => p.userId === loggedInUser.id && !p.completed)
          ) || challengesRes.data[0] || null;

        if (challenge) {
          challenge.completed = challenge.participants?.some(
            (p: { userId: string; completed: any; }) => p.userId === loggedInUser.id && p.completed
          );
        }
        setTodayChallenge(challenge);

        setLeaderboard(leaderboardRes.data?.slice(0, 5) || []);
      } catch (err) {
        console.error(err);
        setTodayWorkouts([]);
        setTodayChallenge(null);
        setLeaderboard([]);
      }
    };

    fetchData();
  }, [loggedInUser]);

  const workoutProgress = (workouts: Workout[]) => {
    if (!workouts.length) return 0;
    const completed = workouts.filter((w) => w.completed).length;
    return Math.round((completed / workouts.length) * 100);
  };

  const completeWorkout = async (id: string) => {
    try {
      await api.post(`/workouts/${id}/complete`);
      setTodayWorkouts((prev) =>
        prev.map((w) => (w.id === id ? { ...w, completed: true } : w))
      );
      // refresh leaderboard
      const res = await api.get("/leaderboard");
      setLeaderboard(res.data?.slice(0, 5) || []);
    } catch {}
  };

  const completeChallenge = async () => {
    if (!todayChallenge || !loggedInUser) return;
    try {
      await api.post(`/challenges/${todayChallenge.id}/complete`);
      setTodayChallenge((prev) => prev && { ...prev, completed: true });
      const res = await api.get("/leaderboard");
      setLeaderboard(res.data?.slice(0, 5) || []);
    } catch {}
  };

  const saveProfile = async () => {
    try {
      const res = await api.put("/auth/update", { name: editName, email: editEmail });
      setLoggedInUser(res.data.user);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      setEditMode(false);
    } catch {
      alert("❌ Failed to update profile");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const deleteAccount = async () => {
    if (!window.confirm("Are you sure you want to delete your account?")) return;
    try {
      await api.delete("/auth/delete-account");
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/signup");
    } catch {
      alert("❌ Failed to delete account");
    }
  };

  // Group workouts by plan
  const groupedWorkouts = todayWorkouts.reduce((acc: Record<string, Workout[]>, w) => {
    const key = w.planTitle ?? "Default Plan";
    if (!acc[key]) acc[key] = [];
    acc[key].push(w);
    return acc;
  }, {});

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-[#1e1e1e] via-[#121212] to-black text-white">
      {/* Greeting */}
      {loggedInUser && (
        <motion.h1
          className="text-3xl font-extrabold mb-8 text-center bg-clip-text bg-gradient-to-r from-[#00E5FF] to-[#FF6D00] drop-shadow-[0_0_10px_rgba(0,229,255,0.4)]"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {getGreeting()}, {loggedInUser.name} 👋
        </motion.h1>
      )}

      {/* Profile Card */}
      {loggedInUser && (
        <motion.div
          className="bg-[#212121]/90 backdrop-blur-lg rounded-2xl shadow-xl p-6 mb-10 max-w-xl mx-auto border border-[#333] hover:shadow-[0_0_20px_rgba(0,229,255,0.4)]"
          whileHover={{ scale: 1.02 }}
        >
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-[#FFEB3B]">
            <User size={20} /> Profile
          </h2>

          {editMode ? (
            <div className="space-y-3">
              <div>
                <label className="text-sm text-gray-400">Name</label>
                <input
                  className="w-full border rounded-md p-2 bg-[#333] text-white focus:ring-2 focus:ring-[#00E5FF]"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
              </div>
              <div>
                <label className="text-sm text-gray-400">Email</label>
                <input
                  className="w-full border rounded-md p-2 bg-[#333] text-white focus:ring-2 focus:ring-[#FF6D00]"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={saveProfile}
                  className="flex items-center gap-1 bg-[#00C853] text-white px-4 py-2 rounded-xl hover:bg-green-700 shadow-[0_0_10px_rgba(0,200,83,0.6)]"
                >
                  <Save size={16} /> Save
                </button>
                <button
                  onClick={() => setEditMode(false)}
                  className="flex items-center gap-1 bg-[#FF6D00] text-white px-4 py-2 rounded-xl hover:bg-orange-700"
                >
                  <X size={16} /> Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="flex items-center gap-2 text-gray-200">
                <User size={16} /> {loggedInUser.name}
              </p>
              <p className="flex items-center gap-2 text-gray-400">
                <Mail size={16} /> {loggedInUser.email}
              </p>
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => setEditMode(true)}
                  className="flex items-center gap-1 bg-[#FFEB3B] text-black px-3 py-1 rounded-xl hover:bg-yellow-500"
                >
                  <Edit size={16} /> Edit
                </button>
                <button
                  onClick={logout}
                  className="flex items-center gap-1 bg-[#00E5FF] text-black px-3 py-1 rounded-xl hover:bg-cyan-600"
                >
                  <LogOut size={16} /> Logout
                </button>
                <button
                  onClick={deleteAccount}
                  className="flex items-center gap-1 bg-[#E53935] text-white px-3 py-1 rounded-xl hover:bg-red-700"
                >
                  <Trash2 size={16} /> Delete
                </button>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Navigation */}
      <div className="flex flex-col md:flex-row gap-4 justify-center mb-10">
        <Link
          to="/workouts"
          className="bg-[#00E5FF] hover:bg-cyan-500 text-black px-6 py-3 rounded-xl font-semibold flex items-center gap-2 shadow-md"
        >
          <Dumbbell size={20} /> Workouts
        </Link>
        <Link
          to="/challenges"
          className="bg-[#FF6D00] hover:bg-orange-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 shadow-md"
        >
          <Flag size={20} /> Challenges
        </Link>
        <Link
          to="/leaderboard"
          className="bg-[#FFEB3B] hover:bg-yellow-500 text-black px-6 py-3 rounded-xl font-semibold flex items-center gap-2 shadow-md"
        >
          <Trophy size={20} /> Leaderboard
        </Link>
      </div>

      {/* Workouts grouped by plan */}
      <div className="mb-10">
        <h2 className="text-2xl font-bold mb-4 text-[#FFEB3B]">
          Today's Workouts ({getTodayDay()})
        </h2>
        {Object.keys(groupedWorkouts).length === 0 ? (
          <p className="text-gray-500">No workouts scheduled for today.</p>
        ) : (
          Object.entries(groupedWorkouts).map(([planTitle, workouts]) => (
            <div key={planTitle} className="mb-6">
              <h3 className="text-xl font-semibold text-[#00E5FF] mb-3">{planTitle}</h3>
              <div className="space-y-4">
                {workouts.map((w) => (
                  <motion.div
                    key={w.id}
                    className="bg-[#1e1e1e]/90 backdrop-blur-md p-4 rounded-2xl shadow-lg flex justify-between items-center border border-[#333]"
                    whileHover={{ scale: 1.02 }}
                  >
                    <div>
                      <h4 className="font-semibold text-[#00E5FF] text-lg">{w.name}</h4>
                      <p className="text-gray-300 text-lg mt-1">
                        Sets: {w.sets ?? 3}, Reps: {w.reps ?? 10}
                      </p>
                      {w.details && <p className="text-gray-400 text-sm">{w.details}</p>}
                    </div>
                    {!w.completed ? (
                      <button
                        onClick={() => completeWorkout(w.id)}
                        className="flex items-center gap-1 bg-[#00C853] hover:bg-green-700 text-white px-3 py-1 rounded-xl"
                      >
                        <CheckCircle size={16} /> Complete
                      </button>
                    ) : (
                      <span className="text-[#00C853] font-bold flex items-center gap-1">
                        <CheckCircle size={16} /> Completed
                      </span>
                    )}
                  </motion.div>
                ))}
                {/* Progress for this plan */}
                <div className="mt-2">
                  <p className="text-base font-medium text-gray-400 mb-1">Today's Progress</p>
                  <div className="w-full bg-gray-700 h-4 rounded-xl">
                    <div
                      className="bg-gradient-to-r from-[#00E5FF] to-[#FF6D00] h-4 rounded-xl"
                      style={{ width: `${workoutProgress(workouts)}%` }}
                    />
                  </div>
                  <p className="text-base text-gray-400 mt-1">{workoutProgress(workouts)}% completed</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Today's Challenge */}
      <div className="mb-10">
        <h2 className="text-2xl font-bold mb-4 text-[#FFEB3B]">Today's Challenge</h2>
        {!todayChallenge ? (
          <p className="text-gray-500">No challenge for today.</p>
        ) : (
          <motion.div
            className="bg-[#1e1e1e]/90 backdrop-blur-md p-4 rounded-2xl shadow-lg flex justify-between items-center border border-[#333]"
            whileHover={{ scale: 1.02 }}
          >
            <div>
              <h3 className="font-semibold text-[#00E5FF] text-xl">{todayChallenge.title}</h3>
              <p className="text-gray-300 mt-2 text-lg">{todayChallenge.description}</p>
            </div>
            {!todayChallenge.completed ? (
              <button
                onClick={completeChallenge}
                className="flex items-center gap-1 bg-[#00C853] hover:bg-green-700 text-white text-lg px-3 py-1 rounded-xl"
              >
                <CheckCircle size={16} /> Complete
              </button>
            ) : (
              <span className="text-[#00C853] font-bold flex items-center gap-1">
                <CheckCircle size={16} /> Completed
              </span>
            )}
          </motion.div>
        )}
      </div>

      {/* Leaderboard */}
      <div>
        <h2 className="text-2xl font-bold mb-4 text-[#FFEB3B]">Leaderboard</h2>
        {leaderboard.length === 0 ? (
          <p className="text-gray-500">No leaderboard data</p>
        ) : (
          <ul className="space-y-2">
            {leaderboard.map((user, idx) => (
              <li
                key={user.id}
                className="flex justify-between items-center bg-[#1e1e1e]/90 backdrop-blur-md p-3 rounded-xl shadow-md border border-[#333]"
              >
                <span className="font-medium text-gray-100 text-lg">
                  {idx + 1}. {user.name}
                </span>
                <span className="text-base text-gray-400">
                  {user.score} pts • {user.badge}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
