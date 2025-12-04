const express = require("express");
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const router = express.Router();

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        // --- DEBUG ---
        console.log("Incoming login:", email, password);

        if (!email || !password) {
            return res.status(400).json({ message: "Email or password missing" });
        }

        // find user
        const user = await User.findOne({ email });

        console.log("User found:", user);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // compare passwords
        const isMatch = await bcrypt.compare(password, user.password);

        console.log("Password match:", isMatch);

        if (!isMatch) {
            return res.status(401).json({ message: "Invalid password" });
        }

        // generate token
        const token = jwt.sign(
            { id: user._id, email: user.email },
            "top_secret",
            { expiresIn: "1d" }
        );

        return res.status(200).json({ token });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;
