import { Routes, Route, Link } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar"
import Home from "./pages/Home"
import Login from "./pages/Login";
import SignUp from "./pages/SignUp";
import Profile from "./pages/Profile";
import Plans from "./pages/Plans";
import Workouts from "./pages/Workouts";
import Threads from "./pages/Threads";
import Challenges from "./pages/Challenges";
import Leaderboard from "./pages/Leaderboard";
import AiSuggestions from "./pages/AiSuggestions";
import Tips from "./pages/Tips";
import Diet from "./pages/Diet";
import Video from "./pages/Video";

function App() {
  return (

      <div className="">
        <Navbar/>
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/login" element={<Login />} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/plans" element={<ProtectedRoute><Plans /></ProtectedRoute>} />
            <Route path="/workouts" element={<ProtectedRoute><Workouts /></ProtectedRoute>} />
            <Route path="/threads" element={<ProtectedRoute><Threads /></ProtectedRoute>} />
            <Route path="/challenges" element={<ProtectedRoute><Challenges /></ProtectedRoute>} />
            <Route path="/leaderboard" element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} />
            <Route path="/ai-suggestions" element={<ProtectedRoute><AiSuggestions /></ProtectedRoute>} />
            <Route path="/tips" element={<ProtectedRoute><Tips /></ProtectedRoute>} />
            <Route path="/diet" element={<ProtectedRoute><Diet /></ProtectedRoute>} />
            <Route path="/videos/:workoutName" element={<ProtectedRoute><Video /></ProtectedRoute>} />
          </Routes>
        </main>
      </div>
  );
}

export default App;