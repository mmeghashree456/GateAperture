# GateAperture 🚀
### Your Personal GATE Preparation Operating System

**GateAperture** is an intelligent, full-stack GATE preparation platform designed to help aspirants organize, manage, track, and optimize their entire GATE preparation journey from a single workspace.

Rather than switching between spreadsheets, notes, question banks, revision trackers, and mock-test platforms, GateAperture aims to bring everything together into one structured preparation environment.

> One platform. Your entire GATE preparation journey.

---

## 🎯 Vision

Preparing for GATE involves more than completing lectures and solving questions. Students need to manage their syllabus, track progress, practice consistently, revise strategically, and evaluate their performance.

GateAperture aims to simplify this process by providing a centralized preparation workspace with structured syllabus tracking, practice management, performance analytics, and eventually AI-powered study recommendations.

Our goal is to build a **GATE Preparation OS**, not just another educational website.

## ✨ Planned Features

### 1. Personalized Dashboard
- Overall syllabus completion.
- Subject-wise preparation progress.
- Completed and pending topics.
- Daily and weekly study activity.
- Upcoming revision tasks.
- Mock-test performance overview.

### 2. Smart Syllabus Tracker
- Structured GATE CSE syllabus.
- Subject, topic, and subtopic organization.
- Individual topic progress tracking.
- Completion status management.
- Subject-wise progress visualization.

**Topic statuses:**
- Not Started
- In Progress
- Completed
- Needs Revision

### 3. Study Resource Library
- Subject-wise learning resources.
- YouTube lectures and playlists.
- Notes and PDF materials.
- Reference books and useful links.
- Topic-specific resources.

### 4. Topic-wise Practice
- Organized question bank.
- Topic-based question filtering.
- Question difficulty classification.
- Answer tracking.
- Practice history.
- Accuracy analysis.

### 5. Previous Year Questions (PYQs)
- Year-wise PYQ organization.
- Subject-wise and topic-wise filtering.
- Question attempts and solutions.
- Performance tracking.
- PYQ completion progress.

### 6. Mock Test Management
- Mock-test attempt history.
- Score and accuracy tracking.
- Correct, incorrect, and unanswered questions.
- Performance trends.
- Identification of weak subjects and topics.

### 7. Smart Revision Planner
- Topic-based revision scheduling.
- Upcoming revision reminders.
- Revision completion tracking.
- Revision history.
- Identification of topics requiring attention.

### 8. Performance Analytics
- Overall preparation progress.
- Subject-wise completion.
- Topic-wise accuracy.
- Mock-test score trends.
- Strength and weakness analysis.
- Preparation consistency.

### 9. AI-powered Study Assistant (Future)
- Personalized study recommendations.
- Weak-topic identification.
- Intelligent revision suggestions.
- Preparation analysis.
- Context-aware learning assistance.

---

## 🛠️ Technology Stack

GateAperture is being developed using a modern full-stack architecture.

| Layer | Technology |
|---|---|
| Frontend | React.js |
| Frontend Language | TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Backend Runtime | Node.js |
| Backend Framework | Express.js |
| Backend Language | TypeScript |
| API Architecture | REST APIs |
| Database | PostgreSQL |
| ORM | Prisma |
| Future AI Services | Python, FastAPI |
| Version Control | Git & GitHub |

### Architecture Overview

```text
                 STUDENT
                    |
                    v
          REACT + TYPESCRIPT
              FRONTEND
                    |
                    v
               REST APIs
                    |
                    v
          NODE.JS + EXPRESS
                BACKEND
                    |
                    v
              PRISMA ORM
                    |
                    v
             POSTGRESQL
                DATABASE

                    |
                    v
          FUTURE AI SERVICES
             PYTHON + FASTAPI
```

---

## 🏗️ Project Architecture

The backend follows a planned modular architecture to maintain separation of concerns and support future scalability.

```text
GateAperture/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── middleware/
│   │   ├── validators/
│   │   ├── app.ts
│   │   └── server.ts
│   │
│   ├── prisma/
│   │   └── schema.prisma
│   │
│   └── package.json
│
├── README.md
└── .gitignore
```

*Note: This represents the intended project structure. Individual directories and modules will be introduced as development progresses.*

---

## 🗄️ Planned Database Design

The database is planned around the following primary entities:

| Entity | Description |
|---|---|
| User | Student account and profile |
| Subject | GATE subjects |
| Topic | Topics belonging to subjects |
| Resource | Study materials and references |
| Question | Practice and PYQ questions |
| QuestionAttempt | Individual question attempts |
| MockTest | Mock-test information |
| TestAttempt | Student test results |
| RevisionSchedule | Revision tasks |
| StudyProgress | Topic-wise preparation progress |

PostgreSQL and Prisma will be used to manage relational data and database operations.

---

## 🗺️ Development Roadmap

GateAperture is being developed incrementally, with functionality prioritized over premature complexity.

| Phase | Development Area | Status |
|---|---|---|
| 1 | Repository and backend foundation | In Progress |
| 2 | Authentication and user management | Planned |
| 3 | Dashboard and syllabus tracking | Planned |
| 4 | Study resources and question practice | Planned |
| 5 | PYQs and mock-test management | Planned |
| 6 | Revision planner and analytics | Planned |
| 7 | AI-powered study assistant | Future |

### Current Development Progress

**Completed:**
- GitHub repository setup.
- Main and develop branch setup.
- Local development environment setup.
- Node.js and npm verification.
- Backend npm initialization.

**Currently working on:**
- Backend TypeScript configuration.
- Express.js server initialization.
- Initial REST API development.

Database integration, frontend development, authentication, and application modules are yet to be implemented.

---

## 💻 Getting Started

The application is currently under development. Setup instructions will be expanded as the frontend and backend become functional.

### Prerequisites

- Node.js
- npm
- Git
- Visual Studio Code

### Clone the repository

```bash
git clone https://github.com/mmeghashree456/GateAperture.git
```

```bash
cd GateAperture
```

### Backend setup

```bash
cd backend
npm install
```

Further backend configuration and startup instructions will be added after the initial backend setup is complete.

---

## 🔮 Future Possibilities

Beyond the initial product, GateAperture has room to evolve into a more comprehensive preparation ecosystem:

- Personalized preparation paths.
- Intelligent performance-based recommendations.
- Adaptive revision scheduling.
- AI-powered doubt assistance.
- Detailed preparation reports.
- Multi-exam support.
- Collaborative study features.

These are potential future directions, not current implemented features.

---

## 🤝 Development Philosophy

GateAperture is being built with the following principles:

- **Simplicity:** Keep the interface clean and intuitive.
- **Consistency:** Make preparation tracking structured and reliable.
- **Modularity:** Build independent modules with clear responsibilities.
- **Scalability:** Maintain an architecture that supports future growth.
- **Practicality:** Prioritize features that genuinely improve preparation.
- **Intelligence:** Use data and AI to make preparation more effective.

---

## 👩‍💻 Developer

**Meghashree Mohapatra**

B.Tech Computer Science Engineering (AI & ML)

Interested in Software Engineering, Artificial Intelligence, and building practical technology products.

---

## 📌 Project Status

🚧 **Currently under active development.**

GateAperture is an evolving project. Features, architecture, and documentation will be updated as development progresses.

---

### Building a better way to prepare for GATE.

**GateAperture — Prepare smarter. Track better. Perform stronger.**
