import React, { useState } from "react";
import { FaSearch } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { leftImage, rightImg } from "@/assets";

const HeroSection = () => {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = () => {
    const keyword = query.trim();
    if (!keyword) return;

    navigate(`/products?search=${encodeURIComponent(keyword)}`);
  };

  return (
    <section className="w-full">
      <div className="flex flex-col md:flex-row w-full min-h-[90vh] md:h-[85vh]">
        {/* LEFT */}
        <div
          className="lg:w-2/3 md:w-[60%] flex items-center justify-center text-center p-6 md:p-12 bg-white"
          style={{
            backgroundImage: `url(${leftImage})`,
            backgroundSize: "contain",
            backgroundPosition: "center",
          }}
        >
          <div className="max-w-2xl w-full">
            <h3 className="text-4xl lg:text-5xl font-bold text-[#2b2220]">
              Search
            </h3>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold mt-1 text-[#d21a8a]">
              Products & Services
            </h1>

            {/* Search Bar */}
            <div className="mt-10">
              <div className="flex mx-auto items-center max-w-md rounded-full overflow-hidden shadow">
                <input
                  type="text"
                  placeholder="Search Services"
                  className="flex-1 px-5 py-3 bg-[#262525] text-gray-100 placeholder-gray-400 focus:outline-none rounded-l-full"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSearch();
                  }}
                />
                <button
                  onClick={handleSearch}
                  className="px-5 py-3 bg-[#FFD86B] rounded-r-full flex items-center gap-2 font-medium"
                >
                  <FaSearch />
                  <span className="hidden md:flex">Search</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div
          className="lg:w-1/3 md:w-[40%] flex flex-col justify-end items-center"
          style={{ backgroundColor: "#c96b78" }}
        >
          <img src={rightImg} alt="Printzet App" className="w-full object-contain" />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
