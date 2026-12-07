
import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../api/api";

interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  bio?: string | null;
  location?: string | null;
  github?: string | null;
  portfolio?: string | null;
}

function EditProfile() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: user, isLoading } = useQuery<User>({
    queryKey: ["currentUser"],
    queryFn: async () => {
      const response = await api.get("/auth/me");
      return response.data.data.user;
    },
    retry: false,
  });

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [github, setGithub] = useState("");
  const [portfolio, setPortfolio] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setUsername(user.username || "");
      setBio(user.bio || "");
      setLocation(user.location || "");
      setGithub(user.github || "");
      setPortfolio(user.portfolio || "");
    }
  }, [user]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!name.trim() || !username.trim()) {
      setError("Name and username are required.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.put("/auth/profile", {
        name,
        username,
        bio,
        location,
        github,
        portfolio,
      });

      const updatedUser = response.data.data.user;

      queryClient.setQueryData(["currentUser"], updatedUser);

      setSuccess("Profile updated successfully!");

      setTimeout(() => {
        navigate("/dashboard");
      }, 1000);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        "Unable to update profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (isLoading) {
    return <div className="auth-container">Loading profile...</div>;
  }

  if (!user) {
    return (
      <div className="auth-container">
        <p>Unable to load your profile.</p>
        <Link to="/login">Go to Login</Link>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Edit Your Profile</h1>
        <p>Update your developer information.</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label>Full Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            required
          />

          <label>Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your username"
            required
          />

          <label>Bio</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell us about yourself"
            rows={3}
          />

          <label>Location</label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Your location"
          />

          <label>GitHub Profile</label>
          <input
            type="url"
            value={github}
            onChange={(e) => setGithub(e.target.value)}
            placeholder="https://github.com/username"
          />

          <label>Portfolio Website</label>
          <input
            type="url"
            value={portfolio}
            onChange={(e) => setPortfolio(e.target.value)}
            placeholder="https://yourportfolio.com"
          />

          {error && <p className="error-message">{error}</p>}
          {success && <p className="success-message">{success}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save Changes"}
          </button>

          <Link to="/dashboard">Cancel and Go Back</Link>
        </form>
      </div>
    </div>
  );
}

export default EditProfile;
