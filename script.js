// ✅ Store user data & Apply Live Validation
const form = document.getElementById("registrationForm");

// ✅ Field References 
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const contactInput = document.getElementById("contact");
const dobInput = document.getElementById("dob");
const genderInput = document.getElementById("gender");
const educationInput = document.getElementById("education");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const panInput = document.getElementById("pan");
const profilePicInput = document.getElementById("profilePic");

// ✅ Validation Functions 
function validateName(name) {
  return /^[A-Za-z ]+$/.test(name.trim());
}
function validateEmail(email) {
  return /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.(com|in)$/.test(email.trim());
}
function validateContact(num) {
  return /^[6-9]\d{9}$/.test(num.trim());
}
function validateDOB(date) {
  const d = new Date(date);
  const min = new Date("1947-08-15");
  const max = new Date("2010-08-15");
  return d >= min && d <= max;
}
function showDOBHintIfInvalid() {
  const dobInput = document.getElementById("dob");
  const value = dobInput.value;

  if (value && !validateDOB(value)) {
    dobInput.value = ""; // Clear invalid input
    dobInput.placeholder = "Enter DOB (Aug 15 1947 to Aug 15 2010)";
    alert("⚠️ DOB must be between Aug 15 1947 and Aug 15 2010.");
  }
}

function validatePassword(pwd) {
  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*]).{8,15}$/.test(pwd);
}
function validatePAN(pan) {
  return /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan.trim());
}
function validateProfileSize(file) {
  return file && file.size <= 2 * 1024 * 1024;
}
function isUniqueUsername(username) {
  const users = JSON.parse(localStorage.getItem("users")) || [];
  return !users.some(u => u.username === username.trim());
}

// ✅ Helper: Update Visual Status 
function setFieldStatus(input, isValid) {
  if (input.dataset.touched === "true") {
    if (isValid) {
      input.classList.add("is-valid");
      input.classList.remove("is-invalid");
    } else {
      input.classList.add("is-invalid");
      input.classList.remove("is-valid");
    }
  }
}

// ✅ Validators List 
const validators = [
  { el: nameInput, fn: validateName },
  { el: emailInput, fn: validateEmail },
  { el: contactInput, fn: validateContact },
  { el: dobInput, fn: validateDOB },
{ el: usernameInput, fn: (val) => val.trim() !== "" && isUniqueUsername(val) },
  { el: passwordInput, fn: validatePassword },
  { el: panInput, fn: validatePAN },
];

// ✅ Default Browser Look on Load 
document.addEventListener("DOMContentLoaded", () => {
  const inputs = form.querySelectorAll("input, select");
  inputs.forEach(input => {
    input.classList.remove("is-valid", "is-invalid");
    delete input.dataset.touched;
  });
});

// ✅ Input Events for Live Validation 
validators.forEach(({ el, fn }) => {
  el.addEventListener("focus", () => {
    el.dataset.touched = "true";
  });
  el.addEventListener("input", () => {
    setFieldStatus(el, fn(el.value));
  });
  el.addEventListener("blur", () => {
    setFieldStatus(el, fn(el.value));
  });
});
dobInput.addEventListener("blur", showDOBHintIfInvalid);


// ✅ Dropdown Validation 
[genderInput, educationInput].forEach(select => {
  select.addEventListener("focus", () => {
    select.dataset.touched = "true";
  });
  select.addEventListener("change", () => {
    setFieldStatus(select, select.value !== "");
  });
});

// ✅ Profile Pic Validation
profilePicInput.addEventListener("change", () => {
  profilePicInput.dataset.touched = "true";
  const file = profilePicInput.files[0];
  setFieldStatus(profilePicInput, validateProfileSize(file));
});

// ✅ Submit Handling 
form.addEventListener("submit", function (e) {
  e.preventDefault();

  let allValid = true;

  validators.forEach(({ el, fn }) => {
    el.dataset.touched = "true";
    const valid = fn(el.value);
    setFieldStatus(el, valid);
    if (!valid) allValid = false;
  });

  [genderInput, educationInput].forEach(select => {
    select.dataset.touched = "true";
    const valid = select.value !== "";
    setFieldStatus(select, valid);
    if (!valid) allValid = false;
  });

  const picValid = validateProfileSize(profilePicInput.files[0]);
  setFieldStatus(profilePicInput, picValid);
  if (!picValid) allValid = false;

  if (!allValid) {
    alert("⚠️ Please correct the highlighted errors before submitting.");
    return;
  }

  // ✅ Save user
  const reader = new FileReader();
  const profilePic = profilePicInput.files[0];
  reader.onload = function () {
    const user = {
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      contact: contactInput.value.trim(),
      dob: dobInput.value,
      gender: genderInput.value,
      education: educationInput.value,
      username: usernameInput.value.trim(),
      password: passwordInput.value.trim(),
      pan: panInput.value.trim(),
      profilePic: reader.result,
      profilePicSizeKB: (profilePic.size / 1024).toFixed(2),
    };

    const users = JSON.parse(localStorage.getItem("users")) || [];
    users.push(user);
    localStorage.setItem("users", JSON.stringify(users));

    alert("Registration successful!");
    form.reset();

    form.querySelectorAll("input, select").forEach(i => {
      i.classList.remove("is-valid", "is-invalid");
      delete i.dataset.touched;
    });
  };
  reader.readAsDataURL(profilePic);
});

