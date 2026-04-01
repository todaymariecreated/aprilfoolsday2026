import { inject } from '@vercel/analytics';

// Inject Vercel Web Analytics
inject();

const screens = Array.from(document.querySelectorAll(".screen"));
const decoyStart = document.getElementById("decoy-start");
const startTooltip = document.getElementById("start-tooltip");
const realStart = document.getElementById("real-start");
const openTerms = document.getElementById("open-terms");
const closeTerms = document.getElementById("close-terms");
const termsModal = document.getElementById("terms-modal");
const screenFlash = document.getElementById("screen-flash");

const nameInput = document.getElementById("name-input");
const nameNext = document.getElementById("name-next");
const nameHint = document.getElementById("name-hint");

const daySlider = document.getElementById("day-slider");
const yearSlider = document.getElementById("year-slider");
const dayValue = document.getElementById("day-value");
const yearValue = document.getElementById("year-value");
const monthSelect = document.getElementById("month-select");
const birthdayNext = document.getElementById("birthday-next");
const birthdayHint = document.getElementById("birthday-hint");

const handleFields = document.getElementById("handle-fields");
const addHandleSegment = document.getElementById("add-handle-segment");
const handleNext = document.getElementById("handle-next");
const handleHint = document.getElementById("handle-hint");
const clearHandle = document.getElementById("clear-handle");

const emailPrefix = document.getElementById("email-prefix");
const emailDomain = document.getElementById("email-domain");
const emailExtension = document.getElementById("email-extension");
const emailHint = document.getElementById("email-hint");
const emailSubmit = document.getElementById("email-submit");

const verifyFace = document.getElementById("verify-face");
const cameraStatus = document.getElementById("camera-status");
const cameraStage = document.getElementById("camera-stage");
const cameraVideo = document.getElementById("camera-video");
const frozenImage = document.getElementById("frozen-image");
const cameraPlaceholder = document.getElementById("camera-placeholder");
const cameraFlashAudio = document.getElementById("camera-flash-audio");
const sharePrank = document.getElementById("share-prank");
const restartFlow = document.getElementById("restart-flow");

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const shuffledMonths = [...months].sort(() => Math.random() - 0.5);

const domains = ["@gmail", "@icloud", "@yahoo", "@outlook"];
const extensions = [".com", ".org", ".pizza", ".gov", ".biz", ".horse", ".zip"];
const handleCharacters = "abcdefghijklmnopqrstuvwxyz0123456789._".split("");
const handleMessages = [
  "Handle not available",
  "Are you sure that's correct?",
  "Hmm that doesn't look right",
];
const emailMessages = [
  "Thinking...",
  "Frustrated yet?",
  "Damn you really want this iPad huh?",
];

const state = {
  step: 0,
  nameValue: "",
  nameDefault: "Name",
  lagTimer: null,
  glitchNameEnabled: false,
  birthday: {
    day: Number(daySlider.value),
    month: months[Math.floor(Math.random() * months.length)],
    year: Number(yearSlider.value),
    lockTimer: null,
    interacted: false,
  },
  handleSegments: ["", "", "", ""],
  email: {
    default: "Email",
    prefix: "",
    domain: "@outlook",
    extension: ".zip",
  },
  cameraTimeouts: [],
  cameraStream: null,
  cameraReady: false,
  frozenFrame: "",
};

function setStep(nextStep) {
  state.step = nextStep;
  screens.forEach((screen, index) => {
    screen.classList.toggle("screen-active", index === nextStep);
  });
  if (nextStep === 5) {
    startCamera();
  }
}

function initializeSelect(select, options, selectedValue) {
  select.innerHTML = "";
  options.forEach((option) => {
    const element = document.createElement("option");
    element.value = option;
    element.textContent = option;
    element.selected = option === selectedValue;
    select.appendChild(element);
  });
}

function renderBirthday() {
  dayValue.textContent = state.birthday.day;
  yearValue.textContent = state.birthday.year;
  daySlider.value = state.birthday.day;
  yearSlider.value = state.birthday.year;
  monthSelect.value = state.birthday.month;
}

function lockBirthdayNext() {
  birthdayNext.disabled = true;
  birthdayHint.textContent = "Thinking...";
  clearTimeout(state.birthday.lockTimer);
  state.birthday.lockTimer = setTimeout(() => {
    birthdayHint.textContent = "";
    birthdayNext.disabled = false;
  }, 1000 + Math.floor(Math.random() * 1000));
}

