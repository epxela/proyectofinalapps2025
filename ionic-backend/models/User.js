const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const User = sequelize.define("User", {
  name: DataTypes.STRING,
  email: { type: DataTypes.STRING, unique: true },
  password: DataTypes.STRING,
  age: DataTypes.INTEGER,
  profile_image: DataTypes.BLOB("long"),
});

module.exports = User;
