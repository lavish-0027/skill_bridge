"""
SkillBridge ML Service - Model Training & Artifact Generation
Trains and serializes 3 production ML models:
1. Placement Probability Predictor (Random Forest & Logistic Regression)
2. Semantic Resume NLP Matcher (TF-IDF & Cosine Similarity)
3. Career Track Classifier (KNN & Multinomial Naive Bayes)
"""

import os
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.neighbors import KNeighborsClassifier
from sklearn.naive_bayes import MultinomialNB
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, roc_auc_score

ARTIFACTS_DIR = os.path.dirname(os.path.abspath(__file__))

# ==============================================================================
# 1. MODEL 1: PLACEMENT PROBABILITY PREDICTOR (Random Forest + Logistic Regression)
# ==============================================================================
def train_placement_predictor():
    print("--- [1/3] Training Placement Probability Predictor ---")
    np.random.seed(42)
    n_samples = 2000

    # Synthetic realistic student placement data
    # Features: [cgpa, assessment_score, projects_completed, skills_count, resume_ats_score, roadmap_progress]
    cgpa = np.random.uniform(5.5, 9.8, n_samples)
    assessment_score = np.random.uniform(20.0, 98.0, n_samples)
    projects_completed = np.random.randint(0, 7, n_samples)
    skills_count = np.random.randint(2, 16, n_samples)
    resume_ats_score = np.random.uniform(25.0, 95.0, n_samples)
    roadmap_progress = np.random.uniform(0.0, 100.0, n_samples)

    # Ground truth latent placement index with realistic weights and slight noise
    z = (
        0.28 * ((cgpa - 5.5) / 4.3 * 100) +
        0.24 * assessment_score +
        0.20 * (projects_completed / 6.0 * 100) +
        0.14 * resume_ats_score +
        0.08 * (skills_count / 15.0 * 100) +
        0.06 * roadmap_progress +
        np.random.normal(0, 6, n_samples) - 48
    )

    prob = 1 / (1 + np.exp(-z / 12))
    placed = (prob >= 0.50).astype(int)

    X = np.column_stack([cgpa, assessment_score, projects_completed, skills_count, resume_ats_score, roadmap_progress])
    y = placed

    feature_names = [
        "cgpa",
        "assessment_score",
        "projects_completed",
        "skills_count",
        "resume_ats_score",
        "roadmap_progress"
    ]

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    # Train Random Forest
    rf_model = RandomForestClassifier(n_estimators=120, max_depth=7, random_state=42)
    rf_model.fit(X_train, y_train)
    rf_acc = accuracy_score(y_test, rf_model.predict(X_test))
    rf_auc = roc_auc_score(y_test, rf_model.predict_proba(X_test)[:, 1])

    # Train Logistic Regression as baseline / calibrator
    lr_model = LogisticRegression(max_iter=1000, random_state=42)
    lr_model.fit(X_train, y_train)
    lr_acc = accuracy_score(y_test, lr_model.predict(X_test))

    print(f"Random Forest Accuracy: {rf_acc * 100:.2f}%, AUC: {rf_auc:.3f}")
    print(f"Logistic Regression Accuracy: {lr_acc * 100:.2f}%")
    print(f"Feature Importances: {dict(zip(feature_names, np.round(rf_model.feature_importances_, 3)))}")

    artifact = {
        "rf_model": rf_model,
        "lr_model": lr_model,
        "feature_names": feature_names,
        "feature_importances": dict(zip(feature_names, [float(x) for x in rf_model.feature_importances_])),
        "rf_accuracy": float(rf_acc),
        "lr_accuracy": float(lr_acc),
        "rf_auc": float(rf_auc)
    }

    out_path = os.path.join(ARTIFACTS_DIR, "placement_model.joblib")
    joblib.dump(artifact, out_path)
    print(f"Saved: {out_path}\n")


# ==============================================================================
# 2. MODEL 2: SEMANTIC RESUME NLP MATCHER (TF-IDF + Cosine Similarity)
# ==============================================================================
def train_resume_nlp_matcher():
    print("--- [2/3] Training Semantic Resume NLP Matcher ---")

    # Domain-specific tech corpus for vocabulary calibration
    tech_corpus = [
        "Full stack software developer experienced in React.js, Node.js, Express, and MongoDB. Built responsive web applications and REST APIs.",
        "Frontend web developer skilled in HTML5, CSS3, JavaScript ES6, Tailwind CSS, React components, state management, and accessibility.",
        "Backend engineer developing scalable microservices, relational SQL databases, PostgreSQL, Redis caching, Docker containerization, and authentication.",
        "Python developer proficient in Django, FastAPI, automated web scrapers, data pipelines, relational databases, and cloud deployment.",
        "Machine Learning engineer with expertise in Python, Scikit-learn, TensorFlow, PyTorch, predictive regression, NLP, and model evaluation.",
        "Java backend developer with Spring Boot, Hibernate, MVC architecture, Maven, unit testing with JUnit, and multithreaded systems.",
        "Data analyst skilled in Python, SQL query optimization, Pandas, exploratory data analysis, PowerBI, Tableau, and business intelligence reporting.",
        "DevOps and Cloud infrastructure engineer with AWS EC2 S3 Lambda, Docker, Kubernetes, CI/CD pipelines, GitHub Actions, and Linux administration.",
        "Mobile app developer building cross-platform applications with React Native, Flutter, mobile UI, state management, and push notifications.",
        "Cybersecurity analyst experienced in network security, vulnerability assessments, penetration testing, cryptographic protocols, and security auditing."
    ]

    vectorizer = TfidfVectorizer(
        ngram_range=(1, 2),
        stop_words="english",
        max_features=4000,
        sublinear_tf=True
    )
    vectorizer.fit(tech_corpus)

    artifact = {
        "vectorizer": vectorizer,
        "vocab_size": len(vectorizer.vocabulary_),
        "corpus_samples": len(tech_corpus)
    }

    out_path = os.path.join(ARTIFACTS_DIR, "resume_matcher.joblib")
    joblib.dump(artifact, out_path)
    print(f"Vocabulary calibrated on tech corpus ({len(vectorizer.vocabulary_)} n-grams)")
    print(f"Saved: {out_path}\n")


