
import { useEffect, useState } from "react";
import "./App.css";

const initialProfile = {
  name: "Alex Morgan",
  title: "Creative Developer & Designer",
  email: "alex@example.com",
  location: "Dubai, UAE",
  about:
    "I am a passionate creative developer who enjoys building modern digital experiences. I combine design, technology and creativity to solve real-world problems.",
  website: "https://example.com",
  skills: ["React", "JavaScript", "UI/UX Design", "CSS", "Python"],
  projects: [
    {
      name: "Portfolio Website",
      description: "A responsive personal portfolio showcasing my skills and work.",
      link: "https://example.com"
    },
    {
      name: "Smart Dashboard",
      description: "A modern dashboard for visualizing business information.",
      link: "https://example.com"
    }
  ]
};

const themes = {
  purple: {
    name: "Purple",
    color: "#9b7aff",
    background: "#151326"
  },
  blue: {
    name: "Ocean Blue",
    color: "#48a9ff",
    background: "#101c2c"
  },
  green: {
    name: "Emerald",
    color: "#35d6a0",
    background: "#10251f"
  },
  orange: {
    name: "Sunset",
    color: "#ff9b65",
    background: "#291b20"
  }
};

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function exportPortfolio(profile, theme) {
  const safe = escapeHTML;
  const skills = profile.skills.map(
    skill => `<span class="skill">${safe(skill)}</span>`
  ).join("");

  const projects = profile.projects.map(project => {
    const link = safe(project.link);
    const validLink = /^https?:\/\//i.test(link);
    return `
      <article class="project">
        <h3>${safe(project.name)}</h3>
        <p>${safe(project.description)}</p>
        ${validLink ? `<a href="${link}" target="_blank" rel="noopener noreferrer">View project ↗</a>` : ""}
      </article>
    `;
  }).join("");

  const website = /^https?:\/\//i.test(profile.website)
    ? `<a href="${safe(profile.website)}" target="_blank" rel="noopener noreferrer">Personal Website ↗</a>`
    : "";

  const email = safe(profile.email);
  const emailLink = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)
    ? `<a href="mailto:${email}">${email}</a>`
    : "";

  const color = theme.color;
  const background = theme.background;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="description" content="${safe(profile.about)}">
