# Smart Complaint Management System

A full-stack web application designed to simplify complaint submission, categorization, and management. The system aims to make complaint handling more organized through a web interface and machine learning-based complaint classification.

## 📌 Project Overview

Managing complaints manually can be time-consuming and difficult to organize. This project provides a centralized platform where users can submit complaints and track their status, while administrators can manage complaints efficiently.

A machine learning model using Logistic Regression is included for complaint classification.

## ✨ Features

- **Complaint Management:** Submit and manage complaints through a web interface.
- **Complaint Classification:** Categorize complaint text using a Logistic Regression model.
- **Database Integration:** Store application data using MongoDB.
- **Interactive Interface:** React-based frontend for interacting with the application.
- **Backend API:** Node.js and Express.js for server-side functionality.

*Keep only the features that are implemented in your current project.*

## 🛠️ Tech Stack

**Frontend**
- React.js
- JavaScript
- HTML5
- CSS3

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB

**Machine Learning**
- Logistic Regression

## 🏗️ Application Architecture

The application follows a client-server architecture:

1. The React frontend provides the user interface.
2. The Express.js backend handles API requests.
3. MongoDB stores application data.
4. The machine learning component classifies complaint text.

## 🚀 Getting Started

### Prerequisites

- Node.js and npm
- MongoDB or a MongoDB Atlas connection
- Git

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/varshitha3456/smart-complaint-management-system.git
```

**2. Navigate to the project directory**

```bash
cd smart-complaint-management-system
```

**3. Install dependencies**

If your project has separate frontend and backend directories, navigate to each directory and run:

```bash
npm install
```

**4. Configure environment variables**

Create a `.env` file in the backend directory and add the variables required by your application.

Example:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
```

Use the actual variable names expected by your code. Never commit database credentials or other secrets to GitHub.

**5. Start the application**

Run the frontend and backend using the commands specified in their respective `package.json` files.

## 📂 Project Structure

The exact structure depends on your implementation. A typical structure might look like this:

```text
smart-complaint-management-system/
├── frontend/
│   ├── src/
│   └── package.json
├── backend/
│   ├── routes/
│   ├── models/
│   ├── controllers/
│   └── package.json
└── README.md
```

## 🎯 Learning Outcomes

- Full-stack web application development.
- REST API development using Node.js and Express.js.
- Database integration using MongoDB.
- Integrating a machine learning classification model into a web application.

## 👩‍💻 Author

**Varshitha Pulivarthi**

- GitHub: [varshitha3456](https://github.com/varshitha3456)
- Email: pulivarthivarshitha9398@gmail.com
