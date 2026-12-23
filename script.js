/* ==========================================================================
   إعدادات الموقع — عدّل بياناتك التجارية هنا فقط ليتم تحديث الموقع بالكامل
   ========================================================================== */
const BUSINESS_CONFIG = {
  name: "رصد للأنظمة الأمنية والشبكات",
  whatsappNumber: "966550990971", // رقم الواتساب بصيغة دولية بدون + أو مسافات
  displayPhone: "055 099 0971",
  email: "rasd.security.sa@gmail.com",
  city: "الرياض — وخدمة جميع المناطق القريبة",
  hours: "السبت – الخميس: 9 صباحاً حتى 10 مساءً",
};

document.addEventListener("DOMContentLoaded", () => {
  // 1. Sticky header subtle elevation on scroll
  const header = document.getElementById("siteHeader");
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 18);
  };
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  // 2. Sync editable business contact fields across page
  document.querySelectorAll("[data-phone-text]").forEach((el) => {
    el.textContent = BUSINESS_CONFIG.displayPhone;
  });
  document.querySelectorAll("[data-phone-link]").forEach((el) => {
    el.setAttribute("href", `tel:${BUSINESS_CONFIG.displayPhone.replace(/\s+/g, "")}`);
  });
  document.querySelectorAll("[data-email-text]").forEach((el) => {
    el.textContent = BUSINESS_CONFIG.email;
  });
  document.querySelectorAll("[data-email-link]").forEach((el) => {
    el.setAttribute("href", `mailto:${BUSINESS_CONFIG.email}`);
  });
  document.querySelectorAll("[data-wa-link]").forEach((el) => {
    const preset = el.getAttribute("data-wa-message") || "السلام عليكم، أرغب في الاستفسار عن تركيب كاميرات مراقبة أو شبكات إنترنت.";
    el.setAttribute("href", buildWhatsAppUrl(preset));
  });

  // 3. Mobile navigation drawer
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  if (menuToggle && mobileNav) {
    const closeDrawer = () => {
      mobileNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    };
    menuToggle.addEventListener("click", () => {
      const isOpen = mobileNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeDrawer);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeDrawer();
    });
  }

  // 4. Package quick-select buttons -> scroll to form & pre-fill service
  const serviceSelect = document.getElementById("serviceType");
  const detailsField = document.getElementById("notes");
  document.querySelectorAll("[data-select-package]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pkg = btn.getAttribute("data-select-package") || "";
      const svc = btn.getAttribute("data-select-service") || "";
      if (serviceSelect && svc) serviceSelect.value = svc;
      if (detailsField && pkg) {
        detailsField.value = `أرغب في الاستفسار وحجز معاينة بخصوص: ${pkg}`;
      }
      const contactSection = document.getElementById("contact");
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      setTimeout(() => {
        const nameInput = document.getElementById("fullName");
        if (nameInput) nameInput.focus({ preventScroll: true });
      }, 450);
    });
  });

  // 5. Quote request form -> FormSubmit Email, WhatsApp dispatch & Copy summary
  const form = document.getElementById("quoteForm");
  const feedback = document.getElementById("formFeedback");
  const sendEmailBtn = document.getElementById("sendEmailBtn");
  const sendWhatsappBtn = document.getElementById("sendWhatsappBtn");
  const copyBtn = document.getElementById("copySummaryBtn");

  function showFeedback(message, type) {
    if (!feedback) return;
    feedback.textContent = message;
    feedback.className = `form-feedback show ${type}`;
  }

  function composePayload() {
    const name = (document.getElementById("fullName")?.value || "").trim();
    const phone = (document.getElementById("phone")?.value || "").trim();
    const service = document.getElementById("serviceType")?.value || "";
    const property = document.getElementById("propertyType")?.value || "";
    const city = (document.getElementById("city")?.value || "").trim();
    const notes = (document.getElementById("notes")?.value || "").trim();
    const honey = (form?.querySelector('input[name="_honey"]')?.value || "").trim();

    if (!name || !phone) {
      return { valid: false, error: "فضلاً أدخل الاسم ورقم الجوال حتى نتمكن من التواصل معك." };
    }

    const lines = [
      `السلام عليكم، طلب معاينة وعرض سعر عبر موقع ${BUSINESS_CONFIG.name}:`,
      `• الاسم: ${name}`,
      `• رقم الجوال: ${phone}`,
      `• نوع الخدمة: ${service}`,
      `• نوع الموقع: ${property}`,
    ];
    if (city) lines.push(`• المدينة / الحي: ${city}`);
    if (notes) lines.push(`• التفاصيل: ${notes}`);

    return {
      valid: true,
      text: lines.join("\n"),
      data: {
        name,
        phone,
        service,
        property,
        city: city || "غير محدد",
        notes: notes || "لا توجد تفاصيل إضافية",
        _honey: honey,
      },
    };
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const result = composePayload();
      if (!result.valid) {
        showFeedback(result.error, "error");
        return;
      }

      if (result.data._honey) {
        showFeedback("تم استلام طلبك بنجاح.", "success");
        form.reset();
        return;
      }

      const defaultLabel = sendEmailBtn ? sendEmailBtn.innerHTML : "";
      if (sendEmailBtn) {
        sendEmailBtn.disabled = true;
        sendEmailBtn.textContent = "جاري الإرسال...";
      }

      try {
        const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(BUSINESS_CONFIG.email)}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            "الاسم": result.data.name,
            "رقم الجوال": result.data.phone,
            "الخدمة المطلوبة": result.data.service,
            "نوع الموقع": result.data.property,
            "المدينة / الحي": result.data.city,
            "التفاصيل": result.data.notes,
            _subject: `طلب معاينة جديد — ${result.data.name} (${result.data.service})`,
            _template: "table",
            _captcha: "false",
          }),
        });

        const payload = await res.json().catch(() => ({}));
        if (!res.ok || payload.success === "false" || payload.success === false) {
          throw new Error(payload.message || "Request failed");
        }

        showFeedback("تم إرسال طلبك بنجاح إلى بريدنا الإلكتروني! سنتواصل معك قريباً.", "success");
        form.reset();
      } catch {
        showFeedback("تعذر الإرسال التلقائي إلى البريد حالياً — يمكنك الضغط على «إرسال عبر واتساب» أو «نسخ ملخص الطلب» للتواصل الفوري.", "error");
      } finally {
        if (sendEmailBtn) {
          sendEmailBtn.disabled = false;
          sendEmailBtn.innerHTML = defaultLabel;
        }
      }
    });
  }

  if (sendWhatsappBtn) {
    sendWhatsappBtn.addEventListener("click", () => {
      const result = composePayload();
      if (!result.valid) {
        showFeedback(result.error, "error");
        return;
      }
      const waUrl = buildWhatsAppUrl(result.text);
      showFeedback("تم تجهيز طلبك بنجاح! سيتم فتح محادثة واتساب الآن لإرساله مباشرة.", "success");
      window.open(waUrl, "_blank", "noopener,noreferrer");
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const result = composePayload();
      if (!result.valid) {
        showFeedback(result.error, "error");
        return;
      }
      try {
        await navigator.clipboard.writeText(result.text);
        showFeedback("تم نسخ تفاصيل الطلب إلى الحافظة. يمكنك لصقه وإرساله في أي تطبيق.", "success");
      } catch {
        showFeedback("تعذر النسخ التلقائي — يمكنك استخدام زر الإرسال عبر البريد أو واتساب.", "error");
      }
    });
  }

  // 6. Accessible FAQ accordion
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    if (!trigger) return;
    trigger.addEventListener("click", () => {
      const willOpen = !item.classList.contains("open");
      faqItems.forEach((other) => {
        other.classList.remove("open");
        const otherBtn = other.querySelector(".faq-trigger");
        if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
      });
      if (willOpen) {
        item.classList.add("open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });

  // 7. Reveal animations on scroll
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  // 8. Dynamic copyright year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
});

function buildWhatsAppUrl(message) {
  return `https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