function createHandleInput(index) {
  const select = document.createElement("select");
  select.dataset.index = String(index);
  select.setAttribute("aria-label", `Handle segment ${index + 1}`);

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "";
  placeholder.selected = !state.handleSegments[index];
  select.appendChild(placeholder);

  const shuffledCharacters = [...handleCharacters].sort(() => Math.random() - 0.5);
  shuffledCharacters.forEach((character) => {
    const option = document.createElement("option");
    option.value = character;
    option.textContent = character;
    option.selected = state.handleSegments[index] === character;
    select.appendChild(option);
  });

  return select;
}

function renderHandleFields() {
  handleFields.innerHTML = "";
  state.handleSegments.forEach((_, index) => {
    handleFields.appendChild(createHandleInput(index));
  });
  syncHandlePreview();
}

function syncHandlePreview() {
  const joined = state.handleSegments.join("");
  handleHint.textContent =
    joined.length >= 4 && Math.random() < 0.36
      ? handleMessages[Math.floor(Math.random() * handleMessages.length)]
      : "";
}

function resetCameraTimers() {
  state.cameraTimeouts.forEach((timeoutId) => clearTimeout(timeoutId));
  state.cameraTimeouts = [];
}

function captureFrozenFrame() {
  if (!cameraVideo.videoWidth || !cameraVideo.videoHeight) {
    return;
  }

  const canvas = document.createElement("canvas");
  canvas.width = cameraVideo.videoWidth;
  canvas.height = cameraVideo.videoHeight;
  const context = canvas.getContext("2d");

  if (!context) {
    return;
  }

  context.translate(canvas.width, 0);
  context.scale(-1, 1);
  context.drawImage(cameraVideo, 0, 0, canvas.width, canvas.height);
  state.frozenFrame = canvas.toDataURL("image/png");
  frozenImage.src = state.frozenFrame;
}

function playCameraClick() {
  if (!cameraFlashAudio) {
    return;
  }

  cameraFlashAudio.currentTime = 0;
  void cameraFlashAudio.play().catch(() => {});
}

function stopCamera() {
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach((track) => track.stop());
    state.cameraStream = null;
  }
  state.cameraReady = false;
  cameraVideo.srcObject = null;
  cameraPlaceholder.classList.remove("hidden");
}

async function startCamera() {
  if (state.cameraStream) {
    frozenVideo.srcObject = state.cameraStream;
    return;
  }

  if (!navigator.mediaDevices?.getUserMedia) {
    cameraStatus.textContent = "Camera not supported here";
    cameraPlaceholder.textContent = "Camera not supported here";
    return;
  }

  try {
    cameraStatus.textContent = "Ready when you are...";
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user" },
      audio: false,
    });
    state.cameraStream = stream;
    state.cameraReady = true;
    cameraVideo.srcObject = stream;
    cameraPlaceholder.classList.add("hidden");
    cameraStatus.textContent = "Ready when you are...";
  } catch (error) {
    state.cameraReady = false;
    cameraPlaceholder.textContent = "Camera access was denied";
    cameraStatus.textContent = "Please allow camera access";
  }
}

function resetFlow() {
  state.nameValue = "";
  state.glitchNameEnabled = false;
  nameInput.value = state.nameDefault;
  nameInput.classList.remove("name-active");
  nameNext.setAttribute("aria-disabled", "true");
  nameHint.textContent = "";

  state.birthday.day = 17;
  state.birthday.month = months[Math.floor(Math.random() * months.length)];
  state.birthday.year = 2001;
  state.birthday.interacted = false;
  birthdayHint.textContent = "";
  birthdayNext.setAttribute("aria-disabled", "true");
  renderBirthday();

  state.handleSegments = ["", "", "", ""];
  renderHandleFields();
  handleNext.setAttribute("aria-disabled", "true");

  state.email.prefix = "";
  state.email.domain = "@outlook";
  state.email.extension = ".zip";
  emailPrefix.value = state.email.default;
  emailPrefix.classList.remove("email-active");
  emailDomain.value = state.email.domain;
  emailExtension.value = state.email.extension;
  emailHint.textContent = "";
  emailSubmit.setAttribute("aria-disabled", "true");
  emailSubmit.textContent = "Submit";
  emailSubmit.classList.remove("loading");

  resetCameraTimers();
  cameraStatus.textContent = "Ready when you are...";
  cameraStage.classList.remove("loading");
  verifyFace.disabled = false;
  verifyFace.textContent = "Start verification";
  screenFlash.classList.add("hidden");
  state.frozenFrame = "";
  frozenImage.removeAttribute("src");
  stopCamera();

  setStep(0);
}

