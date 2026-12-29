/* ============================================================================
   Kairavi Women's Clinic — Interactive App Logic
   Drives services directory, full medical article modal, blog library,
   pregnancy due-date calculator, first-visit checklist, and WhatsApp booking.
   ========================================================================== */

(function () {
  const clinic = window.KAIRAVI_CLINIC;
  const articles = window.KAIRAVI_ARTICLES || [];
  const blogPosts = window.KAIRAVI_BLOG || [];

  // Deterministic local image pool for blog posts without explicit cover
  const LOCAL_BLOG_COVERS = [
    { src: "images/pregnancy-care.jpg", alt: "Pregnancy care at Kairavi Women's Clinic" },
    { src: "images/gynecology.jpg", alt: "Doctor consulting a patient at the clinic" },
    { src: "images/wellness-preventive.jpg", alt: "Women's wellness and preventive care" },
    { src: "images/adolescent-reproductive.jpg", alt: "Reproductive and adolescent health support" },
    { src: "images/menopause-care.jpg", alt: "Confident midlife and menopause care" },
    { src: "images/clinic-interior.jpg", alt: "Bright consultation room at Kairavi Women's Clinic" },
    { src: "images/family-planning.jpg", alt: "Supportive family planning counselling" },
    { src: "images/articles/pcos-and-hormonal-disorder-management.jpg", alt: "Hormonal health and PCOS guidance" },
    { src: "images/articles/antenatal-and-postnatal-care.jpg", alt: "Antenatal and postnatal care" },
    { src: "images/articles/menstrual-disorder-treatment.jpg", alt: "Menstrual cycle health guidance" }
  ];

  function hashSlug(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) {
      h = ((h << 5) - h + str.charCodeAt(i)) | 0;
    }
    return Math.abs(h);
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text == null ? "" : String(text);
    return div.innerHTML;
  }

  function resolveBlogCover(post) {
    if (post.cover && post.cover.src) {
      return { src: post.cover.src, alt: post.cover.alt || post.title };
    }
    return LOCAL_BLOG_COVERS[hashSlug(post.slug) % LOCAL_BLOG_COVERS.length];
  }

  function classifyBlogPost(post) {
    if (post.categoryLabel && post.categoryTheme) {
      return { key: "wellness", label: post.categoryLabel, theme: post.categoryTheme };
    }
    const s = (post.slug + " " + post.title).toLowerCase();
    if (
      s.includes("pregnan") ||
      s.includes("morning-sickness") ||
      s.includes("trimester") ||
      s.includes("gestational") ||
      s.includes("ultrasound") ||
      s.includes("pre-eclampsia")
    ) {
      return { key: "pregnancy", label: "Pregnancy & Birth", theme: "rose" };
    }
    if (s.includes("pcos") || s.includes("menstrual") || s.includes("period") || s.includes("menopause")) {
      return { key: "hormones", label: "Periods & Hormones", theme: "plum" };
    }
    if (
      s.includes("endometriosis") ||
      s.includes("fibroid") ||
      s.includes("cervical") ||
      s.includes("vaginal") ||
      s.includes("gynaecologist") ||
      s.includes("contraception")
    ) {
      return { key: "conditions", label: "Conditions & Screening", theme: "teal" };
    }
    return { key: "wellness", label: "Nutrition & Postnatal", theme: "emerald" };
  }

  // ==================== 1. CLINIC STATUS PILL (IST) ====================
  function updateClinicStatus() {
    const dot = document.getElementById("clinicStatusDot");
    const text = document.getElementById("clinicStatusText");
    if (!dot || !text) return;

    // Convert current UTC time to IST (UTC+5:30)
    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    const ist = new Date(utcMs + 330 * 60000);
    const day = ist.getDay(); // 0 = Sunday
    const minutes = ist.getHours() * 60 + ist.getMinutes();

    if (day === 0) {
      dot.classList.add("closed");
      text.textContent = "Sunday Closed · Open Mon–Sat 6–9 PM";
    } else if (minutes >= 18 * 60 && minutes < 21 * 60) {
      dot.classList.remove("closed");
      text.textContent = "Open Now · Until 9:00 PM";
    } else if (minutes < 18 * 60) {
      dot.classList.add("closed");
      text.textContent = "Evening Clinic Today · 6:00 PM – 9:00 PM";
    } else {
      dot.classList.add("closed");
      text.textContent = "Closed for Tonight · Open Mon–Sat 6–9 PM";
    }
  }

  // ==================== 2. MOBILE MENU & BOOKING ====================
  function initNavigation() {
    const toggle = document.getElementById("navToggle");
    const drawer = document.getElementById("mobileDrawer");
    if (toggle && drawer) {
      toggle.addEventListener("click", function () {
        const isOpen = drawer.classList.toggle("open");
        toggle.setAttribute("aria-expanded", String(isOpen));
      });
      drawer.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
          drawer.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
        });
      });
    }

    const bookingForm = document.getElementById("quickBookingForm");
    if (bookingForm) {
      bookingForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const name = (document.getElementById("bkName").value || "").trim();
        const day = document.getElementById("bkDay").value;
        const reason = document.getElementById("bkReason").value;
        const greeting = name ? "Hello Dr. Santhalakshmi / Kairavi Women's Clinic, my name is " + name + "." : "Hello Kairavi Women's Clinic,";
        const msg = greeting + " I would like to book an appointment for " + reason + ". Preferred day: " + day + ".";
        window.open("https://wa.me/" + clinic.whatsapp + "?text=" + encodeURIComponent(msg), "_blank", "noopener,noreferrer");
      });
    }
  }

  // ==================== 3. CARE STAGES ====================
  function renderStages() {
    const grid = document.getElementById("stagesGrid");
    if (!grid) return;
    grid.innerHTML = clinic.stages
      .map(function (s) {
        return (
          '<article class="stage-card" data-theme="' + escapeHtml(s.theme) + '">' +
            '<div class="stage-img"><img src="' + escapeHtml(s.image) + '" alt="' + escapeHtml(s.alt) + '" loading="lazy"></div>' +
            '<div class="stage-body">' +
              '<span class="pill theme-' + escapeHtml(s.theme) + '">' + escapeHtml(s.tag) + '</span>' +
              '<h3>' + escapeHtml(s.name) + '</h3>' +
              '<p>' + escapeHtml(s.description) + '</p>' +
            '</div>' +
          '</article>'
        );
      })
      .join("");
  }

  // ==================== 4. DOCTOR PROFILE & TABS ====================
  function renderDoctor() {
    const doc = clinic.doctor;
    const heading = document.getElementById("doctorHeading");
    const role = document.getElementById("doctorRole");
    const bio = document.getElementById("doctorBio");
    const badges = document.getElementById("doctorBadges");
    const panel = document.getElementById("doctorTabPanel");

    if (heading) heading.textContent = doc.fullHeading;
    if (role) role.textContent = doc.title + " · " + doc.experienceYears;
    if (bio) {
      bio.innerHTML = doc.bio.map(function (p) { return "<p>" + escapeHtml(p) + "</p>"; }).join("");
    }
    if (badges) {
      badges.innerHTML = doc.credentials
        .map(function (c, i) {
          const theme = i % 2 === 0 ? "theme-rose" : "theme-teal";
          return '<span class="pill ' + theme + '">' + escapeHtml(c) + "</span>";
        })
        .join("");
    }

    function renderDocTab(tabKey) {
      if (!panel) return;
      if (tabKey === "qualifications") {
        panel.innerHTML =
          '<ul class="qual-list">' +
          doc.qualifications
            .map(function (q) {
              return (
                '<li class="qual-item">' +
                  '<div><strong>' + escapeHtml(q.degree) + '</strong><span class="place">' + escapeHtml(q.place) + '</span></div>' +
                  '<span class="pill theme-sky">' + escapeHtml(q.badge) + '</span>' +
                '</li>'
              );
            })
            .join("") +
          "</ul>";
      } else if (tabKey === "experience") {
        panel.innerHTML =
          '<ul class="check-list">' +
          doc.experience.map(function (item) { return "<li>" + escapeHtml(item) + "</li>"; }).join("") +
          "</ul>";
      } else if (tabKey === "laparoscopy") {
        panel.innerHTML =
          '<span class="pill theme-plum">Minimally Invasive Keyhole Surgery</span>' +
          '<h4 style="font-size:20px;margin-top:10px;">Surgical Fellowship in Gynaecologic Endoscopy</h4>' +
          '<p style="color:var(--ink-soft);margin-top:8px;font-size:14.5px;">Trained with Patel\'s Minimal Access Gynecology Team, Aurangabad. Keyhole approaches are often linked with smaller incisions, less discomfort, and quicker recovery when appropriate for your condition.</p>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;">' +
          doc.focusAreas.map(function (f) { return '<span class="pill theme-teal">' + escapeHtml(f) + "</span>"; }).join("") +
          "</div>";
      } else {
        panel.innerHTML =
          '<h4 style="font-size:19px;margin-bottom:10px;">What to expect at your visit</h4>' +
          '<ul class="check-list">' +
          doc.visitPromises.map(function (v) { return "<li>" + escapeHtml(v) + "</li>"; }).join("") +
          "</ul>";
      }
    }

    renderDocTab("qualifications");

    document.querySelectorAll("[data-doc-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll("[data-doc-tab]").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        renderDocTab(btn.getAttribute("data-doc-tab"));
      });
    });
  }

  // ==================== 5. SERVICES DIRECTORY + MODAL ====================
  let activeServiceCat = "all";
  let serviceQuery = "";

  function renderServices() {
    const grid = document.getElementById("servicesGrid");
    if (!grid) return;

    const filtered = articles.filter(function (art) {
      const catMeta = clinic.serviceCategories[art.slug] || { category: "gynaecology", label: "Women's Health", theme: "rose" };
      const matchCat = activeServiceCat === "all" || catMeta.category === activeServiceCat;
      const q = serviceQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        art.name.toLowerCase().includes(q) ||
        art.intro.toLowerCase().includes(q) ||
        catMeta.label.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });

    if (!filtered.length) {
      grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:36px;color:var(--ink-muted);">No matching services found. Try clearing your search or filter.</div>';
      return;
    }

    grid.innerHTML = filtered
      .map(function (art) {
        const catMeta = clinic.serviceCategories[art.slug] || { label: "Women's Health", theme: "rose" };
        const cleanName = art.name.replace(/\s*\(.*\)/, "");
        return (
          '<article class="service-card">' +
            '<div class="service-thumb">' +
              '<img src="' + escapeHtml(art.image.src) + '" alt="' + escapeHtml(art.image.alt) + '" loading="lazy">' +
              '<span class="pill theme-' + escapeHtml(catMeta.theme) + '">' + escapeHtml(catMeta.label) + '</span>' +
            '</div>' +
            '<div class="service-body">' +
              '<h3>' + escapeHtml(cleanName) + '</h3>' +
              '<p>' + escapeHtml(art.intro) + '</p>' +
              '<div class="service-footer">' +
                '<button type="button" class="read-link" data-open-service="' + escapeHtml(art.slug) + '">Read Full Guide →</button>' +
                '<a href="https://wa.me/' + clinic.whatsapp + '?text=' + encodeURIComponent("Hello, I would like to book a consultation for " + cleanName + ".") + '" target="_blank" rel="noopener noreferrer" style="font-size:13px;font-weight:700;color:var(--teal);">Book →</a>' +
              '</div>' +
            '</div>' +
          '</article>'
        );
      })
      .join("");
  }

  function initServicesFilters() {
    document.querySelectorAll("#serviceFilterPills .filter-pill").forEach(function (pill) {
      pill.addEventListener("click", function () {
        document.querySelectorAll("#serviceFilterPills .filter-pill").forEach(function (p) { p.classList.remove("active"); });
        pill.classList.add("active");
        activeServiceCat = pill.getAttribute("data-cat");
        renderServices();
      });
    });

    const input = document.getElementById("serviceSearch");
    if (input) {
      input.addEventListener("input", function () {
        serviceQuery = input.value;
        renderServices();
      });
    }
  }

  // ==================== 6. MODAL READER ====================
  const modal = document.getElementById("readerModal");
  const modalHero = document.getElementById("modalHero");
  const modalBody = document.getElementById("modalBody");
  const modalCloseBtn = document.getElementById("modalCloseBtn");

  function openModal(heroImg, heroAlt, bodyHtml) {
    if (!modal || !modalHero || !modalBody) return;
    modalHero.innerHTML = '<img src="' + escapeHtml(heroImg) + '" alt="' + escapeHtml(heroAlt) + '">';
    modalBody.innerHTML = bodyHtml;
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
    modal.querySelector(".modal-dialog").scrollTop = 0;
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("open");
    document.body.style.overflow = "";
  }

  window.openServiceBySlug = function (slug) {
    const art = articles.find(function (a) { return a.slug === slug; });
    if (!art) return;
    const catMeta = clinic.serviceCategories[art.slug] || { label: "Clinic Service", theme: "rose" };

    const sectionsHtml = art.sections
      .map(function (sec) {
        const paras = (sec.paragraphs || []).map(function (p) { return "<p>" + escapeHtml(p) + "</p>"; }).join("");
        const bullets = sec.bullets && sec.bullets.length
          ? "<ul>" + sec.bullets.map(function (b) { return "<li>" + escapeHtml(b) + "</li>"; }).join("") + "</ul>"
          : "";
        return '<div class="modal-section"><h3>' + escapeHtml(sec.heading) + "</h3>" + paras + bullets + "</div>";
      })
      .join("");

    const faqsHtml = art.faqs && art.faqs.length
      ? '<div class="modal-section"><h3>Common Questions</h3>' +
        art.faqs
          .map(function (f) {
            return '<details class="faq-item"><summary>' + escapeHtml(f.question) + '<span class="plus">+</span></summary><div class="faq-answer">' + escapeHtml(f.answer) + "</div></details>";
          })
          .join("") +
        "</div>"
      : "";

    const sourcesHtml = art.sources && art.sources.length
      ? '<div class="sources-box"><strong>Medical References:</strong><ul style="margin:8px 0 0;padding-left:18px;">' +
        art.sources
          .map(function (s) {
            return '<li><a href="' + escapeHtml(s.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(s.title) + " ↗</a></li>";
          })
          .join("") +
        "</ul></div>"
      : "";

    const ctaHtml =
      '<div style="margin-top:24px;padding:18px;border-radius:14px;background:var(--bg-soft);border:1px solid var(--line);display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;">' +
        '<div><strong>Want to discuss ' + escapeHtml(art.name.replace(/\s*\(.*\)/, "")) + '?</strong><p style="font-size:13.5px;color:var(--ink-soft);">Mon–Sat, 6:00 PM – 9:00 PM · Kelambakkam</p></div>' +
        '<a href="https://wa.me/' + clinic.whatsapp + '?text=' + encodeURIComponent("Hello, I read about " + art.name + " and would like to book an appointment.") + '" target="_blank" rel="noopener noreferrer" class="btn btn-rose btn-sm">Book on WhatsApp →</a>' +
      "</div>";

    openModal(
      art.image.src,
      art.image.alt,
      '<span class="pill theme-' + escapeHtml(catMeta.theme) + '">' + escapeHtml(catMeta.label) + "</span>" +
        '<h2 id="modalTitle">' + escapeHtml(art.name) + "</h2>" +
        '<p style="font-size:16px;color:var(--ink-soft);margin-top:10px;">' + escapeHtml(art.intro) + "</p>" +
        sectionsHtml +
        faqsHtml +
        ctaHtml +
        sourcesHtml
    );
  };

  window.openBlogBySlug = function (slug) {
    const post = blogPosts.find(function (p) { return p.slug === slug; });
    if (!post) return;
    const cover = resolveBlogCover(post);
    const cat = classifyBlogPost(post);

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

    openModal(
      cover.src,
      cover.alt,
      '<span class="pill theme-' + escapeHtml(cat.theme) + '">' + escapeHtml(cat.label) + "</span>" +
        '<h2 id="modalTitle">' + escapeHtml(post.title) + "</h2>" +
        '<p style="font-size:13.5px;color:var(--teal);font-weight:700;margin-top:8px;">Reviewed by ' + escapeHtml(post.author) + " · " + escapeHtml(post.readingTime) + "</p>" +
        contentHtml +
        sourcesHtml +
        '<div style="margin-top:22px;padding:16px;border-radius:14px;background:var(--bg-soft);border:1px solid var(--line);font-size:13px;color:var(--ink-soft);">' +
          '<strong>Medical disclaimer:</strong> This article provides general health awareness and does not replace a personal consultation with Dr. Santhalakshmi S. Call or WhatsApp <a href="tel:+917358679920" style="color:var(--rose-deep);font-weight:700;">+91 73586 79920</a> for individual advice.' +
        "</div>"
    );
  };

  function initModalEvents() {
    if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);
    if (modal) {
      modal.addEventListener("click", function (e) {
        if (e.target === modal) closeModal();
      });
    }
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeModal();
    });

    document.addEventListener("click", function (e) {
      const svcBtn = e.target.closest("[data-open-service]");
      if (svcBtn) {
        window.openServiceBySlug(svcBtn.getAttribute("data-open-service"));
        return;
      }
      const blogBtn = e.target.closest("[data-open-blog]");
      if (blogBtn) {
        window.openBlogBySlug(blogBtn.getAttribute("data-open-blog"));
        return;
      }
      const shareBtn = e.target.closest("[data-share-blog]");
      if (shareBtn) {
        const slug = shareBtn.getAttribute("data-share-blog");
        const shareUrl = clinic.siteUrl.replace(/\/$/, "") + "/blog/" + slug + "/";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareUrl).then(function () {
            const orig = shareBtn.textContent;
            shareBtn.textContent = "✓ Copied!";
            setTimeout(function () { shareBtn.textContent = orig; }, 2000);
          });
        } else {
          window.prompt("Share this URL with your patients:", shareUrl);
        }
      }
    });
  }

  // ==================== 7. PATIENT TOOLS (EDD + CHECKLIST) ====================
  function initPatientTools() {
    const lmpInput = document.getElementById("lmpInput");
    const calcBtn = document.getElementById("calcEddBtn");
    const resultEl = document.getElementById("eddResult");

    if (lmpInput && calcBtn && resultEl) {
      // Set max date to today
      const todayIso = new Date().toISOString().split("T")[0];
      lmpInput.max = todayIso;

      calcBtn.addEventListener("click", function () {
        if (!lmpInput.value) {
          resultEl.hidden = false;
          resultEl.innerHTML = '<p style="color:#9f1239;font-weight:700;">Please select the first day of your last period first.</p>';
          return;
        }
        const lmp = new Date(lmpInput.value + "T00:00:00");
        const now = new Date();
        const diffDays = Math.floor((now - lmp) / 86400000);

        if (diffDays < 0 || diffDays > 300) {
          resultEl.hidden = false;
          resultEl.innerHTML = '<p style="color:#9f1239;font-weight:700;">Please select a valid LMP date within the last 42 weeks.</p>';
          return;
        }

        const edd = new Date(lmp.getTime() + 280 * 86400000);
        const weeks = Math.floor(diffDays / 7);
        const days = diffDays % 7;
        const trimester = weeks < 13 ? "1st Trimester" : weeks < 28 ? "2nd Trimester" : "3rd Trimester";

        const fmt = function (d) {
          return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
        };

        const addWeeks = function (w) {
          return fmt(new Date(lmp.getTime() + w * 7 * 86400000));
        };

        resultEl.hidden = false;
        resultEl.innerHTML =
          '<strong style="font-size:15px;">Estimated Pregnancy Timeline</strong>' +
          '<div class="edd-stats">' +
            '<div class="edd-stat"><small>Estimated Due Date</small><strong>' + fmt(edd) + "</strong></div>" +
            '<div class="edd-stat"><small>Gestational Age</small><strong>' + weeks + "w " + days + "d</strong></div>" +
            '<div class="edd-stat"><small>Current Stage</small><strong>' + trimester + "</strong></div>" +
          "</div>" +
          '<ul class="milestones-list">' +
            "<li><strong>Early Dating Scan (7–10 wks):</strong> around " + addWeeks(8) + "</li>" +
            "<li><strong>NT / First Trimester Screening (11–13 wks):</strong> around " + addWeeks(12) + "</li>" +
            "<li><strong>Anatomy / Anomaly Scan (18–21 wks):</strong> around " + addWeeks(20) + "</li>" +
            "<li><strong>Gestational Diabetes Glucose Test (24–28 wks):</strong> around " + addWeeks(26) + "</li>" +
            "<li><strong>Hospital Bag &amp; Birth Plan Review (36 wks):</strong> around " + addWeeks(36) + "</li>" +
          "</ul>";
      });
    }

    // First Visit Checklist
    const listWrap = document.getElementById("checklistItems");
    const prog = document.getElementById("checklistProgress");
    const resetBtn = document.getElementById("resetChecklistBtn");
    const STORAGE_KEY = "kairavi_visit_checklist_v1";

    let saved = [];
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch (err) {
      saved = [];
    }

    function renderChecklist() {
      if (!listWrap || !prog) return;
      const total = clinic.firstVisitChecklist.length;
      const count = saved.filter(Boolean).length;
      prog.textContent = count + " / " + total + " ready";

      listWrap.innerHTML = clinic.firstVisitChecklist
        .map(function (item, idx) {
          const checked = Boolean(saved[idx]);
          return (
            '<label class="checklist-item ' + (checked ? "checked" : "") + '">' +
              '<input type="checkbox" data-check-idx="' + idx + '" ' + (checked ? "checked" : "") + ">" +
              '<span style="font-size:14px;color:var(--ink);">' + escapeHtml(item) + "</span>" +
            "</label>"
          );
        })
        .join("");

      listWrap.querySelectorAll("[data-check-idx]").forEach(function (box) {
        box.addEventListener("change", function () {
          const i = Number(box.getAttribute("data-check-idx"));
          saved[i] = box.checked;
          try { localStorage.setItem(STORAGE_KEY, JSON.stringify(saved)); } catch (err) {}
          renderChecklist();
        });
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        saved = [];
        try { localStorage.removeItem(STORAGE_KEY); } catch (err) {}
        renderChecklist();
      });
    }

    renderChecklist();
  }

  // ==================== 8. 4-TAB PATIENT GUIDE ====================
  function initPatientGuide() {
    const tabsEl = document.getElementById("guideTabs");
    const panelEl = document.getElementById("guidePanel");
    const redFlagsEl = document.getElementById("redFlagsList");

    if (redFlagsEl) {
      redFlagsEl.innerHTML = clinic.redFlags.map(function (r) { return "<li>" + escapeHtml(r) + "</li>"; }).join("");
    }

    if (!tabsEl || !panelEl) return;

    function renderGuide(id) {
      const g = clinic.patientGuide.find(function (item) { return item.id === id; }) || clinic.patientGuide[0];
      tabsEl.querySelectorAll(".tab-btn").forEach(function (b) {
        b.classList.toggle("active", b.getAttribute("data-guide-id") === g.id);
      });
      panelEl.innerHTML =
        '<div><img src="' + escapeHtml(g.image) + '" alt="' + escapeHtml(g.alt) + '"></div>' +
        "<div>" +
          '<span class="pill theme-' + escapeHtml(g.theme) + '">' + escapeHtml(g.badge) + "</span>" +
          '<h3 style="font-size:28px;margin-top:10px;">' + escapeHtml(g.title) + "</h3>" +
          g.paragraphs.map(function (p) { return '<p style="color:var(--ink-soft);margin-top:12px;font-size:15px;">' + escapeHtml(p) + "</p>"; }).join("") +
          '<ul class="check-list" style="list-style:none;padding:0;margin-top:14px;">' +
            g.bullets.map(function (b) { return "<li>" + escapeHtml(b) + "</li>"; }).join("") +
          "</ul>" +
        "</div>";
    }

    tabsEl.innerHTML = clinic.patientGuide
      .map(function (g, i) {
        return '<button type="button" class="tab-btn ' + (i === 0 ? "active" : "") + '" data-guide-id="' + escapeHtml(g.id) + '">' + escapeHtml(g.title) + "</button>";
      })
      .join("");

    tabsEl.querySelectorAll("[data-guide-id]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        renderGuide(btn.getAttribute("data-guide-id"));
      });
    });

    renderGuide(clinic.patientGuide[0].id);
  }

  // ==================== 9. BLOG LIBRARY ====================
  let activeBlogCat = "all";
  let blogQuery = "";
  let showAllBlog = false;

  function renderBlog() {
    const grid = document.getElementById("blogGrid");
    const toggleBtn = document.getElementById("toggleAllBlogBtn");
    if (!grid) return;

    const filtered = blogPosts.filter(function (post) {
      const cat = classifyBlogPost(post);
      const matchCat = activeBlogCat === "all" || cat.key === activeBlogCat;
      const q = blogQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });

    const limit = showAllBlog || blogQuery.trim() || activeBlogCat !== "all" ? filtered.length : 6;
    const visible = filtered.slice(0, limit);

    grid.classList.remove("cols-1", "cols-2");
    if (!visible.length) {
      grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:36px;color:var(--ink-muted);">No matching articles found.</div>';
    } else {
      if (visible.length === 1) grid.classList.add("cols-1");
      else if (visible.length === 2) grid.classList.add("cols-2");
      grid.innerHTML = visible
        .map(function (post) {
          const cover = resolveBlogCover(post);
          const cat = classifyBlogPost(post);
          return (
            '<article class="blog-card">' +
              '<img src="' + escapeHtml(cover.src) + '" alt="' + escapeHtml(cover.alt) + '" loading="lazy">' +
              '<div class="blog-body">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">' +
                  '<span class="pill theme-' + escapeHtml(cat.theme) + '">' + escapeHtml(cat.label) + "</span>" +
                  '<span class="blog-meta" style="margin:0;">' + escapeHtml(post.readingTime) + "</span>" +
                "</div>" +
                "<h3><a href=\"blog/" + escapeHtml(post.slug) + "/\">" + escapeHtml(post.title) + "</a></h3>" +
                "<p>" + escapeHtml(post.excerpt) + "</p>" +
                '<div class="service-footer">' +
                  '<a href="blog/' + escapeHtml(post.slug) + '/" class="read-link">Read Article →</a>' +
                  '<button type="button" class="share-btn" data-share-blog="' + escapeHtml(post.slug) + '" style="padding:5px 11px;font-size:12px;">🔗 Copy Share URL</button>' +
                "</div>" +
              "</div>" +
            "</article>"
          );
        })
        .join("");
    }

    if (toggleBtn) {
      if (filtered.length <= 6 || blogQuery.trim() || activeBlogCat !== "all") {
        toggleBtn.style.display = "none";
      } else {
        toggleBtn.style.display = "inline-flex";
        toggleBtn.textContent = showAllBlog ? "Show Fewer Articles" : "Show All " + filtered.length + " Articles";
      }
    }
  }

  function initBlogFilters() {
    document.querySelectorAll("#blogFilterPills .filter-pill").forEach(function (pill) {
      pill.addEventListener("click", function () {
        document.querySelectorAll("#blogFilterPills .filter-pill").forEach(function (p) { p.classList.remove("active"); });
        pill.classList.add("active");
        activeBlogCat = pill.getAttribute("data-bcat");
        renderBlog();
      });
    });

    const input = document.getElementById("blogSearch");
    if (input) {
      input.addEventListener("input", function () {
        blogQuery = input.value;
        renderBlog();
      });
    }

    const toggleBtn = document.getElementById("toggleAllBlogBtn");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", function () {
        showAllBlog = !showAllBlog;
        renderBlog();
      });
    }
  }

  // ==================== 10. CAMPS & FAQ ====================
  function renderCamps() {
    const wrap = document.getElementById("campsContainer");
    if (!wrap) return;
    if (!clinic.camps || !clinic.camps.length) {
      wrap.innerHTML =
        '<div class="tool-card" style="text-align:center;max-width:760px;margin:0 auto;background:linear-gradient(135deg,#f0fdfa 0%,#fdf2f8 100%);">' +
          '<span class="pill theme-teal">Community Health Drives</span>' +
          '<h3 style="font-size:24px;margin-top:12px;">Organising a women\'s health camp or corporate talk?</h3>' +
          '<p style="color:var(--ink-soft);max-width:560px;margin:10px auto 0;">Dr. Santhalakshmi S regularly supports women\'s health awareness, anaemia screening, and preventive check-ups around Kelambakkam and OMR. Reach out to collaborate.</p>' +
          '<div style="margin-top:18px;display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">' +
            '<a href="https://wa.me/' + clinic.whatsapp + '?text=' + encodeURIComponent("Hello, we would like to enquire about organising a women's health camp with Kairavi Women's Clinic.") + '" target="_blank" rel="noopener noreferrer" class="btn btn-teal">Enquire for Health Camp</a>' +
          "</div>" +
        "</div>";
      return;
    }

    wrap.innerHTML =
      '<div class="stage-grid">' +
      clinic.camps
        .map(function (c) {
          return (
            '<article class="stage-card" data-theme="teal">' +
              (c.photos && c.photos[0] ? '<div class="stage-img"><img src="' + escapeHtml(c.photos[0]) + '" alt="' + escapeHtml(c.title) + '"></div>' : "") +
              '<div class="stage-body">' +
                '<span class="pill theme-teal">' + escapeHtml(c.dateDisplay) + " · " + escapeHtml(c.location) + "</span>" +
                "<h3>" + escapeHtml(c.title) + "</h3>" +
                "<p>" + escapeHtml(c.summary) + "</p>" +
              "</div>" +
            "</article>"
          );
        })
        .join("") +
      "</div>";
  }

  function renderFaqs() {
    const wrap = document.getElementById("faqList");
    if (!wrap) return;
    wrap.innerHTML = clinic.faqs
      .map(function (f, i) {
        return (
          '<details class="faq-item"' + (i === 0 ? " open" : "") + ">" +
            "<summary>" + escapeHtml(f.question) + '<span class="faq-plus">+</span></summary>' +
            '<div class="faq-answer">' + escapeHtml(f.answer) + "</div>" +
          "</details>"
        );
      })
      .join("");
  }

  // ==================== BOOT ====================
  updateClinicStatus();
  initNavigation();
  renderStages();
  renderDoctor();
  initServicesFilters();
  renderServices();
  initPatientTools();
  initPatientGuide();
  initBlogFilters();
  renderBlog();
  renderCamps();
  renderFaqs();
  initModalEvents();
})();
