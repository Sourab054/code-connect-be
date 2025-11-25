const express = require("express");
const { userAuth } = require("../middlewares/auth");
const Request = require("../models/request");
const User = require("../models/user");

const requestRouter = express.Router();

requestRouter.post("/send/:status/:userId", userAuth, async (req, res) => {
  try {
    const toUserId = req.params.userId;
    const fromUserId = req.user._id;
    const status = req.params.status;

    const toUser = await User.findById(toUserId);
    if (!toUser) {
      return res.status(404).json({
        message: "User not found!",
      });
    }

    const isAllowedStatus = ["ignored", "interested"];
    const isValidStatus = isAllowedStatus.includes(status);

    if (!isValidStatus) {
      return res.status(400).json({
        message: "Invalid status type",
      });
    }

    const isRequestExists = await Request.findOne({
      $or: [
        { fromUserId, toUserId },
        { fromUserId: toUserId, toUserId: fromUserId },
      ],
    });

    if (isRequestExists) {
      return res.status(400).json({
        message: "Request already exists!",
      });
    }

    const request = new Request({
      fromUserId,
      toUserId,
      status,
    });

    const data = await request.save();
    res.status(200).json({
      message: "Request sent successfully!",
      data,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

requestRouter.post(
  "/request/review/:status/:requestId",
  userAuth,
  async (req, res) => {
    try {
      const { status, requestId } = req.params;
      const loggedUser = req.user;

      const isAllowedStatus = ["accepted", "rejected"];
      const isValidStatus = isAllowedStatus.includes(status);

      if (!isValidStatus) {
        return res.status(400).json({
          message: "Invalid status type",
        });
      }

      const request = await Request.findOne({
        _id: requestId,
        toUserId: loggedUser._id,
        status: "interested",
      });

      if (!request) {
        return res.status(404).json({
          message: "Request not found!",
        });
      }

      request.status = status;
      const data = await request.save();
      res.status(200).json({
        message: "Request " + status,
        data,
      });
    } catch (error) {
      res.status(400).json({
        message: error.message,
      });
    }
  }
);

module.exports = requestRouter;
