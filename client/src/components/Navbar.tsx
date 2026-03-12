import { useEffect, useState, useRef } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import api from "../api";
import { User, LogOut, Trash2 } from "lucide-react";
import logo from "../assets/fitletics.png";

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(
    !!localStorage.getItem("token")
  );
  const navigate = useNavigate();
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const navItems = [
    { name: "Home", path: "/", hideWhenLoggedIn: true },
    { name: "Workouts", path: "/workouts" },
    { name: "Diet", path: "/diet" },
    { name: "Challenges", path: "/challenges" },
    { name: "Plans", path: "/plans" },
    { name: "Leaderboard", path: "/leaderboard" },
    { name: "AI Suggestions", path: "/ai-suggestions" },
    { name: "Tips", path: "/tips" },
    { name: "Threads", path: "/threads" },
  ];

  useEffect(() => {
    const handleStorageChange = () =>
      setIsLoggedIn(!!localStorage.getItem("token"));
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    navigate("");
    setIsOpen(false);
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm("Are you sure you want to delete your account?")) return;
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      await api.delete("/auth/delete-account", {
        headers: { Authorization: `Bearer ${token}` },
      });
      localStorage.removeItem("token");
      setIsLoggedIn(false);
      navigate("/");
      setIsOpen(false);
    } catch (err) {
      console.error(err);
      alert("❌ Failed to delete account");
    }
  };

  return (
    <nav className="bg-black text-white px-3 py-4 shadow-lg sticky top-0 z-50">
      <div className="container mx-auto flex justify-between items-center">
        {/* Logo + Name */}
        <Link to="/" className="flex items-center gap-2">
          <img src={logo} alt="FITLETICS Logo" className="h-10 w-auto" />
          <span className="text-2xl font-extrabold bg-gradient-to-r from-orange-800 to-red-700 bg-clip-text text-transparent">
            FITFUSION
          </span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden xl:flex items-center gap-6">
          <ul className="flex items-center gap-6">
            {isLoggedIn && (
              <li>
                <NavLink
                  to="/profile"
                  className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-4 py-2 rounded-full font-semibold hover:from-blue-600 hover:to-indigo-700 transition shadow-md relative"
                >
                  <User size={18} /> Profile
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                </NavLink>
              </li>
            )}

            {navItems.map(
              (item) =>
                !(isLoggedIn && item.hideWhenLoggedIn) && (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      className={({ isActive }) =>
                        `hover:text-gray-400 transition ${
                          isActive ? "text-gray-500 font-semibold" : ""
                        }`
                      }
                    >
                      {item.name}
                    </NavLink>
                  </li>
                )
            )}

            {isLoggedIn && (
              <>
                <li>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 bg-red-800 text-white px-4 py-2 rounded-full font-semibold hover:bg-red-600 transition shadow-md"
                  >
                    <LogOut size={18} /> Logout
                  </button>
                </li>
                <li>
                  <button
                    onClick={handleDeleteAccount}
                    className="flex items-center gap-2 bg-red-800 text-white px-4 py-2 rounded-full font-semibold hover:bg-orange-600 transition shadow-md"
                  >
                    <Trash2 size={20.5} />
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>

        {/* Mobile Hamburger */}
        <div className="xl:hidden flex items-center gap-4">
          <button
            ref={buttonRef}
            onClick={() => setIsOpen(!isOpen)}
            className="text-white focus:outline-none text-2xl"
          >
            {isOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        ref={menuRef}
        className={`fixed top-16 right-0 z-40 w-64 bg-black shadow-lg rounded-l-2xl overflow-hidden transform transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "translate-x-full"}
        `}
      >
        <ul className="flex flex-col gap-4 p-4">
          {isLoggedIn && (
            <li>
              <NavLink
                to="/profile"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-4 py-2 rounded-full font-semibold hover:from-blue-600 hover:to-indigo-700 transition relative"
              >
                <User size={18} /> Profile
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              </NavLink>
            </li>
          )}

          {navItems.map(
            (item) =>
              !(isLoggedIn && item.hideWhenLoggedIn) && (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    onClick={() => setIsOpen(false)}
                    className={({ isActive }) =>
                      `block hover:text-blue-400 transition ${
                        isActive ? "text-blue-400 font-semibold" : ""
                      }`
                    }
                  >
                    {item.name}
                  </NavLink>
                </li>
              )
          )}

          {isLoggedIn && (
            <>
              <li>
                <button
                  onClick={() => {
                    handleLogout();
                    setIsOpen(false);
                  }}
                  className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-full font-semibold hover:bg-red-600 transition shadow-md"
                >
                  <LogOut size={18} /> Logout
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    handleDeleteAccount();
                    setIsOpen(false);
                  }}
                  className="flex items-center gap-2 bg-orange-500 text-white px-4 py-2 rounded-full font-semibold hover:bg-orange-600 transition shadow-md"
                >
                  <Trash2 size={18} /> Delete
                </button>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;