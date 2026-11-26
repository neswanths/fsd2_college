const accountKey = "formaLocalAccounts";
const courseKey = "formaLocalCourses";
const defaultCourses = [
  { title: "HTML Fundamentals", slug: "html-fundamentals", description: "Learn HTML elements, headings, links, images, forms, and semantic page structure.", category: "Web Development", level: "Beginner", duration: "4 hours", resources: [{ title: "MDN HTML Guide", type: "documentation", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content", description: "Learn how to structure web pages with HTML." }, { title: "HTML Practice", type: "practice", url: "https://www.w3schools.com/html/", description: "Study examples and practise HTML." }] },
  { title: "Python Programming Basics", slug: "python-programming-basics", description: "Start with variables, data types, conditions, loops, lists, functions, and problem solving.", category: "Programming", level: "Beginner", duration: "8 hours", resources: [{ title: "Official Python Tutorial", type: "documentation", url: "https://docs.python.org/3/tutorial/", description: "Read the official Python language tutorial." }, { title: "Python Exercises", type: "practice", url: "https://www.w3schools.com/python/", description: "Learn Python with examples and exercises." }] },
  { title: "Data Structures and Algorithms", slug: "data-structures-algorithms", description: "Understand arrays, searching, sorting, linked lists, recursion, and algorithm complexity.", category: "Computer Science", level: "Beginner", duration: "12 hours", resources: [{ title: "GeeksforGeeks DSA Tutorial", type: "article", url: "https://www.geeksforgeeks.org/dsa/dsa-tutorial-learn-data-structures-and-algorithms/", description: "Study common data structures and algorithms." }, { title: "VisuAlgo", type: "other", url: "https://visualgo.net/en", description: "Explore visual demonstrations of algorithms." }] },
];
function read(key, fallback) { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; } catch { return fallback; } }
function courses() { const current = read(courseKey, null); if (current) return current; localStorage.setItem(courseKey, JSON.stringify(defaultCourses)); return defaultCourses; }
function getUser() { const id = localStorage.getItem("formaUserId"); return id ? read(accountKey, []).find((item) => item.id === id) : null; }
function result(data, status = 200) { return { ok: status >= 200 && status < 300, status, json: async () => data }; }
export async function apiRequest(endpoint, options = {}) {
  const method = (options.method || "GET").toUpperCase();
  const body = options.body ? JSON.parse(options.body) : {};
  let data;
  let status = 200;
  if (endpoint === "/auth/register" && method === "POST") {
    const accounts = read(accountKey, []);
    const email = body.email.trim().toLowerCase();
    if (accounts.some((account) => account.email === email)) { data = { success: false, message: "An account with this email already exists." }; status = 409; }
    else {
      const user = { id: crypto.randomUUID(), name: body.name.trim(), email, password: body.password, role: "student" };
      accounts.push(user); localStorage.setItem(accountKey, JSON.stringify(accounts)); localStorage.setItem("formaUserId", user.id);
      data = { success: true, message: "Account created and signed in successfully.", token: user.id, user: { id: user.id, name: user.name, email, role: user.role } }; status = 201;
    }
  } else if (endpoint === "/auth/login" && method === "POST") {
    const user = read(accountKey, []).find((account) => account.email === body.email.trim().toLowerCase() && account.password === body.password);
    if (!user) { data = { success: false, message: "Invalid email or password. Accounts are stored in this browser." }; status = 401; }
    else { localStorage.setItem("formaUserId", user.id); data = { success: true, message: "Login successful.", token: user.id, user: { id: user.id, name: user.name, email: user.email, role: user.role } }; }
  } else if (endpoint === "/auth/me") {
    const user = getUser();
    if (!user) { data = { success: false, message: "Please log in again." }; status = 401; }
    else data = { success: true, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
  } else if (endpoint === "/courses" && method === "GET") {
    const list = courses().filter((course) => course.published !== false); data = { success: true, count: list.length, courses: list };
  } else if (endpoint.startsWith("/courses/") && method === "GET") {
    const course = courses().find((item) => item.slug === endpoint.split("/").pop());
    data = course ? { success: true, course } : { success: false, message: "Course not found." }; status = course ? 200 : 404;
  } else { data = { success: false, message: "This feature is unavailable in the local prototype." }; status = 404; }
  if (status < 200 || status >= 300) throw new Error(data.message || "Something went wrong.");
  return data;
}
