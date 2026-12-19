# Revision Quiz — 18 Dec 2026

Rules: answer in your own words, out loud or typed. No peeking at files first.
Tags: **[I]** = real interview question. **[T]** = trap, answer is in YOUR code.

---

## A. Routing & Express

1. Request comes in as `PATCH /api/v1/todos/68f3a1`. Trace it: which file picks it, in what order, and where does the `/api/v1/todos` part get stripped?
2. **[I]** Why is `router.get("/:id")` registered AFTER `router.get("/getalltodos")`? What breaks if you flip them?
3. `app.use(express.json())` — what does it actually do to `req`, and what is `req.body` without it?
4. **[T]** In `server.js` you wrapped `app.use(express.json())` in try/catch and the catch calls `res.status(400)`. Two separate things are wrong there. Name both.
5. **[I]** `app.use()` vs `app.get()` — one difference in path matching, one in what they accept.
6. Difference between `req.params`, `req.body`, `req.query` — one line each, plus which one your delete controller uses.

## B. HTTP & REST

7. **[I]** Status code for each: todo created / id is `abc` / id is valid hex but no such doc / Mongo is down / update succeeded.
8. **[T]** `/createtodo` and `/getalltodos` — why are these not RESTful? What should they be?
9. **[I]** PUT vs PATCH — the one-sentence difference, and which of your two update controllers actually behaves like PATCH.
10. **[T]** Your `updatesome.js` (PATCH) sends only the fields given, but every missing field goes in as `undefined`. What does Mongoose do with an `undefined` value in an update object, and does that make it a safe PATCH?
11. Is POST idempotent? Is PATCH? Is DELETE? Explain DELETE's answer.
12. **[T]** `Deletebyid.js` returns `success:false` with NO status code when the todo isn't found. What status does the client actually get, and why is that a lie?

## C. Mongoose model

13. **[I]** Schema vs Model vs Document — three sentences.
14. Why `default: Date.now` and not `default: Date.now()`? (You got this right once — say why again.)
15. **[T]** `priorityClass` has both `required:true` and `default:"A"`. Explain why `required` can literally never fire there.
16. **[T]** `createdAt` and `updatedAt` are plain fields with defaults. After a PATCH, what is `updatedAt`? What single schema option would fix it?
17. `strict:"throw"` — what happens if I POST `{"title":"x","colour":"red"}`?
18. **[I]** Order of operations when `prioritynumber: "abc"` arrives: cast, then validate, or validate, then cast? Which error do you get and what's its `name`?
19. Your custom `validate: { validator: Number.isInteger }` — for input `"7"` does it ever run? For `7.5`?
20. **[I]** What does `findById("abc")` throw, and what does `findById("507f1f77bcf86cd799439011")` return if nothing matches? Why are those two cases handled differently?

## D. Validation & errors

21. **[I]** You validate in the controller AND in the schema. Why both? Which one can you not remove?
22. **[T]** `Createtodo.js` checks `if(!req.body.title || ...)`. Which valid values does this wrongly reject? (Think falsy.)
23. **[T]** Find the string-comparison bug repeated in `Createtodo.js` and `updatesome.js` catch blocks. Why does the branch never run?
24. **[T]** `Createtodo.js` returns 500 for a ValidationError and sends `err.message` to the client. Two problems — what and why.
25. **[I]** Why does `findByIdAndUpdate` skip validators by default? Name the option, and one validator type it still won't run even with that option on.
26. **[T]** `{new:"true", runValidators:"true"}` in `updatesome.js` — strings, not booleans. Does it work? Why does that answer scare you?
27. **[I]** Error class taxonomy: what does each of these tell you before you read the message — `SyntaxError`, `ReferenceError`, `TypeError`, `MODULE_NOT_FOUND`?
28. Load-time error vs runtime error — how do you tell from the output in 2 seconds?

## E. Async & Node

29. **[I]** `async` function returns what, always? What does `await` do to the surrounding function?
30. Why did you need `startServer()` in `server.js` instead of just `await dbconnect()` at the top?
31. **[T]** `config/db.js` has no try/catch. Where does the error land, and why is that the right call?
32. **[I]** If you `await` something and it rejects, and there's no try/catch and no `.catch()`, what happens to the Node process?
33. Why `process.exit(1)` and not `process.exit(0)` when the DB fails?
34. **[I]** Does `await Todo.find()` block other incoming requests? Explain what "non-blocking" means here.

## F. Response shape & consistency

35. **[T]** `Gettodo.js` catch returns `{error: err.message}`. Every other controller returns `{success, message}`. Why does a frontend dev hate you for this?
36. **[T]** Find two spelling bugs in your JSON keys across controllers that silently ship to the client.
37. **[I]** Should a 500 response ever include `err.message`? What do you send instead, and where does the real message go?

## G. The honest ones

38. **[I]** No git, 34 days in. Your `.env` is sitting in the repo root. Explain the risk in one sentence.
39. **[I]** Zero tests. If I change the schema right now, how do you know the API still works?
40. **[I]** Your API has no `/health` and no global error middleware. An unhandled throw in a controller — what does the client see?

---

## Grading
Answer in a file or paste them to me. **1 mark** if you can say it, **0** if you have to open the file.
- 32+/40 → solid, move to tests.
- 25–31 → re-read your own notes, the gaps are in validation + status codes.
- <25 → you've been writing notes faster than you've been reading them.
