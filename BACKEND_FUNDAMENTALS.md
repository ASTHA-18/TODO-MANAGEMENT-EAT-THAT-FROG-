# Backend Fundamentals — Client, Server, API, HTTP, REST

> Learnt: 4–6 Dec 2026. My own understanding, checked and corrected.

---

## 1. Client–Server: what I had right and wrong

**What I had right:**
- Frontend and backend are two separate applications that collaborate
- Client–server: client requests, server responds
- A client can be many different things
- Each side runs in its own environment

**Correction 1 — the API is NOT a middleman**

I thought: *"the api is a middleman that can also request to the server, so one more client."*

Wrong. **An API has no code running. It sends nothing. It is not an actor.**

An API is the **contract** — the list of what the server allows me to ask for, and in what format:

```
POST /api/v1/todos   body: { title, subtitle, description }   -> 201 { success, data }
```

That IS the API. A description, not a participant. **There are only ever TWO actors in one exchange: the caller and the responder.**

**The "API is a waiter" analogy is what broke my model.** Correct version:

| Restaurant | Backend |
|---|---|
| Kitchen | the server |
| **Menu** | **the API** — what I may order, how to word it |
| Waiter carrying the order | HTTP over the network |
| Me | the client |

**The menu doesn't walk.**

**Correction 2 — a frontend is not a server**

A frontend is *delivered* by a server, then runs inside the user's browser. It never waits for incoming requests, so it is not itself a server.

---

## 2. Who can be a client

- Mobile app (iOS / Android)
- Postman / curl / terminal / shell
- A frontend UI
- **Another backend** — my server calling Razorpay or Stripe
- A cron job or scheduled script
- An IoT device
- A webhook from GitHub / Razorpay hitting my server
- An AI agent

---

## 3. Roles are per-request, not permanent

My question: *"can the server ask as well? because if it asks then it's a client."*

**Yes — and that reasoning is correct.** When my Express app calls the Razorpay API, my backend IS the client for that request.

**Client and server are roles per request, not identities.** One machine can be both, many times a second.

*Exception:* with **WebSockets** the server can speak first without being asked. Plain HTTP cannot — the server only ever answers.

---

## 4. The menu has two parts

| Menu part | Backend reality |
|---|---|
| **What I may order** | the endpoints — each a **method + path** pair |
| **How to word it** | method, path, **headers**, **body shape**, auth token |

The path alone is NOT "how to word it". The full wording:

```
POST /api/v1/todos                 <- method + path
Content-Type: application/json     <- header: "I'm sending JSON"
Authorization: Bearer <token>      <- header: who I am (later)

{ "title": "buy milk",             <- body: exact key names matter
  "description": "2 litres" }
```

Rename `title` to `heading` and the order fails. Send no `Content-Type` and `express.json()` won't parse it, so `req.body` is `undefined`. **All of that is the menu.**

---

## 5. HTTP = the language

**Why it exists:** two programs on different machines need an agreed way to pass messages. Without a shared format, bytes are noise.

**Definition:** a text-based set of rules for shaping one message, sending it, and getting exactly one message back.

**The waiter's 3 jobs:**
1. **Carries** the message there and the reply back
2. **Enforces the envelope** — request must have method, path, headers, optional body; response must have status code, headers, optional body
3. **Remembers nothing** — walks away after delivering

**Where HTTP sits:**

```
browser/Postman  ->[ HTTP ]->  Express  ->  Mongoose  ->  MongoDB
                 <-[ HTTP ]<-
```

**HTTP only covers the first and last arrow.** Mongoose -> MongoDB does **not** use HTTP — it uses MongoDB's own protocol over raw TCP. **Not every arrow in my app is HTTP.**

**How to explain HTTP to anyone:**

> "The API is the menu. HTTP is the rulebook for ordering: raise your hand, say exactly one order in a fixed sentence pattern, get exactly one plate back, and the waiter forgets you immediately. No shouting across the room, no half-orders, no waiter coming to you unasked."

The last clause is the part people miss: **with plain HTTP the server can never speak first.**

**Common mistakes:**
- Thinking HTTP *is* the API (HTTP = how I talk; API = what there is to talk about)
- Thinking HTTPS is a different protocol
- Thinking the server can push to the client over HTTP

---

## 6. HTTP vs HTTPS vs HTTP/2 — TWO axes, not three steps

This is where I was confused. They are **two different questions**, not a sequence.

```
Question 1: Is it locked?    ->  HTTP  or  HTTPS
Question 2: Which version?   ->  HTTP/1.1, HTTP/2, HTTP/3
```

