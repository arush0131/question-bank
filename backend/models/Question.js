const mongoose = require("mongoose");


const questionSchema = new mongoose.Schema(
{
test: {
type: mongoose.Schema.Types.ObjectId,
ref: "Test",
required: true,
},


addedBy: {
type: mongoose.Schema.Types.ObjectId,
ref: "User",
},


text: {
type: String,
required: true,
},


type: {
type: String,
enum: ["mcq", "subjective"],
required: true,
},


options: [String], // MCQ options


correctOptionIndex: {
type: Number, // used only for MCQ
},


marks: {
type: Number,
default: 1,
},
},
{ timestamps: true }
);


module.exports = mongoose.model("Question", questionSchema);