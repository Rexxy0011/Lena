import React, { useContext } from "react";
import { assets } from "../../assets/assets";
import { AppContext } from "../../context/AppContex";
import { Link } from "react-router-dom";

const Navbar = () => {
  const { user, isDemo, logout, navigate } = useContext(AppContext);

  const handleSignOut = async () => {
    try {
      await logout();
      navigate("/educator", { replace: true });
    } catch (err) {
      console.error("Sign-out failed:", err.message);
    }
  };

  return (
    <div className="flex items-center justify-between px-4 sm:px-10 md:px-14 lg:px-20 border-b border-gray-200 py-3 bg-white">
      <Link to="/">
        <img src={assets.logo_dark} alt="Lena" className="h-8 lg:h-10 w-auto" />
      </Link>

      <div className="flex items-center gap-3 sm:gap-4">
        {isDemo && (
          <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 border border-amber-200">
            Read-Only Demo
          </span>
        )}
        <p className="text-sm text-gray-600 max-w-40 truncate">
          Hi, {user?.displayName || user?.email || "Educator"}
        </p>
        {user?.photoURL ? (
          <img
            src={user.photoURL}
            alt="avatar"
            className="w-8 h-8 rounded-full object-cover cursor-pointer"
            onClick={handleSignOut}
            title="Click to sign out"
          />
        ) : (
          <button
            onClick={handleSignOut}
            className="text-sm text-gray-500 hover:text-gray-800"
          >
            {isDemo ? "Exit Demo" : "Sign Out"}
          </button>
        )}
      </div>
    </div>
  );
};

export default Navbar;
