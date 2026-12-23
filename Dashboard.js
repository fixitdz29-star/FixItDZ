/* =========================================
   FixItDZ - Professional Dashboard
========================================= */

import { auth, db } from "./firebase-config.js";

import {
    onAuthStateChanged,
    signOut,
    deleteUser
} from "https://www.gstatic.com/firebasejs/12.17.0/firebase-auth.js";

import {
    doc,
    getDoc,
    deleteDoc
} from "https://www.gstatic.com/firebasejs/12.17.0/firebase-firestore.js";


/* =========================================
   Elements
========================================= */

const fullNameElement =
    document.getElementById("fullName");

const professionElement =
    document.getElementById("profession");

const phoneElement =
    document.getElementById("phone");

const cityElement =
    document.getElementById("city");

const descriptionElement =
    document.getElementById("description");

const logoutBtn =
    document.getElementById("logoutBtn");

const editBtn =
    document.getElementById("editBtn");

const deleteBtn =
    document.getElementById("deleteBtn");


/* =========================================
   Check Authentication
========================================= */

onAuthStateChanged(auth, async (firebaseUser) => {

    if (!firebaseUser) {

        window.location.href = "index.html";

        return;
    }


    const uid = firebaseUser.uid;


    try {

        /* =========================================
           Get Professional Data
        ========================================= */

        const professionalRef =
            doc(db, "professionals", uid);

        const professionalSnap =
            await getDoc(professionalRef);


        if (!professionalSnap.exists()) {

            alert(
                "Professional account information was not found."
            );

            await signOut(auth);

            window.location.href =
                "index.html";

            return;
        }


        const user =
            professionalSnap.data();


        /* =========================================
           Display Profile
        ========================================= */

        fullNameElement.textContent =
            "👤 " +
            (user.fullName || "Professional");


        professionElement.textContent =
            "🔧 Profession: " +
            (user.profession || "Not specified");


        phoneElement.textContent =
            "📞 Phone: " +
            (user.phone || "Not specified");


        cityElement.textContent =
            "📍 City: " +
            (user.city || "Not specified");


        descriptionElement.textContent =
            "📝 About Me: " +
            (user.description || "No description available.");


    } catch (error) {

        console.error(
            "Dashboard error:",
            error
        );

        alert(
            "Unable to load your professional profile. Please try again."
        );
    }

});


/* =========================================
   Logout
========================================= */

if (logoutBtn) {

    logoutBtn.addEventListener(
        "click",
        async (event) => {

            event.preventDefault();


            try {

                logoutBtn.textContent =
                    "Logging out...";

                logoutBtn.style.pointerEvents =
                    "none";


                await signOut(auth);


                window.location.href =
                    "index.html";


            } catch (error) {

                console.error(
                    "Logout error:",
                    error
                );


                alert(
                    "Unable to log out. Please try again."
                );


                logoutBtn.textContent =
                    "Logout";

                logoutBtn.style.pointerEvents =
                    "auto";
            }

        }
    );

}


/* =========================================
   Edit Profile
========================================= */

if (editBtn) {

    editBtn.addEventListener(
        "click",
        () => {

            window.location.href =
                "edit-profile.html";

        }
    );

}


/* =========================================
   Delete Account
========================================= */

if (deleteBtn) {

    deleteBtn.addEventListener(
        "click",
        async () => {


            const confirmDelete =
                confirm(
                    "⚠️ Are you sure you want to permanently delete your FixItDZ account?\n\nThis action cannot be undone."
                );


            if (!confirmDelete) {

                return;
            }


            const firebaseUser =
                auth.currentUser;


            if (!firebaseUser) {

                alert(
                    "Your session has expired. Please log in again."
                );

                window.location.href =
                    "index.html";

                return;
            }


            try {

                deleteBtn.disabled = true;

                deleteBtn.textContent =
                    "Deleting Account...";


                const uid =
                    firebaseUser.uid;


                /* =========================================
                   Delete Firestore Profile
                ========================================= */

                await deleteDoc(
                    doc(
                        db,
                        "professionals",
                        uid
                    )
                );


                /* =========================================
                   Delete Firebase Authentication Account
                ========================================= */

                await deleteUser(
                    firebaseUser
                );


                alert(
                    "✅ Your FixItDZ account has been deleted successfully."
                );


                window.location.href =
                    "index.html";


            } catch (error) {

                console.error(
                    "Delete account error:",
                    error
                );


                /*
                    Firebase may require the user
                    to log in again before deletion.
                */

                if (
                    error.code ===
                    "auth/requires-recent-login"
                ) {

                    alert(
                        "For security reasons, please log in again before deleting your account."
                    );

                } else {

                    alert(
                        "Unable to delete your account. Please try again."
                    );

                }


                deleteBtn.disabled =
                    false;

                deleteBtn.textContent =
                    "🗑️ Delete Account";
            }

        }
    );

}
