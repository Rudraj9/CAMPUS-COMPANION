import dotenv from "dotenv";
dotenv.config();

import connectDB from "../config/db.js";
import Resource from "../models/Resource.js";

// Predefined resources array
const resources = [
  // MENTAL HEALTH
  {
    title: "Exam Stress Explained in 5 Minutes",
    description: "Quick guide to handling exam pressure with simple, practical steps.",
    url: "https://youtu.be/z6X5oEIg6Ak",
    type: "video",
    category: "mental_health",
    tags: ["stress", "exam", "anxiety"],
    isFeatured: true,
  },
  {
    title: "You Are Not Alone – Student Mental Health Guide",
    description: "A collection of articles that normalize student struggles and provide coping strategies.",
    url: "https://www.mind.org.uk/information-support/",
    type: "article",
    category: "mental_health",
    tags: ["mentalhealth", "wellbeing"],
  },
  {
    title: "10-Minute Meditation for Students (Headspace)",
    description: "Short guided meditation to calm down before or after study sessions.",
    url: "https://youtu.be/inpok4MKVLM",
    type: "video",
    category: "mental_health",
    tags: ["relax", "meditation"],
  },
  {
    title: "How to Calm Down When Overthinking",
    description: "Simple practical tips for when your mind is racing and you feel stuck.",
    url: "https://www.healthline.com/health/how-to-calm-down",
    type: "article",
    category: "mental_health",
    tags: ["overthinking", "stress"],
  },
  {
    title: "Campus Counselling Contact",
    description: "Contact your campus counselling / student wellness center.",
    url: "tel:+91123456789",
    type: "contact",
    category: "mental_health",
    tags: ["help", "counseling"],
  },

  // ACADEMICS
  {
    title: "DSA Full Course – Kunal Kushwaha",
    description: "Structured DSA course for beginners to intermediate, great for placements.",
    url: "https://youtube.com/playlist?list=PL9gnSGHSqcnp39cblrkCDd9tWsul6tzVG",
    type: "video",
    category: "academics",
    tags: ["dsa", "coding", "placements", "core"],
  },
  {
    title: "DBMS – Complete Playlist (Gate Smashers)",
    description: "Database Management Systems explained in simple language for exams and interviews.",
    url: "https://youtube.com/playlist?list=PLxCzCOWd7aiFAN6I8CuViBuCdJgiOkT2Y",
    type: "video",
    category: "academics",
    tags: ["dbms", "sem3", "core"],
  },
  {
    title: "Operating System – Neso Academy",
    description: "Full OS course covering important university and interview topics.",
    url: "https://youtube.com/playlist?list=PLLy_2iUCG87CVV5gfaIYRoR37WwJq7B3g",
    type: "video",
    category: "academics",
    tags: ["os", "core"],
  },
  {
    title: "Computer Networks – Gate Smashers",
    description: "Computer Networks for university exams and interviews.",
    url: "https://youtube.com/playlist?list=PLxCzCOWd7aiEKtKSIHYusizkESC42diyc",
    type: "video",
    category: "academics",
    tags: ["cn", "networking", "core"],
  },
  {
    title: "Discrete Mathematics / Maths Notes",
    description: "Reference notes for discrete math and theoretical computer science.",
    url: "https://www.cs.yale.edu/homes/aspnes/classes/202/notes.pdf",
    type: "pdf",
    category: "academics",
    tags: ["maths", "discrete", "theory"],
  },

  // CAMPUS LIFE
  {
    title: "Coding Club – Community Group",
    description: "Join coding sessions, hackathon prep, and peer learning.",
    url: "https://chat.whatsapp.com/example",
    type: "community",
    category: "campus_life",
    tags: ["codingclub", "tech", "community"],
  },
  {
    title: "Cultural Club – Dance, Music & Drama",
    description: "Stay updated on cultural events, fests and auditions.",
    url: "https://instagram.com/example",
    type: "community",
    category: "campus_life",
    tags: ["cultural", "dance", "music"],
  },
  {
    title: "Robotics Club",
    description: "Collaborate on hardware, robots and innovation projects.",
    url: "https://discord.gg/example",
    type: "community",
    category: "campus_life",
    tags: ["robotics", "innovation"],
  },
  {
    title: "Literary & Debate Club",
    description: "Improve your communication, writing and critical thinking.",
    url: "https://instagram.com/example",
    type: "community",
    category: "campus_life",
    tags: ["debate", "writing", "english"],
  },
  {
    title: "Photography & Media Club",
    description: "Join the visual storytelling and media team of campus.",
    url: "https://instagram.com/example",
    type: "community",
    category: "campus_life",
    tags: ["photography", "art"],
  },

  // CAREER
  {
    title: "Student Resume Template (Google Docs)",
    description: "Simple, clean resume template tailored for college students.",
    url: "https://docs.google.com",
    type: "tool",
    category: "career",
    tags: ["resume", "career", "placements"],
    isFeatured: true,
  },
  {
    title: "SDE Roadmap for Beginners",
    description: "Step-by-step roadmap to become a software developer from college.",
    url: "https://youtu.be/0tUZG8IY4Gs",
    type: "video",
    category: "career",
    tags: ["sde", "roadmap"],
  },
  {
    title: "Complete Placement Roadmap – Striver",
    description: "How to prepare for placements from DSA to projects.",
    url: "https://youtu.be/r_MpUP6aKiQ",
    type: "video",
    category: "career",
    tags: ["placements", "interview"],
  },
  {
    title: "LeetCode Patterns",
    description: "Curated list of LeetCode problems organized by patterns.",
    url: "https://seanprashad.com/leetcode-patterns/",
    type: "article",
    category: "career",
    tags: ["leetcode", "dsa", "patterns"],
  },
  {
    title: "Internship Guide for 1st/2nd Year Students",
    description: "How to find and apply for internships early in your degree.",
    url: "https://www.linkedin.com/pulse/internship-guide",
    type: "article",
    category: "career",
    tags: ["internship", "firstyear", "career"],
  },

  // EMERGENCY
  {
    title: "Campus Security",
    description: "Call this number in case of any on-campus security concern.",
    url: "tel:+91123456789",
    type: "contact",
    category: "emergency",
    tags: ["security", "campus"],
  },
  {
    title: "Anti-Ragging Helpline (National)",
    description: "24x7 toll-free anti-ragging helpline number.",
    url: "tel:18001805522",
    type: "contact",
    category: "emergency",
    tags: ["ragging", "support"],
  },
  {
    title: "Nearest 24x7 Hospital",
    description: "Location link to nearest multi-speciality hospital.",
    url: "https://maps.google.com",
    type: "contact",
    category: "emergency",
    tags: ["hospital", "health"],
  },
  {
    title: "Women Helpline (1091)",
    description: "Dedicated women safety helpline.",
    url: "tel:1091",
    type: "contact",
    category: "emergency",
    tags: ["women", "safety"],
  },
  {
    title: "Mental Health Helpline (India – 1800-599-0019)",
    description: "National mental health helpline number.",
    url: "tel:18005990019",
    type: "contact",
    category: "emergency",
    tags: ["mentalhealth", "helpline"],
  },
];

const seedResources = async () => {
  try {
    // Connect to MongoDB
    await connectDB();
    console.log("MongoDB Connected");

    let insertedCount = 0;
    let updatedCount = 0;

    // Upsert each resource using title and category as unique identifier
    for (const resource of resources) {
      const existingResource = await Resource.findOne({
        title: resource.title,
        category: resource.category,
      });

      if (existingResource) {
        await Resource.findOneAndUpdate(
          { title: resource.title, category: resource.category },
          resource,
          { new: true }
        );
        updatedCount++;
      } else {
        await Resource.create(resource);
        insertedCount++;
      }
    }

    console.log(`\n✅ Seeding completed!`);
    console.log(`   - Inserted: ${insertedCount} resources`);
    console.log(`   - Updated: ${updatedCount} resources`);
    console.log(`   - Total processed: ${resources.length} resources`);

    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding resources:", error);
    process.exit(1);
  }
};

// Run the seed function
seedResources();

