const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema(
  {
    fromUserId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    toUserId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    status: {
      type: "String",
      required: true,
      enum: {
        values: ["ignored", "accepted", "rejected", "interested"],
        message: `{values} is invalid status`,
      },
    },
  },
  { timestamps: true }
);

requestSchema.index({ fromUserId: 1, toUserId: 1 });

requestSchema.pre("save", function () {
  const request = this;
  if (request.fromUserId.equals(request.toUserId)) {
    throw new Error("Invalid connection request");
  }
});

const Request = mongoose.model("Request", requestSchema);

module.exports = Request;
