// =========================================
// FixItDZ - Register
// Firebase Authentication + Firestore
// =========================================

import { auth, db } from "./firebase-config.js";

import {
    createUserWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/12.17.0/firebase-auth.js";

import {
    doc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.17.0/firebase-firestore.js";


// =========================================
// Elements
// =========================================

const registerForm =
    document.getElementById("registerForm");

const accountTypeInputs =
    document.querySelectorAll(
        'input[name="accountType"]'
    );

const fullName =
    document.getElementById("fullName");

const email =
    document.getElementById("email");

const username =
    document.getElementById("username");

const password =
    document.getElementById("password");

const confirmPassword =
    document.getElementById("confirmPassword");

const passwordToggle =
    document.getElementById("passwordToggle");

const confirmPasswordToggle =
    document.getElementById("confirmPasswordToggle");

const professionalFields =
    document.getElementById("professionalFields");

const profession =
    document.getElementById("profession");

const phone =
    document.getElementById("phone");

const city =
    document.getElementById("city");

const description =
    document.getElementById("description");

const characterCount =
    document.getElementById("characterCount");

const createBtn =
    document.getElementById("CreateBtn");

const statusMessage =
    document.getElementById("statusMessage");


// =========================================
// Error Elements
// =========================================

const errors = {

    fullName:
        document.getElementById("fullNameError"),

    email:
        document.getElementById("emailError"),

    username:
        document.getElementById("usernameError"),

    password:
        document.getElementById("passwordError"),

    confirmPassword:
        document.getElementById("confirmPasswordError"),

    phone:
        document.getElementById("phoneError"),

    city:
        document.getElementById("cityError"),

    description:
        document.getElementById("descriptionError")

};


// =========================================
// Account Type
// =========================================

function getAccountType() {

    const selected =
        document.querySelector(
            'input[name="accountType"]:checked'
        );

    return selected
        ? selected.value
        : "customer";
}


function updateProfessionalFields() {

    const type =
        getAccountType();

    if (
        type === "professional"
        && professionalFields
    ) {

        professionalFields.classList.add(
            "visible"
        );

    } else if (professionalFields) {

        professionalFields.classList.remove(
            "visible"
        );

        clearProfessionalErrors();

    }

}


accountTypeInputs.forEach(
    (input) => {

        input.addEventListener(
            "change",
            updateProfessionalFields
        );

    }
);


// =========================================
// Password Toggle
// =========================================

function setupPasswordToggle(
    input,
    button
) {

    if (!input || !button) {
        return;
    }


    button.addEventListener(
        "click",
        () => {

            const isPassword =
                input.type === "password";


            if (isPassword) {

                input.type = "text";

                button.innerHTML =
                    '<i class="fa-regular fa-eye-slash"></i>';

                button.setAttribute(
                    "aria-label",
                    "Hide password"
                );

            } else {

                input.type = "password";

                button.innerHTML =
                    '<i class="fa-regular fa-eye"></i>';

                button.setAttribute(
                    "aria-label",
                    "Show password"
                );

            }

        }
    );

}


setupPasswordToggle(
    password,
    passwordToggle
);

setupPasswordToggle(
    confirmPassword,
    confirmPasswordToggle
);


// =========================================
// Character Counter
// =========================================

if (
    description &&
    characterCount
) {

    description.addEventListener(
        "input",
        () => {

            characterCount.textContent =
                `${description.value.length} / 500`;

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

    Object.values(errors).forEach(
        (element) => {

            if (element) {

                element.textContent =
                    "";

            }

        }
    );


    document
        .querySelectorAll(
            ".input-error"
        )
        .forEach(
            (element) => {

                element.classList.remove(
                    "input-error"
                );

            }
        );

}


function clearProfessionalErrors() {

    [
        phone,
        city,
        description
    ].forEach(
        (element) => {

            if (element) {

                element.classList.remove(
                    "input-error"
                );

            }

        }
    );


    if (errors.phone) {

        errors.phone.textContent =
            "";

    }


    if (errors.city) {

        errors.city.textContent =
            "";

    }


    if (errors.description) {

        errors.description.textContent =
            "";

    }

}


// =========================================
// Validation
// =========================================

function validateForm() {

    clearErrors();

    clearStatus();

    let valid = true;

    const type =
        getAccountType();


    // =====================================
    // Full Name
    // =====================================

    const fullNameValue =
        fullName.value.trim();


    if (!fullNameValue) {

        errors.fullName.textContent =
            "Please enter your full name.";

        fullName.classList.add(
            "input-error"
        );

        valid = false;

    } else if (
        fullNameValue.length < 2
    ) {

        errors.fullName.textContent =
            "Your name must contain at least 2 characters.";

        fullName.classList.add(
            "input-error"
        );

        valid = false;

    }


    // =====================================
    // Email
    // =====================================

    const emailValue =
        email.value
            .trim()
            .toLowerCase();


    const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


    if (!emailValue) {

        errors.email.textContent =
            "Please enter your email.";

        email.classList.add(
            "input-error"
        );

        valid = false;

    } else if (
        !emailPattern.test(emailValue)
    ) {

        errors.email.textContent =
            "Please enter a valid email address.";

        email.classList.add(
            "input-error"
        );

        valid = false;

    }


    // =====================================
    // Username
    // =====================================

    const usernameValue =
        username.value.trim();


    const usernamePattern =
        /^[a-zA-Z0-9_]+$/;


    if (!usernameValue) {

        errors.username.textContent =
            "Please choose a username.";

        username.classList.add(
            "input-error"
        );

        valid = false;

    } else if (
        usernameValue.length < 3
    ) {

        errors.username.textContent =
            "Username must contain at least 3 characters.";

        username.classList.add(
            "input-error"
        );

        valid = false;

    } else if (
        !usernamePattern.test(
            usernameValue
        )
    ) {

        errors.username.textContent =
            "Username can contain only letters, numbers and underscores.";

        username.classList.add(
            "input-error"
        );

        valid = false;

    }


    // =====================================
    // Password
    // =====================================

    if (!password.value) {

        errors.password.textContent =
            "Please create a password.";

        password.classList.add(
            "input-error"
        );

        valid = false;

    } else if (
        password.value.length < 6
    ) {

        errors.password.textContent =
            "Password must contain at least 6 characters.";

        password.classList.add(
            "input-error"
        );

        valid = false;

    }


    // =====================================
    // Confirm Password
    // =====================================

    if (!confirmPassword.value) {

        errors.confirmPassword.textContent =
            "Please confirm your password.";

        confirmPassword.classList.add(
            "input-error"
        );

        valid = false;

    } else if (
        password.value !==
        confirmPassword.value
    ) {

        errors.confirmPassword.textContent =
            "Passwords do not match.";

        confirmPassword.classList.add(
            "input-error"
        );

        valid = false;

    }


    // =====================================
    // Professional Information
    // =====================================

    if (
        type === "professional"
    ) {

        const phoneValue =
            phone.value.trim();

        const cityValue =
            city.value.trim();

        const descriptionValue =
            description.value.trim();


        // ---------------------------------
        // Phone
        // ---------------------------------

        const phonePattern =
            /^[0-9+\s()-]{8,20}$/;


        if (!phoneValue) {

            errors.phone.textContent =
                "Please enter your phone number.";

            phone.classList.add(
                "input-error"
            );

            valid = false;

        } else if (
            !phonePattern.test(
                phoneValue
            )
        ) {

            errors.phone.textContent =
                "Please enter a valid phone number.";

            phone.classList.add(
                "input-error"
            );

            valid = false;

        }


        // ---------------------------------
        // City
        // ---------------------------------

        if (!cityValue) {

            errors.city.textContent =
                "Please enter your city.";

            city.classList.add(
                "input-error"
            );

            valid = false;

        }


        // ---------------------------------
        // Description
        // ---------------------------------

        if (!descriptionValue) {

            errors.description.textContent =
                "Please describe your work.";

            description.classList.add(
                "input-error"
            );

            valid = false;

        } else if (
            descriptionValue.length < 10
        ) {

            errors.description.textContent =
                "Please provide at least 10 characters.";

            description.classList.add(
                "input-error"
            );

            valid = false;

        }

    }


    return valid;

}


// =========================================
// Loading Button
// =========================================

function setLoading(loading) {

    if (!createBtn) {
        return;
    }


    createBtn.disabled =
        loading;


    if (loading) {

        createBtn.classList.add(
            "loading"
        );

    } else {

        createBtn.classList.remove(
            "loading"
        );

    }

}


// =========================================
// Create Account
// =========================================

if (registerForm) {

    registerForm.addEventListener(
        "submit",
        async (event) => {

            event.preventDefault();


            // ---------------------------------
            // Validate
            // ---------------------------------

            if (!validateForm()) {

                return;

            }


            // ---------------------------------
            // Get Account Type
            // ---------------------------------

            const type =
                getAccountType();


            // ---------------------------------
            // Get Values
            // ---------------------------------

            const userData = {

                fullName:
                    fullName.value.trim(),

                email:
                    email.value
                        .trim()
                        .toLowerCase(),

                username:
                    username.value.trim(),

                accountType:
                    type,

                createdAt:
                    serverTimestamp(),

                updatedAt:
                    serverTimestamp()

            };


            // =================================
            // Professional Data
            // =================================

            if (
                type === "professional"
            ) {

                userData.profession =
                    profession.value;

                userData.phone =
                    phone.value.trim();

                userData.city =
                    city.value.trim();

                userData.description =
                    description.value.trim();

            }


            setLoading(true);


            try {

                // =================================
                // Firebase Authentication
                // =================================

                const userCredential =
                    await createUserWithEmailAndPassword(
                        auth,
                        userData.email,
                        password.value
                    );


                const uid =
                    userCredential.user.uid;


                // =================================
                // Firestore Collection
                // =================================

                /*
                    PROFESSIONAL
                    professionals/{uid}

                    CUSTOMER
                    users/{uid}

                    This matches your Firestore Rules.
                */

                const collectionName =
                    type === "professional"
                        ? "professionals"
                        : "users";


                // =================================
                // Save Profile
                // =================================

                await setDoc(
                    doc(
                        db,
                        collectionName,
                        uid
                    ),
                    {
                        ...userData,

                        uid:
                            uid
                    }
                );


                // =================================
                // Success
                // =================================

                showStatus(
                    type === "professional"
                        ? "Professional account created successfully!"
                        : "Customer account created successfully!",
                    "success"
                );


                // =================================
                // Redirect
                // =================================

                setTimeout(
                    () => {

                        if (
                            type === "professional"
                        ) {

                            window.location.href =
                                "Dashboard.html";

                        } else {

                            window.location.href =
                                "home-customer.html";

                        }

                    },
                    1000
                );


            } catch (error) {

                console.error(
                    "REGISTER ERROR:",
                    error
                );


                let message =
                    "Unable to create your account. Please try again.";


                // =================================
                // Authentication Errors
                // =================================

                switch (error.code) {

                    case "auth/email-already-in-use":

                        message =
                            "This email is already registered.";

                        break;


                    case "auth/invalid-email":

                        message =
                            "Please enter a valid email address.";

                        break;


                    case "auth/weak-password":

                        message =
                            "Password is too weak. Use at least 6 characters.";

                        break;


                    case "auth/network-request-failed":

                        message =
                            "Network error. Please check your internet connection.";

                        break;


                    case "auth/operation-not-allowed":

                        message =
                            "Email/password authentication is not enabled in Firebase.";

                        break;


                    case "auth/too-many-requests":

                        message =
                            "Too many attempts. Please try again later.";

                        break;


                    // =================================
                    // Firestore Permission Error
                    // =================================

                    case "permission-denied":

                        message =
                            "Your account was created, but your profile could not be saved. Please check your Firestore permissions.";

                        break;


                    default:

                        if (
                            error.message &&
                            error.message.includes(
                                "Missing or insufficient permissions"
                            )
                        ) {

                            message =
                                "Your account was created, but Firestore rejected the profile data. Please check your Firestore Rules.";

                        }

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
// Remove Errors While Typing
// =========================================

const inputs = [

    fullName,
    email,
    username,
    password,
    confirmPassword,
    phone,
    city,
    description

];


inputs.forEach(
    (input) => {

        if (!input) {
            return;
        }


        input.addEventListener(
            "input",
            () => {

                input.classList.remove(
                    "input-error"
                );

                clearStatus();

            }
        );

    }
);


// =========================================
// Initial State
// =========================================

updateProfessionalFields();