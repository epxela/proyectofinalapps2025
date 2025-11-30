require("dotenv").config();
const express = require("express");
const cors = require("cors");
const sequelize = require("./config/db");

const authRoutes = require("./routes/auth");
const profileRoutes = require("./routes/profile");

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.use("/api", authRoutes);
app.use("/api/profile", profileRoutes);

sequelize.sync().then(() => {
  console.log("✅ Conexión con base de datos exitosa");
});

app.listen(process.env.PORT, () =>
  console.log("✅ Backend escuchando en puerto " + process.env.PORT)
);

