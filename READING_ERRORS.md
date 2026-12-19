# How to Read Errors (Node / Express)

> Learnt: 25 Nov 2026. Context: debugging my TODO API.

---

## 1. The 4 error classes — read the first word

The first word of an error tells you *which kind* of problem it is, before you read anything else.

| Class | Simple meaning | Where to look |
|---|---|---|
| `SyntaxError` | Brackets don't match. **Nothing ran at all.** | Count `{ }` and `( )` |
| `ReferenceError` | The name **does not exist** anywhere | Is it declared? Is it inside a comment? |
| `TypeError` | The name exists, but the **value is wrong kind** | What did this actually get assigned? |
| `Error: Cannot find module` | **The file is missing** | File name, folder, capital letters |
| `RangeError` | Right type, impossible value | Infinite recursion, bad array length |

**Rule:**
- `ReferenceError` → go look for the **declaration**. Never inspect values; there is nothing to inspect.
- `TypeError` → go look at the **value**.

---

## 2. The 4-step reading method

**Step 1. Read the first line only.** It says what went wrong. Everything below is extra.

**Step 2. Find your own file.** Skip these:
- any line with `node:internal` → Node's own code
- any line with `node_modules` → a library's code

The first line left with `C:\Users\Admin\Desktop\TODO\` is **mine**. That is the bug site.

**Step 3. If two of my files appear, fix the TOP one.**

```
at ... config\db.js:11      <- top = the broken file
at ... server.js:20         <- this only CALLED it. Innocent.
```

**Step 4. Verify with my eyes before changing code.** If it says `todos` is missing, open the folder and look. One `ls` saves 30 minutes. Never guess-and-edit.

---

## 3. The caret block at the top

```
C:\Users\Admin\Desktop\TODO\routes\todo.js:2
const router=express.router();
                     ^
```

- Caret block shows **my file** → that IS the bug site, done.
- Caret block shows `node:internal/modules/cjs/loader ... throw err;` → that is Node's own throw statement, useless. Keep reading down.

The `^` underlines the exact token it could not use. Column number matters.

---

## 4. Two messages that look alike but mean opposite things

```
TypeError: express.router is not a function
   -> `express` is FINE. `.router` is the problem.

TypeError: Cannot read properties of undefined (reading 'router')
   -> `express` ITSELF is undefined. My require is the problem.
