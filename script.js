
// PHISHGUARD - JAVASCRIPT

const input = document.getElementById("messageInput");
const charCount = document.getElementById("charCount");

const checksList = document.getElementById("checksList");
const scoreValue = document.getElementById("scoreValue");
const gauge = document.getElementById("gauge");

const statusBadge = document.getElementById("statusBadge");
const resultTitle = document.getElementById("resultTitle");
const resultDescription = document.getElementById("resultDescription");

const recommendationText =
    document.getElementById("recommendationText");


// 3. DETECTION KEYWORDS

const urgencyWords = [
    "urgent",
    "immediately",
    "suspended",
    "suspension",
    "24h",
    "24 hours",
    "act now",
    "limited time",
    "verify now",
    "blocked",
    "expire",
    "final warning"
];

const credentialWords = [
    "otp",
    "password",
    "pin",
    "cvv",
    "credit card",
    "debit card",
    "bank details",
    "account number",
    "payment",
    "pay now",
    "verify your account"
];

const suspiciousTlds = [
    ".xyz",
    ".top",
    ".cc",
    ".click",
    ".zip",
    ".work",
    ".loan",
    ".gq",
    ".tk"
];


// 4. CHARACTER COUNTER

input.addEventListener("input", function () {

    charCount.textContent =
        input.value.length + " chars";

});


// 5. CLEAR BUTTON

document.getElementById("clearBtn")
.addEventListener("click", function () {

    input.value = "";

    charCount.textContent = "0 chars";

    input.focus();

});


// 6. DEMO SAMPLE BUTTONS

document.querySelectorAll(".sample")
.forEach(function (button) {

    button.addEventListener("click", function () {

        input.value = button.dataset.sample;

        charCount.textContent =
            input.value.length + " chars";

    });

});


// 7. CHECK KEYWORDS

function hasAny(text, words) {

    return words.some(function (word) {

        return text.includes(word);

    });

}


// 8. EXTRACT WEBSITE DOMAINS

