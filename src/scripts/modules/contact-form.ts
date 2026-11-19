import { $, $$ } from "../lib/dom";
import { site } from "../../data/site";

const FORM = {
  endpoint: "https://api.web3forms.com/submit",
  accessKey: import.meta.env.PUBLIC_WEB3FORMS_ACCESS_KEY?.trim() ?? "",
  fallbackEmail: site.email,
};

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

interface FormValues {
  name: string;
  email: string;
  service: string;
  message: string;
}

const openMailFallback = (values: FormValues): void => {
  const subject = `Project enquiry — ${values.service} / ${values.name}`;
  const body = [
    `Name: ${values.name}`,
    `Email: ${values.email}`,
    `Service: ${values.service}`,
    "",
    "Project brief:",
    values.message,
    "",
    "— Sent from imagist.media",
  ].join("\n");

  window.location.href = `mailto:${FORM.fallbackEmail}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
};

export const initContactForm = (): void => {
  const form = $<HTMLFormElement>("#contact-form");
  const status = $("#form-status");
  const submitButton = $<HTMLButtonElement>("#form-submit");
  const serviceSelect = $<HTMLSelectElement>("#service");

  if (!form) return;

  const say = (message: string, tone: "" | "error" | "success" = ""): void => {
    if (!status) return;
    status.textContent = message;
    status.classList.toggle("is-error", tone === "error");
    status.classList.toggle("is-success", tone === "success");
  };

  const fields = $$<Field>("input, select, textarea", form).filter(
    (field) => field.name !== "company"
  );

  const setInvalid = (field: Field, invalid: boolean): void => {
    field.classList.toggle("is-invalid", invalid);
    if (invalid) {
      field.setAttribute("aria-invalid", "true");
    } else {
      field.removeAttribute("aria-invalid");
    }
  };

  const clearInvalid = (): void => {
    fields.forEach((field) => setInvalid(field, false));
  };

  const fieldValues = (): FormValues => ({
    name: $<HTMLInputElement>("#name", form)?.value.trim() ?? "",
    email: $<HTMLInputElement>("#email", form)?.value.trim() ?? "",
    service: serviceSelect?.value ?? "",
    message: $<HTMLTextAreaElement>("#message", form)?.value.trim() ?? "",
  });

  $$<HTMLElement>("[data-service]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const wanted = trigger.dataset.service;
      if (!wanted || !serviceSelect) return;

      const match = [...serviceSelect.options].find(
        (option) => option.value === wanted || option.textContent?.trim() === wanted
      );
      if (!match) return;

      serviceSelect.value = match.value;
      setInvalid(serviceSelect, false);

      serviceSelect.classList.add("is-prefilled");
      window.setTimeout(() => serviceSelect.classList.remove("is-prefilled"), 1800);
    });
  });

  fields.forEach((field) => {
    field.addEventListener("input", () => {
      setInvalid(field, false);
      if (status?.textContent) say("");
    });

    field.addEventListener("change", () => {
      setInvalid(field, false);
    });

    field.addEventListener("blur", () => {
      if (field.value.trim() === "" && !field.required) return;
      setInvalid(field, !field.checkValidity());
    });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const trap = form.querySelector<HTMLInputElement>('[name="company"]');
    if (trap && trap.value.trim() !== "") {
      say("Thanks — your brief is on its way.", "success");
      form.reset();
      clearInvalid();
      return;
    }

    const valid = form.checkValidity();
    fields.forEach((field) => setInvalid(field, !field.checkValidity()));

    if (!valid) {
      form.reportValidity();
      say("Please check the highlighted fields and try again.", "error");
      return;
    }

    const values = fieldValues();

    if (!FORM.accessKey) {
      say(
        `This form isn't connected to an inbox yet — opening your mail app instead. You can also write to ${FORM.fallbackEmail}.`
      );
      openMailFallback(values);
      return;
    }

    const originalLabel = submitButton?.innerHTML;
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Sending…";
    }
    form.setAttribute("aria-busy", "true");
    say("Sending your brief…");

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch(FORM.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          access_key: FORM.accessKey,
          subject: `imagist.media — ${values.service} enquiry from ${values.name}`,
          from_name: `${values.name} via imagist.media`,
          replyto: values.email,
          name: values.name,
          email: values.email,
          service: values.service,
          message: values.message,
          botcheck: "",
        }),
      });

      const result = (await response.json()) as { success?: boolean; message?: string };

      if (!response.ok || !result.success) {
        throw new Error(result.message || "The form service rejected the submission.");
      }

      form.reset();
      clearInvalid();
      say("Thank you — your brief is in. We reply within one business day.", "success");
    } catch (error) {
      const message =
        error instanceof Error && error.name === "AbortError"
          ? "The request timed out."
          : error instanceof Error
            ? error.message
            : "The request failed.";

      say(
        `That didn't send (${message}). Please email ${FORM.fallbackEmail} directly and we'll pick it up there.`,
        "error"
      );
    } finally {
      window.clearTimeout(timeout);
      form.removeAttribute("aria-busy");
      if (submitButton) {
        submitButton.disabled = false;
        if (originalLabel) submitButton.innerHTML = originalLabel;
      }
    }
  });
};
