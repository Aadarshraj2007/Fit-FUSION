import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dumbbell,
  Users,
  Award,
  Brain,
  UtensilsCrossed,
  Sparkles,
  Github,
  Twitter,
  Instagram,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

// Local images
import hero1 from "../assets/hero1.jpg";
import hero2 from "../assets/hero2.jpg";
import hero3 from "../assets/hero3.png";

// Features
const features = [
  { name: "Workout Plans", icon: <Dumbbell className="w-8 h-8 text-[#00C853]" />, link: "/workouts" },
  { name: "Community Threads", icon: <Users className="w-8 h-8 text-[#03A9F4]" />, link: "/threads" },
  { name: "Challenges", icon: <Award className="w-8 h-8 text-[#FF6D00]" />, link: "/challenges" },
  { name: "Leaderboard", icon: <Sparkles className="w-8 h-8 text-[#FFEB3B]" />, link: "/leaderboard" },
  { name: "AI Suggestions", icon: <Brain className="w-8 h-8 text-[#03A9F4]" />, link: "/ai-suggestions" },
  { name: "Diet Plans", icon: <UtensilsCrossed className="w-8 h-8 text-[#00C853]" />, link: "/diet" },
];

// Hero slides
const slides = [
  {
    image: hero1,
    title: "Level Up Your Fitness Journey",
    subtitle: "Personalized workouts, AI-powered suggestions, diet plans, and a motivating community 🚀",
  },
  {
    image: hero2,
    title: "Train Smarter, Not Harder",
    subtitle: "AI-driven recommendations to optimize your workout and diet plans.",
  },
  {
    image: hero3,
    title: "Join a Community That Inspires",
    subtitle: "Engage, share, and compete with fitness enthusiasts worldwide.",
  },
];

const Home: React.FC = () => {
  const [current, setCurrent] = useState(0);

  // Auto-slide
  useEffect(() => {
    const timer = setInterval(() => setCurrent((prev) => (prev + 1) % slides.length), 5000);
    return () => clearInterval(timer);
  }, []);

  const prevSlide = () => setCurrent((current - 1 + slides.length) % slides.length);
  const nextSlide = () => setCurrent((current + 1) % slides.length);

  return (
    <div className="min-h-screen bg-[#121212] text-white flex flex-col">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <AnimatePresence>
          {slides.map((slide, idx) =>
            idx === current ? (
              <motion.div
                key={idx}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1 }}
                className="absolute inset-0 flex flex-col justify-center items-center text-center px-4"
              >
                <img src={slide.image} alt={slide.title} className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-black/70"></div>

                <div className="relative z-10 p-6 rounded-2xl backdrop-blur-sm bg-black/30 shadow-xl max-w-3xl">
                  <motion.h1
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.6 }}
                    className="text-4xl md:text-5xl font-extrabold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-[#03A9F4] via-[#FF6D00] to-[#00C853] drop-shadow-lg"
                  >
                    {slide.title}
                  </motion.h1>
                  <motion.p
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2, duration: 0.6 }}
                    className="text-lg md:text-xl mb-6 text-gray-200 drop-shadow-md"
                  >
                    {slide.subtitle}
                  </motion.p>
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.4, duration: 0.6 }}
                  >
                    <Link
                      to="/login"
                      className="bg-orange- hover:bg-orange-700 text-white px-8 py-3 rounded-full font-semibold shadow-[0_0_15px_rgba(255,109,0,0.6)] transition"
                    >
                      Get Started
                    </Link>
                  </motion.div>
                </div>
              </motion.div>
            ) : null
          )}
        </AnimatePresence>

        {/* Arrows */}
        <button
          onClick={prevSlide}
          className="absolute left-6 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 p-3 rounded-full z-20"
        >
          <ChevronLeft size={28} />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-6 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 p-3 rounded-full z-20"
        >
          <ChevronRight size={28} />
        </button>

        {/* Dots */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrent(idx)}
              className={`w-3 h-3 rounded-full transition ${
                idx === current ? "bg-[#00C853]" : "bg-gray-400"
              }`}
            />
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 max-w-7xl mx-auto px-6 flex-grow">
        <h2 className="text-3xl font-extrabold text-center mb-14 bg-clip-text text-transparent bg-gradient-to-r from-[#03A9F4] via-[#FF6D00] to-[#00C853]">
          Explore Features
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
          {features.map((feature, idx) => (
            <motion.div
              key={idx}
              whileHover={{ scale: 1.05 }}
              className="bg-[#1E1E1E]/80 backdrop-blur-sm border border-gray-700 rounded-2xl p-6 flex flex-col items-center text-center shadow-lg hover:shadow-[0_0_20px_rgba(255,109,0,0.5)] transition"
            >
              <div className="mb-4">{feature.icon}</div>
              <h3 className="text-lg font-semibold text-white mb-2">{feature.name}</h3>
              <Link
                to={feature.link}
                className="text-sm font-medium text-[#03A9F4] hover:text-[#FF6D00] transition"
              >
                Learn More →
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.6 }}
        className="bg-[#212121] text-gray-300 py-12 mt-16 border-t border-gray-700"
      >
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-10">
          <div>
            <h3 className="text-xl font-bold bg-clip-text text-white bg-gradient-to-r from-[#03A9F4] to-[#FF6D00] mb-3">
              Description
            </h3>
            <p className="text-base">
              Empowering you with fitness, nutrition, and community support.
            </p>
          </div>
          <div className="justify-self-center">
            <h4 className="text-xl font-semibold text-white mb-3">Quick Links</h4>
            <ul className="space-y-2 text-base">
              <li><Link to="/workouts" className="hover:text-[#00C853]">Workouts</Link></li>
              <li><Link to="/diet" className="hover:text-[#00C853]">Diet Plans</Link></li>
              <li><Link to="/threads" className="hover:text-[#00C853]">Community</Link></li>
              <li><Link to="/challenges" className="hover:text-[#00C853]">Challenges</Link></li>
            </ul>
          </div>
          <div className="justify-self-center">
            <h4 className="text-xl font-semibold text-white mb-3">Follow Us</h4>
            <div className="flex space-x-4">
              <a href="#" className="hover:text-[#03A9F4]"><Twitter size={30} /></a>
              <a href="#" className="hover:text-[#FF6D00]"><Instagram size={30} /></a>
              <a href="#" className="hover:text-[#00C853]"><Github size={30} /></a>
            </div>
          </div>
        </div>
        <div className="mt-10 border-t border-gray-700 pt-4 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} FitLife. All rights reserved.
        </div>
      </motion.footer>
    </div>
  );
};

export default Home;
