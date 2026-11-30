
const express = require("express");
const cors = require("cors");

const app = express();

// CORS Configuration
app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://multi-vendor-ecommerce-ruby.vercel.app"
  ],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  credentials: true
}));

// JSON Middleware
app.use(express.json());

// Your API routes should come after this
