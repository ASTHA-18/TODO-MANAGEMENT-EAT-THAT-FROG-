```markdown
# JavaScript Prerequisites & Destructuring Notes

## Can I Move to Backend (Express) Without Learning JavaScript?

**No.** Jumping directly into backend frameworks like **Express.js** without a solid grasp of core JavaScript will make debugging and understanding asynchronous code very difficult. Before starting Express, revise these essential JavaScript concepts:

* **Basic JS Syntax:** Variables (`let`, `const`), loops, conditionals, and data types.
* **Arrow Functions:** Concise function syntax (`() => {}`) and lexical `this` binding, heavily used in Express route handlers and middleware.
* **Callbacks:** Functions passed as arguments to other functions (foundational for understanding middleware and older Node.js APIs).
* **Promises & `async`/`await`:** Handling asynchronous operations cleanly (such as database queries and API calls).
* **ES Modules (`import`/`export`) & CommonJS (`require`/`module.exports`):** Organizing and sharing code across multiple backend files.
* **Objects & Destructuring:** Extracting data cleanly from incoming request objects (like `req.body`, `req.params`, and `req.query`).

---

## Array Destructuring

Array destructuring allows you to unpack values from an array and assign them to distinct variables in a single line. 

* **Non-Mutating:** The original array remains completely unchanged; values are simply copied into the new variables.
* **Positional Matching:** Values are assigned strictly based on their index/position in the array.

### Basic Example

```javascript
let names = ["Siddharth", "Asim", "Shehnaaz", "Mahira", "Paras"];

// Extracts the 0th and 1st elements
let [winner, runnerUp] = names;

console.log(winner, runnerUp); 
// Output: "Siddharth" "Asim"

```

### Using the Rest Operator (`...`)

If you want to capture the remaining elements into a separate array, use the rest operator (`...`). Note that the rest element must always be the last variable in the destructuring pattern.

```javascript
let [winner, runnerUp, ...otherNames] = names;

console.log(winner);     // "Siddharth"
console.log(runnerUp);   // "Asim"
console.log(otherNames); // ["Shehnaaz", "Mahira", "Paras"]

```

---

## Object Destructuring

Object destructuring unpacks properties from an object into standalone variables. Unlike arrays, matching is based on **property key names** rather than position.

### 1. Basic Extraction

The variable names must match the exact key names inside the object. If a key does not exist in the object, the variable evaluates to `undefined`.

```javascript
const student = {
  username: "arjun_dev",
  password: "password123",
  age: 21
};

let { username, password } = student;

console.log(username); // "arjun_dev"
console.log(password); // "password123"

```

### 2. Renaming Variables (Aliasing)

If you do not want to use the object's original key names in your code, you can assign them to new variable names using a colon (`:`).

* **Syntax:** `{ originalKey: newVariableName }`

```javascript
let { username: user, password: secret } = student;

console.log(user);     // "arjun_dev"
console.log(secret);   // "password123"
// Note: 'username' and 'password' are not defined as variables here; only 'user' and 'secret' exist.

```

### 3. Setting Default Values

If a property might be missing (`undefined`) from the object, you can assign a fallback default value using `=`. *(Note: Use `=` for default values, not `:`)*

```javascript
// 'city' does not exist in the 'student' object, so it falls back to "Mumbai"
let { username: user, password: secret, city = "Mumbai" } = student;

console.log(city); // "Mumbai"

```

### 4. Renaming AND Setting a Default Value Together

You can combine both features—renaming a key while also giving it a fallback default value if it is missing from the object.

* **Syntax:** `{ originalKey: newVariableName = defaultValue }`

```javascript
// Looks for 'city', renames the variable to 'place', and defaults to "Mumbai" if missing
let { username: user, password: secret, city: place = "Mumbai" } = student;

console.log(place); // "Mumbai"

```

```

```

# JavaScript Call Stack Notes

## What Goes Inside the Call Stack During a Function Call?

When a function is called (like `demo()`), JavaScript creates a **stack frame** (execution context) and pushes it onto the top of the call stack. 

Inside that stack frame, the following information is stored:

1. **Function Reference:** The name and identity of the function being executed (e.g., `demo()` or `hello()`).
2. **Arguments & Local Variables:** Any parameters passed into the function and variables declared locally inside it.
3. **Execution Context / Return Address:** A pointer or reference tracking **where** execution should return in the code once this function finishes running (so JS knows where to jump back after it hits the end or a `return` statement).

---

## How It Works (LIFO Example)

Taking your example:

```javascript
function hello() {
    console.log("Inside hello");
}

function demo() {
    hello();
}

demo();


#