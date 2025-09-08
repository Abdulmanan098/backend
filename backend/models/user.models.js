const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const userSchema = new mongoose.Schema({
  fullname: {
    firstname: {
      type: String,
      required: true,
      minlength: [3, "firstname must be at least 3 characters long"],
    },
    lastname: {
      type: String,
      minlength: [3, "lastname must be at least 3 characters long"],
    },
  },
  email: {
    type: String,
    required: true,
    unique: true,
    minlength: [5, "email must be at least 5 characters long"],
  },
  password: {
    type: String,
    required: true,
    select: false, // password default queries me na aaye
  },
  socketId: {
    type: String,
  },
});

// 🔑 JWT generate method (instance method)
userSchema.methods.generateAuthToken = function () {
  const secret = process.env.JWT_SECRET 
  return jwt.sign(
    { _id: this._id, email: this.email },
    secret,
    { expiresIn: "7d" }
  );
};
userSchema.methods.generateResetToken = function () {
  const secret = process.env.JWT_SECRET;
  return jwt.sign(
    { _id: this._id, email: this.email },
    secret,
    { expiresIn: "24h" }
  );
};

// 🔑 Compare password method (instance method)
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// 🔑 Hash password (static method on model)
userSchema.statics.hashPassword = async function (password) {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

const User = mongoose.model("User", userSchema);
module.exports = User;
