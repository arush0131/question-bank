const mongoose = require("mongoose");


const userSchema = new mongoose.Schema(
{
name: {
type: String,
required: true,
},
email: {
type: String,
required: true,
unique: true,
},
password: {
type: String,
required: true,
},
role: {
type: String,
enum: ["admin", "teacher", "student"],
required: true,
},
// Only students will have a grade assigned
grade: {
type: Number,
default: null,
},
},
{ timestamps: true }
);


module.exports = mongoose.model("User", userSchema);