# ==============================================================================
# 3. MODEL 3: CAREER TRACK CLASSIFIER (KNN + Multinomial Naive Bayes)
# ==============================================================================
def train_career_classifier():
    print("--- [3/3] Training Career Track Classifier ---")

    # 10 Recognized SkillBridge Engineering Careers
    careers = [
        "Frontend Developer",
        "Backend Developer",
        "Full Stack Developer",
        "Java Developer",
        "Python Developer",
        "Data Analyst",
        "Machine Learning Engineer",
        "AI Engineer",
        "DevOps / Cloud Engineer",
        "Mobile App Developer"
    ]

    # Core tech features list (indices 0 to 19)
    tech_skills = [
        "html", "css", "javascript", "react", "tailwind",
        "nodejs", "express", "mongodb", "sql", "git",
        "python", "java", "spring_boot", "pandas", "machine_learning",
        "docker", "aws", "data_structures", "mobile_dev", "linux"
    ]

    # Archetype weights for each career (ideal affinity vectors)
    archetypes = {
        "Frontend Developer": [95, 95, 95, 90, 85, 30, 20, 20, 20, 80, 20, 10, 10, 10, 10, 20, 20, 60, 40, 20],
        "Backend Developer": [30, 20, 60, 20, 10, 95, 90, 85, 90, 85, 70, 70, 60, 30, 20, 80, 80, 85, 10, 80],
        "Full Stack Developer": [85, 80, 90, 85, 75, 85, 85, 80, 85, 85, 50, 40, 30, 20, 20, 65, 65, 80, 30, 60],
        "Java Developer": [20, 10, 30, 10, 10, 20, 20, 30, 85, 75, 20, 95, 90, 20, 10, 60, 60, 90, 20, 60],
        "Python Developer": [30, 20, 40, 20, 10, 30, 30, 60, 80, 80, 95, 20, 10, 85, 60, 60, 65, 80, 10, 70],
        "Data Analyst": [10, 10, 20, 10, 10, 10, 10, 30, 95, 60, 90, 10, 10, 95, 50, 20, 30, 60, 10, 30],
        "Machine Learning Engineer": [10, 10, 20, 10, 10, 20, 20, 30, 75, 75, 95, 20, 10, 95, 95, 70, 75, 85, 10, 70],
        "AI Engineer": [10, 10, 20, 10, 10, 30, 30, 40, 70, 80, 95, 30, 10, 90, 95, 75, 80, 90, 10, 80],
        "DevOps / Cloud Engineer": [20, 10, 40, 10, 10, 50, 40, 40, 60, 95, 75, 30, 20, 30, 20, 95, 95, 65, 10, 95],
        "Mobile App Developer": [50, 50, 80, 80, 40, 30, 20, 30, 40, 80, 30, 60, 20, 10, 10, 30, 30, 75, 95, 30]
    }

    # Generate synthetic variations around archetypes for training
    X = []
    y = []

    for career_name, vec in archetypes.items():
        base = np.array(vec)
        # Create 150 student profiles per career with realistic variance
        for _ in range(150):
            noise = np.random.normal(0, 12, len(base))
            noisy_vec = np.clip(base + noise, 0, 100)
            X.append(noisy_vec)
            y.append(career_name)

    X = np.array(X)
    y = np.array(y)

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

    # Train KNN (K-Nearest Neighbors)
    knn_model = KNeighborsClassifier(n_neighbors=5, weights="distance")
    knn_model.fit(X_train, y_train)
    knn_acc = accuracy_score(y_test, knn_model.predict(X_test))

    # Train Multinomial Naive Bayes
    nb_model = MultinomialNB()
    nb_model.fit(X_train, y_train)
    nb_acc = accuracy_score(y_test, nb_model.predict(X_test))

    print(f"KNN Accuracy: {knn_acc * 100:.2f}%")
    print(f"Multinomial Naive Bayes Accuracy: {nb_acc * 100:.2f}%")

    artifact = {
        "knn_model": knn_model,
        "nb_model": nb_model,
        "careers": careers,
        "tech_skills": tech_skills,
        "knn_accuracy": float(knn_acc),
        "nb_accuracy": float(nb_acc)
    }

    out_path = os.path.join(ARTIFACTS_DIR, "career_classifier.joblib")
    joblib.dump(artifact, out_path)
    print(f"Saved: {out_path}\n")


if __name__ == "__main__":
    print("==================================================")
    print("  SkillBridge ML Model Training Suite starting... ")
    print("==================================================")
    train_placement_predictor()
    train_resume_nlp_matcher()
    train_career_classifier()
    print("All 3 ML models trained and serialized successfully!")

