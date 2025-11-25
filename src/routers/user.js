const express = require("express");
const { userAuth } = require("../middlewares/auth");
const Request = require("../models/request");
const User = require("../models/user");

const userRouter = express.Router();

const USER_SAFE_DATA = "firstName lastName photoURL bio age gender skills";

userRouter.get("/user/requests", userAuth, async (req, res) => {
  try {
    const loggedUser = req.user;
    const requests = await Request.find({
      toUserId: loggedUser._id,
      status: "interested",
    }).populate("fromUserId", USER_SAFE_DATA);

    return res.status(200).json({
      requests,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

userRouter.get("/user/connections", userAuth, async (req, res) => {
  try {
    const loggedUser = req.user;
    const requests = await Request.find({
      $or: [
        { fromUserId: loggedUser._id, status: "accepted" },
        { toUserId: loggedUser._id, status: "accepted" },
      ],
    }).populate("fromUserId toUserId", USER_SAFE_DATA);

    const data = requests.map((row) => {
      if (row.fromUserId._id.equals(loggedUser._id)) {
        return row.toUserId;
      }
      return row.fromUserId;
    });

    return res.status(200).json({
      data,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

userRouter.get("/feed", userAuth, async (req, res) => {
  try {
    const loggedUser = req.user;

    let limit = parseInt(req.query.limit) || 10;
    limit = Math.min(limit, 50);
    const page = parseInt(req.query.page) || 1;
    const skip = (page - 1) * limit;

    const requests = await Request.find({
      $or: [{ fromUserId: loggedUser._id }, { toUserId: loggedUser._id }],
    }).select("fromUserId toUserId");

    const usersToHide = new Set([loggedUser._id.toString()]);
    requests.forEach((request) => {
      usersToHide.add(request.fromUserId.toString());
      usersToHide.add(request.toUserId.toString());
    });

    const users = await User.find({
      _id: { $nin: Array.from(usersToHide) },
    })
      .select(USER_SAFE_DATA)
      .skip(skip)
      .limit(limit);

    return res.json({ data: users });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
});

module.exports = userRouter;
