import { useEffect, useState } from "react";
import api from "../api";

export default function Leaderboard() {
  const [users, setUsers] = useState<any[]>([]);

  const fetchLeaderboard = async () => {
    const res = await api.get("/leaderboard");
    const sortedUsers = res.data.sort((a: any, b: any) => b.score - a.score);
    setUsers(sortedUsers);
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const getBadge = (score: number) => {
    if (score >= 100) return "🥇 Gold";
    if (score >= 50) return "🥈 Silver";
    if (score >= 20) return "🥉 Bronze";
    return "🎯 Beginner";
  };

  const getBadgeColor = (score: number) => {
    if (score >= 100) return "bg-gradient-to-r from-yellow-400 to-yellow-600 text-black";
    if (score >= 50) return "bg-gradient-to-r from-gray-300 to-gray-500 text-black";
    if (score >= 20) return "bg-gradient-to-r from-orange-400 to-orange-600 text-white";
    return "bg-gradient-to-r from-blue-400 to-blue-600 text-white";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1e1e1e] via-[#121212] to-black text-white py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-extrabold mb-10 text-center bg-clip-text bg-gradient-to-r from-[#FF6D00] to-[#00E5FF]">
          🏆 Leaderboard
        </h2>

        <div className="overflow-hidden rounded-2xl shadow-2xl border border-[#333] backdrop-blur-lg bg-[#212121]/80">
          <table className="w-full border-collapse">
            <thead className="bg-[#1e1e1e]/90 text-gray-200 uppercase text-sm tracking-wider">
              <tr>
                <th className="p-4 border-b border-[#333] text-left">#</th>
                <th className="p-4 border-b border-[#333] text-left">User</th>
                <th className="p-4 border-b border-[#333] text-center">Score</th>
                <th className="p-4 border-b border-[#333] text-center">Badge</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, index) => (
                <tr
                  key={u.id}
                  className={`transition-all duration-300 hover:bg-[#2a2a2a]/70 hover:scale-[1.01] ${
                    index % 2 === 0 ? "bg-[#212121]/60" : "bg-[#1a1a1a]/60"
                  } ${index < 3 ? "border-l-4 border-yellow-400" : ""}`}
                >
                  <td className="p-4 border-b border-[#333] font-semibold text-gray-100 text-center">
                    {index + 1}
                  </td>
                  <td className="p-4 border-b border-[#333] font-semibold text-gray-100">
                    {u.name}
                  </td>
                  <td className="p-4 border-b border-[#333] text-center font-bold text-white">
                    {u.score}
                  </td>
                  <td className="p-4 border-b border-[#333] text-center">
                    <span
                      className={`px-4 py-1 rounded-full text-sm font-bold shadow-md ${getBadgeColor(
                        u.score
                      )}`}
                    >
                      {getBadge(u.score)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {users.length === 0 && (
          <p className="mt-6 text-center text-gray-400">
            No users yet. Be the first to score!
          </p>
        )}
      </div>
    </div>
  );
}