// ==================================================
// CREDLUME FRONTEND
// Connects the website to the CREDLUME backend
// ==================================================


const BACKEND_URL = "http://localhost:3000";


// ==================================================
// SUGGESTIONS
// ==================================================

const suggestions = [
    {
        title: "Keep your credit utilization low",
        text: "Try to keep your credit utilization below 30%. Lower utilization can help maintain a healthy credit profile."
    },

    {
        title: "Pay your bills on time",
        text: "Payment history is an important part of your credit profile. Set reminders so you don't miss due dates."
    },

    {
        title: "Avoid unnecessary credit applications",
        text: "Apply for new credit only when you actually need it."
    },

    {
        title: "Monitor your credit regularly",
        text: "Check your credit information regularly and look for incorrect or unfamiliar information."
    }
];


let suggestionIndex = 0;


function showSuggestion() {

    suggestionIndex++;

    if (suggestionIndex >= suggestions.length) {
        suggestionIndex = 0;
    }


    document.getElementById("suggestionTitle").textContent =
        suggestions[suggestionIndex].title;


    document.getElementById("suggestionText").textContent =
        suggestions[suggestionIndex].text;
}


// ==================================================
// ANALYZE CREDIT HEALTH
// ==================================================

async function analyzeCreditHealth() {

    const creditLimit =
        Number(document.getElementById("creditLimit").value);


    const outstanding =
        Number(document.getElementById("outstanding").value);


    const latePayments =
        Number(document.getElementById("latePayments").value);


    const paymentBehaviour =
        document.getElementById("paymentBehaviour").value;


    const numberOfCards =
        Number(document.getElementById("numberOfCards").value);


    // ----------------------------------------------
    // BASIC VALIDATION
    // ----------------------------------------------

    if (!creditLimit) {

        alert("Please enter your credit limit.");

        return;
    }


    if (outstanding < 0 || outstanding > creditLimit) {

        alert(
            "Outstanding amount must be between ₹0 and your credit limit."
        );

        return;
    }


    if (latePayments < 0) {

        alert("Late payments cannot be negative.");

        return;
    }


    if (!numberOfCards || numberOfCards < 1) {

        alert("Please enter the number of credit cards.");

        return;
    }


    // ----------------------------------------------
    // SHOW LOADING
    // ----------------------------------------------

    // ----------------------------------------------
// SHOW LOADING
// ----------------------------------------------

const analysisResult =
    document.getElementById("analysisResult");

const resultSummary =
    document.getElementById("resultSummary");


analysisResult.style.display = "block";

resultSummary.textContent =
    "Analyzing your credit health...";


    // ----------------------------------------------
    // SEND DATA TO BACKEND
    // ----------------------------------------------

    try {

        const response = await fetch(
            `${BACKEND_URL}/api/credit-health`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    creditLimit,

                    outstanding,

                    latePayments,

                    paymentBehaviour,

                    numberOfCards
                })
            }
        );


        const result = await response.json();


        // ------------------------------------------
        // HANDLE BACKEND ERROR
        // ------------------------------------------

        if (!response.ok || !result.success) {

            throw new Error(
                result.error || "Something went wrong."
            );
        }


        // ------------------------------------------
        // GET BACKEND RESULT
        // ------------------------------------------

        const data = result.data;


        const score =
            data.score;


        const status =
            data.status;


        const utilisation =
            data.metrics.utilisation;


        // ------------------------------------------
        // UPDATE SCORE
        // ------------------------------------------

        document.getElementById("score").textContent =
            score;


        document.getElementById("scoreStatus").textContent =
            status;


        document.getElementById("scoreMessage").textContent =
            `Credit utilization: ${utilisation}%`;


        // ------------------------------------------
        // UPDATE SCORE CIRCLE
        // ------------------------------------------

        updateCircle(score);


        // ------------------------------------------
        // UPDATE SUGGESTION
        // ------------------------------------------

        if (data.recommendations.length > 0) {

            document.getElementById("suggestionTitle").textContent =
                "Your Personalized Suggestion";


            document.getElementById("suggestionText").textContent =
                data.recommendations[0];
        }


        // ------------------------------------------
        // DISPLAY ALL RECOMMENDATIONS
        // ------------------------------------------

       let recommendationsHTML = "";

data.recommendations.forEach(
    function(recommendation, index) {

        recommendationsHTML += `

            <div class="recommendation-item">

                <div class="recommendation-number">
                    ${index + 1}
                </div>

                <div>
                    <strong>Recommendation</strong>

                    <p>
                        ${recommendation}
                    </p>
                </div>

            </div>

        `;
    }
);


