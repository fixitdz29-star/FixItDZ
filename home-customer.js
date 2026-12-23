// =========================================
// FixItDZ - Customer Home
// Load Professionals from Firestore
// =========================================

import { auth, db } from "./firebase-config.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.17.0/firebase-auth.js";

import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/12.17.0/firebase-firestore.js";


// =========================================
// Elements
// =========================================

const menuBtn =
    document.getElementById("menuBtn");

const nav =
    document.querySelector(".nav");

const logoutBtn =
    document.getElementById("logoutBtn");

const professionalsGrid =
    document.getElementById("professionalsGrid");

const noProfessionals =
    document.getElementById("noProfessionals");


// =========================================
// Mobile Menu
// =========================================

if (menuBtn && nav) {

    menuBtn.addEventListener(
        "click",
        () => {

            nav.classList.toggle("show");

        }
    );


    // Close menu when clicking a link
    nav.querySelectorAll("a").forEach(
        (link) => {

            link.addEventListener(
                "click",
                () => {

                    nav.classList.remove("show");

                }
            );

        }
    );

}


// =========================================
// Authentication
// =========================================

onAuthStateChanged(
    auth,
    async (firebaseUser) => {

        // =====================================
        // Not Logged In
        // =====================================

        if (!firebaseUser) {

            window.location.href =
                "index.html";

            return;
        }


        console.log(
            "Customer logged in:",
            firebaseUser.uid
        );


        // =====================================
        // Load Professionals
        // =====================================

        await loadProfessionals();

    }
);


// =========================================
// Load Professionals
// =========================================

async function loadProfessionals() {

    if (!professionalsGrid) {

        console.error(
            "professionalsGrid was not found."
        );

        return;
    }


    try {

        // =====================================
        // Loading State
        // =====================================

        professionalsGrid.innerHTML = `

            <div class="professionals-loading">

                <i class="fa-solid fa-spinner fa-spin"></i>

                <span>
                    Loading professionals...
                </span>

            </div>

        `;


        // =====================================
        // Get Professionals
        // =====================================

        const professionalsRef =
            collection(
                db,
                "professionals"
            );


        const professionalsSnapshot =
            await getDocs(
                professionalsRef
            );


        console.log(
            "Professionals found:",
            professionalsSnapshot.size
        );


        // =====================================
        // No Professionals
        // =====================================

        if (
            professionalsSnapshot.empty
        ) {

            professionalsGrid.innerHTML =
                "";


            if (noProfessionals) {

                noProfessionals.hidden =
                    false;

            }

            return;
        }


        // =====================================
        // Hide Empty Message
        // =====================================

        if (noProfessionals) {

            noProfessionals.hidden =
                true;

        }


        // =====================================
        // Clear Loading
        // =====================================

        professionalsGrid.innerHTML =
            "";


        // =====================================
        // Create Cards
        // =====================================

        professionalsSnapshot.forEach(
            (professionalDoc) => {

                const professional =
                    professionalDoc.data();


                const uid =
                    professionalDoc.id;


                const card =
                    createProfessionalCard(
                        professional,
                        uid
                    );


                professionalsGrid.appendChild(
                    card
                );

            }
        );


    } catch (error) {

        console.error(
            "LOAD PROFESSIONALS ERROR:",
            error
        );


        // =====================================
        // Error Message
        // =====================================

        professionalsGrid.innerHTML = `

            <div class="professionals-error">

                <i class="fa-solid fa-triangle-exclamation"></i>

                <h3>
                    Unable to load professionals
                </h3>

                <p>
                    Please try again later.
                </p>

            </div>

        `;

    }

}


// =========================================
// Create Professional Card
// =========================================

function createProfessionalCard(
    professional,
    uid
) {

    const card =
        document.createElement("article");


    card.className =
        "professional-card";


    // =====================================
    // Professional Data
    // =====================================

    const fullName =
        professional.fullName ||
        "Professional";


    const profession =
        professional.profession ||
        "Professional Service";


    const city =
        professional.city ||
        "Location not specified";


    const phone =
        professional.phone ||
        "";


    const description =
        professional.description ||
        "No description available.";


    // =====================================
    // Phone Button
    // =====================================

    let phoneButton;


    if (phone) {

        phoneButton = `

            <a
                href="tel:${escapeAttribute(phone)}"
                class="professional-call-btn"
            >

                <i class="fa-solid fa-phone"></i>

                Call Now

            </a>

        `;

    } else {

        phoneButton = `

            <button
                type="button"
                class="professional-call-btn disabled"
                disabled
            >

                <i class="fa-solid fa-phone-slash"></i>

                No Phone

            </button>

        `;

    }


    // =====================================
    // Card HTML
    // =====================================

    card.innerHTML = `

        <div class="professional-card-header">


            <div class="professional-avatar">

                <i class="fa-solid fa-user-tie"></i>

            </div>


            <div class="professional-title">

                <h3>
                    ${escapeHtml(fullName)}
                </h3>


                <span>

                    <i class="fa-solid fa-wrench"></i>

                    ${escapeHtml(profession)}

                </span>

            </div>


        </div>


        <div class="professional-info">


            <div class="professional-info-item">

                <i class="fa-solid fa-location-dot"></i>

                <span>
                    ${escapeHtml(city)}
                </span>

            </div>


            <div class="professional-info-item">

                <i class="fa-solid fa-circle-check"></i>

                <span>
                    Available on FixItDZ
                </span>

            </div>


        </div>


        <p class="professional-description">

            ${escapeHtml(description)}

        </p>


        <div class="professional-actions">

            ${phoneButton}

        </div>

    `;


    return card;

}


// =========================================
// Escape HTML
// =========================================

function escapeHtml(value) {

    return String(value)

        .replaceAll(
            "&",
            "&amp;"
        )

        .replaceAll(
            "<",
            "&lt;"
        )

        .replaceAll(
            ">",
            "&gt;"
        )

        .replaceAll(
            '"',
            "&quot;"
        )

        .replaceAll(
            "'",
            "&#039;"
        );

}


// =========================================
// Escape Phone Attribute
// =========================================

function escapeAttribute(value) {

    return String(value)
        .replace(
            /[^0-9+\s()\-]/g,
            ""
        );

}


// =========================================
// Logout
// =========================================

if (logoutBtn) {

    logoutBtn.addEventListener(
        "click",
        async (event) => {

            event.preventDefault();


            try {

                logoutBtn.style.pointerEvents =
                    "none";


                logoutBtn.style.opacity =
                    "0.6";


                await signOut(auth);


                window.location.href =
                    "index.html";


            } catch (error) {

                console.error(
                    "LOGOUT ERROR:",
                    error
                );


                logoutBtn.style.pointerEvents =
                    "auto";


                logoutBtn.style.opacity =
                    "1";


                alert(
                    "Unable to log out. Please try again."
                );

            }

        }
    );

}