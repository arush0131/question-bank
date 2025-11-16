const mongoose = require("mongoose");


const testSchema = new mongoose.Schema(
{
title: {
type: String,
required: true,
},
difficulty: {
type: String,
enum: ["easy", "medium", "hard"],
default: "medium",
},
durationMinutes: {
type: Number,
required: true,
},
type: {
type: String,
enum: ["mcq", "subjective", "mixed"],
required: true,
},


// Additional admin options
totalMarks: {
type: Number,
default: 100,
},
passingMarks: {
type: Number,
default: 40,
},


// Grade for which this test applies
grade: {
type: Number,
required: true,
},


// Scheduled test date
date: {
type: Date,
required: true,
},


// Admin who created the test
createdBy: {
type: mongoose.Schema.Types.ObjectId,
ref: "User",
},
},
{ timestamps: true }
);


module.exports = mongoose.model("Test", testSchema);