const express = require("express");
const mysql = require("mysql2");
const bcrypt = require("bcrypt");

const port = process.env.PORT || 3000;
const app = express();
// MySQL connection setup
const connection = mysql.createConnection({
  //   host: "localhost",
  host: "209.38.131.209",
  user: "appuser",
  password: "Xcvb-$123-Asdf",
  database: "pb_budget",
});
// Middleware to parse JSON bodies
app.use(express.json());
// Connect to MySQL
connection.connect((err) => {
  if (err) {
    // Note: If using connection pool, this initial connection establishes the pool's readiness.
    console.error("Error connecting to MySQL:", err);
    return;
  }
  console.log("Connected to MySQL database.");
});
// For a simple script, you can leave the initial connect() call and just use query().
app.get("/", (req, res) => {
  connection.query("SELECT * FROM budget", function (err, results) {
    // Don't call connection.end(); inside the route
    if (err) {
      console.error("Error fetching budget:", err);
      return res.status(500).json({ error: "Database query failed" });
    }
    res.json(results);
  });
});
// 2. SIGNUP ROUTE (POST /api/signup)
app.post("/api/signup", async (req, res) => {
  // Destructure and validate required fields
  const { username, password, signedup } = req.body;

  if (!username || !password) {
    return res
      .status(400)
      .json({ message: "Username and password are required." });
  }

  try {
    // Secure Password Hashing. Generate a salt and hash the password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Prepare the date (assuming 'signedup' is a valid date string or timestamp)
    const date = new Date();
    // Format: YYYY-MM-DD HH:MM:SS
    const formattedDate = date.toISOString().slice(0, 19).replace("T", " ");

    // MySQL Query
    const sql =
      "INSERT INTO user (username, password, signedup) VALUES (?, ?, ?)";
    const values = [username, hashedPassword, formattedDate];

    connection.query(sql, values, function (err, results) {
      if (err) {
        // Handle common errors like duplicate username (if unique constraint is set)
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(409).json({ message: "Username already exists." });
        }
        console.error("Error inserting user:", err);
        return res.status(500).json({ error: "Database insert failed" });
      }

      // Successful signup
      res.status(201).json({
        message: "User successfully registered.",
        userId: results.insertId,
      });
    });
  } catch (error) {
    console.error("Server error during signup:", error);
    res.status(500).json({ message: "Internal server error." });
  }
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
