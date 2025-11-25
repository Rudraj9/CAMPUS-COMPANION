import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import Course from "./models/Course.js";
import Resource from "./models/Resource.js";

// Course codes and their corresponding resources
const courseResources = {
  CSE201: [
    {
      title: "Data Structures and Algorithms Full Course",
      type: "youtube",
      url: "https://www.youtube.com/watch?v=8hly31xKli0",
      description: "Complete DSA course by freeCodeCamp covering arrays, linked lists, trees, graphs, and algorithms.",
    },
    {
      title: "Algorithms Explained - MIT",
      type: "youtube",
      url: "https://www.youtube.com/watch?v=HtSuA80QTyo",
      description: "MIT Introduction to Algorithms lecture series covering sorting, searching, and optimization techniques.",
    },
    {
      title: "LeetCode Patterns for Interviews",
      type: "link",
      url: "https://leetcode.com/explore/interview/card/",
      description: "Practice problems organized by patterns to help you ace technical interviews.",
    },
  ],
  CSE301: [
    {
      title: "Operating System Concepts - Neso Academy",
      type: "youtube",
      url: "https://www.youtube.com/watch?v=vBURTt97EkA",
      description: "Complete OS course covering process management, memory management, and file systems.",
    },
    {
      title: "Operating Systems - Gate Smashers",
      type: "youtube",
      url: "https://www.youtube.com/watch?v=ekBla4u6Z9U",
      description: "Simplified explanations of OS concepts with examples and diagrams.",
    },
  ],
  CSE205: [
    {
      title: "Database Design Course - freeCodeCamp",
      type: "youtube",
      url: "https://www.youtube.com/watch?v=ztHopE5Wnpc",
      description: "Learn database design, normalization, SQL queries, and database management.",
    },
    {
      title: "SQL Tutorial for Beginners",
      type: "youtube",
      url: "https://www.youtube.com/watch?v=HXV3zeQKqGY",
      description: "Complete SQL tutorial covering queries, joins, subqueries, and database operations.",
    },
    {
      title: "PostgreSQL Documentation",
      type: "link",
      url: "https://www.postgresql.org/docs/",
      description: "Official PostgreSQL documentation for advanced database concepts.",
    },
  ],
  CSE401: [
    {
      title: "Computer Networks - Neso Academy",
      type: "youtube",
      url: "https://www.youtube.com/watch?v=IPvYjXCsTg8",
      description: "Complete computer networks course covering OSI model, TCP/IP, routing, and protocols.",
    },
    {
      title: "Network Fundamentals - CBT Nuggets",
      type: "youtube",
      url: "https://www.youtube.com/watch?v=qiQR5rTSshw",
      description: "Understanding network protocols, IP addressing, and network security basics.",
    },
  ],
  CSE101: [
    {
      title: "Object Oriented Programming - Programming with Mosh",
      type: "youtube",
      url: "https://www.youtube.com/watch?v=pTB0EiLXUC8",
      description: "Learn OOP concepts: classes, objects, inheritance, polymorphism, and encapsulation.",
    },
    {
      title: "OOP in Java - freeCodeCamp",
      type: "youtube",
      url: "https://www.youtube.com/watch?v=xk4_1vDrzzo",
      description: "Complete Java OOP tutorial with practical examples and coding exercises.",
    },
  ],
  CSE450: [
    {
      title: "Machine Learning Course - Andrew Ng",
      type: "youtube",
      url: "https://www.youtube.com/watch?v=PPLop4L2eGk",
      description: "Stanford's machine learning course covering algorithms, neural networks, and deep learning.",
    },
    {
      title: "Deep Learning Specialization - DeepLearning.AI",
      type: "youtube",
      url: "https://www.youtube.com/watch?v=CS4cs9xVecg",
      description: "Introduction to neural networks, CNNs, RNNs, and modern deep learning techniques.",
    },
  ],
  CSE320: [
    {
      title: "Full Stack Web Development - freeCodeCamp",
      type: "youtube",
      url: "https://www.youtube.com/watch?v=zJSY8tbf_ys",
      description: "Complete web development course: HTML, CSS, JavaScript, React, Node.js, and databases.",
    },
    {
      title: "React Tutorial for Beginners",
      type: "youtube",
      url: "https://www.youtube.com/watch?v=SqcY0GlETPk",
      description: "Learn React from scratch: components, hooks, state management, and modern React patterns.",
    },
  ],
  MTH201: [
    {
      title: "Discrete Mathematics - TrevTutor",
      type: "youtube",
      url: "https://www.youtube.com/watch?v=rdXw7Ps9vxc",
      description: "Complete discrete math course: sets, relations, functions, graph theory, and combinatorics.",
    },
    {
      title: "Discrete Mathematics - Neso Academy",
      type: "youtube",
      url: "https://www.youtube.com/watch?v=DBugSTeX1zw",
      description: "Simplified explanations of discrete mathematics concepts with examples.",
    },
  ],
  CSE310: [
    {
      title: "Software Engineering - freeCodeCamp",
      type: "youtube",
      url: "https://www.youtube.com/watch?v=O753uuutqH8",
      description: "Learn software engineering principles, design patterns, testing, and project management.",
    },
    {
      title: "Git and GitHub Tutorial",
      type: "youtube",
      url: "https://www.youtube.com/watch?v=RGOj5yH7evk",
      description: "Master version control with Git and GitHub for collaborative software development.",
    },
  ],
};

const seedResources = async () => {
  try {
    // Connect to MongoDB
    const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URI;

    if (!MONGODB_URI) {
      console.error(
        "Error: MONGODB_URI or MONGO_URI not found in environment variables"
      );
      process.exit(1);
    }

    await mongoose.connect(MONGODB_URI);
    console.log("MongoDB Connected");

    let totalResources = 0;

    // For each course code, find the course and add resources
    for (const [courseCode, resources] of Object.entries(courseResources)) {
      const course = await Course.findOne({ code: courseCode });

      if (!course) {
        console.log(`Course ${courseCode} not found, skipping...`);
        continue;
      }

      console.log(`Adding resources for ${course.name} (${courseCode})...`);

      // Clear existing resources for this course (optional - comment out if you want to keep old ones)
      await Resource.deleteMany({ course: course._id });

      // Insert resources for this course
      const resourcesToInsert = resources.map((resource) => ({
        ...resource,
        course: course._id,
      }));

      const inserted = await Resource.insertMany(resourcesToInsert);
      totalResources += inserted.length;
      console.log(`  ✓ Added ${inserted.length} resources`);
    }

    // Close connection
    await mongoose.connection.close();
    console.log("MongoDB connection closed");
    console.log(`\nSuccessfully seeded ${totalResources} resources!`);
    process.exit(0);
  } catch (error) {
    console.error("Error seeding resources:", error);
    await mongoose.connection.close();
    process.exit(1);
  }
};

// Run the seed function
seedResources();

