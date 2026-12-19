# Mongoose, Async/Await & Express Controllers — Revision & Interview Notes

## 1. Mongoose Schema (`todoSchema`)

* **Keywords:** `mongoose.Schema`, blueprint, validation rules, `type`, `required`, `maxlength`, `default`, schema-less MongoDB.
* **What it is:** A data blueprint defining field names, data types, constraints, and defaults for documents in a collection.
* **Why it matters:** MongoDB itself does not enforce a strict structure at the database level; `mongoose.Schema` validates data in application code before writing to MongoDB.

```javascript
const todoSchema = new mongoose.Schema({
  title: { type: String, required: true, maxlength: 100 },
  subtitle: { type: String, maxlength: 100 },
  description: { type: String, required: true, maxlength: 1000 },
  createdAt: { type: Date, required: true, default: Date.now },
  updatedAt: { type: Date, required: true, default: Date.now }
});
```

---

## 2. Mongoose Model & The Layer Beneath It

* **Keywords:** `mongoose.model()`, Model layer, collection pluralization, lazy creation, Mongoose query builder, MongoDB Node.js driver, BSON.
* **What it is:** `mongoose.model("Todo", todoSchema)` compiles the schema into an executable model object bound to a MongoDB collection (lowercase + plural: `"Todo"` → `todos`).
* **How the layers work together:**
  1. **Controller:** Calls `await Todo.create(...)` with input data.
  2. **Model & Schema Layer:** Applies validation (`required`, `maxlength`) and evaluates defaults (`Date.now`).
  3. **Query & MongoDB Driver Layer:** Builds the database operation and serializes the document into **BSON** over the connection to MongoDB.
  4. **MongoDB Server:** Writes/reads the document in the collection (created lazily on first write if it doesn't exist yet).

---

## 3. `Date.now` vs. `Date.now()`

* **Keywords:** function reference vs. immediate invocation, module load/compile time, per-document execution.
* **Explanation:**
  * `default: Date.now` passes the **function reference**. Mongoose calls `Date.now()` fresh every time a new document is created.
  * `default: Date.now()` invokes the function **immediately when the module/schema file is loaded and compiled**, freezing that timestamp for documents created later.
* **Note on `updatedAt`:** A schema `default` runs on document creation, not automatically on subsequent updates (unless updated explicitly or handled via `{ timestamps: true }`).

---

## 4. `async` / `await` & Express Controllers

* **Keywords:** `async`, Promise, `await`, non-blocking Event Loop, `req.body`, `res.status().json()`, `try / catch`, variable shadowing.
* **Explanation:**
  * Marking a handler `async` makes it return a Promise and lets you use `await` on asynchronous database calls.
  * `await` pauses only that `async` function until the Promise settles, freeing the Node.js Event Loop to serve other requests in the meantime.
  * Data sent in a `POST` payload arrives in `req.body` (once JSON body middleware is active); `res` sends back HTTP status codes (`201`, `400`, `500`) and JSON responses.
  * Wrap in `try / catch` so validation or database errors are caught and returned cleanly instead of causing unhandled rejections.
  * **Gotcha:** Avoid naming a local result variable `res` inside `(req, res)`—it shadows the Express response object (`res.status` will fail).

---

## 5. Quick Interview Prep Questions

### Q1: What is the difference between a Mongoose Schema and a Mongoose Model?
* **Answer:** A **Schema** defines the structure, field types, validation rules, and defaults of documents. A **Model** (`mongoose.model()`) compiles that schema into a constructor/interface tied to a collection, providing methods like `create()`, `find()`, and `findByIdAndUpdate()` to interact with MongoDB.

### Q2: Why do we define a schema in Mongoose when MongoDB is a NoSQL (schema-less) database?
* **Answer:** MongoDB allows flexible documents without enforcing a rigid table schema on its own. Mongoose schemas give consistency, type checking, `required` checks, length limits, and default values before data hits the database.

### Q3: Why is `default: Date.now` preferred over `default: Date.now()` in a Mongoose schema?
* **Answer:** `Date.now` is a function reference that Mongoose executes each time a new document is created. `Date.now()` executes once when the module is loaded/compiled, producing a stale timestamp for later documents.

### Q4: How does `async/await` help in a Node.js/Express database controller?
* **Answer:** Database operations are asynchronous I/O. `await` pauses execution of the current `async` function until the query finishes, while letting Node.js handle other incoming requests without blocking the Event Loop.

### Q5: Why extract fields from `req.body` and wrap `Todo.create()` in `try/catch`?
* **Answer:** Client request payloads arrive in `req.body`, which the controller reads and passes to `Todo.create()`. `try/catch` catches validation errors (like missing required fields) or DB errors so the server can send an appropriate error status and JSON message instead of crashing or hanging.






```markdown
# Mongoose Schema & Validation Q&A (Todo App)

### Q1. What does a Mongoose schema do in a MongoDB app?
MongoDB itself does not enforce strict structure on documents. A **Mongoose schema** acts like a blueprint that defines:
- What fields a document should have (e.g., `title`, `priorityClass`, `priorityNumber`)
- What data types those fields use (e.g., `String`, `Number`, `Date`)
- Validation rules and default values before saving data

---

### Q2. Why use `enum` for `priorityClass`?
Use `enum` when a field only allows a **small, fixed set of choices**—like `"A"`, `"B"`, `"C"`, `"D"`, and `"E"` in *Eat That Frog!*. It prevents invalid strings like `"Z"` or `"high"` from slipping into your database.

---

### Q3. Should I use `enum: [1, 2, ..., 80]` if priority numbers go up to 80?
**No.** Writing an array of 80 numbers is messy and hard to maintain. For a numeric range, use **`min` and `max`** instead:

```javascript
priorityNumber: {
  type: Number,
  required: true,
  min: [1, "Priority number must be at least 1"],
  max: [80, "Priority number cannot exceed 80"],
  default: 1,
  validate: {
    validator: Number.isInteger,
    message: "Priority number must be a whole number"
  }
}

```

---

### Q4. Why add `Number.isInteger` in `validate`?

Mongoose's `Number` type allows decimals (like `2.5`). Adding `Number.isInteger` makes sure only whole numbers (`1`, `2`, `3`...) pass validation.

---

### Q5. Is `validate` an object, and can a field have multiple validators?

`validate` is flexible—it can be:

* A **single function** or **object** (`{ validator, message }`) for one rule
* An **array of objects** when you want **multiple rules** on the same field

```javascript
priorityNumber: {
  type: Number,
  required: [true, "Priority number is required"],
  validate: [
    {
      validator: Number.isInteger,
      message: "Priority number must be a whole number"
    },
    {
      validator: (val) => val >= 1 && val <= 80,
      message: "Priority number must be between 1 and 80"
    }
  ]
}

```

---

### Q6. Do all validators on a field have to pass?

**Yes.** Every validator on a field works like a logical **AND**. If even one rule fails, Mongoose rejects the save or update with a `ValidationError`.

---

### Q7. How do cross-field checks work if a rule depends on another field?

In a custom validator function (`validator(value)`), `this` points to the document being validated (on `.save()` / `.create()`). You can read another field on `this`—for example, only allowing `priorityNumber` up to `80` when `priorityClass` is `"A"`, or up to `20` for lower classes:

```javascript
priorityNumber: {
  type: Number,
  required: true,
  validate: {
    validator: function (value) {
      const limit = this.priorityClass === "A" ? 80 : 20;
      return Number.isInteger(value) && value >= 1 && value <= limit;
    },
    message: "Invalid priorityNumber for the selected priorityClass"
  }
}

```

*(Note: Use a regular `function`, not an arrow function, if you need `this` to refer to the document.)*

---

### Q8. What important gotchas should I watch out for?

* **Update queries skip validation by default:** `findByIdAndUpdate` and `updateOne` do not run schema validators unless you pass `{ runValidators: true }`.
* **`default` only runs on creation:** A `default` value is set when creating a new document, not automatically when updating an existing one.
* **Pass `Date.now`, not `Date.now()`:** Passing `Date.now` runs per new document; calling `Date.now()` runs once when the file first loads.
* **Duplicates aren't blocked by validation alone:** If you don't want two `"A-1"` tasks, add a unique compound index:
```javascript
todoSchema.index({ priorityClass: 1, priorityNumber: 1 }, { unique: true });

```


* **Reordering ranks needs controller/service logic:** Changing a task's number doesn't automatically shift other tasks' numbers in MongoDB—your code has to update neighboring priorities if you want automatic shifting.

```

<FollowUp label="Want me to turn this into a starter controller with runValidators?" query="Show a clean Express controller for creating and updating Todos with runValidators enabled and proper error handling."/>

```
---

## 6. Casting vs. Validation — Why My Validator "Didn't Work"

* **Keywords:** `CastError`, `ValidationError`, cast layer, validation layer, SchemaType, `err.name`, `err.path`, `err.kind`.

### The bug I hit

Sent `{"prioritynumber": "a"}` and got:

```
Todo validation failed: prioritynumber: Cast to Number failed for value "a" (type string)
```

I expected my own message — `"Priority number must be a whole number MAN"` — because `validate` was right there in the schema. It never ran.

### Why — Mongoose has two separate stages

```
req.body  →  [1] CAST to declared type  →  [2] VALIDATORS  →  save to MongoDB
                      ↓ fail                    ↓ fail
                   CastError                ValidationError
```

**Casting always runs first, and it is not optional.** `min`, `max`, `required` and `validate` are stage 2, so a value that dies in stage 1 never reaches them.

**The reason it must be this order:** `min: 1` asks "is this number ≥ 1?". Given `"a"` there is no number yet — `Number.isInteger("a")` is meaningless. Mongoose has to convert before it can compare, and if conversion fails there is nothing left to validate.

### Schema key order is irrelevant

```javascript
prioritynumber: { type: Number, required: true, min: 1, validate: {...} }
```

That object is **configuration read once at startup**, not a top-to-bottom script. Writing `min` above `type` changes nothing. The pipeline order lives inside Mongoose and is the same for every field.

### Which input dies where

| Input | Stage reached | `err.name` | Message source |
|---|---|---|---|
| `"a"` | cast fails | `CastError` | Mongoose |
| `"5"` | cast ok (→ `5`), passes | — | saves fine |
| `0` | cast ok, `min` fails | `ValidationError` | my message |
| `1.5` | cast ok, `validate` fails | `ValidationError` | my message |
| missing | `required` fails | `ValidationError` | Mongoose |

Note `"5"` **succeeds** — Mongoose casts numeric strings. Only non-numeric strings, `{}`, `[]` etc. blow up.

### Handling both in the controller

```javascript
catch (err) {
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: `${err.path} must be a valid ${err.kind}`   // path = field, kind = expected type
    });
  }
  if (err.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      errors: Object.values(err.errors).map(e => e.message)  // my own messages
    });
  }
  return res.status(500).json({ success: false, message: "Something went wrong" });
}
```

Both are the client's fault → **400**, never 500.

### Interview answers

* **Q: Difference between `CastError` and `ValidationError`?**
  `CastError` = wrong *type*, thrown while converting input to the SchemaType, before any validator. `ValidationError` = right type but breaks a *rule* (`required`, `min`, `max`, `enum`, custom `validate`). A `ValidationError` can also *wrap* a `CastError` on `save()`, which is why the message above said "validation failed" but the text was "Cast to Number failed".

* **Q: Why didn't your custom validator run?**
  Validators only receive values that already cast successfully. Casting is stage 1 and it aborted.

* **Q: How do you control casting?**
  A custom setter/`SchemaType.cast()`, or `mongoose.Number.cast(false)` to make numeric strings fail too. Strict typing is a cast-layer decision, not a validator one.

* **Q: Do validators run on updates?**
  **No** — `findByIdAndUpdate` skips them by default (it talks to the driver, not a document). Pass `{ runValidators: true, new: true }`. Casting *does* still happen on updates.

### Loose end spotted while writing this

My schema field is **`prioritynumber`** (all lowercase) but the suggested index in section 5 uses **`priorityNumber`** (camelCase). Mongoose would index a field that does not exist. Pick one spelling — `priorityNumber` is the convention — and change it in the schema, the index, and the controller together.