**The "S" is not a version. The numbers are not security.**

|  | Not locked | Locked |
|---|---|---|
| **1.1** | `http://` HTTP/1.1 | `https://` HTTP/1.1 |
| **2** | exists, nobody uses it | `https://` HTTP/2  <- most of the web |
| **3** | no | `https://` HTTP/3  <- newest |

**HTTPS** = same language, encrypted in transit.

```
HTTP   ->  "POST /login  password=anil123"    <- anyone on the WiFi reads this
HTTPS  ->  "x8#2kLp9@fZ..."                   <- unreadable in transit
```

Same words, locked box. **Zero code change in Express.**

> **HTTP is the language. HTTPS is that language locked. HTTP/2 is that language spoken faster. All three are the same language.**

---

## 7. HTTP/1.1 vs /2 vs /3 — one scenario

Opening a page that needs **6 files**: 1 HTML, 1 CSS, 4 images.

**HTTP/1.1 — queues**

```
connection: [html]-[css]-[img1]-[img2]-[img3]-[img4]
```

Each waits for the one before. A huge slow `img1` freezes images 2–4. That is **head-of-line blocking**. Browsers hack around it by opening ~6 connections.

*Symptom:* old websites where images pop in one by one, top to bottom.

**HTTP/2 — all at once on one connection (multiplexing)**

```
one connection: [html]
                [css]     travelling together
                [img1]
                [img2] ...
```

**Its weakness:** it runs on TCP, and TCP insists packets arrive in order. One lost packet halts **everything** on that connection. The queue just moved from HTTP down into TCP.

**HTTP/3 — drops TCP, uses QUIC (on UDP)**

1. **A lost packet only stalls its own file**
```
HTTP/2:  img2 loses a packet -> html, css, img1, img3, img4 ALL wait
HTTP/3:  img2 loses a packet -> only img2 waits
```

2. **Faster first connection**
```
HTTP/2 over TLS:  ~3 round trips before any data
HTTP/3:           ~1 round trip
```
On a 300ms mobile connection: ~900ms vs ~300ms before the page even starts.

3. **Survives switching networks** <- the one I can actually feel
> Watching a video on WiFi, walk out, phone switches to 5G.
> **HTTP/2:** connection was tied to the WiFi IP. New IP = dead connection = reconnect = buffering.
> **HTTP/3:** connection has an ID, not an IP. It just continues.

That is why YouTube, Instagram, Google run HTTP/3 — mobile users change networks constantly.

| Version | Best at | Used by |
|---|---|---|
| 1.1 | simple, debuggable, local dev | my `localhost:3000` |
| 2 | many files, stable connection | most websites |
| 3 | mobile, weak networks, moving users | Google, YouTube, Meta, Cloudflare |

**Who sets this?** My host / Nginx. **My code changes: NONE.** Local = `http://localhost:3000` on HTTP/1.1. Deployed to Render/Railway = `https://` + HTTP/2 automatically.

### The version is negotiated

Real test I ran:

```
curl --http1.1 https://www.cloudflare.com  ->  HTTP/1.1 200 OK
curl --http2   https://www.cloudflare.com  ->  curl: the installed libcurl does not support this
```

My curl can't speak HTTP/2, so it **fell back to 1.1 and the page still loaded.**

**Rule: client says what it can do, server picks the highest both support. Nobody breaks — you just get the slower one.** That is why upgrading costs nothing.

---

## 8. The layer stack — HTTP and TCP are NOT alternatives

My mistake: treating HTTP and TCP as options. They are floors of a building.

```
REST        <- convention   (what I expose, how I name it)
HTTP        <- protocol     (how the message travels)
TCP         <- transport    (how the bytes get there)
IP          <- network
```

**HTTP runs ON TCP.** I never choose "HTTP or TCP" — I always use both. "REST on TCP" skips a floor.

Real alternatives are **sideways on the same floor:**

```
same floor as HTTP:  HTTP  |  WebSocket  |  gRPC
same floor as REST:  REST  |  GraphQL    |  RPC
```

**My stack right now:**
```
REST        <- my architecture
HTTP/1.1    <- my protocol
TCP         <- the wire
```
I pick REST. My host picks HTTP/2 or 3. The OS handles TCP.

---

## 9. The other protocols