document.getElementById("recommendationList")
    .innerHTML = recommendationsHTML;


        document.getElementById("resultTitle").textContent =
            `${status} Credit Health — ${score}/100`;


        document.getElementById("resultSummary").textContent =
             `Your CREDLUME Credit Health Score is ${score}/100.`;


        document.getElementById("analysisResult").style.display =
            "block";


        // ------------------------------------------
        // SCROLL TO RESULT
        // ------------------------------------------

        document.getElementById("analysisResult")
            .scrollIntoView({
                behavior: "smooth",
                block: "center"
            });


    } catch (error) {

        console.error(error);


        document.getElementById("resultTitle").textContent =
            "Unable to analyze";


        document.getElementById("resultDetails").textContent =
    error.message;

        document.getElementById("analysisResult").style.display =
            "block";
    }
}


// ==================================================
// SCORE CIRCLE
// ==================================================

function updateCircle(score) {

    const circle =
        document.querySelector(".score-circle");


    const percentage =
        score / 100;


    const degrees =
        percentage * 360;


    circle.style.background =
        `conic-gradient(
            #5b5ce2 0deg ${degrees}deg,
            #e8eaf2 ${degrees}deg 360deg
        )`;
}


// ==================================================
// INITIAL SCORE
// ==================================================

updateCircle(75);
// ==================================================
// CREDIT HEALTH SIMULATOR
// ==================================================

async function simulateCreditHealth() {

    const creditLimit =
        Number(document.getElementById("creditLimit").value);

    const outstanding =
        Number(document.getElementById("outstanding").value);

    const latePayments =
        Number(document.getElementById("latePayments").value);

    const paymentBehaviour =
        document.getElementById("paymentBehaviour").value;

    const numberOfCards =
        Number(document.getElementById("numberOfCards").value);

    const additionalSpend =
        Number(document.getElementById("additionalSpend").value);


    // ----------------------------------------------
    // VALIDATION
    // ----------------------------------------------

    if (!creditLimit) {

        alert("Please enter your credit limit first.");

        return;
    }


    if (outstanding < 0 || outstanding > creditLimit) {

        alert(
            "Please enter a valid outstanding amount."
        );

        return;
    }


    if (!additionalSpend || additionalSpend < 0) {

        alert(
            "Please enter the additional spending amount."
        );

        return;
    }


    if (!numberOfCards || numberOfCards < 1) {

        alert(
            "Please enter the number of credit cards first."
        );

        return;
    }


    // ----------------------------------------------
    // CHECK WHETHER NEW SPENDING EXCEEDS LIMIT
    // ----------------------------------------------

    if (outstanding + additionalSpend > creditLimit) {

        alert(
            "This spending would exceed your available credit limit."
        );

        return;
    }


    // ----------------------------------------------
    // CALL BACKEND
    // ----------------------------------------------

    try {

        const response = await fetch(
            `${BACKEND_URL}/api/simulate`,
            {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    creditLimit,

                    outstanding,

                    additionalSpend,

                    latePayments,

                    paymentBehaviour,

                    numberOfCards
                })
            }
        );


        const result =
            await response.json();


        if (!response.ok || !result.success) {

            throw new Error(
                result.error ||
                "Unable to simulate the scenario."
            );
        }


        // ------------------------------------------
        // GET RESULT
        // ------------------------------------------

        const data =
            result.data;


        const before =
            data.before.score;

        const after =
            data.after.score;

        const change =
            data.scoreChange;


        // ------------------------------------------
        // DISPLAY RESULT
        // ------------------------------------------

        document.getElementById("beforeScore")
            .textContent = before;


        document.getElementById("afterScore")
            .textContent = after;


        document.getElementById("scoreChange")
            .textContent =
            change > 0
                ? `+${change}`
                : change;


        document.getElementById("simulationTitle")
            .textContent =
            `After spending ₹${additionalSpend.toLocaleString("en-IN")}`;


        document.getElementById("simulationMessage")
            .textContent =
            data.message;


        document.getElementById("simulationResult")
            .style.display = "block";


        // ------------------------------------------
        // SCROLL TO RESULT
        // ------------------------------------------

        document.getElementById("simulationResult")
            .scrollIntoView({
                behavior: "smooth",
                block: "center"
            });


    } catch (error) {

        console.error(error);

        alert(error.message);
    }
}