decoyStart.addEventListener("click", () => {
  decoyStart.classList.remove("shake");
  // Force restart to allow repeated animation.
  void decoyStart.offsetWidth;
  decoyStart.classList.add("shake");
  startTooltip.textContent = "";
});

realStart.addEventListener("click", () => {
  setStep(1);
});

openTerms.addEventListener("click", () => {
  termsModal.classList.remove("hidden");
  termsModal.setAttribute("aria-hidden", "false");
});

closeTerms.addEventListener("click", () => {
  termsModal.classList.add("hidden");
  termsModal.setAttribute("aria-hidden", "true");
});

termsModal.addEventListener("click", (event) => {
  if (event.target === termsModal) {
    termsModal.classList.add("hidden");
    termsModal.setAttribute("aria-hidden", "true");
  }
});

nameInput.addEventListener("input", (event) => {
  const { value } = event.target;
  clearTimeout(state.lagTimer);
  nameHint.textContent = "";
  nameInput.classList.toggle("name-active", value !== state.nameDefault && value.trim() !== "");

  state.lagTimer = setTimeout(() => {
    state.nameValue = value;
    const trimmed = value.trim();
    const usableLength = value === state.nameDefault ? 0 : trimmed.length;

    if (usableLength >= 13) {
      state.glitchNameEnabled = true;
      nameNext.setAttribute("aria-disabled", "true");
      nameHint.textContent = "That's enough slices!";
      return;
    }

    if (usableLength >= 3) {
      state.glitchNameEnabled = true;
      nameNext.setAttribute("aria-disabled", "true");
      nameHint.textContent = "Close enough";
      return;
    }

    if (usableLength >= 2) {
      state.glitchNameEnabled = false;
      nameNext.setAttribute("aria-disabled", "true");
      nameHint.textContent = "hmm are you sure?";
      return;
    }

    state.glitchNameEnabled = false;
    nameNext.setAttribute("aria-disabled", "true");
    nameHint.textContent = "";
  }, 150);
});

nameInput.addEventListener("focus", () => {
  requestAnimationFrame(() => {
    nameInput.setSelectionRange(nameInput.value.length, nameInput.value.length);
  });
});

nameNext.addEventListener("click", () => {
  const trimmed = nameInput.value.trim();
  const usableLength = nameInput.value === state.nameDefault ? 0 : trimmed.length;
  if (usableLength >= 3) {
    setStep(2);
  }
});

document.querySelectorAll("[data-back]").forEach((button) => {
  button.addEventListener("click", () => {
    const step = Number(button.getAttribute("data-back"));
    setStep(step);
  });
});

shuffledMonths.forEach((month) => {
  const option = document.createElement("option");
  option.value = month;
  option.textContent = month;
  monthSelect.appendChild(option);
});
renderBirthday();

daySlider.addEventListener("input", () => {
  state.birthday.day = Number(daySlider.value);
  state.birthday.interacted = true;
  renderBirthday();
  if (Math.random() < 0.35) {
    lockBirthdayNext();
  }
});

yearSlider.addEventListener("input", () => {
  state.birthday.year = Number(yearSlider.value);
  state.birthday.interacted = true;
  renderBirthday();
  if (Math.random() < 0.35) {
    lockBirthdayNext();
  }
});

monthSelect.addEventListener("change", () => {
  state.birthday.month = monthSelect.value;
  renderBirthday();
});

birthdayNext.addEventListener("click", () => {
  if (state.birthday.interacted) {
    setStep(3);
  }
});

renderHandleFields();

handleFields.addEventListener("change", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLSelectElement)) {
    return;
  }

  const typed = target.value;
  const index = Number(target.dataset.index);

  if (typed && Math.random() < 0.32) {
    const wrongIndex = Math.max(
      0,
      Math.min(state.handleSegments.length - 1, index + (Math.random() < 0.5 ? -1 : 1)),
    );
    state.handleSegments[wrongIndex] = typed;
    state.handleSegments[index] = "";
  } else {
    state.handleSegments[index] = typed;
  }

  renderHandleFields();
});

