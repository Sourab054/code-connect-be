const express = require("express");
const { userAuth } = require("../middlewares/auth");

const profileRouter = express.Router();

profileRouter.get("/profile/view", userAuth, async (req, res) => {
  try {
    const user = req.user;
    res.send(user);
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

profileRouter.patch("/profile/edit", userAuth, async (req, res) => {
  const ALLOWED_FIELDS = [
    "firstName",
    "lastName",
    "gender",
    "bio",
    "age",
    "photoURL",
    "skills",
  ];
  try {
    const loggedUser = req.user;
    const isUpdateAllowed = Object.keys(req.body).every((key) =>
      ALLOWED_FIELDS.includes(key)
    );
    if (!isUpdateAllowed) {
      throw new Error("Update not allowed");
    }

    Object.keys(req.body).forEach((key) => {
      loggedUser[key] = req.body[key];
    });
    await loggedUser.save();

    res.json({
      message: "User updated successfully!",
      data: loggedUser,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

module.exports = profileRouter;
