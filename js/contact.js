/* Contact form: validation now, delivery when you connect a service. */
(function () {
  "use strict";

  /* Paste a form endpoint here to make the form send for real: a Google Apps Script
     web app (see google-apps-script/Code.gs), Formspree, or your own API.
     It receives a JSON POST: { name, email, subject, message }.
     While this is empty the form never claims that a message was sent. */
  const FORM_ENDPOINT =
    "https://script.google.com/macros/s/AKfycbwrUK9dhPK93ybrGFxpQIJoRDN93kg_WL2KPOYwCYONpfdIB-8-YyaVPQE5cVaLUvrMLQ/exec";
  // Apps Script cannot answer the CORS preflight that a JSON content type triggers,
  // so it gets the same JSON labelled as plain text.
  const IS_GOOGLE = FORM_ENDPOINT.startsWith("https://script.google.com/");
  const TO = "mathertahirr@gmail.com";
  const DRAFT = "mather-contact-draft";

  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  const label = form.querySelector("[data-label]");
  const button = form.querySelector('[type="submit"]');
  const fields = ["name", "email", "subject", "message"].map(
    (n) => form.elements[n],
  );

  const rules = {
    name: (v) => (v.length < 2 ? "Enter your name." : ""),
    email: (v) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
        ? ""
        : "Enter an email address like you@company.com.",
    subject: (v) => (v.length < 3 ? "Add a short subject." : ""),
    message: (v) => (v.length < 10 ? "Write at least 10 characters." : ""),
  };

  function check(field) {
    const error = rules[field.name](field.value.trim());
    field.setAttribute("aria-invalid", Boolean(error));
    document.getElementById(field.id + "-err").textContent = error;
    return !error;
  }

  const read = () =>
    Object.fromEntries(fields.map((f) => [f.name, f.value.trim()]));

  function show(text, withActions) {
    status.querySelector("[data-text]").textContent = text;
    status.querySelector("[data-actions]").hidden = !withActions;
    status.hidden = false;
    status.focus({ preventScroll: true });
    status.scrollIntoView({ block: "nearest" });
  }

  function offerEmail(text, data) {
    const body = `${data.message}\n\n${data.name}\n${data.email}`;
    status.querySelector("[data-mailto]").href =
      `mailto:${TO}?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(body)}`;
    const copy = status.querySelector("[data-copy]");
    copy.onclick = async () => {
      const span = copy.querySelector("span");
      try {
        await navigator.clipboard.writeText(
          `To: ${TO}\nSubject: ${data.subject}\n\n${body}`,
        );
        span.textContent = "Copied";
      } catch {
        span.textContent = "Copy blocked by browser";
      }
      setTimeout(() => {
        span.textContent = "Copy message";
      }, 2200);
    };
    show(text, true);
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const bad = fields.filter((f) => !check(f));
    if (bad.length) {
      bad[0].focus();
      return;
    }
    const data = read();

    if (!FORM_ENDPOINT) {
      offerEmail(
        `This form isn't connected to email yet, so nothing was sent. Send your message from your own email app instead, to ${TO}.`,
        data,
      );
      return;
    }

    button.disabled = true;
    label.textContent = "Sending…";
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: IS_GOOGLE
          ? { "Content-Type": "text/plain;charset=utf-8" }
          : { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(res.status);
      // Apps Script answers 200 even when it fails, so read its own result.
      if (IS_GOOGLE && !(await res.json()).ok)
        throw new Error("Apps Script refused the message");
      form.reset();
      try {
        sessionStorage.removeItem(DRAFT);
      } catch {
        /* ignore */
      }
      show("Message sent. I will reply to the email address you gave.", false);
    } catch {
      offerEmail(
        `Your message could not be sent. Check your connection and try again, or email ${TO}.`,
        data,
      );
    } finally {
      button.disabled = false;
      label.textContent = "Send Message";
    }
  });

  // Re-check a field once it has been marked wrong, and keep a draft through reloads.
  form.addEventListener("input", (e) => {
    if (e.target.getAttribute("aria-invalid") === "true") check(e.target);
    try {
      sessionStorage.setItem(
        DRAFT,
        JSON.stringify(
          Object.fromEntries(fields.map((f) => [f.name, f.value])),
        ),
      );
    } catch {
      /* ignore */
    }
  });
  try {
    const draft = JSON.parse(sessionStorage.getItem(DRAFT) || "{}");
    fields.forEach((f) => {
      if (draft[f.name] && !f.value) f.value = draft[f.name];
    });
  } catch {
    /* ignore */
  }
})();
