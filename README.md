# Chat App – Microservices-Based Messaging Platform

A full-stack messaging application built using a **microservices architecture** with independent User, Chat, and Mail services. It supports secure authentication, text and image messaging, chat management, and asynchronous OTP email processing using RabbitMQ.

## 🚀 Live Demo

**[Open Chat App](https://chatapp-frontend-d159.onrender.com)**

## ✨ Features

- **Microservices Architecture:** Separate User, Chat, and Mail services with dedicated responsibilities.
- **Authentication:** JWT-based authentication and protected REST APIs.
- **OTP Verification:** Email-based OTP authentication.
- **Real-Time-Style Messaging Interface:** Send text and image messages through the chat interface.
- **Chat Management:** Create conversations and retrieve existing chats.
- **Message History:** Store and retrieve messages using MongoDB.
- **Asynchronous Processing:** RabbitMQ handles background OTP email processing between services.
- **Responsive UI:** Modern interface built with React and Tailwind CSS.

## 🏗️ Architecture

The application is divided into three independent backend services:

| Service | Responsibility |
|---|---|
| User Service | User authentication, OTP verification, profile management |
| Chat Service | Chat creation, message sending, and message retrieval |
| Mail Service | Consumes RabbitMQ messages and handles OTP email delivery |

### Communication Flow

1. The frontend communicates with the User and Chat services through REST APIs.
2. The User Service handles authentication and OTP verification.
3. RabbitMQ enables asynchronous communication between the User Service and Mail Service.
4. The Mail Service consumes queued messages and sends OTP emails.
5. The Chat Service manages conversations and messages with MongoDB.

## 🛠️ Tech Stack

**Frontend**
- React 19
- TypeScript
- Tailwind CSS
- Zustand
- React Router
- Axios
- Vite

**Backend**
- Node.js
- Express.js
- TypeScript
- MongoDB
- JWT Authentication
- RabbitMQ
- CloudAMQP
- Nodemailer

**Deployment**
- Render
- MongoDB Atlas
- CloudAMQP

## 📂 Project Structure

```text
chat-app-microservices/
│
├── frontend/
│
├── backend/
│   ├── user-service/
│   ├── chat-service/
│   └── mail-service/
│
└── README.md
```

## ⚙️ Getting Started

### Prerequisites

- Node.js and npm
- MongoDB database
- RabbitMQ instance or CloudAMQP account
- Gmail SMTP credentials for email delivery

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/bikashdalapati-09/chat-app-microservices.git

cd chat-app-microservices
```

**2. Install dependencies**

Navigate into each frontend and backend service directory and install dependencies:

```bash
npm install
```

**3. Configure environment variables**

Create `.env` files for the frontend and each backend service.

Configure the required values for:

- MongoDB connection
- JWT secret
- RabbitMQ connection URL
- Email/SMTP credentials
- Frontend service API URLs

**4. Run the services**

Start the frontend and each backend service using their respective development scripts:

```bash
npm run dev
```

Run the command from each service directory.

## 🔗 Project Links

- **Live Application:** https://chatapp-frontend-d159.onrender.com
- **GitHub Repository:** https://github.com/bikashdalapati-09/chat-app-microservices

## 👨‍💻 Author

**Bikash Dalapati**

- [GitHub](https://github.com/bikashdalapati-09)
- [LinkedIn](https://www.linkedin.com/in/bikashdalapati09/)
