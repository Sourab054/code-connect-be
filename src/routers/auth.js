const bcrypt = require("bcrypt");
const express = require("express");
const User = require("../models/user");

const authRouter = express.Router();

authRouter.post("/signup", async (req, res) => {
  const data = req.body;
  const REQUIRED_FIELDS = ["firstName", "lastName", "email", "password", "age"];

  try {
    if (!REQUIRED_FIELDS.every((field) => Object.keys(data).includes(field))) {
      throw new Error("Required fields missing");
    }
    const { password } = data;
    const passwordHash = await bcrypt.hash(password, 10);
    const user = new User({ ...data, password: passwordHash });

    const savedUser = await user.save();
    const token = await savedUser.getJWT();
    res.cookie("token", token, {
      expires: new Date(Date.now() + 8 * 3600000),
    });
    res.status(200).json({
      message: "User created successfully!",
      data: savedUser,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

authRouter.post("/login", async (req, res) => {
  const data = req.body;
  const REQUIRED_FIELDS = ["email", "password"];

  try {
    if (!REQUIRED_FIELDS.every((field) => Object.keys(data).includes(field))) {
      throw new Error("Required fields missing");
    }
    const { email, password } = data;
    const user = await User.findOne({ email });
    if (!user) {
      res.status(401).send("Invalid credentials");
    }

    const isPasswordValid = await user.validatePassword(password);

    if (isPasswordValid) {
      const token = await user.getJWT();
      res.cookie("token", token, {
        expires: new Date(Date.now() + 8 * 3600000),
      });
      res.status(200).json({ user });
    } else {
      res.status(401).send("Invalid credentials");
    }
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

authRouter.post("/logout", async (req, res) => {
  res.cookie("token", null, {
    expires: new Date(Date.now()),
  });
  res.send("User logged out successfully!");
});

module.exports = authRouter;
