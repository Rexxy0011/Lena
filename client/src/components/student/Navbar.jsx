import React, { useContext, useEffect, useRef, useState } from "react";
import { assets } from "../../assets/assets";
import { Link } from "react-router-dom";
import { AppContext } from "../../context/AppContex";
import AuthModal from "./AuthModal";

const Navbar = () => {
  const { user, isEducator, isDemo, logout } = useContext(AppContext);
  const [showMenu, setShowMenu] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!showMenu) return;

    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setShowMenu(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showMenu]);

  const handleSignOut = async () => {
    try {
      await logout();
      setShowMenu(false);
    } catch (err) {
      console.error("Sign-out failed:", err.message);
    }
  };

  return (
    <>
      <div className="flex w-full items-center justify-between px-4 sm:px-10 md:px-14 lg:px-36 border-b border-gray-200 py-4 bg-white">
        {/* Logo */}
        <Link to="/" className="shrink-0">
          <img src={assets.logo} alt="logo" className="h-8 lg:h-10 w-auto" />
        </Link>

        {/* Right side */}
        <div className="flex items-center gap-3 sm:gap-5">
          <Link to="/educator" className="text-xs sm:text-sm text-gray-600 hover:text-gray-900">
            {isEducator ? (isDemo ? "Demo Admin" : "Educator Dashboard") : "Admin Portal"}
          </Link>

          {user && !isDemo && (
            <Link to="/my-enrollments" className="hidden md:block text-sm text-gray-600 hover:text-gray-900">
              My Learning
            </Link>
          )}

          {user ? (
            <div className="relative" ref={menuRef}>
              <img
                src={user.photoURL || assets.user_icon}
                alt={user.displayName || "user"}
                className="w-9 h-9 rounded-full cursor-pointer object-cover"
                onClick={() => setShowMenu((v) => !v)}
              />
              {showMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="text-sm font-medium text-gray-800 truncate">{user.displayName || "User"}</p>
                    <p className="text-xs text-gray-400 truncate">{user.email}</p>
                  </div>
                  <Link
                    to="/educator"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    onClick={() => setShowMenu(false)}
                  >
                    {isEducator ? "Educator Dashboard" : "Admin Portal"}
                  </Link>
                  {!isDemo && (
                    <Link
                      to="/my-enrollments"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={() => setShowMenu(false)}
                    >
                      My Learning
                    </Link>
                  )}
                  <button
                    onClick={handleSignOut}
                    className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-gray-50"
                  >
                    {isDemo ? "Exit Demo" : "Sign Out"}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <button
                onClick={() => setShowAuth(true)}
                className="hidden md:inline-flex bg-[#4e91fd] text-white px-5 py-2 rounded-full text-sm"
              >
                Sign In
              </button>
              <button onClick={() => setShowAuth(true)} className="md:hidden p-1">
                <img src={assets.user_icon} alt="user" />
              </button>
            </>
          )}
        </div>
      </div>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </>
  );
};

export default Navbar;
