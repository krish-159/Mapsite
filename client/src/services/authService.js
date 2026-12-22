// ============================================================
// authService.js — Authentication Helper Functions
//
// WHAT THIS FILE DOES:
// Since we have no backend, we simulate authentication using
// the browser's localStorage. All users are stored as a JSON
// array in localStorage["mapsite_users"].
//
// This is a common technique in frontend-only projects.
// For a real app, this would talk to a server/database.
// ============================================================

// The "keys" we use to store data in localStorage
const USERS_KEY = "mapsite_users";           // Array of all registered users
const SESSION_KEY = "mapsite_current_user";  // The currently logged-in user

// ============================================================
// INITIALIZATION: Seed the Agency Manager Account
// The user requested that only ONE specific manager can exist
// ============================================================
function seedDefaultManager() {
  const data = localStorage.getItem(USERS_KEY);
  const users = data ? JSON.parse(data) : [];
  
  if (!users.some(u => u.role === "manager")) {
    users.push({
      id: "manager-001",
      name: "Nitin Patel",
      email: "Nitinpatel.myname10@gmail.com",
      password: "Patel$np000",
      role: "manager",
      createdAt: new Date().toISOString(),
      websiteData: null,
      businessName: null,
    });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
}
// Run this immediately when the module loads
seedDefaultManager();

// ============================================================
// doesManagerExist: Check if a manager account is already registered
// ============================================================
export function doesManagerExist() {
  const data = localStorage.getItem(USERS_KEY);
  const users = data ? JSON.parse(data) : [];
  return users.some((u) => u.role === "manager");
}

// ============================================================
// signUp: Register a new user
// Input: { name, email, password, role }
// Output: { success: true/false, message: string, user: object }
// ============================================================
export function signUp(name, email, password, role) {
  // Get the existing list of users from localStorage
  const users = getAllUsers();

  // Check if someone already registered with this email
  const existingUser = users.find((u) => u.email === email);
  if (existingUser) {
    return { success: false, message: "This email is already registered. Please log in." };
  }

  // Create the new user object
  const newUser = {
    id: Date.now().toString(), // Unique ID using current timestamp
    name,
    email,
    password,                  // In a real app we'd hash this! For demo it's fine.
    role,                      // "manager" or "owner"
    createdAt: new Date().toISOString(),
    websiteData: null,         // Will be filled when they generate a website
    businessName: null,        // Will be filled when website is generated
  };

  // Add the new user to the array and save back to localStorage
  users.push(newUser);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  // Start a session for this user (log them in automatically after signup)
  startSession(newUser);

  return { success: true, user: newUser };
}

// ============================================================
// logIn: Authenticate an existing user
// Input: email string, password string
// Output: { success: true/false, message: string, user: object }
// ============================================================
export function logIn(email, password) {
  const users = getAllUsers();

  // Try to find a user that matches both email AND password
  const user = users.find((u) => u.email === email && u.password === password);

  if (!user) {
    return { success: false, message: "Incorrect email or password. Please try again." };
  }

  // Valid credentials: start a session
  startSession(user);
  return { success: true, user };
}

// ============================================================
// logOut: End the current user's session
// ============================================================
export function logOut() {
  localStorage.removeItem(SESSION_KEY);
}

// ============================================================
// getCurrentUser: Get the currently logged-in user
// Returns: user object, or null if not logged in
// ============================================================
export function getCurrentUser() {
  const sessionData = localStorage.getItem(SESSION_KEY);
  if (!sessionData) return null;
  return JSON.parse(sessionData);
}

// ============================================================
// getAllUsers: Get all registered users
// Returns: array of user objects
// ============================================================
export function getAllUsers() {
  const data = localStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : [];
}

// ============================================================
// saveUserWebsite: Save the generated website data for a user
// This is how the Manager Dashboard knows what websites were built
// ============================================================
export function saveUserWebsite(userId, websiteData, apifyData, template) {
  const users = getAllUsers();
  
  // Find this user in the array and update their data
  const updatedUsers = users.map((u) => {
    if (u.id === userId) {
      return {
        ...u,
        websiteData: websiteData,          // The Gemini-generated content
        apifyData: apifyData,              // The raw Apify business data
        businessName: apifyData?.title || websiteData?.businessName,
        // Which template document the website was built with, so the
        // manager dashboard can show it and a re-open can reuse it.
        templateId: template?.id || null,
        templateName: template?.name || null,
        websiteGeneratedAt: new Date().toISOString(),
      };
    }
    return u;
  });

  // Save the updated array back to localStorage
  localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));

  // Also update the current session so Navbar reflects new data
  const updatedUser = updatedUsers.find((u) => u.id === userId);
  if (updatedUser) {
    startSession(updatedUser);
  }
}

// ============================================================
// PRIVATE HELPER: startSession
// Saves user info to localStorage to "remember" who is logged in
// ============================================================
function startSession(user) {
  // We don't store the password in the session for security
  const sessionUser = { ...user, password: undefined };
  localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
}
