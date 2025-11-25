import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import Course from "./models/Course.js";

const courses = [
  {
    name: "Data Structures and Algorithms",
    code: "CSE201",
    description: "Learn fundamental data structures (arrays, linked lists, trees, graphs) and algorithms (sorting, searching, dynamic programming). Essential for technical interviews and efficient problem-solving.",
  },
  {
    name: "Operating Systems",
    code: "CSE301",
    description: "Study of operating system concepts including process management, memory management, file systems, and concurrency. Understand how modern operating systems work.",
  },
  {
    name: "Database Management Systems",
    code: "CSE205",
    description: "Introduction to database design, SQL queries, normalization, indexing, and transaction management. Learn to work with relational databases like MySQL and PostgreSQL.",
  },
  {
    name: "Computer Networks",
    code: "CSE401",
    description: "Explore network protocols, TCP/IP stack, routing algorithms, network security, and wireless networks. Understand how the internet works.",
  },
  {
    name: "Object Oriented Programming",
    code: "CSE101",
    description: "Master OOP concepts including classes, objects, inheritance, polymorphism, and encapsulation. Learn to design and implement object-oriented software solutions.",
  },
  {
    name: "Machine Learning",
    code: "CSE450",
    description: "Introduction to machine learning algorithms, neural networks, deep learning, and data science. Learn to build predictive models and AI applications.",
  },
  {
    name: "Web Development",
    code: "CSE320",
    description: "Build modern web applications using HTML, CSS, JavaScript, and frameworks. Learn frontend and backend development, REST APIs, and deployment.",
  },
  {
    name: "Discrete Mathematics",
    code: "MTH201",
    description: "Study of mathematical structures including sets, relations, functions, graph theory, and combinatorics. Foundation for computer science theory.",
  },
  {
    name: "Software Engineering",
    code: "CSE310",
    description: "Learn software development lifecycle, design patterns, testing, version control, and project management. Build scalable and maintainable software systems.",
  },
];

const seedCourses = async () => {
  try {
    // Connect to MongoDB
    const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URI;
    
    if (!MONGODB_URI) {
      console.error("Error: MONGODB_URI or MONGO_URI not found in environment variables");
      process.exit(1);
    }

    await mongoose.connect(MONGODB_URI);
    console.log("MongoDB Connected");

    // Clear existing courses (safe to run multiple times)
    const deletedCount = await Course.deleteMany({});
    console.log(`Cleared ${deletedCount.deletedCount} existing courses`);

    // Insert new courses
    const insertedCourses = await Course.insertMany(courses);
    console.log(`Successfully seeded ${insertedCourses.length} courses`);

    // Close connection
    await mongoose.connection.close();
    console.log("MongoDB connection closed");
    console.log("Courses seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding courses:", error);
    await mongoose.connection.close();
    process.exit(1);
  }
};

// Run the seed function
seedCourses();