// ✅ SEARCH FUNCTIONALITY (Navbar fixed, results below)
document.getElementById("searchForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const queryRaw = document.getElementById("searchInput").value.trim().toLowerCase();
  const resultsContainer = document.getElementById("searchResults");
  const formSection = document.getElementById("formSection");
  const closeBtn = document.getElementById("closeSearch");

  resultsContainer.innerHTML = "";

  const users = JSON.parse(localStorage.getItem("users")) || [];
  const matchedUsers = [];

  if (!queryRaw) {
    resultsContainer.innerHTML = "<p class='text-center text-muted mt-4'>Enter a search term.</p>";
    return;
  }

  const numberOnlyMatch = queryRaw.match(/^(\d+)$/);
  const kbMatch = queryRaw.match(/^([\d.]+)\s*kb$/i);
  const mbMatch = queryRaw.match(/^([\d.]+)\s*mb$/i);

  users.forEach((user) => {
    if (user.dob) {
      const dob = new Date(user.dob);
      const today = new Date();
      user.daysLived = Math.floor((today - dob) / (1000 * 60 * 60 * 24));
    }

    const daysLived = user.daysLived || 0;
    const imageSize = parseFloat(user.profilePicSizeKB) || 0;
    const name = (user.name || "").toLowerCase();

    if (!/\d/.test(queryRaw) && name.includes(queryRaw)) {
      matchedUsers.push(user);
    } else if (numberOnlyMatch) {
      const searchDays = parseInt(numberOnlyMatch[1]);
      if (!isNaN(searchDays) && daysLived <= searchDays) {
        matchedUsers.push(user);
      }
    } else if (kbMatch || mbMatch) {
      let searchKB = 0;
      if (kbMatch) searchKB = parseFloat(kbMatch[1]);
      if (mbMatch) searchKB = parseFloat(mbMatch[1]) * 1024;
      if (imageSize <= searchKB) matchedUsers.push(user);
    }
  });

  // ✅ Hide registration form, show close button
  if (formSection) formSection.style.display = "none";
  closeBtn.style.display = "inline-block";

  // ✅ Display results below navbar
  resultsContainer.style.marginTop = "100px";

  if (matchedUsers.length === 0) {
    resultsContainer.innerHTML =
      "<p class='text-center text-danger mt-4'>No matching users found.</p>";
    return;
  }

  matchedUsers.forEach((user) => {
    const card = document.createElement("div");
    card.className = "col-md-4 mb-4";
    card.innerHTML = `
      <div class="card p-3 text-center shadow-sm">
        <img src="${user.profilePic || "https://via.placeholder.com/150"}"
             class="rounded-circle mx-auto mb-3"
             width="120" height="120" alt="Profile Picture">
        <h5 class="fw-bold text-primary">${user.name}</h5>
        <p><strong>Email:</strong> ${user.email}</p>
        <p><strong>Contact:</strong> ${user.contact}</p>
        <p><strong>DOB:</strong> ${user.dob}</p>
        <p><strong>Days Lived:</strong> ${user.daysLived}</p>
        <p><strong>Gender:</strong> ${user.gender}</p>
        <p><strong>Education:</strong> ${user.education}</p>
        <p><strong>Username:</strong> ${user.username}</p>
        <p><strong>PAN:</strong> ${user.pan}</p>
        <p><strong>Image Size:</strong> ${user.profilePicSizeKB} KB</p>
      </div>
    `;
    resultsContainer.appendChild(card);
  });
});

// ✅ When clicking on "User Portal" logo, reset and show form again
document.getElementById("homeLink").addEventListener("click", function (e) {
  e.preventDefault();
  const resultsContainer = document.getElementById("searchResults");
  const formSection = document.getElementById("formSection");
  const closeBtn = document.getElementById("closeSearch");

  // Clear search results
  if (resultsContainer) resultsContainer.innerHTML = "";

  // ✅ Show registration form again
  if (formSection) formSection.style.display = "block";

  // ✅ Hide close button again
  if (closeBtn) closeBtn.classList.add("d-none");

  // Clear search input
  const searchInput = document.getElementById("searchInput");
  if (searchInput) searchInput.value = "";
});



// ✅ Password show/hide toggle
const togglePassword = document.getElementById("togglePassword");
const toggleIcon = document.getElementById("toggleIcon");

togglePassword.addEventListener("click", () => {
  const isPasswordVisible = passwordInput.type === "text";
  passwordInput.type = isPasswordVisible ? "password" : "text";
  toggleIcon.classList.toggle("fa-eye", !isPasswordVisible);
  toggleIcon.classList.toggle("fa-eye-slash", isPasswordVisible);
});

// ✅ Close search and show form again
document.getElementById("closeSearch").addEventListener("click", () => {
  document.getElementById("searchResults").innerHTML = "";
  document.getElementById("formSection").style.display = "block";
  document.getElementById("closeSearch").classList.add("d-none");
  document.getElementById("searchInput").value = "";
});

