import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import HorizontalScrollSection from '../components/HorizontalScrollSection'; // ✅ חדש

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const HomePage = () => {
  const navigate = useNavigate();
  const isLoggedIn = !!localStorage.getItem("token");
  const [stories, setStories] = useState([]);
  const [featuredStories, setFeaturedStories] = useState([]);
  const [popularStories, setPopularStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showOptions, setShowOptions] = useState(false);

  const handleStartWriting = () => {
    if (!isLoggedIn) {
      navigate("/signup");
    } else {
      setShowOptions(true);
    }
  };

  useEffect(() => {
    const fetchStories = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/stories/published`);
        const data = await response.json();

      if (data.success) {
if (data.success) {
  setStories(data.stories);

  // Featured: לפי תאריך (אם publishedAt קיים – נשתמש בו, אחרת נ fallback ל־createdAt)
  setFeaturedStories(
    [...data.stories]
      .sort((a, b) => new Date(b.publishedAt || b.createdAt) - new Date(a.publishedAt || a.createdAt))
      .slice(0, 10)
  );

  // Popular: לפי מספר לייקים (אם likes זה מערך)
  setPopularStories(
    [...data.stories]
      .sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0))
      .slice(0, 10)
  );
}


        }
      } catch (err) {
        setError("Failed to load stories");
      } finally {
        setLoading(false);
      }
    };

    fetchStories();
  }, []);

  const categories = Array.from(new Set(stories.flatMap(s => s.category)));

  return (
    <div>
      {/* Hero Section */}
      <section className="relative isolate overflow-hidden bg-slate-950 py-20 text-white sm:py-24">
        <div className="absolute inset-0 -z-10 opacity-30" style={{ backgroundImage: 'radial-gradient(circle at 15% 20%, #6366f1 0, transparent 28%), radial-gradient(circle at 85% 30%, #0ea5e9 0, transparent 24%), linear-gradient(135deg, transparent 65%, rgba(245,158,11,.18))' }} />
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="mb-5 inline-flex rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-indigo-100 backdrop-blur">Where stories become communities</p>
            <h1 className="text-5xl font-black leading-[1.02] tracking-tight sm:text-6xl">Discover stories.<br /><span className="text-indigo-300">Create worlds.</span></h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300 sm:text-xl">
              Read remarkable fiction, share your imagination, and write alongside a community of storytellers.
            </p>
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={handleStartWriting}
              className="btn-accent px-6 py-3"
            >
              Start writing
            </button>
            <Link to="/browse" className="btn-secondary border-white/10 bg-white/10 px-6 py-3 text-white hover:bg-white hover:text-slate-950">
              Explore stories
            </Link>
          </div>
          {showOptions && (
            <div className="mt-6 flex max-w-md flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl shadow-slate-950/20 text-slate-900">
              <button className="btn-primary" onClick={() => navigate("/newWrite")}>
                Start a new story
              </button>
              <button className="btn-secondary" onClick={() => navigate("/mystories")}>
                My stories
              </button>
              <button className="text-red-500 mt-2" onClick={() => setShowOptions(false)}>
                Close
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ✅ Loading/Error handler once at top */}
{loading ? (
  <div className="text-center py-12 text-lg text-gray-500">Loading stories...</div>
) : error ? (
  <div className="text-center py-12 text-red-500">{error}</div>
) : (
  <>
    {/* ✅ New Releases */}
    <section className="pt-6 pb-4">
      <div className="container-custom">
        <HorizontalScrollSection title="New Releases" stories={featuredStories} />
      </div>
    </section>

    {/* ✅ Popular Stories */}
    <section className="py-4">
      <div className="container-custom">
        <HorizontalScrollSection title="Popular Stories" stories={popularStories} />
      </div>
    </section>

    {/* 🔮 Browse by Categories – Clean horizontal rows */}
    {Array.from(new Set(stories.flatMap(s => s.category))).map((category) => {
      const storiesInCategory = stories.filter(s => s.category?.includes(category));
      if (storiesInCategory.length === 0) return null;

      return (
        <section key={category} className="py-4">
          <div className="container-custom">
            <HorizontalScrollSection
              title={category}
              stories={storiesInCategory}
            />
          </div>
        </section>
      );
    })}
  </>
)}

    
      {/* CTA */}
      <section className="py-12 bg-storypad-dark text-white">
        <div className="container-custom text-center">
          <h2 className="text-3xl font-bold mb-4">Start Your Writing Journey Today</h2>
          <p className="text-xl mb-6 max-w-2xl mx-auto">
            Join StoryPad to share your stories with the world, connect with readers, and be part of a vibrant community of writers.
          </p>
          <Link to="/signup" className="bg-storypad-accent text-white px-6 py-3 rounded-lg font-medium inline-block">
            Create Your Account
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
