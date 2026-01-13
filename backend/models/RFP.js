import mongoose from "mongoose";

const rfpSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    rawPrompt: String,
    items: [
      {
        name: String,
        quantity: Number,
        specs: String,
      },
    ],
    budget: { type: Number, default: 0 },
    deadlineDays: Number,
    status: {
      type: String,
      enum: ["Draft", "Sent", "Responses_Received", "Closed"],
      default: "Draft",
    },
    vendors: [{ type: mongoose.Schema.Types.ObjectId, ref: "Vendor" }],
  },
  { timestamps: true }
);

export default mongoose.model("RFP", rfpSchema);
