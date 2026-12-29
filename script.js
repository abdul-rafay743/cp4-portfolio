(function () {
  const grid = document.getElementById("projects-grid");
  const filterBar = document.getElementById("filter-bar");

  // Hydrate GitHub profile links from PROFILE
  if (typeof PROFILE !== "undefined" && PROFILE.githubUrl) {
    ["nav-github", "hero-github", "footer-github"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.href = PROFILE.githubUrl;
    });
  }

  // Hydrate summary stats
  const totalEl = document.getElementById("stat-total");
  const coursesEl = document.getElementById("stat-courses");
  const projectsEl = document.getElementById("stat-projects");
  const assignmentsEl = document.getElementById("stat-assignments");

  const uniqueCourses = new Set(PROJECTS.map((p) => p.course));
  const projectCount = PROJECTS.filter((p) => p.type === "Project").length;
  const assignmentCount = PROJECTS.filter((p) => p.type === "Assignment").length;

  function setStat(valId, labelId, count, singular, plural) {
    const valEl = document.getElementById(valId);
    const labelEl = document.getElementById(labelId);
    if (valEl) valEl.textContent = String(count);
    if (labelEl) labelEl.textContent = count === 1 ? singular : plural;
  }

  setStat("stat-total", "stat-total-label", PROJECTS.length, "Work", "Works");
  setStat("stat-courses", "stat-courses-label", uniqueCourses.size, "Course", "Courses");
  setStat("stat-projects", "stat-projects-label", projectCount, "Project", "Projects");
  setStat("stat-assignments", "stat-assignments-label", assignmentCount, "Assignment", "Assignments");

  // Add counts to filter buttons
  if (filterBar) {
    filterBar.querySelectorAll(".filter-btn").forEach((btn) => {
      const course = btn.dataset.course;
      const count = course === "All"
        ? PROJECTS.length
        : PROJECTS.filter((p) => p.course === course).length;
      const span = document.createElement("span");
      span.className = "filter-count";
      span.textContent = count;
      btn.appendChild(span);
    });
  }

  const icons = {
    code: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    docs: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    live: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    video: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"/></svg>'
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderCards(courseFilter) {
    const items = courseFilter === "All"
      ? PROJECTS
      : PROJECTS.filter((p) => p.course === courseFilter);

    if (!items.length) {
      grid.innerHTML = '<div class="empty-state">No projects found in this category yet.</div>';
      return;
    }

    grid.innerHTML = items.map((p) => {
      const tagsHtml = (p.tech || [])
        .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
        .join("");

      const actionButtons = [];
      if (p.repo) {
        actionButtons.push(
          `<a class="card-btn card-btn-code" href="${escapeHtml(p.repo)}" target="_blank" rel="noopener noreferrer">${icons.code}Code Repository</a>`
        );
      }
      if (p.docs) {
        actionButtons.push(
          `<a class="card-btn" href="${escapeHtml(p.docs)}" target="_blank" rel="noopener noreferrer">${icons.docs}Documentation</a>`
        );
      }
      if (p.live) {
        actionButtons.push(
          `<a class="card-btn card-btn-live" href="${escapeHtml(p.live)}" target="_blank" rel="noopener noreferrer">${icons.live}Live Demo</a>`
        );
      }
      if (p.video) {
        actionButtons.push(
          `<a class="card-btn card-btn-video" href="${escapeHtml(p.video)}" target="_blank" rel="noopener noreferrer">${icons.video}Demo Video</a>`
        );
      }

      const noteHtml = "";

      return `
        <article class="card">
          <div class="card-badges">
            <span class="badge badge-course" data-course="${escapeHtml(p.course)}">${escapeHtml(p.course)}</span>
            <span class="badge badge-type">${escapeHtml(p.type)}</span>
          </div>
          <h3 class="card-title">${escapeHtml(p.title)}</h3>
          <p class="card-desc">${escapeHtml(p.description)}</p>
          <div class="tags">${tagsHtml}</div>
          <div class="card-actions">${actionButtons.join("")}</div>
          ${noteHtml}
        </article>
      `;
    }).join("");
  }

  renderCards("All");

  if (filterBar) {
    filterBar.addEventListener("click", (event) => {
      const btn = event.target.closest(".filter-btn");
      if (!btn) return;
      const selected = btn.dataset.course || "All";

      filterBar.querySelectorAll(".filter-btn").forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-pressed", String(isActive));
      });

      renderCards(selected);
    });
  }
})();
