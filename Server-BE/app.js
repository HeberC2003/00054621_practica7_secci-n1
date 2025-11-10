// app.js
import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import bodyParser from "body-parser";
import cors from "cors";

const app = express();
const PORT = 5000;
const JWT_SECRET = "cambia_este_secreto_en_produccion"; // Usa algo fuerte en prod

app.use(bodyParser.json());
app.use(cors());

// "Base de datos" dummy (en memoria)
const users = [];

// Middleware: Verify Token
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // En la guía aparece "if (lauthHeader)", es un error de tipeo; debe ser !authHeader :contentReference[oaicite:3]{index=3}
  if (!authHeader) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const token = authHeader.split(" ")[1];

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: "Invalid token" });
    req.user = user;
    next();
  });
};

// (Extra para que puedas probar) Ruta de registro
app.post("/signup", async (req, res) => {
  const { email, password } = req.body;

  const existing = users.find((u) => u.email === email);
  if (existing) {
    return res.status(400).json({ message: "User already exists" });
  }

  const hashed = await bcrypt.hash(password, 10);
  const newUser = {
    id: users.length + 1,
    email,
    password: hashed,
  };
  users.push(newUser);

  res.status(201).json({ message: "User created" });
});

// Ruta de login /signin (igual que la guía, pero corregida)
app.post("/signin", async (req, res) => {
  const { email, password } = req.body;

  // En el PDF sale "u.email = email" y "if (luser)", también son typos. :contentReference[oaicite:4]{index=4}
  const user = users.find((u) => u.email === email);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    return res.status(400).json({ message: "Invalid credentials" });
  }

  const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: "1h" });

  res.status(200).json({ token });
});

// Ruta protegida
app.get("/protected", verifyToken, (req, res) => {
  res.status(200).json({
    message: "Protected data accessed",
    user: req.user,
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
