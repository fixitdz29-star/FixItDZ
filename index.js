import { auth, db } from "./firebase-config.js";

import {
    signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/12.17.0/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.17.0/firebase-firestore.js";


// =========================================
// Elements
// =========================================

const loginForm =
    document.getElementById("loginForm");

const emailInput =
    document.getElementById("email");

const passwordInput =
    document.getElementById("password");

const loginBtn =
    document.getElementById("loginBtn");

const passwordToggle =
    document.getElementById("passwordToggle");

const statusMessage =
    document.getElementById("statusMessage");

const emailError =
    document.getElementById("emailError");

const passwordError =
    document.getElementById("passwordError");


// =========================================
// Show / Hide Password
// =========================================

if (passwordToggle) {

    passwordToggle.addEventListener(
        "click",
        () => {

            if (
                passwordInput.type === "password"
            ) {

                passwordInput.type = "text";

                passwordToggle.innerHTML =
                    '<i class="fa-regular fa-eye-slash"></i>';

                passwordToggle.setAttribute(
                    "aria-label",
                    "Hide password"
                );

            } else {

                passwordInput.type = "password";

                passwordToggle.innerHTML =
                    '<i class="fa-regular fa-eye"></i>';

                passwordToggle.setAttribute(
                    "aria-label",
                    "Show password"
                );

            }

        }
    );

}


// =========================================
// Status Message
// =========================================

function showStatus(
    message,
    type = "error"
) {

    if (!statusMessage) {
        return;
    }

    statusMessage.textContent =
        message;

    statusMessage.className =
        `status-message show ${type}`;

}


function clearStatus() {

    if (!statusMessage) {
        return;
    }

    statusMessage.textContent =
        "";

    statusMessage.className =
        "status-message";

}


// =========================================
// Clear Errors
// =========================================

function clearErrors() {

    if (emailError) {

        emailError.textContent =
            "";

    }

    if (passwordError) {

        passwordError.textContent =
            "";

    }

    if (emailInput) {

        emailInput.classList.remove(
            "input-error"
        );

    }

    if (passwordInput) {

        passwordInput.classList.remove(
            "input-error"
        );

    }

}


// =========================================
// Validation
// =========================================

function validateForm() {

    clearErrors();

    clearStatus();

    let valid = true;


    const email =
        emailInput.value.trim();

    const password =
        passwordInput.value;


    // =====================================
    // Email
    // =====================================

    if (!email) {

        emailError.textContent =
            "Please enter your email.";

        emailInput.classList.add(
            "input-error"
        );

        valid = false;

    } else if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
            email
        )
    ) {

        emailError.textContent =
            "Please enter a valid email address.";

        emailInput.classList.add(
            "input-error"
        );

        valid = false;

    }


    // =====================================
    // Password
    // =====================================

    if (!password) {

        passwordError.textContent =
            "Please enter your password.";

        passwordInput.classList.add(
            "input-error"
        );

        valid = false;

    }


    return valid;

}


// =========================================
// Loading State
// =========================================

function setLoading(
    isLoading
) {

    if (!loginBtn) {
        return;
    }

    loginBtn.disabled =
        isLoading;


    if (isLoading) {

        loginBtn.classList.add(
            "loading"
        );

    } else {

        loginBtn.classList.remove(
            "loading"
        );

    }

}


// =========================================
// Save User
// =========================================

function saveUser(
    userData
) {

    localStorage.setItem(
        "currentUser",
        JSON.stringify(userData)
    );

    localStorage.setItem(
        "loggedIn",
        "true"
    );

}


// =========================================
// Login
// =========================================

if (loginForm) {

    loginForm.addEventListener(
        "submit",
        async (event) => {

            event.preventDefault();


            // =====================================
            // Validation
            // =====================================

            if (!validateForm()) {

                return;

            }


            const email =
                emailInput.value
                    .trim()
                    .toLowerCase();

            const password =
                passwordInput.value;


            setLoading(true);


            try {

                // =================================
                // Firebase Authentication
                // =================================

                const userCredential =
                    await signInWithEmailAndPassword(
                        auth,
                        email,
                        password
                    );


                const firebaseUser =
                    userCredential.user;


                const uid =
                    firebaseUser.uid;


                // =================================
                // Check Professional
                // =================================

                const professionalRef =
                    doc(
                        db,
                        "professionals",
                        uid
                    );


                const professionalSnap =
                    await getDoc(
                        professionalRef
                    );


                if (
                    professionalSnap.exists()
                ) {

                    const userData = {

                        uid:
                            uid,

                        ...professionalSnap.data()

                    };


                    saveUser(
                        userData
                    );


                    showStatus(
                        "Login successful! Redirecting...",
                        "success"
                    );


                    setTimeout(
                        () => {

                            window.location.href =
                                "Dashboard.html";

                        },
                        700
                    );


                    return;

                }


                // =================================
                // Check Customer
                // =================================

                /*
                    IMPORTANT:

                    Customer profiles are stored in:

                    users/{uid}

                    NOT:

                    customers/{uid}
                */

                const customerRef =
                    doc(
                        db,
                        "users",
                        uid
                    );


                const customerSnap =
                    await getDoc(
                        customerRef
                    );


                if (
                    customerSnap.exists()
                ) {

                    const userData = {

                        uid:
                            uid,

                        ...customerSnap.data()

                    };


                    saveUser(
                        userData
                    );


                    showStatus(
                        "Login successful! Redirecting...",
                        "success"
                    );


                    setTimeout(
                        () => {

                            window.location.href =
                                "home-customer.html";

                        },
                        700
                    );


                    return;

                }


                // =================================
                // Profile Not Found
                // =================================

                showStatus(
                    "Your account was authenticated, but your profile data could not be found.",
                    "error"
                );


            } catch (error) {

                console.error(
                    "LOGIN ERROR:",
                    error
                );


                let message =
                    "Unable to log in. Please try again.";


                switch (error.code) {

                    case "auth/invalid-credential":

                        message =
                            "Incorrect email or password.";

                        break;


                    case "auth/invalid-email":

                        message =
                            "Please enter a valid email address.";

                        break;


                    case "auth/user-disabled":

                        message =
                            "This account has been disabled.";

                        break;


                    case "auth/too-many-requests":

                        message =
                            "Too many login attempts. Please try again later.";

                        break;


                    case "auth/network-request-failed":

                        message =
                            "Network error. Please check your internet connection.";

                        break;


                    default:

                        message =
                            "Unable to log in. Please try again.";

                        break;

                }


                showStatus(
                    message,
                    "error"
                );


            } finally {

                setLoading(false);

            }

        }
    );

}


// =========================================
// Remove Email Error While Typing
// =========================================

if (emailInput) {

    emailInput.addEventListener(
        "input",
        () => {

            emailInput.classList.remove(
                "input-error"
            );

            if (emailError) {

                emailError.textContent =
                    "";

            }

            clearStatus();

        }
    );

}


// =========================================
// Remove Password Error While Typing
// =========================================

if (passwordInput) {

    passwordInput.addEventListener(
        "input",
        () => {

            passwordInput.classList.remove(
                "input-error"
            );

            if (passwordError) {

                passwordError.textContent =
                    "";

            }

            clearStatus();

        }
    );

}