<title>${safe(profile.name)} | Portfolio</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:${background};color:#f8fafc;font-family:Arial,sans-serif;line-height:1.7}
main{max-width:900px;margin:auto;padding:70px 24px}
.hero{padding:55px 0;border-bottom:1px solid #ffffff20}
.tag{color:${color};font-weight:bold;text-transform:uppercase;letter-spacing:3px;font-size:12px}
h1{font-size:clamp(42px,8vw,76px);line-height:1.1;margin:18px 0}
h2{margin-top:55px;font-size:26px}
h3{margin-top:0}
.muted{color:#b6bfd0}
a{color:${color};text-decoration:none}
.skills{display:flex;flex-wrap:wrap;gap:10px}
.skill{padding:9px 15px;border:1px solid #ffffff25;border-radius:30px}
.projects{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:18px}
.project{padding:23px;background:#ffffff0a;border:1px solid #ffffff20;border-radius:15px}
footer{margin-top:65px;padding-top:25px;border-top:1px solid #ffffff20;color:#aab3c5}
.contact{display:flex;flex-wrap:wrap;gap:20px}
</style>
</head>
<body>
<main>
<header class="hero">
<div class="tag">Personal Portfolio</div>
<h1>${safe(profile.name)}</h1>
<h2 style="margin:0;color:${color}">${safe(profile.title)}</h2>
<p class="muted">${safe(profile.location)}</p>
<p>${safe(profile.about)}</p>
<div class="contact">${emailLink}${website}</div>
</header>
<section>
<h2>My Skills</h2>
<div class="skills">${skills}</div>
</section>
<section>
<h2>Featured Projects</h2>
<div class="projects">${projects}</div>
</section>
<footer>© ${new Date().getFullYear()} ${safe(profile.name)}. All rights reserved.</footer>
</main>
</body>
</html>`;

  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "my-portfolio.html";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function App() {
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem("smart-portfolio-profile");
      return saved ? JSON.parse(saved) : initialProfile;
    } catch {
      return initialProfile;
    }
  });

  const [themeName, setThemeName] = useState(() => {
    return localStorage.getItem("smart-portfolio-theme") || "purple";
  });

  const [skillInput, setSkillInput] = useState("");
  const [activeTab, setActiveTab] = useState("personal");
  const [previewMode, setPreviewMode] = useState("desktop");
  const [notice, setNotice] = useState("");

  const theme = themes[themeName] || themes.purple;

  useEffect(() => {
    localStorage.setItem("smart-portfolio-profile", JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem("smart-portfolio-theme", themeName);
  }, [themeName]);

  function updateField(field, value) {
    setProfile(current => ({ ...current, [field]: value }));
  }

  function addSkill() {
    const skill = skillInput.trim();
    if (!skill) return;

    if (profile.skills.some(item => item.toLowerCase() === skill.toLowerCase())) {
      setNotice("This skill already exists.");
      return;
    }

    updateField("skills", [...profile.skills, skill]);
    setSkillInput("");
    setNotice("Skill added successfully.");
  }

  function removeSkill(skill) {
    updateField(
      "skills",
      profile.skills.filter(item => item !== skill)
    );
  }

  function addProject() {
    updateField("projects", [
      ...profile.projects,
      {
        name: "New Project",
        description: "Describe your project here.",
        link: ""
      }
    ]);
  }

  function updateProject(index, field, value) {
    const projects = profile.projects.map((project, i) =>
      i === index ? { ...project, [field]: value } : project
    );
    updateField("projects", projects);
  }

  function removeProject(index) {
    updateField(
      "projects",
      profile.projects.filter((_, i) => i !== index)
    );
  }

  function resetProfile() {
    if (!window.confirm("Reset all portfolio information to the sample profile?")) {
      return;
    }
    setProfile(initialProfile);
    setThemeName("purple");
    setNotice("Sample profile restored.");
  }

  function exportFile() {
    exportPortfolio(profile, theme);
    setNotice("Your HTML portfolio has been exported.");
  }

  return (
    <div
      className="app"
      style={{
        "--accent": theme.color,
        "--preview-bg": theme.background
      }}
    >
      <header className="topbar">
        <a className="brand" href="#home">
          <span className="brand-icon">✦</span>
          <span>folio<span className="brand-light">.studio</span></span>
        </a>

        <div className="top-actions">
          <span className="saved-label">
            <span className="status-dot"></span> Saved locally
          </span>
          <button className="export-button" onClick={exportFile}>
            ↓ Export Portfolio
          </button>
        </div>
      </header>

      <main className="workspace" id="home">
        <section className="editor">
          <div className="section-heading">
            <div>
              <p className="eyebrow">PORTFOLIO BUILDER</p>
              <h1>Build your story.</h1>
              <p className="subheading">
                Create a portfolio that makes a lasting impression.
              </p>
            </div>
            <button className="reset-button" onClick={resetProfile}>
              ↺ Reset
            </button>
          </div>

          <div className="tabs">
            {[
              ["personal", "01", "Profile"],
              ["skills", "02", "Skills"],
              ["projects", "03", "Projects"],
              ["design", "04", "Design"]
            ].map(([id, number, label]) => (
              <button
                key={id}
                className={`tab ${activeTab === id ? "active" : ""}`}
                onClick={() => setActiveTab(id)}
              >
                <span>{number}</span> {label}
              </button>
            ))}
          </div>

          <div className="editor-content">
            {activeTab === "personal" && (
              <div className="form-section">
                <h2>Personal information</h2>
                <p className="form-description">
                  Introduce yourself to the world.
                </p>

                <label>Full name</label>
                <input
                  value={profile.name}
                  onChange={e => updateField("name", e.target.value)}
                  placeholder="Your full name"
                />

                <label>Professional title</label>
                <input
                  value={profile.title}
                  onChange={e => updateField("title", e.target.value)}
                  placeholder="e.g. Software Developer"
                />

                <label>Email address</label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={e => updateField("email", e.target.value)}
                  placeholder="you@example.com"
                />

                <label>Location</label>
                <input
                  value={profile.location}
                  onChange={e => updateField("location", e.target.value)}
                  placeholder="City, Country"
                />

                <label>About me</label>
                <textarea
                  rows="5"
                  value={profile.about}
                  onChange={e => updateField("about", e.target.value)}
                  placeholder="Write something about yourself..."
                />

                <label>Personal website URL</label>
                <input
                  value={profile.website}
                  onChange={e => updateField("website", e.target.value)}
                  placeholder="https://example.com"
                />
              </div>
            )}

            {activeTab === "skills" && (
              <div className="form-section">
                <h2>My skills</h2>
                <p className="form-description">
                  Highlight your expertise and strengths.
                </p>

                <label>Add a skill</label>
                <div className="add-row">
                  <input
                    value={skillInput}
                    onChange={e => setSkillInput(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && addSkill()}
                    placeholder="e.g. React, Python, Marketing"
                  />
                  <button onClick={addSkill}>+ Add</button>
                </div>

                <div className="skill-list">
                  {profile.skills.map(skill => (
                    <div className="skill-item" key={skill}>
                      {skill}
                      <button
                        aria-label={`Remove ${skill}`}
                        onClick={() => removeSkill(skill)}
                      >×</button>
                    </div>
                  ))}
                </div>

                <p className="helper-text">
                  Tip: Include both technical and professional skills.
                </p>
              </div>
            )}

            {activeTab === "projects" && (
              <div className="form-section">
                <div className="project-heading">
                  <div>
                    <h2>Featured projects</h2>
                    <p className="form-description">
                      Showcase your best work.
                    </p>
                  </div>
                  <button className="add-project" onClick={addProject}>
                    + Add project
                  </button>
                </div>

                {profile.projects.map((project, index) => (
                  <div className="project-form" key={index}>
                    <div className="project-form-heading">
                      <strong>Project {index + 1}</strong>
                      <button
                        className="remove-button"
                        onClick={() => removeProject(index)}
                      >
                        Remove
                      </button>
                    </div>

                    <label>Project name</label>
                    <input
                      value={project.name}
                      onChange={e =>
                        updateProject(index, "name", e.target.value)
                      }
                    />

                    <label>Description</label>
                    <textarea
                      rows="3"
                      value={project.description}
                      onChange={e =>
                        updateProject(index, "description", e.target.value)
                      }
                    />

                    <label>Project URL</label>
                    <input
                      value={project.link}
                      onChange={e =>
                        updateProject(index, "link", e.target.value)
                      }
                      placeholder="https://example.com"
                    />
                  </div>
                ))}

                {profile.projects.length === 0 && (
                  <p className="empty-message">No projects added yet.</p>
                )}
              </div>
            )}

            {activeTab === "design" && (
              <div className="form-section">
                <h2>Choose your style</h2>
                <p className="form-description">
                  Give your portfolio a personal touch.
                </p>

                <div className="theme-grid">
                  {Object.entries(themes).map(([id, item]) => (
                    <button
                      key={id}
                      className={`theme-card ${themeName === id ? "selected" : ""}`}
                      onClick={() => setThemeName(id)}
                    >
                      <div
                        className="theme-swatch"
                        style={{ background: item.background }}
                      >
                        <span style={{ background: item.color }}></span>
                        <span style={{ background: item.color }}></span>
                      </div>
                      <strong>{item.name}</strong>
                      {themeName === id && (
                        <span className="selected-mark">✓</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {notice && (
              <p className="notice" role="status">
                {notice}
                <button onClick={() => setNotice("")}>×</button>
              </p>
            )}
          </div>

          <div className="editor-footer">
            <span>✦ Your changes are saved automatically</span>
            <button onClick={exportFile}>Export HTML ↗</button>
          </div>
        </section>

        <section className="preview-section">
          <div className="preview-heading">
            <div>
              <p className="eyebrow">LIVE PREVIEW</p>
              <h2>Your portfolio</h2>
            </div>
            <div className="preview-switch">
              <button
                className={previewMode === "desktop" ? "selected" : ""}
                onClick={() => setPreviewMode("desktop")}
                title="Desktop preview"
              >▣</button>
              <button
                className={previewMode === "mobile" ? "selected" : ""}
                onClick={() => setPreviewMode("mobile")}
                title="Mobile preview"
              >▯</button>
            </div>
          </div>

          <div className="preview-canvas">
            <div
              className={`portfolio-preview ${previewMode}`}
              style={{ background: theme.background }}
            >
              <div className="preview-nav">
                <strong>{profile.name || "Your Name"}</strong>
                <span>PORTFOLIO</span>
              </div>

              <div className="preview-hero">
                <div className="preview-avatar">
                  {(profile.name || "Y").trim().charAt(0).toUpperCase()}
                </div>
                <p className="preview-kicker" style={{ color: theme.color }}>
                  HELLO, I'M
                </p>
                <h1>{profile.name || "Your Name"}</h1>
                <h3 style={{ color: theme.color }}>
                  {profile.title || "Your Professional Title"}
                </h3>
                <p className="preview-location">
                  ◎ {profile.location || "Your Location"}
                </p>
                <p className="preview-about">
                  {profile.about || "Your introduction will appear here."}
                </p>
                {profile.email && (
                  <a className="preview-contact" href={`mailto:${profile.email}`}>
                    Get in touch ↗
                  </a>
                )}
              </div>

              <div className="preview-block">
                <p className="preview-kicker" style={{ color: theme.color }}>
                  WHAT I DO
                </p>
                <h2>Skills & Expertise</h2>
                <div className="preview-skills">
                  {profile.skills.map(skill => (
                    <span key={skill}>{skill}</span>
                  ))}
                  {profile.skills.length === 0 && (
                    <span>Add your skills</span>
                  )}
                </div>
              </div>

              <div className="preview-block">
                <p className="preview-kicker" style={{ color: theme.color }}>
                  MY WORK
                </p>
                <h2>Selected Projects</h2>
                <div className="preview-projects">
                  {profile.projects.map((project, index) => (
                    <article key={index}>
                      <span className="project-number">
                        0{index + 1}
                      </span>
                      <h3>{project.name || "Untitled project"}</h3>
                      <p>{project.description}</p>
                    </article>
                  ))}
                  {profile.projects.length === 0 && (
                    <p>Add projects to showcase your work.</p>
                  )}
                </div>
              </div>

              <div className="preview-end">
                <span>LET'S CONNECT</span>
                <h2>Have a project in mind?</h2>
                <p>{profile.email}</p>
                <small>
                  © {new Date().getFullYear()} {profile.name}
                </small>
              </div>
            </div>
          </div>

          <div className="preview-tip">
            <span>✦</span>
            Your portfolio updates instantly as you edit.
          </div>
        </section>
      </main>

      <footer className="app-footer">
        <span>✦ folio.studio</span>
        <span>Built for creators, developers and dreamers.</span>
        <span>Version 1.0.0</span>
      </footer>
    </div>
  );
}

export default App;