function extractDomains(text) {

    const matches = text.match(
        /(?:https?:\/\/)?(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/[^\s"'<>]*)?/gi
    ) || [];

    return matches.map(function (item) {

        try {

            return new URL(
                item.startsWith("http")
                    ? item
                    : "https://" + item
            ).hostname.toLowerCase();

        } catch {

            return item.toLowerCase()
                .replace(/^https?:\/\//, "")
                .split("/")[0];

        }

    });

}

// 9. MAIN SCANNER FUNCTION

function scanMessage() {

    const text = input.value.trim();

    if (!text) {

        alert("Please enter a message or URL!");

        input.focus();

        return;

    }

    const lower = text.toLowerCase();

    const domains = extractDomains(text);


    // DOMAIN CHECK

    const domainRisk = domains.some(function (domain) {

        return suspiciousTlds.some(function (tld) {

            return domain.endsWith(tld);

        }) ||
        /secure|verify|login|update|support|billing|portal/.test(domain);

    });


    // URGENCY CHECK

    const urgencyRisk =
        hasAny(lower, urgencyWords);


    // CREDENTIAL CHECK

    const credentialRisk =
        hasAny(lower, credentialWords);


    // ADDITIONAL URL CHECK

    const urlRisk = domains.some(function (domain) {

        return domain.includes("-") ||
               domain.split(".").length > 2;

    });


    // 10. CALCULATE THREAT SCORE

    const checks = [

        {
            title: "🔗 Domain & Homoglyph Spoofing",

            description: domainRisk || urlRisk
                ? "Suspicious domain pattern detected."
                : "No obvious suspicious domain pattern found.",

            flagged: domainRisk || urlRisk,

            points: domainRisk ? 35 :
                    urlRisk ? 15 : 0
        },

        {
            title: "⚠️ Weaponized Urgency Keywords",

            description: urgencyRisk
                ? "Urgency and panic keywords detected."
                : "No obvious urgency keywords detected.",

            flagged: urgencyRisk,

            points: urgencyRisk ? 25 : 0
        },

        {
            title: "🔑 Credential / Financial Solicitation",

            description: credentialRisk
                ? "Possible sensitive information request detected."
                : "No sensitive credential request detected.",

            flagged: credentialRisk,

            points: credentialRisk ? 40 : 0
        }

    ];


    const score = Math.min(

        100,

        checks.reduce(function (total, item) {

            return total + item.points;

        }, 0)

    );


    // 11. DETERMINE THREAT LEVEL

    let level;

    if (score >= 60) {

        level = "High";

    } else if (score >= 25) {

        level = "Medium";

    } else {

        level = "Low";

    }


    // 12. DISPLAY SCORE

    scoreValue.textContent = score;

    gauge.style.setProperty(
        "--score",
        score * 3.6 + "deg"
    );


    // 13. DISPLAY RESULT

    statusBadge.className = "status-badge";

    if (level === "High") {

        statusBadge.classList.add("danger-badge");

        statusBadge.textContent = "HIGH THREAT";

        resultTitle.textContent =
            "Potential phishing indicators found";

        resultDescription.textContent =
            "Multiple warning signs detected. Avoid clicking links.";

    }

    else if (level === "Medium") {

        statusBadge.classList.add("warn-badge");

        statusBadge.textContent =
            "SUSPICIOUS / REVIEW";

        resultTitle.textContent =
            "Some suspicious patterns detected";

        resultDescription.textContent =
            "Verify the sender and website independently.";

    }

    else {

        statusBadge.classList.add("safe-badge");

        statusBadge.textContent =
            "SAFE / LOW THREAT";

        resultTitle.textContent =
            "No strong malicious patterns found";

        resultDescription.textContent =
            "No obvious warning patterns were detected. This does not guarantee safety.";

    }


    // 14. DISPLAY HEURISTIC CHECKS

    checksList.innerHTML = checks.map(function (item) {

        return `

        <div class="check-card">

            <div>

                <strong>${item.title}</strong>

                <p>${item.description}</p>

            </div>

            <b class="${item.flagged ? "flagged" : ""}">

                ${item.flagged
                    ? "FLAG (" + item.points + " pts)"
                    : "PASS (0 pts)"}

            </b>

        </div>

        `;

    }).join("");


    // 15. RECOMMENDATION

    if (level === "High") {

        recommendationText.textContent =
            "Do not open links or share OTPs and passwords. Contact the organization through its official app.";

    }

    else if (level === "Medium") {

        recommendationText.textContent =
            "Inspect the full domain and visit the official website manually.";

    }

    else {

        recommendationText.textContent =
            "No obvious warning signs were found. Still verify important messages independently.";

    }


    // 16. MOVE TO THREAT SCORE SECTION

    navigateTo("score");

}


// SCAN BUTTON

document.getElementById("scanBtn")
.addEventListener("click", scanMessage);


// 17. NAVIGATION FUNCTION

function navigateTo(target) {

    const section =
        document.getElementById(target);

    if (!section) return;

    section.scrollIntoView({

        behavior: "smooth",

        block: "start"

    });


    document.querySelectorAll(".module")
    .forEach(function (button) {

        button.classList.toggle(
            "active",
            button.dataset.target === target
        );

    });


    document.querySelectorAll(".bottom-link")
    .forEach(function (button) {

        button.classList.toggle(
            "selected",
            button.dataset.target === target
        );

    });


    const order = [
        "scanner",
        "score",
        "anatomy",
        "quiz"
    ];

    document.querySelector(".progress-fill")
    .style.width =
        (order.indexOf(target) + 1) * 25 + "%";

}


// NAVIGATION BUTTON EVENTS

document.querySelectorAll("[data-target]")
.forEach(function (button) {

    button.addEventListener("click", function () {

        navigateTo(button.dataset.target);

    });

});


// 20. SECURITY QUIZ

const questions = [

    {

        from: "From: service-billing@netflx-support.cc",

        message:
            '"Your streaming payment was declined. Update card within 24h to avoid account suspension: http://netflix-billing-renew.cc"',

        answer: "phishing",

        explanation:
            "Correct! The sender uses a suspicious domain and urgent payment request."

    },

    {

        from: "From: notices@your-college.edu",

        message:
            '"Your class timetable is available. Sign in through your usual college portal."',

        answer: "legitimate",

        explanation:
            "Correct! This example has no obvious suspicious payment or credential request. Still verify the sender."

    }

];


let currentQuestion = 0;

let quizScore = 0;

let answered = false;


// 21. DISPLAY QUIZ QUESTION

function showQuestion() {

    const question = questions[currentQuestion];

    document.getElementById("scenarioNumber")
    .textContent =
        "SCENARIO " +
        (currentQuestion + 1) +
        " OF " +
        questions.length;


    document.getElementById("scenarioText")
    .textContent =
        question.from + "\n\n" + question.message;


    document.getElementById("quizFeedback")
    .textContent = "";


    document.getElementById("nextQuestion")
    .hidden = true;


    document.querySelectorAll(".answer")
    .forEach(function (button) {

        button.disabled = false;

    });


    answered = false;

}


// 22. CHECK QUIZ ANSWER

document.querySelectorAll(".answer")
.forEach(function (button) {

    button.addEventListener("click", function () {

        if (answered) return;

        answered = true;

        const correct =
            button.dataset.answer ===
            questions[currentQuestion].answer;


        if (correct) {

            quizScore++;

        }


        document.getElementById("quizScore")
        .textContent =
            quizScore + " / " + questions.length;


        document.getElementById("quizFeedback")
        .textContent =
            correct
                ? questions[currentQuestion].explanation
                : "Incorrect. " +
                  questions[currentQuestion].explanation;


        document.querySelectorAll(".answer")
        .forEach(function (item) {

            item.disabled = true;

        });


        const nextButton =
            document.getElementById("nextQuestion");

        nextButton.hidden = false;

        nextButton.textContent =
            currentQuestion === questions.length - 1
                ? "Restart Quiz ↻"
                : "Next Scenario →";

    });

});


// 23. NEXT QUESTION / RESTART QUIZ

document.getElementById("nextQuestion")
.addEventListener("click", function () {

    if (currentQuestion === questions.length - 1) {

        currentQuestion = 0;

        quizScore = 0;

        document.getElementById("quizScore")
        .textContent =
            "0 / " + questions.length;

    }

    else {

        currentQuestion++;

    }

    showQuestion();

});


// INITIALIZE QUIZ

showQuestion();


// ======================================
// END OF PHISHGUARD JAVASCRIPT
// ======================================
