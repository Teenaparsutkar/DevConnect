
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../api/api";

const projects = [
  {
    title: "AI Resume Analyzer",
    description:
      "An AI-powered tool that analyzes resumes and provides improvement suggestions.",
    tech: ["Python", "Machine Learning", "Flask"],
  },
  {
    title: "DevConnect",
    description:
      "A platform for developers to connect, collaborate and showcase projects.",
    tech: ["React", "Node.js", "PostgreSQL"],
  },
  {
    title: "Smart Task Manager",
    description:
      "A task management application to organize daily work efficiently.",
    tech: ["JavaScript", "Express", "MongoDB"],
  },
];

interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  bio?: string | null;
  avatar?: string | null;
  location?: string | null;
  github?: string | null;
  portfolio?: string | null;
}

function Dashboard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    data: user,
    isLoading,
    isError,
  } = useQuery<User>({
    queryKey: ["currentUser"],
    queryFn: async () => {
      const response = await api.get("/auth/me");
      return response.data.data.user;
    },
    retry: false,
  });

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      queryClient.clear();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Unable to logout. Please try again.");
    }
  };

  if (isLoading) {
    return <div className="auth-page">Loading your dashboard...</div>;
  }

  if (isError || !user) {
    return (
      <div className="auth-page">
        Unable to load your profile. Please login again.
      </div>
    );
  }

  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-logo">D</div>
          <span>DevConnect</span>
        </div>

        <nav className="sidebar-nav">
          <a className="nav-item active" href="#overview">
            ▦ Dashboard
          </a>
          <a className="nav-item" href="#projects">
            ▣ Projects
          </a>
          <a className="nav-item" href="#developers">
            ♙ Developers
          </a>
          <a className="nav-item" href="#activity">
            ◷ Activity
          </a>
          <a className="nav-item" href="#profile">
            ◎ My Profile
          </a>
        </nav>

        <div className="sidebar-bottom">
          <button
            type="button"
            className="nav-item logout-link"
            onClick={handleLogout}
          >
            ↪ Logout
          </button>
        </div>
      </aside>

      <main className="dashboard-main" id="overview">
        <header className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p>
              Welcome back, {user.name}! Here's what's happening in your
              community.
            </p>
          </div>

          <div className="user-avatar">
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} />
            ) : (
              initials
            )}
          </div>
        </header>

        <section className="welcome-banner">
          <div>
            <span>YOUR DEVELOPER SPACE</span>
            <h2>Build. Connect. Grow.</h2>
            <p>
              Discover developers, share your projects and grow together.
            </p>
          </div>
          <div className="welcome-symbol">{"</>"}</div>
        </section>

        {/* My Profile Section */}
        <section className="dashboard-section" id="profile">
          <div className="section-heading">
            <div>
              <h2>My Profile</h2>
              <p>Your developer identity.</p>
            </div>

            <Link to="/profile/edit" className="edit-profile-btn">
              Edit Profile
            </Link>
          </div>

          <div className="activity-card">
            <div className="activity-avatar">
              {initials}
            </div>

            <div>
              <strong>{user.name}</strong>
              <p>@{user.username}</p>
              <p>{user.email}</p>

              {user.bio && <p>{user.bio}</p>}
              {user.location && <p>Location: {user.location}</p>}
              {user.github && (
                <p>
                  GitHub:{" "}
                  <a href={user.github} target="_blank" rel="noreferrer">
                    {user.github}
                  </a>
                </p>
              )}
              {user.portfolio && (
                <p>
                  Portfolio:{" "}
                  <a href={user.portfolio} target="_blank" rel="noreferrer">
                    {user.portfolio}
                  </a>
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Statistics Section */}
        <section className="stats-grid">
          <div className="stat-card">
            <span>My Projects</span>
            <h2>12</h2>
            <p>Projects showcased</p>
          </div>

          <div className="stat-card">
            <span>Connections</span>
            <h2>48</h2>
            <p>Developer network</p>
          </div>

          <div className="stat-card">
            <span>Skills</span>
            <h2>08</h2>
            <p>Skills listed</p>
          </div>

          <div className="stat-card">
            <span>Endorsements</span>
            <h2>16</h2>
            <p>Skills recognized</p>
          </div>
        </section>

        {/* Featured Projects Section */}
        <section className="dashboard-section" id="projects">
          <div className="section-heading">
            <div>
              <h2>Featured Projects</h2>
              <p>Explore projects from the developer community.</p>
            </div>
            <button className="small-button">+ Add Project</button>
          </div>

          <div className="project-grid">
            {projects.map((project) => (
              <article className="project-card" key={project.title}>
                <div className="project-icon">{"</>"}</div>
                <h3>{project.title}</h3>
                <p>{project.description}</p>

                <div className="tech-list">
                  {project.tech.map((technology) => (
                    <span key={technology}>{technology}</span>
                  ))}
                </div>

                <button className="project-link">View Project →</button>
              </article>
            ))}
          </div>
        </section>

        {/* Recent Activity Section */}
        <section className="dashboard-section" id="activity">
          <div className="section-heading">
            <div>
              <h2>Recent Activity</h2>
              <p>Stay updated with your developer network.</p>
            </div>
          </div>

          <div className="activity-card">
            <div className="activity-avatar">A</div>
            <div>
              <strong>Alex Morgan</strong>
              <p>Published a new project: AI Code Assistant</p>
              <span>2 hours ago</span>
            </div>
          </div>

          <div className="activity-card">
            <div className="activity-avatar purple">S</div>
            <div>
              <strong>Sarah Wilson</strong>
              <p>Shared a new article about React development</p>
              <span>5 hours ago</span>
            </div>
          </div>
        </section>

        <footer className="dashboard-footer">
          © 2026 DevConnect. Built for the developer community.
        </footer>
      </main>
    </div>
  );
}

export default Dashboard;