```

**Read left to right and find the last thing that was definitely okay.**

### "X is not a function" decoded

It means: the property lookup **worked**, and the value it returned is **not callable**. 9 times out of 10 the value is `undefined`.

So the real question is never "why isn't it a function?" — it is **"why is that property undefined?"**

---

## 5. Silent failures — the dangerous family

### Destructuring never throws

```js
const {createTodos} = require("../controllers/Createtodo.js");  // typo
```

If `createTodos` does not exist, **Node does NOT complain.** I get `undefined` in a real variable and the code keeps running.

The crash comes later, somewhere else:

```
TypeError: argument handler must be a function
```

That error names `router.post`, not my import. **Error location != bug location.**

**Rule: when an error says "I got undefined", do not debug where the undefined was USED. Walk back to where it was PRODUCED** — usually a destructure or a property access that missed.

### Shadowing — same name twice

```js
exports.createTodo = async (req, res) => {   // res = the reply to the user
  try {
    const res = await Todo.create({...});    // res = the DB document  <-- SHADOW
    res.status(200).json({...})              // breaks: a document has no .status
```

`const` inside `try` is block-scoped, so inside `catch` the real `res` is back. Result:

```
CAUGHT BY CATCH -> res.status is not a function
REPLY SENT -> 500 { success: false, message: 'res.status is not a function' }
```

**No crash. No `app crashed`. Server stays alive and lies to me.** Only visible in the Postman reply body.

---

## 6. ReferenceError checklist — 5 causes in order

1. **Spelled differently** where declared vs used (`dbConnect` vs `dbconnect`)
2. **Commented out** <- the one that got me
3. **Different scope** — declared inside a `{}` block, used outside
4. **Used before its `const`/`let`** — but this gives different wording: `Cannot access 'x' before initialization` (temporal dead zone)
5. **Never required/imported** at all

**Fastest tell for #2: look at the syntax highlighting colour.** A declaration rendered in comment-grey is not code. Check colour before reading words.

---

## 7. Why a commented-out declaration gave ReferenceError, not SyntaxError

My bug was:

```js
//...install dotevnv libraryconst dbconnect = ()=>{
```

Missing newline. The comment ate **both** the name *and* the opening `{`. So the braces still balanced and the file was **valid JavaScript** — just not my program.

```js
// what actually ran:
mongoose.connect(process.env.DATABASE_URL).then(...).catch(...)   // bare top-level code
module.exports = dbconnect;                                        // ReferenceError here
```

Two side effects:
1. The connection fired the moment `require()` ran, instead of when `dbconnect()` was called
2. Nothing to export

**If only the name had been eaten and the `{` left behind, I would have got a `SyntaxError` at the end of the file instead** — a much more confusing error.

**Rule: `SyntaxError` = braces don't balance. `ReferenceError` on a line where I can SEE the declaration = something is hiding that declaration.**

---

## 8. Load-time vs runtime — decides where to look

| | Load-time | Runtime |
|---|---|---|
| When | While Node reads my files, at startup | Only when a request arrives |
| Shows | `[nodemon] app crashed` immediately | After I hit the route, or only in the reply |
| Suspects | top-level code, requires, module loading | route handlers, DB queries, controller logic |

`[nodemon] app crashed - waiting for file changes` with **no request involved** = load-time. My route handlers and DB logic are ruled out.

---

## 9. Handled errors look completely different

When I catch my own error:

```js
.catch((err)=>{
    console.log("error aagyaa ouyeee:", err);
    process.exit(1);
});
```

Then on failure I get **no error class, no caret, no stack**:

```
error aagyaa ouyeee: MongooseServerSelectionError: connect ECONNREFUSED ...
[nodemon] app crashed - waiting for file changes before starting...
```

**Rule: `app crashed` with NO stack trace above it = someone caught the error and exited.** Read the lines just above the crash notice, including my own wording.

**My own log strings are the most reliable landmarks in a log** — `error aagyaa ouyeee` exists nowhere in Node or Mongoose.

Better: log `err.message` at minimum. With `MongooseServerSelectionError` the message carries the real reason (bad host, wrong password, IP not allowlisted); the rest of the object is noise.

---

## 10. The 5 errors I actually hit

| # | Error | Root cause | Layer |
|---|---|---|---|
| 1 | `Error: Cannot find module './routes/todos'` | file was `todo.js`, I wrote `todos` | file resolution |
| 2 | `TypeError: express.router is not a function` | real export is `express.Router` (capital R) | execution, wrong value |
| 3 | `ReferenceError: dbconnect is not defined` | declaration swallowed by a comment (no newline) | execution, missing name |
| 4 | `SyntaxError: Unexpected token 'catch'` | `}` closing `try` sits at the bottom of the file instead of before `catch`. **Brace count was correct — one was misplaced.** | syntax |
| 5 | *predicted* buffering timeout | `listen` before `connect`, `dbconnect` returns nothing | runtime, async ordering |

**My pattern: every single one was names, cases, or brackets — never a concept I misunderstood.** Ideas ahead of typing accuracy. So: check structure and spelling FIRST.

### The `./` tell

```
'./routes/todos'   <- leading ./  = a file I wrote   -> my typo
'express'          <- no ./       = a package        -> npm install problem
```

One character sorts the diagnosis.

### Case sensitivity time bomb

`Createtodo.js` matches on Windows **even if typed wrong**, because Windows filesystems are case-insensitive. On Linux/Docker the same code gives instant `MODULE_NOT_FOUND`. **Match case religiously now.**

---

## 11. Message -> meaning cheat sheet

| Symptom | Read it as |
|---|---|
| `MODULE_NOT_FOUND` + `./path` | File / path / case wrong |
| `X is not a function` | `X` is `undefined` — ask *why* |
| `Cannot read properties of undefined (reading 'y')` | `X` itself is undefined, not `.y` |
| `argument handler must be a function` | A destructure or export name missed, upstream |
| `Converting circular structure to JSON` | I put the Express `res` object inside my JSON |
| `Operation 'x.insertOne()' buffering timed out after 10000ms` | **"I was never connected."** Connection-ordering bug, reported 10s later, in a different file from the fault |
| No error, wrong behaviour | Shadowing, or a `catch` eating the truth |

---

## 12. How to practise errors on purpose

**One mistake per file.** Break 3 things together and I only see the first error.

```
node 1-notafunction.js
```

**Never practise on the real project.** Either:
- a separate practice folder, or
- `cp -r "C:/Users/Admin/Desktop/TODO" "C:/Users/Admin/Desktop/TODO-practice"`

### Check brackets without running anything

```
node --check config/db.js
```

Silent = brackets fine. Safe — does not start the server or touch the database.

### My practice set (what each file breaks)

| File | Mistake | Error produced |
|---|---|---|
| 1 | small `s` in `sayhi` | `TypeError: ... is not a function` |
| 2 | `data.profile` does not exist | `TypeError: Cannot read properties of undefined` |
| 3 | function inside a comment | `ReferenceError: greet is not defined` |
| 4 | missing `}` | `SyntaxError: Unexpected end of input` |
| 5 | wrong file name | `Error: Cannot find module` |
| 6 | `express.router` small r | my error #2 |
| 7 | wrong name in `{ }` import | `TypeError: argument handler must be a function` |
| 8 | `res` used twice | **no crash at all** |

File 7 lesson: its stack top was inside `node_modules\router\lib\route.js` — **my file was the 3rd line down.** Don't stop at the top line.

---

## 13. Production error handling (not for learning, but know it)

**1. Never send the real error to the user**

```js
res.status(500).json({ message: err.message });   // BAD
```

`err.message` can leak DB name, table names, part of the connection string.

```js
res.status(500).json({ success:false, message:"Something went wrong" });  // user
logger.error({ err, path: req.originalUrl });                             // my log
```

**2. `console.log` is not a logger.** Production uses **Pino** or **Winston** — JSON output, searchable, with a request id.

**3. `process.exit(1)` only during startup.** If the DB is dead at boot, exiting is correct. If it ran during normal operation it would kill the server mid-request.

**4. Timeouts.** Every outside call needs a deadline, or a hanging DB piles up requests until the server dies.

**5. Retries** — only for safe actions:

| Method | Safe to retry? |
|---|---|
| `GET` | yes |
| `DELETE` | yes (already deleted = still deleted) |
| `POST /todos` | **NO** — retry creates two todos |

Retry 2–3 times with a growing gap (1s, 2s, 4s), then stop.

---

## 14. Still open in my project (16 Dec 2026)

Done since 6 Dec:
- [x] `Createtodo.js` parses, `data:response` and `success` spelling fixed
- [x] `dbconnect` returns the promise, `server.js` awaits it before `app.listen`
- [x] First successful POST through Postman
- [x] GET all, GET by id, PUT, DELETE routes written

Still open:
- [ ] **No git.** `git init` + `.gitignore` (`node_modules`, `.env`) before the first commit
- [ ] No global error middleware yet — the same `CastError` block is copy-pasted in three controllers
- [ ] No 404 handler — a wrong URL still returns Express's HTML page
- [ ] No tests. A single "app boots" test would have caught today's crash before it happened
- [ ] `updatedAt` is never updated (no `timestamps: true`, no pre-save hook)
- [ ] `required: true` sits with `default` on four fields, so `required` can never fire

---

## 15. Load time vs runtime — the full picture (16 Dec 2026)

### Fix and handle are different words

- **Fix** = correct the mistake. Always possible.
- **Handle** = write code that copes with it so the app keeps running.

A load-time error **cannot be handled**. The app never started, so there is no code of mine running to cope with it. Load-time errors are *prevented*, not caught.

### What load time actually is

`node server.js` reads the file top to bottom:

```
1. require("express")                           -> load time
2. require("./routes/todo.js")                  -> that file opens, every line runs
3.      require("../controllers/...")           -> those files open
4.      router.delete("/:id", deleteById)       -> this LINE RUNS   <- crashed here
5. app.listen(port)                             -> server starts listening
```

Steps 1-4 happen **once**, before any request. `router.delete(...)` is not a definition, it is a function call, so it runs immediately.

After step 5 = runtime. Controllers run per request, over and over.

### The 2-second test

Look at the terminal:

- **`Server is running on port 3000` never printed** -> load time. It died before starting.
- **It printed, then an error came** -> runtime. Server is alive, one request failed.

### The stack tells me too

Load time:
```
at Object.<anonymous>  ... routes\todo.js:14:14
at Module._compile     ... node:internal\modules\cjs\loader
at require             ...
```
`Module._compile`, `Module.load`, `require` = a file was still loading.
`Object.<anonymous>` = the code was at the top level, not inside any function.

Runtime:
```
at async model.create ...
at async exports.createTodo ... controllers\Createtodo.js:46:20
at process.processTicksAndRejections ...
```
A named function of mine appears, and `processTicksAndRejections` means async work. A request had already arrived.

### Side by side

| | Load time | Runtime |
|---|---|---|
| How often | once | every request |
| Server alive? | no | yes |
| Stack shows | `Module._compile`, `require` | my controller, `processTicksAndRejections` |
| try/catch | useless | useful |
| Error middleware | does nothing | this is its job |
| Cure | prevent | catch |

> Load time = a mistake while **building** the house. Runtime = a mistake while **living** in it.
> In the first the house never stands. In the second it stands and a tap leaks.

### How to stop load-time errors — while learning

1. **One export style everywhere.** `module.exports = {name}` in every controller. If all five files look the same, the mismatch cannot happen.
2. **Run the app after every route change.** `node server.js` — a broken import shows up in one second.
3. **Read the stack properly.** Skip `node_modules` and `node:internal`; the line that is left is mine.

### How production stops them

1. **Crashing at boot is correct behaviour.** Better than starting with a route silently missing. Fail loudly, fail early.
2. **CI is the real guard.** One test that just boots the app catches this before deploy:
   ```js
   test("app boots", () => { require("../server.js"); });
   ```
3. **Smoke test after deploy** — one request per route, check nothing returns 404.
4. **Orchestrator rollback** — if the new version keeps crashing it never goes live; the old one keeps serving and users notice nothing.
5. **TypeScript** — this is the exact case it earns its keep. It flags "a function is expected here, this is `undefined`" while typing, so the code never runs at all.

> Load-time errors are stopped by **CI**. Runtime errors are absorbed by **error middleware**. Two different tools; neither substitutes for the other.

### Today's example in one line

`Deletebyid.js` exported the function directly (`module.exports = deleteById`) while `routes/todo.js` imported it from a box (`const {deleteById} = ...`). A function has no `deleteById` key, so the import returned `undefined` **silently** on line 8, and Express threw `argument handler must be a function` on line 14. Mistake and crash were six lines apart, because destructuring never throws.
