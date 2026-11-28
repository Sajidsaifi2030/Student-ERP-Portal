const loginForm = document.getElementById("loginForm");
const loginScreen = document.getElementById("loginScreen");
const dashboard = document.getElementById("dashboard");
const loginError = document.getElementById("loginError");

let authToken = "";


// SHOW / HIDE PASSWORD
document.getElementById("togglePassword")
    .addEventListener("click", function () {

        const password = document.getElementById("password");

        if (password.type === "password") {
            password.type = "text";
            this.textContent = "Hide";
        } else {
            password.type = "password";
            this.textContent = "Show";
        }
    });


// LOGIN FORM
loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    loginError.textContent = "";

    const button = document.getElementById("loginButton");
    button.disabled = true;
    button.textContent = "Signing in...";

    const studentId = document.getElementById("studentId").value;
    const password = document.getElementById("password").value;

    try {
        const response = await fetch("/api/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                student_id: studentId,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail);
        }

        authToken = data.token;

        sessionStorage.setItem("erp_token", authToken);

        showDashboard(data.student);

    } catch (error) {
        loginError.textContent =
            error.message || "Login failed. Please try again.";
    }

    button.disabled = false;
    button.textContent = "Sign in to portal →";
});


// SHOW DASHBOARD
function showDashboard(student) {

    loginScreen.classList.add("hidden");
    dashboard.classList.remove("hidden");

    const firstName = student.full_name.split(" ")[0];

    document.getElementById("topName").textContent =
        student.full_name;

    document.getElementById("greetingName").textContent =
        firstName;
}


// PAGE TITLES
const pageNames = {
    overview: "Overview",
    profile: "My Profile",
    attendance: "Attendance",
    fees: "Fees & Payments",
    results: "Results",
    exam: "Exam Form",
    admit: "Admit Card",
    notices: "Notices"
};


// SIDEBAR NAVIGATION
document.getElementById("navigation")
    .addEventListener("click", async function (event) {

        const button = event.target.closest("[data-page]");

        if (!button) return;

        const page = button.dataset.page;

        document.querySelectorAll(".nav-item[data-page]")
            .forEach(item => {
                item.classList.toggle("active", item === button);
            });

        document.getElementById("pageTitle").textContent =
            pageNames[page];

        if (page === "overview") {
            location.reload();
            return;
        }

        await renderPage(page);
    });


// API REQUEST
async function apiGet(url) {

    const response = await fetch(url, {
        headers: {
            "Authorization": `Bearer ${authToken}`
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.detail || "Unable to load data");
    }

    return data;
}


// PAGE CONTENT
async function renderPage(page) {

    const content = document.getElementById("pageContent");

    content.innerHTML = `
        <div class="panel">
            <h3>Loading...</h3>
        </div>
    `;

    try {

        if (page === "profile") {

            const s = await apiGet("/api/me");

            content.innerHTML = `
                <article class="panel">
                    <h3>Student Profile</h3>
                    <p class="muted">Your student information</p>

                    <div class="profile-layout">
                        <img class="profile-photo"
                             src="/student-demo.png"
                             alt="Student">

                        <div class="profile-details">
                            <h2>${s.full_name}</h2>

                            <p>Student ID: ${s.student_id}</p>
                            <p>Course: ${s.course}</p>
                            <p>Semester: ${s.semester}</p>
                            <p>Email: ${s.email}</p>
                        </div>
                    </div>
                </article>
            `;
        }


        else if (page === "attendance") {

            const d = await apiGet("/api/attendance");

            content.innerHTML = `
                <article class="panel">
                    <h3>Attendance Summary</h3>

                    <div class="stats-grid">
                        <div class="stat-card">
                            <small>Attendance</small>
                            <strong>${d.percentage}%</strong>
                        </div>

                        <div class="stat-card">
                            <small>Present</small>
                            <strong>${d.present}</strong>
                        </div>

                        <div class="stat-card">
                            <small>Absent</small>
                            <strong>${d.absent}</strong>
                        </div>
                    </div>
                </article>
            `;
        }


        else if (page === "fees") {

            const d = await apiGet("/api/fees");

            content.innerHTML = `
                <article class="panel">
                    <h3>Fees & Payments</h3>

                    <div class="stats-grid">
                        <div class="stat-card">
                            <small>Total Fee</small>
                            <strong>₹${d.total_fee}</strong>
                        </div>

                        <div class="stat-card">
                            <small>Paid</small>
                            <strong>₹${d.paid}</strong>
                        </div>

                        <div class="stat-card">
                            <small>Due</small>
                            <strong>₹${d.due}</strong>
                        </div>
                    </div>

                    <p class="warning">
                        Status: ${d.status}
                    </p>

                    <p class="muted">
                        Demo portal: payment gateway is not connected.
                    </p>
                </article>
            `;
        }


        else if (page === "results") {

            const results = await apiGet("/api/results");

            content.innerHTML = `
                <article class="panel">
                    <h3>Semester Results</h3>

                    <table>
                        <thead>
                            <tr>
                                <th>Subject</th>
                                <th>Marks</th>
                                <th>Grade</th>
                            </tr>
                        </thead>

                        <tbody>
                            ${results.map(item => `
                                <tr>
                                    <td>${item.subject}</td>
                                    <td>${item.marks}</td>
                                    <td>${item.grade}</td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </article>
            `;
        }


        else if (page === "exam") {

            content.innerHTML = `
                <article class="panel">
                    <h3>Exam Form</h3>
                    <p>Demo examination registration section.</p>
                    <button class="primary-btn" disabled>
                        Demo Form - Not Submitted
                    </button>
                </article>
            `;
        }


        else if (page === "admit") {

            content.innerHTML = `
                <article class="panel">
                    <h3>Admit Card</h3>
                    <p>
                        Your admit card will appear here
                        when published by the college.
                    </p>
                </article>
            `;
        }


        else if (page === "notices") {

            content.innerHTML = `
                <article class="panel">
                    <h3>Campus Notices</h3>

                    <div class="notice-row">
                        <span>✦</span>
                        <div>
                            <b>Project registration is open</b>
                            <small>Academic office · Demo notice</small>
                        </div>
                    </div>

                    <div class="notice-row">
                        <span>▤</span>
                        <div>
                            <b>Library extended hours</b>
                            <small>Library · Demo notice</small>
                        </div>
                    </div>
                </article>
            `;
        }

    } catch (error) {

        content.innerHTML = `
            <article class="panel">
                <h3>Unable to load page</h3>
                <p>${error.message}</p>
            </article>
        `;
    }
}


// LOGOUT
document.getElementById("logoutButton")
    .addEventListener("click", async function () {

        try {
            await fetch("/api/logout", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${authToken}`
                }
            });
        } catch (error) {
            console.log(error);
        }

        sessionStorage.removeItem("erp_token");

        location.reload();
    });
