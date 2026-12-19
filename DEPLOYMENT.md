# Deployment - chhota sa naksha

Deployment ka matlab: tumhara server kisi aur ke computer pe chale, 24 ghante,
aur internet se koi bhi usse hit kar sake.

---

## 1. Kya kya cheezein lagti hai

| Cheez | Kyu | Mera status |
|---|---|---|
| **Git repo (GitHub)** | host code wahin se uthata hai | **NAHI HAI** <- pehla blocker |
| `.gitignore` | `.env` aur `node_modules` upload na ho | nahi hai |
| **Cloud DB (MongoDB Atlas)** | local `mongod` internet se nahi dikhta | nahi hai |
| **Env variables host pe** | `.env` file upload nahi hoti, values host ke dashboard me daalte hai | - |
| `process.env.PORT` | host apna port deta hai, 3000 nahi | **ho gaya** |
| `start` script | host `npm start` chalata hai | **ho gaya** |
| `/health` route | host check karta hai ki app zinda hai | nahi hai |
| **Smoke test** | deploy ke baad routes zinda hai ya nahi | nahi hai |

---

## 2. Kahan deploy karte hai

- **Render** ya **Railway** - app ke liye. Free tier hai, GitHub se jodna padta hai.
- **MongoDB Atlas** - DB ke liye. Free tier 512MB.

Dono alag hai. App ek jagah, DB dusri jagah. Beech me connection string.

---

## 3. Steps - order me

1. `git init`, `.gitignore` banao (`node_modules`, `.env`), first commit
2. GitHub pe repo banao, push karo
3. Atlas pe free cluster banao -> connection string copy karo
4. Atlas me Network Access -> apna IP ya `0.0.0.0/0` allow karo (warna connect nahi hoga)
5. Render pe repo jodo
6. Render ke dashboard me env variables daalo: `DATABASE_URL` (Atlas wala), `PORT` mat daalo - wo khud deta hai
7. Deploy dabao
8. Logs dekho - `db connection successful` aur `Server is running` dono dikhne chahiye
9. Smoke test chalao

Step 1 ke bina kuch nahi hoga. Deployment git se shuru hoti hai.

---

## 4. Smoke test - deploy ke baad

Har route pe ek request, sirf status code dekho:

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://myapp.onrender.com/api/v1/todos/getalltodos
```

`200` = zinda. `404` = route gayab. `500` = kuch toota.

Saare routes ek saath:

```bash
for p in /api/v1/todos/getalltodos /health; do
  echo -n "$p -> "
  curl -s -o /dev/null -w "%{http_code}\n" "https://myapp.onrender.com$p"
done
```

---

## 5. Jo galtiyan sabse pehle hoti hai

| Galti | Kya dikhega |
|---|---|
| `.env` GitHub pe chala gaya | Mongo URI chori, ghanto me bots scan kar lete hai |
| Atlas me IP allow nahi kiya | app boot pe hang, phir `MongooseServerSelectionError` |
| Local `mongodb://localhost` hi chhod diya | DB kabhi connect nahi hoga - localhost wahan khud host hai |
| `PORT` hardcode kiya | host ka port alag hota hai, app pohch se bahar reh jata hai |
| `serverSelectionTimeoutMS` set nahi | DB down ho toh boot 30 second hang karta hai |

---

## 6. Abhi mujhe kya karna chahiye

Deploy aaj nahi karna. Pehle do cheezein, usi order me:

1. **`git init` + `.gitignore`** - iske bina deployment ka koi step shuru hi nahi hota
2. **`/health` route** - 5 line ka kaam, aur har host ko yahi chahiye

```js
app.get("/health",(req,res)=>{
    res.status(200).json({status:"ok"});
});
```

Baaki tab, jab ye dono ho jaye.
