import os
import sys

# ------------------------------------------------------
# FIX: Add project root so "database" package is found
# ------------------------------------------------------
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.abspath(os.path.join(CURRENT_DIR, ".."))
sys.path.insert(0, PROJECT_ROOT)

from database.connection import db

therapists = [
  {
    "name": "Dr. Aarav Malhotra",
    "city": "Mumbai",
    "mode": "Online + In-person",
    "speciality": ["Anxiety", "Depression"],
    "min_severity_level": 1,
    "experience_years": 7,
    "rating": 4.6,
    "contact": {"email": "aarav.malhotra@example.com"}
  },
  {
    "name": "Dr. Sara Khan",
    "city": "Delhi",
    "mode": "Online",
    "speciality": ["Stress Management", "Burnout"],
    "min_severity_level": 0,
    "experience_years": 5,
    "rating": 4.5,
    "contact": {"email": "sara.khan@example.com"}
  },
  {
    "name": "Dr. Mehul Sinha",
    "city": "Bangalore",
    "mode": "Online",
    "speciality": ["Mood Disorders", "CBT"],
    "min_severity_level": 2,
    "experience_years": 9,
    "rating": 4.7,
    "contact": {"email": "mehul.sinha@example.com"}
  },
  {
    "name": "Dr. Priya Nair",
    "city": "Chennai",
    "mode": "Online + In-person",
    "speciality": ["Trauma", "PTSD"],
    "min_severity_level": 3,
    "experience_years": 11,
    "rating": 4.9,
    "contact": {"email": "priya.nair@example.com"}
  },
  {
    "name": "Dr. Arjun Kapoor",
    "city": "Hyderabad",
    "mode": "Online",
    "speciality": ["Relationship Issues", "Stress"],
    "min_severity_level": 1,
    "experience_years": 4,
    "rating": 4.4,
    "contact": {"email": "arjun.kapoor@example.com"}
  },
  {
    "name": "Dr. Kavita Joshi",
    "city": "Pune",
    "mode": "Online + In-person",
    "speciality": ["Depression", "Self-esteem"],
    "min_severity_level": 1,
    "experience_years": 10,
    "rating": 4.8,
    "contact": {"email": "kavita.joshi@example.com"}
  },
  {
    "name": "Dr. Rohit Verma",
    "city": "Mumbai",
    "mode": "Online",
    "speciality": ["Addiction Recovery", "Trauma"],
    "min_severity_level": 3,
    "experience_years": 12,
    "rating": 4.9,
    "contact": {"email": "rohit.verma@example.com"}
  },
  {
    "name": "Dr. Laila Shaikh",
    "city": "Delhi",
    "mode": "Online",
    "speciality": ["Anger Management", "Family Therapy"],
    "min_severity_level": 1,
    "experience_years": 6,
    "rating": 4.6,
    "contact": {"email": "laila.shaikh@example.com"}
  },
  {
    "name": "Dr. Yash Patel",
    "city": "Ahmedabad",
    "mode": "Online + In-person",
    "speciality": ["Behavioral Therapy", "CBT"],
    "min_severity_level": 2,
    "experience_years": 8,
    "rating": 4.7,
    "contact": {"email": "yash.patel@example.com"}
  },
  {
    "name": "Dr. Monica Fernandes",
    "city": "Goa",
    "mode": "Online",
    "speciality": ["Stress", "Work-life Balance"],
    "min_severity_level": 0,
    "experience_years": 4,
    "rating": 4.4,
    "contact": {"email": "monica.fernandes@example.com"}
  },
  {
    "name": "Dr. Nikhil Batra",
    "city": "Jaipur",
    "mode": "Online + In-person",
    "speciality": ["Anxiety Disorders", "Panic"],
    "min_severity_level": 2,
    "experience_years": 9,
    "rating": 4.7,
    "contact": {"email": "nikhil.batra@example.com"}
  },
  {
    "name": "Dr. Simran Kaur",
    "city": "Chandigarh",
    "mode": "Online",
    "speciality": ["Depression", "Trauma"],
    "min_severity_level": 2,
    "experience_years": 7,
    "rating": 4.6,
    "contact": {"email": "simran.kaur@example.com"}
  },
  {
    "name": "Dr. Omar Rehman",
    "city": "Kolkata",
    "mode": "Online",
    "speciality": ["Severe Depression", "Personality Disorders"],
    "min_severity_level": 3,
    "experience_years": 10,
    "rating": 4.8,
    "contact": {"email": "omar.rehman@example.com"}
  },
  {
    "name": "Dr. Ananya Desai",
    "city": "Surat",
    "mode": "Online + In-person",
    "speciality": ["Stress", "Anxiety"],
    "min_severity_level": 1,
    "experience_years": 5,
    "rating": 4.5,
    "contact": {"email": "ananya.desai@example.com"}
  },
  {
    "name": "Dr. Harish Kulkarni",
    "city": "Nagpur",
    "mode": "Online",
    "speciality": ["Sleep Disorders", "Anxiety"],
    "min_severity_level": 1,
    "experience_years": 6,
    "rating": 4.6,
    "contact": {"email": "harish.kulkarni@example.com"}
  },
  {
    "name": "Dr. Veena Reddy",
    "city": "Hyderabad",
    "mode": "In-person + Online",
    "speciality": ["Bipolar Disorder", "Severe Anxiety"],
    "min_severity_level": 3,
    "experience_years": 13,
    "rating": 4.9,
    "contact": {"email": "veena.reddy@example.com"}
  },
  {
    "name": "Dr. Suresh Iyer",
    "city": "Chennai",
    "mode": "Online",
    "speciality": ["Workplace Stress", "Motivational Therapy"],
    "min_severity_level": 0,
    "experience_years": 4,
    "rating": 4.3,
    "contact": {"email": "suresh.iyer@example.com"}
  },
  {
    "name": "Dr. Nisha Gupta",
    "city": "Delhi",
    "mode": "Online + In-person",
    "speciality": ["Adolescent Depression", "Anxiety"],
    "min_severity_level": 2,
    "experience_years": 8,
    "rating": 4.7,
    "contact": {"email": "nisha.gupta@example.com"}
  },
  {
    "name": "Dr. Farhan Ali",
    "city": "Lucknow",
    "mode": "Online",
    "speciality": ["Trauma Recovery", "CBT"],
    "min_severity_level": 2,
    "experience_years": 9,
    "rating": 4.7,
    "contact": {"email": "farhan.ali@example.com"}
  },
  {
    "name": "Dr. Meera Sood",
    "city": "Shimla",
    "mode": "Online",
    "speciality": ["Stress", "Life Coaching"],
    "min_severity_level": 0,
    "experience_years": 3,
    "rating": 4.2,
    "contact": {"email": "meera.sood@example.com"}
  },
  {
    "name": "Dr. Karan Mallick",
    "city": "Ranchi",
    "mode": "Online + In-person",
    "speciality": ["Depression", "PTSD"],
    "min_severity_level": 3,
    "experience_years": 11,
    "rating": 4.8,
    "contact": {"email": "karan.mallick@example.com"}
  },
  {
    "name": "Dr. Sana Mirza",
    "city": "Bhopal",
    "mode": "Online",
    "speciality": ["Anxiety", "Burnout"],
    "min_severity_level": 1,
    "experience_years": 4,
    "rating": 4.4,
    "contact": {"email": "sana.mirza@example.com"}
  },
  {
    "name": "Dr. Ishaan Roy",
    "city": "Kolkata",
    "mode": "In-person + Online",
    "speciality": ["Severe Mood Disorders", "Psychosis"],
    "min_severity_level": 4,
    "experience_years": 14,
    "rating": 5.0,
    "contact": {"email": "ishaan.roy@example.com"}
  },
  {
    "name": "Dr. Shalini Menon",
    "city": "Kochi",
    "mode": "Online",
    "speciality": ["Stress", "Family Therapy"],
    "min_severity_level": 0,
    "experience_years": 5,
    "rating": 4.5,
    "contact": {"email": "shalini.menon@example.com"}
  },
  {
    "name": "Dr. Rahul Saxena",
    "city": "Indore",
    "mode": "Online",
    "speciality": ["Anxiety", "Anger Issues"],
    "min_severity_level": 1,
    "experience_years": 6,
    "rating": 4.6,
    "contact": {"email": "rahul.saxena@example.com"}
  },
  {
    "name": "Dr. Deepika Bhandari",
    "city": "Udaipur",
    "mode": "Online + In-person",
    "speciality": ["Trauma", "Depression"],
    "min_severity_level": 2,
    "experience_years": 10,
    "rating": 4.8,
    "contact": {"email": "deepika.bhandari@example.com"}
  },
  {
    "name": "Dr. Amar Singh",
    "city": "Patna",
    "mode": "Online",
    "speciality": ["Behavioral Disorders", "Child Psychology"],
    "min_severity_level": 1,
    "experience_years": 7,
    "rating": 4.5,
    "contact": {"email": "amar.singh@example.com"}
  },
  {
    "name": "Dr. Riya Kapoor",
    "city": "Mumbai",
    "mode": "Online + In-person",
    "speciality": ["Depression", "Lifestyle Therapy"],
    "min_severity_level": 1,
    "experience_years": 6,
    "rating": 4.6,
    "contact": {"email": "riya.kapoor@example.com"}
  },
  {
    "name": "Dr. Zahra Hussain",
    "city": "Delhi",
    "mode": "Online",
    "speciality": ["Extreme Stress", "Trauma PTSD"],
    "min_severity_level": 3,
    "experience_years": 12,
    "rating": 4.9,
    "contact": {"email": "zahra.hussain@example.com"}
  }
]
if db.therapists.count_documents({}) > 0:
    print("Therapists already exist. Skipping insertion.")
else:
    db.therapists.insert_many(therapists)
    print("Inserted", len(therapists), "therapists into database.")