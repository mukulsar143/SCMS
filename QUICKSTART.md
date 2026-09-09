# SCMS Quick Start Guide

Welcome to the **Smart Complaint Management System (SCMS)**. This quick-start guide will help you run and test the complete application in under 3 minutes.

---

## 1. What this project does

SCMS is a college complaint management application built for B.Tech project evaluation.

Students can register and submit complaints regarding campus issues (such as Wi-Fi, lab equipment, or classroom infrastructure). The system intelligently categorizes, prioritizes, and routes complaints to the correct department, while college administrators manage, assign, and resolve them.

---

## 2. System Requirements

Before starting, make sure you have the following installed on your computer:

- **Python**: Version 3.10 or higher
- **Node.js**: Version 18 or higher (includes `npm`)

### Verify installation:
Open your terminal and run:
```bash
python3 --version   # or python --version
node -v
npm -v
```

---

## 3. Clone or Download the Project

```bash
git clone YOUR_REPOSITORY_URL
cd smart-complaint-management
```
*(If you already downloaded the project ZIP file, simply extract it and open your terminal in the `smart-complaint-management` directory.)*

---

## 4. Step-by-Step Backend Setup

### Step 1: Open a terminal window and go to `backend`
```bash
cd backend
```

### Step 2: Create a virtual environment
```bash
python3 -m venv venv
```

### Step 3: Activate the virtual environment
- **macOS / Linux**:
  ```bash
  source venv/bin/activate
  ```
- **Windows (Command Prompt / PowerShell)**:
  ```cmd
  venv\Scripts\activate
  ```

### Step 4: Install Python dependencies
```bash
pip install -r requirements.txt
```

### Step 5: Start the backend server
```bash
uvicorn app.main:app --reload --port 8000
```

> 💡 **Note**: On startup, the backend automatically creates the SQLite database (`scms.db`) and seeds default demo accounts and sample complaints.

### Step 6: Verify backend is running
Open your browser and navigate to:
- **Swagger API Documentation**: [http://localhost:8000/api/docs](http://localhost:8000/api/docs)

---

## 5. Step-by-Step Frontend Setup

### Step 1: Open a SECOND terminal window and go to `frontend`
```bash
cd frontend
```

### Step 2: Install npm dependencies
```bash
npm install
```

### Step 3: Start the Vite development server
```bash
npm run dev
```

### Step 4: Open the web application
Open your web browser and go to:
- **Web App**: [http://localhost:5173](http://localhost:5173)

---

## 6. Demo Accounts & Seed Data

The system comes pre-populated with realistic campus complaint data and two demo accounts for testing:

| Role | Email | Password | What you can test |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@scms.edu` | `Admin@123` | View campus-wide dashboard, manage all complaints, assign departments, change status, view analytics |
| **Student** | `student@scms.edu` | `Student@123` | View personal complaints, submit new complaints, view automated timelines |

> 💡 **Quick-Fill Buttons**: On both Login and Register pages, click the **"Fill Admin Credentials"** or **"Fill Student Credentials"** buttons for instant 1-click login!

---

## 7. First Demonstration Walkthrough

### 👨‍🎓 Student Workflow Demonstration:
1. Open [http://localhost:5173](http://localhost:5173).
2. Click **"Fill Student Credentials"** and click **Sign In**.
3. Click **"New Complaint"** in the sidebar.
4. Fill in sample details:
   - **Title**: `Wi-Fi connection failing in Computer Lab 2`
   - **Description**: `The Wi-Fi router in Computer Lab 2 is completely offline and students cannot access online lab exercises.`
   - **Location**: `Computer Lab 2, Academic Block`
5. Observe the **Live Classifier Preview** automatically tag it as `IT / Network` with `HIGH` priority.
6. Click **Submit Complaint**.
7. Observe the generated complaint reference number (e.g. `SCMS-2026-1009`) and event timeline.

### 👨‍💼 Administrator Workflow Demonstration:
1. Click **Logout** at the top right header.
2. Click **"Fill Admin Credentials"** and click **Sign In**.
3. View the **Admin Dashboard** with system-wide complaint statistics and high-priority alerts.
4. Click **Complaints** in the sidebar.
5. Click on the Wi-Fi complaint submitted by the student.
6. Under **Admin Workflow**:
   - Reassign department to **IT Support**
   - Change status to **In Progress**, then **Resolved**
7. Observe the audit timeline update automatically with timestamps.
8. Click **Analytics** in the sidebar to view department resolution charts and metrics.

---

## 8. Theme Customization

SCMS includes built-in support for Light, Dark, and System appearance modes:
- Click **Settings** in the sidebar -> **Appearance** -> Select **Light**, **Dark**, or **System**.
- Or click the sun/moon icon at the top header.

The interface is fully responsive across desktop, laptop, tablet, and mobile screens.

---

## 9. How to Stop the Application

To stop the application, press `Ctrl + C` in both terminal windows.

---

## 10. Common Problems & Simple Fixes

- **Backend port 8000 is already in use**:
  Run uvicorn on a different port:
  ```bash
  uvicorn app.main:app --reload --port 8001
  ```
- **Frontend dependencies missing**:
  Ensure you ran `npm install` inside the `frontend/` directory.
- **Python virtual environment command not found**:
  Ensure Python 3 is installed and added to your system PATH.
