const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();

const PORT = process.env.PORT || 3000;
 // Middleware
app.use(cors());
app.use(express.json());

// Serve frontend files
app.use(express.static(path.join(__dirname, "..")));


// --------------------------------------------------
// HELPER FUNCTIONS
// --------------------------------------------------

function toNumber(value, fallback = 0) {
    const number = Number(value);

    return Number.isFinite(number) ? number : fallback;
}


function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}


// --------------------------------------------------
// CREDIT HEALTH CALCULATION
// --------------------------------------------------

function calculateCreditHealth(data) {

    const creditLimit = toNumber(data.creditLimit);

    const outstanding = toNumber(data.outstanding);

    const latePayments = Math.max(
        0,
        Math.floor(toNumber(data.latePayments))
    );

    const numberOfCards = Math.max(
        1,
        Math.floor(toNumber(data.numberOfCards, 1))
    );

    const paymentBehaviour =
        String(data.paymentBehaviour || "full").toLowerCase();


    // Validation
    if (creditLimit <= 0) {
        throw new Error(
            "Credit limit must be greater than 0."
        );
    }


    if (outstanding < 0) {
        throw new Error(
            "Outstanding amount cannot be negative."
        );
    }


    if (outstanding > creditLimit) {
        throw new Error(
            "Outstanding amount cannot be greater than credit limit."
        );
    }


    // --------------------------------------------------
    // UTILIZATION
    // --------------------------------------------------

    const utilisation =
        (outstanding / creditLimit) * 100;


    // --------------------------------------------------
    // SCORE
    // Educational prototype score: 0-100
    // --------------------------------------------------

    let score = 100;


    // Credit utilization
    if (utilisation <= 10) {

        score -= 0;

    } else if (utilisation <= 30) {

        score -= 5;

    } else if (utilisation <= 50) {

        score -= 12;

    } else if (utilisation <= 75) {

        score -= 22;

    } else {

        score -= 35;
    }


    // Late payments
    score -= Math.min(
        latePayments * 10,
        35
    );


    // Payment behaviour
    if (paymentBehaviour === "minimum") {

        score -= 8;

    } else if (paymentBehaviour === "partial") {

        score -= 5;

    } else if (paymentBehaviour === "late") {

        score -= 15;
    }


    // Number of cards
    if (numberOfCards >= 5) {

        score -= 5;

    } else if (numberOfCards >= 3) {

        score -= 2;
    }


    score = Math.round(
        clamp(score, 0, 100)
    );


    // --------------------------------------------------
    // STATUS
    // --------------------------------------------------

    let status;

    if (score >= 80) {

        status = "Excellent";

    } else if (score >= 65) {

        status = "Good";

    } else if (score >= 50) {

        status = "Moderate";

    } else {

        status = "Needs Attention";
    }


    // --------------------------------------------------
    // UTILIZATION STATUS
    // --------------------------------------------------

    let utilisationStatus;

    if (utilisation <= 30) {

        utilisationStatus = "Low";

    } else if (utilisation <= 50) {

        utilisationStatus = "Moderate";

    } else {

        utilisationStatus = "High";
    }


    // --------------------------------------------------
    // PERSONALIZED RECOMMENDATIONS
    // --------------------------------------------------

    const recommendations = [];


    if (utilisation > 50) {

        recommendations.push(
            "Your credit utilization is high. Try reducing your outstanding balance."
        );

    } else if (utilisation > 30) {

        recommendations.push(
            "Your credit utilization is moderate. Try keeping it below 30% where possible."
        );

    } else {

        recommendations.push(
            "Your credit utilization is healthy. Continue monitoring your spending."
        );
    }


    if (latePayments > 0) {

        recommendations.push(
            "You have late payments. Set reminders and try to make every payment before the due date."
        );

    } else {

        recommendations.push(
            "You have no reported late payments. Continue making payments on time."
        );
    }


    if (paymentBehaviour === "minimum") {

        recommendations.push(
            "You are mainly paying the minimum amount. If financially possible, consider paying more to reduce outstanding debt faster."
        );
    }


    if (numberOfCards >= 5) {

        recommendations.push(
            "You have several credit cards. Make sure every account is necessary and manageable."
        );
    }


    if (
        utilisation <= 30 &&
        latePayments === 0 &&
        paymentBehaviour === "full"
    ) {

        recommendations.push(
            "Your current habits look healthy. Continue using credit responsibly."
        );
    }


    // --------------------------------------------------
    // RETURN RESULT
    // --------------------------------------------------

    return {

        score,

        status,

        metrics: {

            creditLimit,

            outstanding,

            utilisation:
                Number(utilisation.toFixed(2)),

            utilisationStatus,

            latePayments,

            numberOfCards,

            paymentBehaviour
        },

        recommendations,

        disclaimer:
            "CREDLUME's score is an educational Credit Health Score for a hackathon prototype. It is not an official CIBIL, Experian, Equifax, or TransUnion score."
    };
}


