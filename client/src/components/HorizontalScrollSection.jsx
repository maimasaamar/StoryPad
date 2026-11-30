import { Link } from "react-router-dom";
import { useEffect } from "react";

const HorizontalScrollSection = ({ title, stories }) => {
  // הדפסת הנתונים לבדיקה ב־Console
  useEffect(() => {
    console.log(`📦 HorizontalScrollSection (${title}) stories:`, stories);
  }, [stories, title]);

  // אם אין סיפורים בכלל
  if (!stories || stories.length === 0) return null;

  return (
    <section className="py-8">
      <div className="container-custom">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="muted-heading">Explore</p>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">{title}</h2>
          </div>
        </div>
        <div className="flex gap-5 overflow-x-auto pb-6 scrollbar-hide">
          {stories.map((story) => (
            <Link
              key={story._id || story.id} // ✅ key בטוח
              to={`/story/${story._id || story.id}`}
              className="book-cover min-w-[210px] max-w-[210px] overflow-hidden rounded-2xl border border-slate-200/80 bg-white"
            >
              <img
                src={story.cover || "https://via.placeholder.com/200x160?text=No+Cover"}
                alt={story.title || "Untitled"}
                className="w-full h-40 object-cover rounded-t-lg"
              />
              <div className="p-4">
                <h3 className="font-semibold text-slate-950 truncate">
                  {story.title || "Untitled"}
                </h3>
                <p className="text-sm text-slate-600 truncate">
                  by {
                    typeof story.author === 'string'
                      ? "Author"
                      : story.author?.username || story.author?.firstName || "Unknown"
                  }
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HorizontalScrollSection;
