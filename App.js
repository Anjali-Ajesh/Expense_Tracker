import React, { useState, useEffect, useMemo } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

// Firebase Imports
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged, signInWithCustomToken } from 'firebase/auth';
import { getFirestore, collection, addDoc, onSnapshot, deleteDoc, doc, serverTimestamp, query, orderBy } from 'firebase/firestore';

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend);

// --- Firebase Configuration ---
// In a real app, these would be in a .env file.
// For this environment, they are provided globally.
const firebaseConfig = typeof __firebase_config !== 'undefined' 
    ? JSON.parse(__firebase_config) 
    : {
        apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
        authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
        projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
        storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
        messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
        appId: process.env.REACT_APP_FIREBASE_APP_ID,
      };

const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-expense-tracker';

// --- Main App Component ---
export default function App() {
    // Firebase state
    const [db, setDb] = useState(null);
    const [auth, setAuth] = useState(null);
    const [userId, setUserId] = useState(null);

    // App state
    const [expenses, setExpenses] = useState([]);
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('Food');
    const [loading, setLoading] = useState(true);

    const expenseCategories = ['Food', 'Transport', 'Bills', 'Entertainment', 'Other'];

    // --- Firebase Initialization and Auth Handling ---
    useEffect(() => {
        try {
            const app = initializeApp(firebaseConfig);
            const firestore = getFirestore(app);
            const authInstance = getAuth(app);
            setDb(firestore);
            setAuth(authInstance);

            const unsubscribe = onAuthStateChanged(authInstance, async (user) => {
                if (user) {
                    setUserId(user.uid);
                } else {
                    try {
                        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
                            await signInWithCustomToken(authInstance, __initial_auth_token);
                        } else {
                            await signInAnonymously(authInstance);
                        }
                    } catch (error) {
                        console.error("Error signing in:", error);
                    }
                }
            });
            return () => unsubscribe();
        } catch (error) {
            console.error("Firebase initialization error:", error);
        }
    }, []);

    // --- Firestore Data Fetching ---
    useEffect(() => {
        if (db && userId) {
            setLoading(true);
            const expensesColRef = collection(db, `artifacts/${appId}/users/${userId}/expenses`);
            const expensesQuery = query(expensesColRef, orderBy('createdAt', 'desc'));
            
            const unsubscribe = onSnapshot(expensesQuery, (snapshot) => {
                const expensesData = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                setExpenses(expensesData);
                setLoading(false);
            }, (error) => {
                console.error("Error fetching expenses:", error);
                setLoading(false);
            });

            return () => unsubscribe(); // Cleanup listener on unmount
        }
    }, [db, userId]);


    // --- CRUD Operations ---
    const handleAddExpense = async (e) => {
        e.preventDefault();
        if (!description || !amount || !db || !userId) return;

        try {
            const expensesColRef = collection(db, `artifacts/${appId}/users/${userId}/expenses`);
            await addDoc(expensesColRef, {
                description,
                amount: parseFloat(amount),
                category,
                createdAt: serverTimestamp()
            });
            setDescription('');
            setAmount('');
            setCategory('Food');
        } catch (error) {
            console.error("Error adding expense:", error);
        }
    };

    const handleDeleteExpense = async (id) => {
        if (!db || !userId) return;
        try {
            const expenseDocRef = doc(db, `artifacts/${appId}/users/${userId}/expenses`, id);
            await deleteDoc(expenseDocRef);
        } catch (error) {
            console.error("Error deleting expense:", error);
        }
    };

    // --- Data Processing for Chart ---
    const chartData = useMemo(() => {
        const dataByCat = expenses.reduce((acc, expense) => {
            acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
            return acc;
        }, {});

        return {
            labels: Object.keys(dataByCat),
            datasets: [{
                data: Object.values(dataByCat),
                backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'],
                hoverBackgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF']
            }]
        };
    }, [expenses]);

    const totalExpenses = useMemo(() => {
        return expenses.reduce((total, expense) => total + expense.amount, 0).toFixed(2);
    }, [expenses]);

    return (
        <div className="bg-gray-900 min-h-screen text-white font-sans p-4 sm:p-8">
            <div className="max-w-4xl mx-auto">
                <header className="text-center mb-10">
                    <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
                        Expense Tracker
                    </h1>
                    <p className="text-gray-400 mt-2">Monitor your spending with ease.</p>
                </header>

                <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Left Column: Form and Chart */}
                    <div className="bg-gray-800 p-6 rounded-2xl shadow-lg">
                        <h2 className="text-2xl font-semibold mb-4">Add New Expense</h2>
                        <form onSubmit={handleAddExpense} className="space-y-4">
                            <input
                                type="text"
                                placeholder="Description"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="w-full p-3 bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                required
                            />
                            <input
                                type="number"
                                placeholder="Amount"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                className="w-full p-3 bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                required
                            />
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full p-3 bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                            >
                                {expenseCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                            </select>
                            <button type="submit" className="w-full p-3 bg-purple-600 rounded-lg font-semibold hover:bg-purple-700 transition-colors">
                                Add Expense
                            </button>
                        </form>
                        
                        <div className="mt-8">
                            <h3 className="text-xl font-semibold mb-4 text-center">Spending by Category</h3>
                            {expenses.length > 0 ? (
                                <div className="w-full max-w-xs mx-auto">
                                    <Doughnut data={chartData} />
                                </div>
                            ) : (
                                <p className="text-center text-gray-500">No data for chart yet.</p>
                            )}
                        </div>
                    </div>

                    {/* Right Column: Expense List */}
                    <div className="bg-gray-800 p-6 rounded-2xl shadow-lg">
                        <h2 className="text-2xl font-semibold mb-4">Expense History</h2>
                        <div className="mb-4 text-center">
                            <p className="text-gray-400">Total Expenses</p>
                            <p className="text-3xl font-bold text-purple-400">₹{totalExpenses}</p>
                        </div>
                        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
                            {loading ? (
                                <p className="text-center text-gray-400">Loading...</p>
                            ) : expenses.length > 0 ? (
                                expenses.map(expense => (
                                    <div key={expense.id} className="flex justify-between items-center bg-gray-700 p-3 rounded-lg">
                                        <div>
                                            <p className="font-semibold capitalize">{expense.description}</p>
                                            <p className="text-sm text-gray-400">{expense.category}</p>
                                        </div>
                                        <div className="flex items-center gap-4">
                                          <p className="font-bold text-lg">₹{expense.amount.toFixed(2)}</p>
                                          <button onClick={() => handleDeleteExpense(expense.id)} className="text-red-500 hover:text-red-400">
                                              &times;
                                          </button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-center text-gray-500">No expenses recorded yet.</p>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