addHandleSegment.addEventListener("click", () => {
  state.handleSegments.push("");
  renderHandleFields();
  handleFields.parentElement.scrollLeft = handleFields.parentElement.scrollWidth;
  handleHint.textContent = "More room for your brand.";
  setTimeout(() => {
    handleHint.textContent = "";
  }, 1100);
});

clearHandle.addEventListener("click", () => {
  state.handleSegments = ["", "", "", ""];
  renderHandleFields();
  handleFields.parentElement.scrollLeft = 0;
  handleHint.textContent = "";
});

handleNext.addEventListener("click", () => {
  if (state.handleSegments.some((segment) => segment)) {
    setStep(4);
  }
});

initializeSelect(emailDomain, domains, state.email.domain);
initializeSelect(emailExtension, extensions, state.email.extension);

emailDomain.addEventListener("change", () => {
  state.email.domain = emailDomain.value;
});

emailExtension.addEventListener("change", () => {
  state.email.extension = emailExtension.value;
  if (Math.random() < 0.34) {
    state.email.extension = extensions[Math.floor(Math.random() * extensions.length)];
    emailExtension.value = state.email.extension;
    emailHint.textContent = emailMessages[Math.floor(Math.random() * emailMessages.length)];
  }
});

emailPrefix.addEventListener("input", () => {
  const value = emailPrefix.value.trim();
  emailPrefix.classList.toggle("email-active", value !== state.email.default && value !== "");
  if (value.includes("@") || value.includes(".com")) {
    emailPrefix.value = "";
    emailHint.textContent = emailMessages[Math.floor(Math.random() * emailMessages.length)];
    return;
  }

  state.email.prefix =
    value === state.email.default ? "" : value.replace(/[^a-zA-Z0-9._-]/g, "");
  emailPrefix.value = state.email.prefix;
  if (state.email.prefix.length >= 3) {
    emailHint.textContent = emailMessages[Math.floor(Math.random() * emailMessages.length)];
  }
});

emailPrefix.addEventListener("focus", () => {
  requestAnimationFrame(() => {
    emailPrefix.setSelectionRange(emailPrefix.value.length, emailPrefix.value.length);
  });
});

emailSubmit.addEventListener("click", () => {
  if (state.email.prefix.length < 1) {
    emailHint.textContent = emailMessages[Math.floor(Math.random() * emailMessages.length)];
    return;
  }

  emailSubmit.disabled = true;
  emailSubmit.classList.add("loading");
  emailSubmit.textContent = "Submitting";
  emailHint.textContent = emailMessages[Math.floor(Math.random() * emailMessages.length)];

  const delay = 2000 + Math.floor(Math.random() * 2000);
  setTimeout(() => {
    emailSubmit.classList.remove("loading");
    emailSubmit.textContent = "Submit";
    emailHint.textContent = "";
    setStep(5);
  }, delay);
});

verifyFace.addEventListener("click", () => {
  if (!state.cameraReady) {
    cameraStatus.textContent = "Please allow camera access";
    startCamera();
    return;
  }

  verifyFace.disabled = true;
  cameraStage.classList.add("loading");
  cameraStatus.textContent = "Hold still... almost there...";
  resetCameraTimers();

  state.cameraTimeouts.push(
    setTimeout(() => {
      cameraStatus.textContent = "Hold still... almost there...";
    }, 1800),
  );

  state.cameraTimeouts.push(
    setTimeout(() => {
      captureFrozenFrame();
      playCameraClick();
      screenFlash.classList.remove("hidden");
    }, 3900),
  );

  state.cameraTimeouts.push(
    setTimeout(() => {
      screenFlash.classList.add("hidden");
      cameraStatus.textContent = "Perfect. Totally normal.";
      setStep(6);
    }, 4080),
  );
});

sharePrank.addEventListener("click", async () => {
  const shareData = {
    title: "Win an iPad",
    text: "I just got April Fooled by this fake giveaway. Your turn.",
    url: window.location.href,
  };

  try {
    if (navigator.share) {
      await navigator.share(shareData);
      return;
    }

    await navigator.clipboard.writeText(window.location.href);
    sharePrank.textContent = "Link copied";
  } catch (error) {
    sharePrank.textContent = "Share failed";
  }

  setTimeout(() => {
    sharePrank.textContent = "Send this to someone else";
  }, 1400);
});

restartFlow.addEventListener("click", resetFlow);

resetFlow();
