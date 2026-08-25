const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("./models/User");

// Load configuration from the requested config/.env file.
dotenv.config({ path: path.join(__dirname, "config", ".env") });

const app = express();
const port = process.env.PORT || 5000;
const mongoUri = process.env.MONGODB_URI;

app.use(express.json());

app.get("/", (request, response) => {
  response.json({ message: "User REST API is running" });
});

// Return every user in the database.
app.get("/users", async (request, response, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    response.json(users);
  } catch (error) {
    next(error);
  }
});

// Add a new user to the database.
app.post("/users", async (request, response, next) => {
  try {
    const user = await User.create(request.body);
    response.status(201).json(user);
  } catch (error) {
    next(error);
  }
});

// Edit an existing user by its MongoDB document ID.
app.put("/users/:id", async (request, response, next) => {
  try {
    const user = await User.findByIdAndUpdate(request.params.id, request.body, {
      new: true,
      runValidators: true,
    });

    if (!user) {
      return response.status(404).json({ message: "User not found" });
    }

    response.json(user);
  } catch (error) {
    next(error);
  }
});

// Remove an existing user by its MongoDB document ID.
app.delete("/users/:id", async (request, response, next) => {
  try {
    const user = await User.findByIdAndDelete(request.params.id);

    if (!user) {
      return response.status(404).json({ message: "User not found" });
    }

    response.json({ message: "User deleted successfully", user });
  } catch (error) {
    next(error);
  }
});

// Convert common database errors into useful API responses.
app.use((error, request, response, next) => {
  if (error.name === "ValidationError") {
    return response.status(400).json({ message: error.message });
  }

  if (error.code === 11000) {
    return response.status(409).json({ message: "Email already exists" });
  }

  if (error.name === "CastError") {
    return response.status(400).json({ message: "Invalid user ID" });
  }

  console.error(error);
  response.status(500).json({ message: "Internal server error" });
});

async function startServer() {
  if (!mongoUri) {
    throw new Error("MONGODB_URI is missing from the environment");
  }

  await mongoose.connect(mongoUri);
  app.listen(port, "0.0.0.0", () => {
    console.log(`Server is running on port ${port}`);
  });
}

startServer().catch((error) => {
  console.error("Unable to start server:", error.message);
  process.exitCode = 1;
});