| Protocol | Plainest version | Real app I've used |
|---|---|---|
| **HTTP/HTTPS** | One request -> one response, server never speaks first | 95% of REST APIs, mine |
| **WebSocket** | Connection stays open, **both** sides speak anytime | WhatsApp Web, Google Docs cursors, Zerodha live prices |
| **SSE** | Open pipe, **server -> client only**, client can't reply on it | ChatGPT typing word by word |
| **gRPC** | Same ask-and-answer, but **binary** not text. Faster, unreadable by humans | inside Uber/Netflix, server->server |
| **Raw TCP** | No rules at all, just bytes. HTTP is built on it | my Mongoose -> MongoDB connection |
| **MQTT** | Ultra-small messages, survives 2G | smart bulb, smart AC, car trackers |
| **Message queue** (Kafka/RabbitMQ) | **No reply.** Drop a job in a pipe and walk away | "Order placed, email coming shortly" |

**GraphQL is NOT a transport.** It rides on HTTP. It changes the *menu* (one endpoint, you describe what you want), not the *waiter*.

**The two real categories:**

```
Request-response (HTTP, gRPC)        : I ask, I WAIT, I get an answer
Fire-and-forget / streaming          : nobody waits for a matching reply
  (queues, WebSocket, SSE)
```

My whole project lives in the first. Everything about status codes and `req`/`res` pairs applies only there — which is why message queues feel alien at first.

---

## 10. Architecture styles (the convention floor)

| Style | Core idea | Example |
|---|---|---|
| **REST** | Many URLs = nouns. Method = verb. | `GET /todos/5`, `DELETE /todos/5` |
| **GraphQL** | One URL. Describe exactly what fields you want. | `POST /graphql` -> `{ todo(id:5){ title } }` |
| **RPC / gRPC** | Call a remote function by name | `createTodo(title)` |
| **SOAP** | Old, heavy XML, strict contracts | banks, government, legacy |
| **tRPC** | RPC for TypeScript, types shared front+back | modern Next.js apps |
| **Event-driven** | No request/response — react to events | queues, WebSocket apps |

---

## 11. Every protocol needs a convention on top

REST is just HTTP's most popular one.

| Protocol | Its convention | What I'd write |
|---|---|---|
| HTTP | **REST** | `GET /todos/5` |
| HTTP | **GraphQL** | `POST /graphql` -> `{ todo(id:5){title} }` |
| HTTP/2 | **gRPC** | `TodoService.Create(data)` |
| WebSocket | **event names** | `socket.emit("todo:created", data)` |
| SSE | **event types** | `event: token` / `data: "hello"` |
| MQTT | **topic paths** | `home/kitchen/light` |
| Kafka | **topics + schemas** | topic: `todo-created` |

**Protocol = type of road. Convention = traffic rules on that road.** Every road needs rules; each road's rules look different.

---

## 12. REST is more than naming

I thought REST was "just a naming convention". It is naming **+ three more disciplines:**

| Rule | Example |
|---|---|
| **Paths are nouns** | `/todos`, not `/createtodo` |
| **Method is the verb** | `POST` = create, `GET` = read |
| **Status codes mean something** | `201` created, `400` your fault, `500` mine |
| **Stateless** | every request carries everything it needs |
| **Resources have representations** | the todo is sent as JSON |

**"Can REST be on any protocol?"** True in theory, false in practice. REST was designed *around* HTTP's features — methods, status codes, caching, headers. Remove HTTP and you must rebuild all of it. **Nobody does REST without HTTP. Treat them as married.**

### My route is not RESTful

```
POST /api/v1/createtodo    <- verb in the URL (wrong)
POST /api/v1/todos         <- correct
```

The **method** is the verb. The **path** is the noun.

```
POST   /todos       create
GET    /todos       list all
GET    /todos/:id   get one
PATCH  /todos/:id   update
DELETE /todos/:id   delete
```

One noun, five methods. Not five verb-URLs.

---

## 13. TOOL 1 — "The user can ___"

**Purpose: name what I'm building, in the user's words, before writing code.**

> "The user can **create a todo**."

Why:
- stops me building plumbing I don't need
- gives me ONE clear thing to build, not a vague "todo system"

**If I can't finish that sentence, I don't know what I'm building yet.**

### What counts as a feature

| Statement | Feature? |
|---|---|
| "User can create a todo" | YES |
| "User sees the rider moving" | YES |
| "User gets an email after signup" | YES |
| "We connect to MongoDB" | NO — plumbing |
| "We use `express.json()`" | NO — plumbing |
| "We have a controllers folder" | NO — structure |

