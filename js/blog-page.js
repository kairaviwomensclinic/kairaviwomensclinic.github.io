/* ============================================================================
   Kairavi Women's Clinic — Standalone Blog Post Renderer
   Renders full article pages under /blog/<slug>/ with clean shareable URLs.
   ========================================================================== */

(function () {
  const clinic = window.KAIRAVI_CLINIC;
  const posts = window.KAIRAVI_BLOG || [];
  const slug = document.body.getAttribute("data-blog-slug");
  const target = document.getElementById("articleMount");

  if (!target || !slug) return;

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text == null ? "" : String(text);
    return div.innerHTML;
  }

  const post = posts.find(function (p) { return p.slug === slug; });
  if (!post) {
    target.innerHTML = '<div class="article-inner"><h1>Article not found</h1><p style="margin-top:12px;"><a href="../../#blog" class="btn btn-rose">Back to Clinic Blog</a></p></div>';
    return;
  }

  const coverSrc = post.cover && post.cover.src ? "../../" + post.cover.src : "../../images/clinic-interior.jpg";
  const coverAlt = (post.cover && post.cover.alt) || post.title;
  const catLabel = post.categoryLabel || "Clinic Blog";
  const catTheme = post.categoryTheme || "teal";
  const shareUrl = clinic.siteUrl.replace(/\/$/, "") + "/blog/" + post.slug + "/";

  const contentHtml = (post.content || [])
    .map(function (sec) {
      const heading = sec.heading ? "<h3>" + escapeHtml(sec.heading) + "</h3>" : "";
      const paras = (sec.paragraphs || []).map(function (p) { return "<p>" + escapeHtml(p) + "</p>"; }).join("");
      const bullets = sec.bullets && sec.bullets.length
        ? "<ul>" + sec.bullets.map(function (b) { return "<li>" + escapeHtml(b) + "</li>"; }).join("") + "</ul>"
        : "";

      let calloutHtml = "";
      if (sec.callout) {
        const cTheme = sec.callout.theme || "teal";
        const cParas = (sec.callout.paragraphs || []).map(function (p) { return "<p>" + escapeHtml(p) + "</p>"; }).join("");
        const cBullets = sec.callout.bullets && sec.callout.bullets.length
          ? '<ul class="check-list" style="list-style:none;padding:0;margin-top:8px;">' +
            sec.callout.bullets.map(function (b) { return "<li>" + escapeHtml(b) + "</li>"; }).join("") +
            "</ul>"
          : "";
        calloutHtml =
          '<div class="blog-callout theme-' + escapeHtml(cTheme) + '">' +
            (sec.callout.title ? "<h4>" + escapeHtml(sec.callout.title) + "</h4>" : "") +
            cParas + cBullets +
          "</div>";
      }

      let mythsHtml = "";
      if (sec.mythCards && sec.mythCards.length) {
        mythsHtml =
          '<div class="myth-grid">' +
          sec.mythCards
            .map(function (m) {
              return (
                '<article class="myth-card">' +
                  '<div class="myth-head">' +
                    '<span class="myth-num">' + escapeHtml(m.num) + "</span>" +
                    '<div class="myth-badge">Myth: ' + escapeHtml(m.myth) + "</div>" +
                  "</div>" +
                  '<div class="fact-line"><strong>Fact:</strong> ' + escapeHtml(m.fact) + "</div>" +
                  "<p>" + escapeHtml(m.body) + "</p>" +
                  (m.tip ? '<div class="myth-tip">💡 <strong>Clinic tip:</strong> ' + escapeHtml(m.tip) + "</div>" : "") +
                "</article>"
              );
            })
            .join("") +
          "</div>";
      }

      let quizHtml = "";
      if (sec.quiz && sec.quiz.length) {
        quizHtml =
          '<div style="margin-top:12px;">' +
          sec.quiz
            .map(function (q) {
              return (
                '<details class="faq-item">' +
                  "<summary>" + escapeHtml(q.question) + '<span class="faq-plus">+</span></summary>' +
                  '<div class="faq-answer">' + escapeHtml(q.answer) + "</div>" +
                "</details>"
              );
            })
            .join("") +
          "</div>";
      }

      let decadesHtml = "";
      if (sec.decadeCards && sec.decadeCards.length) {
        decadesHtml =
          '<div class="decade-grid">' +
          sec.decadeCards
            .map(function (d) {
              const itemsHtml = (d.items || [])
                .map(function (it) {
                  return "<li><strong>" + escapeHtml(it.label) + ":</strong> " + escapeHtml(it.detail) + "</li>";
                })
                .join("");
              return (
                '<article class="decade-card" data-theme="' + escapeHtml(d.theme || "teal") + '">' +
                  '<span class="pill theme-' + escapeHtml(d.theme || "teal") + '">' + escapeHtml(d.badge) + "</span>" +
                  "<h4>" + escapeHtml(d.title) + "</h4>" +
                  (d.subtitle ? '<p style="margin-top:6px;">' + escapeHtml(d.subtitle) + "</p>" : "") +
                  '<ul class="decade-list">' + itemsHtml + "</ul>" +
                  (d.note ? '<div class="decade-note">ℹ️ ' + escapeHtml(d.note) + "</div>" : "") +
                  (d.misconception
                    ? '<div class="decade-misconception"><strong>Common misconception — "' + escapeHtml(d.misconception.myth) + '":</strong> ' + escapeHtml(d.misconception.truth) + "</div>"
                    : "") +
                "</article>"
              );
            })
            .join("") +
          "</div>";
      }

      let tableHtml = "";
      if (sec.checkTable && sec.checkTable.length) {
        const col1 = (sec.tableHeaders && sec.tableHeaders[0]) || "Health Check";
        const col2 = (sec.tableHeaders && sec.tableHeaders[1]) || "When to Discuss";
        tableHtml =
          '<div class="check-table-wrap"><table class="check-table"><thead><tr><th>' + escapeHtml(col1) + "</th><th>" + escapeHtml(col2) + "</th></tr></thead><tbody>" +
          sec.checkTable
            .map(function (row) {
              return "<tr><td><strong>" + escapeHtml(row.check) + "</strong></td><td>" + escapeHtml(row.when) + "</td></tr>";
            })
            .join("") +
          "</tbody></table></div>";
      }

      let doDontHtml = "";
      if (sec.doDont) {
        doDontHtml =
          '<div class="do-dont-grid">' +
            '<div class="do-box"><h4>✓ Do</h4><ul>' +
              (sec.doDont.dos || []).map(function (d) { return "<li>" + escapeHtml(d) + "</li>"; }).join("") +
            "</ul></div>" +
            '<div class="dont-box"><h4>✕ Don\'t</h4><ul>' +
              (sec.doDont.donts || []).map(function (d) { return "<li>" + escapeHtml(d) + "</li>"; }).join("") +
            "</ul></div>" +
          "</div>";
      }

      let redFlagHtml = "";
      if (sec.redFlagBox) {
        redFlagHtml =
          '<div class="red-flag-box" style="margin-top:18px;">' +
            "<h3>" + escapeHtml(sec.redFlagBox.title) + "</h3>" +
            (sec.redFlagBox.intro ? '<p style="color:#7f1d1d;margin-top:6px;">' + escapeHtml(sec.redFlagBox.intro) + "</p>" : "") +
            "<ul>" + (sec.redFlagBox.bullets || []).map(function (b) { return "<li>" + escapeHtml(b) + "</li>"; }).join("") + "</ul>" +
            (sec.redFlagBox.closing ? '<p style="color:#7f1d1d;margin-top:10px;font-weight:600;">' + escapeHtml(sec.redFlagBox.closing) + "</p>" : "") +
          "</div>";
      }

      return '<div class="modal-section">' + heading + paras + bullets + calloutHtml + doDontHtml + mythsHtml + decadesHtml + tableHtml + redFlagHtml + quizHtml + "</div>";
    })
    .join("");

  const sourcesHtml = post.sources && post.sources.length
    ? '<div class="sources-box"><strong>Medical Sources &amp; Guidelines:</strong><ul style="margin:8px 0 0;padding-left:18px;">' +
      post.sources
        .map(function (s) {
          return '<li><a href="' + escapeHtml(s.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(s.title) + " ↗</a></li>";
        })
        .join("") +
      "</ul></div>"
    : "";

  const otherPosts = posts.filter(function (p) { return p.slug !== post.slug; });
  const moreHtml = otherPosts.length
    ? '<div style="margin-top:28px;padding-top:22px;border-top:1px solid var(--line);">' +
        '<h3 style="font-size:20px;margin-bottom:12px;">More from Kairavi Clinic Blog</h3>' +
        '<div style="display:flex;flex-wrap:wrap;gap:10px;">' +
          otherPosts.map(function (op) {
            return '<a href="../' + escapeHtml(op.slug) + '/" class="btn btn-outline btn-sm">' + escapeHtml(op.title) + " →</a>";
          }).join("") +
        "</div>" +
      "</div>"
    : "";

  target.innerHTML =
    '<img class="article-hero-img" src="' + escapeHtml(coverSrc) + '" alt="' + escapeHtml(coverAlt) + '">' +
    '<div class="article-inner">' +
      '<nav class="breadcrumb" aria-label="Breadcrumb">' +
        '<a href="../../">Home</a> <span>›</span> <a href="../../#blog">Blog</a> <span>›</span> <span>' + escapeHtml(catLabel) + "</span>" +
      "</nav>" +
      '<span class="pill theme-' + escapeHtml(catTheme) + '">' + escapeHtml(catLabel) + "</span>" +
      '<h1 style="font-size:clamp(26px,3.6vw,38px);margin-top:12px;">' + escapeHtml(post.title) + "</h1>" +
      '<p style="font-size:14px;color:var(--teal);font-weight:700;margin-top:10px;">Reviewed by ' + escapeHtml(post.author) + " · " + escapeHtml(post.dateDisplay) + " · " + escapeHtml(post.readingTime) + "</p>" +
      '<div class="share-bar">' +
        '<span class="share-label">Share this article with patients or family:</span>' +
        '<button type="button" class="share-btn" id="copyArticleLinkBtn">🔗 Copy Link</button>' +
        '<a class="share-btn wa" href="https://wa.me/?text=' + encodeURIComponent(post.title + " — Read on Kairavi Women's Clinic: " + shareUrl) + '" target="_blank" rel="noopener noreferrer">💬 Share on WhatsApp</a>' +
      "</div>" +
      contentHtml +
      '<div style="margin-top:26px;padding:20px;border-radius:16px;background:linear-gradient(135deg,var(--rose-soft) 0%,var(--teal-soft) 100%);border:1px solid var(--line);display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between;">' +
        '<div><strong style="font-size:16px;">Questions about your own health?</strong><p style="font-size:13.5px;color:var(--ink-soft);margin-top:2px;">Consult Dr. Santhalakshmi S · Mon–Sat, 6:00 PM – 9:00 PM · Kelambakkam</p></div>' +
        '<a href="https://wa.me/' + clinic.whatsapp + '?text=' + encodeURIComponent("Hello Dr. Santhalakshmi / Kairavi Women's Clinic, I read your article \"" + post.title + "\" and would like to book a consultation.") + '" target="_blank" rel="noopener noreferrer" class="btn btn-rose btn-sm">Book Appointment →</a>' +
      "</div>" +
      sourcesHtml +
      '<div style="margin-top:20px;padding:14px 16px;border-radius:12px;background:var(--bg-soft);border:1px solid var(--line);font-size:13px;color:var(--ink-soft);">' +
        '<strong>Medical disclaimer:</strong> This article provides general health awareness and does not replace a personal consultation with Dr. Santhalakshmi S. Call or WhatsApp <a href="tel:+917358679920" style="color:var(--rose-deep);font-weight:700;">+91 73586 79920</a> for individual advice.' +
      "</div>" +
      moreHtml +
    "</div>";

  const copyBtn = document.getElementById("copyArticleLinkBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      const urlToCopy = window.location.protocol.startsWith("http") ? window.location.href : shareUrl;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(urlToCopy).then(function () {
          copyBtn.textContent = "✓ Link Copied!";
          setTimeout(function () { copyBtn.textContent = "🔗 Copy Link"; }, 2200);
        });
      } else {
        window.prompt("Copy this article link:", urlToCopy);
      }
    });
  }
})();