// --------------------------------------------------
// HOME
// --------------------------------------------------

// --------------------------------------------------
// HOME
// --------------------------------------------------

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "index.html"));
});



// --------------------------------------------------
// HEALTH CHECK
// --------------------------------------------------

app.get("/api/health", (req, res) => {

    res.json({

        success: true,

        status: "healthy",

        message:
            "CREDLUME backend is running.",

        timestamp:
            new Date().toISOString()
    });
});


// --------------------------------------------------
// CREDIT HEALTH
// --------------------------------------------------

app.post("/api/credit-health", (req, res) => {

    try {

        const result =
            calculateCreditHealth(req.body);


        res.json({

            success: true,

            data: result
        });


    } catch (error) {

        res.status(400).json({

            success: false,

            error: error.message
        });
    }
});


// --------------------------------------------------
// RECOMMENDATIONS
// --------------------------------------------------

app.post("/api/recommendations", (req, res) => {

    try {

        const result =
            calculateCreditHealth(req.body);


        res.json({

            success: true,

            data: {

                score:
                    result.score,

                status:
                    result.status,

                recommendations:
                    result.recommendations
            }
        });


    } catch (error) {

        res.status(400).json({

            success: false,

            error: error.message
        });
    }
});


// --------------------------------------------------
// SIMULATION
// --------------------------------------------------

app.post("/api/simulate", (req, res) => {

    try {

        const {

            creditLimit,

            outstanding,

            additionalSpend = 0,

            latePayments = 0,

            paymentBehaviour = "full",

            numberOfCards = 1

        } = req.body;


        const extra =
            toNumber(additionalSpend);


        if (extra < 0) {

            return res.status(400).json({

                success: false,

                error:
                    "Additional spending cannot be negative."
            });
        }


        const before =
            calculateCreditHealth({

                creditLimit,

                outstanding,

                latePayments,

                paymentBehaviour,

                numberOfCards
            });


        const newOutstanding =
            toNumber(outstanding) + extra;


        const after =
            calculateCreditHealth({

                creditLimit,

                outstanding:
                    newOutstanding,

                latePayments,

                paymentBehaviour,

                numberOfCards
            });


        res.json({

            success: true,

            data: {

                before,

                scenario: {

                    additionalSpend:
                        extra,

                    newOutstanding
                },

                after,

                scoreChange:
                    after.score - before.score,

                message:

                    after.score < before.score

                        ? "This scenario increases credit utilization and lowers the educational health score."

                        : "This scenario does not reduce the educational health score."
            }
        });


    } catch (error) {

        res.status(400).json({

            success: false,

            error: error.message
        });
    }
});


// --------------------------------------------------
// 404
// --------------------------------------------------

app.use((req, res) => {

    res.status(404).json({

        success: false,

        error:
            "Endpoint not found."
    });
});


// --------------------------------------------------
// START SERVER
// --------------------------------------------------

app.listen(PORT, () => {

    console.log(
        `CREDLUME backend running at http://localhost:${PORT}`
    );

});