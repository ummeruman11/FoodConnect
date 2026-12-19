const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const User = require("./models/User");
const Donation = require("./models/Donation");
const bcrypt = require("bcryptjs");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend files
app.use(express.static(path.join(__dirname, "public")));

// Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/foodconnect")
    .then(() => {
        console.log("MongoDB connected successfully!");
    })
    .catch((error) => {
        console.log("MongoDB connection failed:", error.message);
    });

// Home page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ==================== REGISTER ====================

app.post("/register", async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;

        console.log("Registration request received:", email);

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.send(`
                <h2>Email Already Registered!</h2>
                <p>This email is already registered.</p>
                <a href="/login.html">Go to Login</a>
            `);
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name: name,
            email: email,
            password: hashedPassword,
            phone: phone
        });

        await newUser.save();

        console.log("User registered successfully:", email);

        res.send(`
            <h2>Registration Successful!</h2>
            <p>Your FoodConnect account has been created successfully.</p>
            <a href="/login.html">Go to Login</a>
        `);

    } catch (error) {
        console.log("Registration error:", error);

        res.status(500).send(`
            <h2>Registration Failed!</h2>
            <p>Something went wrong.</p>
            <a href="/register.html">Try Again</a>
        `);
    }
});

// ==================== LOGIN ====================


app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        console.log("Login request received:", email);

        const user = await User.findOne({ email });

        if (!user) {
            return res.send("User not found!");
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password);

        if (!isPasswordCorrect) {
            return res.send("Incorrect password!");
        }

        console.log("Login successful:", email);

        res.redirect("/dashboard.html");

    } catch (error) {
        console.log(error);
        res.status(500).send("Login failed!");
    }
});
// Add Donation API
app.post("/donations", async (req, res) => {
    try {
        const {
            foodName,
            quantity,
            location,
            availableUntil,
            description
        } = req.body;

        const newDonation = new Donation({
            foodName,
            quantity,
            location,
            availableUntil,
            description
        });

        await newDonation.save();

       res.redirect("/dashboard.html");
    

    } catch (error) {
        console.log(error);
        res.status(500).send("Failed to post donation!");
    }
});
// Get all donations
app.get("/api/donations", async (req, res) => {
    try {
        const donations = await Donation.find();
        res.json(donations);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Failed to fetch donations" });
    }
});
// Request food
app.post("/api/donations/:id/request", async (req, res) => {
    try {
        const donation = await Donation.findById(req.params.id);

        if (!donation) {
            return res.status(404).json({
                message: "Donation not found"
            });
        }

        if (donation.status !== "Available") {
            return res.status(400).json({
                message: "This food has already been requested"
            });
        }

        donation.status = "Requested";
        donation.requestedAt = new Date();

        await donation.save();

        res.json({
            message: "Food requested successfully!",
            donation
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "Failed to request food"
        });
    }
});
// ==================== START SERVER ====================

app.listen(PORT, () => {
    console.log(`FoodConnect is running at http://localhost:${PORT}`);
});