# Expense_Tracker
This is a full-stack Expense Tracker application designed to help users monitor their monthly spending. Built with React and Firebase, it allows users to add expenses with categories, view them in a real-time list, and delete them.
# React Expense Tracker with Firebase

A modern, full-stack expense tracker application built to provide a seamless experience for monitoring personal finances. This app uses React for a dynamic frontend, Firebase for real-time database and backend services, and Chart.js for beautiful data visualizations.

## Features

-   **Add & Delete Expenses:** Easily add new expenses with a description, amount, and category. Remove them with a single click.
-   **Expense Categorization:** Assign categories like "Food," "Transport," "Bills," or "Entertainment" to each expense.
-   **Real-time Data Sync:** Powered by Google Firestore, all your expense data is saved and synced in real-time across all your sessions.
-   **Interactive Chart:** A dynamic doughnut chart visualizes your spending habits, showing the proportion of each category.
-   **Secure User Data:** Each user's data is stored securely and privately using Firebase's authentication and security rules.
-   **Responsive Design:** The interface is fully responsive and works beautifully on desktop and mobile devices.

## Technology Stack

-   **Frontend:** React, Tailwind CSS
-   **Backend & Database:** Firebase (Firestore)
-   **Charting:** Chart.js with `react-chartjs-2`

## Project Setup

To run this project locally, you will need Node.js and npm installed.

1.  **Clone the Repository:**
    ```bash
    git clone [https://github.com/your-username/react-expense-tracker.git](https://github.com/your-username/react-expense-tracker.git)
    cd react-expense-tracker
    ```

2.  **Install Dependencies:**
    ```bash
    npm install
    ```
    This will install React, Tailwind CSS, Firebase, Chart.js, and other necessary packages.

3.  **Set Up Firebase:**
    * Create a new project on the [Firebase Console](https://console.firebase.google.com/).
    * Create a new **Web App** within your Firebase project.
    * Copy the `firebaseConfig` object provided.
    * Enable **Firestore Database** in your project.

4.  **Environment Variables:**
    * Create a `.env.local` file in the root of your project.
    * Add your Firebase configuration to this file:
        ```
        REACT_APP_FIREBASE_API_KEY="your-api-key"
        REACT_APP_FIREBASE_AUTH_DOMAIN="your-auth-domain"
        REACT_APP_FIREBASE_PROJECT_ID="your-project-id"
        REACT_APP_FIREBASE_STORAGE_BUCKET="your-storage-bucket"
        REACT_APP_FIREBASE_MESSAGING_SENDER_ID="your-sender-id"
        REACT_APP_FIREBASE_APP_ID="your-app-id"
        ```

5.  **Run the Application:**
    ```bash
    npm start
    ```
    This will start the development server, and you can view the app at `http://localhost:3000`.