**A feature is something a user notices.** If no user would ever notice it, it's infrastructure — and infrastructure doesn't get a protocol choice, it just supports features.

---

## 14. TOOL 2 — The 3 questions

**Purpose: pick the protocol for the feature I just named.**

```
1. Who speaks first?        client, or server?
2. Does the caller wait?    yes, or no?
3. One reply, or many?      one, or many over time?
```

**This is the answer to "there are many protocols, how do I see which one?"** I don't memorize protocols. I answer 3 questions and the protocol falls out.

### The cheat sheet

```
client + waits + one reply   -> HTTP (REST)
server + many replies        -> WebSocket or SSE
nobody waits + no reply      -> Queue
```

### Worked examples

**Create a todo**
```
Who speaks first?  client
Caller waits?      yes
One or many?       one
-> HTTP + REST     (POST /todos -> 201)
```

**Live rider on a map**
```
Who speaks first?  server (new position every 3s)
Caller waits?      no
One or many?       many, for 20 minutes
-> WebSocket
```
*Note:* position is server->client only, so **SSE would also work**. WebSocket chosen because the app also sends things up (chat with rider). Purely one-way -> SSE is simpler.

**Welcome email after signup**
```
Who speaks first?  nobody — it's triggered
Caller waits?      NO (user shouldn't wait 3s for an email)
One or many?       no reply at all
-> Queue
```
The signup itself is REST and returns `201` instantly. The email is a separate job in a pipe.

**ChatGPT typing word by word**
```
Who speaks first?  client asks once
Caller waits?      yes, but the answer arrives in pieces
One or many?       many chunks, one question
-> SSE
```

**"User is typing..." in chat**
```
Who speaks first?  both sides, constantly
Caller waits?      no
One or many?       endless
-> WebSocket
```

**Download invoice PDF**
```
Who speaks first?  client
Caller waits?      yes
One or many?       one (a file)
-> HTTP + REST     (GET /invoices/5/pdf)
```

### Longer parameter list (when the 3 aren't enough)

4. **Does the user need it instantly?** Yes -> HTTP. No -> Queue.
5. **Who is the client?** Browser -> HTTP/WebSocket. My own server -> HTTP or gRPC.
6. **How often does it fire?** Rarely -> HTTP. Constantly -> WebSocket (avoid reconnecting every time).
7. **Must it survive a network drop?** Yes -> HTTP/3 or a queue.
8. **Is losing the message acceptable?** Never -> Queue (it retries). Fine -> HTTP.

### What happens if I skip these tools

I pick a protocol because I read about it, not because the feature needs it. Classic result: a WebSocket built for a login form. Login is client-speaks-waits-one-reply = HTTP. The WebSocket is wasted complexity.

---

## 15. One app uses several protocols — per FEATURE, not per app

**Swiggy:**

| Feature | Protocol + convention |
|---|---|
| Browse menu | HTTP + REST |
| Live rider on map | WebSocket |
| "Order placed" SMS/email | Queue (no reply) |
| Payment to Razorpay | HTTP + REST (**Swiggy is the client here**) |
| Internal services | gRPC |

Same app, five combinations.

### One feature can need three protocols

**"User uploads a video and sees when it's ready"**

```
1. Upload the file     -> HTTP       (client waits, gets 202 Accepted)
2. Convert the video   -> Queue      (takes 4 minutes, nobody waits)
3. Tell user it's done -> WebSocket  (server speaks first)
```

**The real skill: break the feature into moments, ask the 3 questions per moment.**

---

## 16. How to SEE all this — 30 seconds, any website

Chrome -> **F12** -> **Network** tab -> reload. Tick **Protocol** in the column headers (right-click them).

| What I see | What it means |
|---|---|
| Many paths: `/users`, `/posts/5` | **REST** |
| Same `/graphql` again and again | **GraphQL** |
| `ws://` or `wss://`, stays open forever | **WebSocket** |
| `eventsource`, or one request that never finishes | **SSE** |
| `Content-Type: application/grpc-web` | **gRPC** |
| `http/1.1`, `h2`, `h3` in Protocol column | the HTTP version |

Filter by **WS** to see only WebSocket traffic.

**Sites to check:**
- **Instagram** -> REST + GraphQL mixed, h3
- **WhatsApp Web** -> exactly one WebSocket, alive the whole session
- **ChatGPT** -> SSE, one request streaming forever
- **my localhost:3000** -> REST, http/1.1

**I cannot read my way to this. Open DevTools and look.**

---

## 17. The two questions to place ANY system

```
1. What protocol?    -> how messages travel
2. What convention?  -> how requests are organized
```

---

## 18. My app's features and when

| Feature | Protocol | When |
|---|---|---|
| User can create a todo | HTTP + REST | **now** |
| User can see all todos | HTTP + REST | **now** |
| User can edit / delete a todo | HTTP + REST | **now** |
| User can sign up / log in | HTTP + REST | next |
| Todo list updates in other tabs live | WebSocket | later |
| User gets reminder email | Queue | later |

**My entire project is REST.** Every feature right now answers the 3 questions identically: client speaks, client waits, one reply. That is why I should learn REST properly and leave the rest of the table alone.

| I want to build | I'll need |
|---|---|
| Todo app, blog, e-commerce, 95% of work | **REST** <- I am here |
| Chat, live notifications, live scores | WebSocket |
| AI streaming text, live feed | SSE |
| "Email will be sent shortly" | Queue |
| Many servers inside one company | gRPC |
| Smart devices | MQTT |

---

## 19. Things that should already be in my knowledge — DUE NOW

**1. HTTP has 4 parts**
**method** (GET/POST/PUT/PATCH/DELETE), **path** (`/api/v1/todos`), **headers** (metadata like `Content-Type`), **body** (the data).
`req.body` only exists because `express.json()` parses the body. Remove that line and `req.body` is `undefined`.

**2. Status codes — I'm using them wrong**

| Range | Meaning | Who's at fault |
|---|---|---|
| 2xx | Worked | — |
| 4xx | Bad request | **the client** |
| 5xx | Server broke | **me** |

- Creating something returns **`201`**, not `200`
- A missing `title` is a **`400`**, not a 500. My controller currently returns 500 for it — telling the client "my server is broken" when the client sent bad data. **Wrong blame.**

**3. HTTP is stateless**
Every request arrives with zero memory of the last one. The server does not know who I am. **This single fact is WHY tokens, sessions and JWTs exist** — they re-prove identity on every single request.

**4. The request lifecycle — must be able to recite this**

```
client -> HTTP -> express.json() -> router -> controller -> model -> MongoDB
                                                                      |
client <- JSON <- res.status().json() <- controller <- document <-----+
```

If I can't say where a bug lives from the symptom alone, it's because I don't know this cold.

**5. Why the layers exist**

- **Route** — maps a path+method to a function. Nothing else.
- **Controller** — the logic for one operation.
- **Model** — the data shape and DB access.
- **Config** — connections and environment.

Reason: change the database and only `models/` + `config/` change. **Separation limits blast radius.**

**6. Middleware and `next()`**
A function that runs *between* request and handler — `(req, res, next)`. It can read, change or reject the request, then calls `next()` to pass it on. `express.json()` is one; auth checks and loggers are middleware. **Forget `next()` and the request hangs forever with no error.**

**7. Async — the #1 backend bug source**
DB calls take time. `await` pauses *that one request* without blocking other users. Forget `await` and I get a `Promise` object instead of data — **a silent confusing bug, not an error.**

**8. Validation happens in TWO places**
My schema's `required: true` and `maxlength` are **database-level**. I should *also* check the body **before** touching the DB, so I can return a clean `400`. Right now a missing `title` travels all the way to Mongoose and comes back as a 500.

**9. `.env` and secrets**
Never commit `.env`. The moment I `git init`, create `.gitignore` with `node_modules` and `.env` — **before the first commit, not after.** A leaked Mongo URI gets scraped from GitHub within hours.

**10. Ports, `0.0.0.0` vs `localhost`**
I set `HOST = "0.0.0.0"` = "accept connections on every network interface". `localhost`/`127.0.0.1` = "only from this machine". I should know which I want, especially before deploying.

---

## 20. DUE SOON (not yet)

| Topic | One-line reason |
|---|---|
| **CORS** | first wall I hit when a real frontend calls my API |
| **Error middleware** | Express's 4-arg `(err, req, res, next)` — one place for all errors instead of try/catch everywhere |
| **Auth** (JWT / bcrypt) | because HTTP is stateless |
| **Pagination** | `GET /todos` returning 50,000 rows kills the server |
| **Indexes** | queries without them get slow at scale |
| **Tests** | Jest + Supertest — the only thing that catches silent bugs |
| **Deployment** | Render / Railway + MongoDB Atlas |

---

## 21. Testing — what production actually uses

| Breaking files by hand | Real testing |
|---|---|
| I break code on purpose | code stays correct |
| I check with my eyes | computer checks for me |
| minutes each time | 2 seconds |
| 1 thing tested | 200 things at once |
| I might forget to check something | never forgets |

**Breaking files by hand = how I learn to read errors. It is NOT a testing method.**

A real test:

```js
test("creating a todo returns 201", async () => {
  const reply = await request(app)
    .post("/api/v1/todos")
    .send({ title: "buy milk" });

  expect(reply.status).toBe(201);
  expect(reply.body.success).toBe(true);
});
```

**This test would have caught my `res` shadowing bug on day one** — the bug returns 500, the test expects 201, test fails. That is the real value: the computer notices the quiet bugs that don't crash anything.

### You never test in production

```
1. laptop     -> write code, run it, play with it
2. tests (CI) -> npm test, runs automatically on every push
3. staging    -> fake copy of production, real-looking data
4. production -> real users
```

Testing happens at 1, 2, 3. **By step 4 the testing is finished.**

### In production you don't test — you WATCH

The error comes to me; I don't go looking for it.

1. **Logs** — Pino or Winston, JSON with time + request id (searchable; `console.log` text is not)
2. **Error monitoring** — Sentry catches every error, emails me, shows file/line/how many users hit it
3. **Health check** — a `/health` route saying "alive and DB connected", polled every 30s, alerts the team if it stops

### The production tool list

| Need | Tool |
|---|---|
| Run tests | Jest / Vitest |
| Test routes | Supertest |
| Run tests on push | GitHub Actions |
| Logs | Pino / Winston |
| Store logs | Datadog / Better Stack |
| Error alerts | Sentry |
| Uptime check | `/health` + UptimeRobot |
| Secrets | `.env` locally, cloud env vars in production |

### The 5 production additions to HTTP

1. **HTTPS always** — free via Let's Encrypt; Render does it automatically
2. **Reverse proxy (Nginx)** — sits in front: handles HTTPS, serves static files faster than Node, blocks flooding, lets several apps share one port
3. **HTTP/2** — switched on by the host, zero code change
4. **Timeouts** — a deadline on every outside call *(I have this bug now: `dbconnect` has no timeout, so a bad DB URL makes the app hang instead of failing clearly)*
5. **Retries** — 2–3 tries with growing gaps, only for safe methods

**None of these change the mental model.** Client asks, server answers. These are armor around that.

---

## 22. Honest assessment (6 Dec 2026)

**Above average:**
- I read errors instead of pasting them blindly
- I keep written notes per concept
- I ask "why" one layer deeper than needed
- I caught `Date.now` vs `Date.now()` alone — that's understanding *when* code runs, which is the hard part

**Three real problems:**

1. **Three weeks in, I have never completed one working request.** Model, routes, controller, DB config — zero successful POSTs. A working endpoint should land in week 1, then deepen. Theory without a working loop builds fragile knowledge because I can't test my beliefs.
2. **No git. Three weeks, zero version control.** Not optional, not advanced. No history, no undo, nothing to show.
3. **My bug pattern is mechanical, not conceptual.** Case, plural/singular, braces, shadowing. Ideas ahead of typing accuracy.

**Verdict: good journey, wrong balance. Too much depth, not enough completion.**

### Do these three this week

1. `git init` + `.gitignore` (with `.env`) + first commit — **today**
2. Fix `Createtodo.js` and get **one successful POST** through Postman
3. Rename the route to `POST /api/v1/todos` and return `201`

### Then, in order

1. Jest + Supertest, 3 tests
2. Pino instead of `console.log`
3. `/health` route
4. Sentry (last — only when real users exist)

### YouTube searches, in order

1. "Node js Express testing Jest Supertest tutorial"
2. "Pino logger Node js tutorial"
3. "Sentry Node js Express setup"
4. "GitHub Actions Node js CI tutorial"
5. "Node js health check endpoint"

---

## Appendix — how to use these notes

Each format here has one job:

| Format | Purpose | How to use it |
|---|---|---|
| **Table** | compare things on one axis | read **down a column**, not across |
| **Code block** | exact text | type it, don't paraphrase |
| **`Who speaks first? ...` block** | a decision template | **fill it in myself** for new cases |
| **Bold sentence** | the one thing to remember | flashcard material |
| **`->` arrow** | "therefore / leads to" | left is cause, right is result |
| **`>` quote line** | one-line summary | memorize verbatim |
| **"Due now / Later"** | priority | ignore "later" completely for now |

**If I only keep two things from any section: the bold line and the template.** Everything else is explanation I can regenerate.
