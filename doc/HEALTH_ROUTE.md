# /health route - kya, kyu, kaise

## Kya hai
Ek chhota route jo sirf itna batata hai: **"main zinda hoon"**.

## Kaun poochta hai
Host - Render, Railway, Kubernetes. Wo khud, har kuch second me, is route ko hit karta rehta hai.
Jawab na aaye ya 500 aaye -> samajh leta hai app mar gaya -> restart kar deta hai.

Matlab ye route **mere liye nahi**, machine ke liye hai.

## Kyu chahiye
- Host ko aur koi tareeka nahi pata ki app zinda hai ya nahi
- Load balancer isi se decide karta hai ki traffic bhejna hai ya nahi
- Deploy ke baad ye pehla route hota hai jo check hota hai
- Crash hone par automatic restart isi ke bharose hota hai

---

## Version 1 - teen line (abhi ke liye yahi)

```js
app.get("/health",(req,res)=>{
    res.status(200).json({status:"ok"});
});
```

Isme **kuch nahi karna**. Jawab aa gaya = app zinda hai. Bas yahi iska matlab hai.

## Version 2 - DB bhi dekh lo

```js
app.get("/health",(req,res)=>{
    const dbUp = mongoose.connection.readyState === 1;

    res.status(dbUp ? 200 : 503).json({
        status: dbUp ? "ok" : "degraded",
        db: dbUp ? "connected" : "disconnected"
    });
});
```

`mongoose.connection.readyState` ek number deta hai:

```
0 = disconnected    1 = connected    2 = connecting    3 = disconnecting
```

`503` ka matlab: "chal raha hoon, par abhi kaam ke layak nahi".
Load balancer traffic rok deta hai, par app ko maarta nahi.

---

## Do tarah ke check - naam yaad rakho

| Naam | Sawaal | Jawab me kya karo |
|---|---|---|
| **Liveness** | "app zinda hai?" | bas `200`, kuch check mat karo |
| **Readiness** | "kaam karne layak hai?" | DB connected hai ya nahi, wo bhi batao |

**Farak kyu maayne rakhta hai:**
DB down hone par agar liveness 503 bhejega, toh host app ko **baar baar restart** karta rahega.
Par galti app ki hai hi nahi - DB ki hai. Restart se kuch theek nahi hoga.

> Liveness hamesha 200. DB ki baat readiness me.

---

## Isme kya NAHI karna

| Mat karo | Kyu |
|---|---|
| koi bhaari query (`Todo.find()`) | ye route har 10 second pe hit hota hai - din bhar me hazaro bekaar queries |
| auth / token laga dena | host ke paas token nahi hota, wo hamesha fail samjhega |
| version, env ke naam, DB URL bhejna | ye route public hota hai |
| `await` wala lamba kaam | der hui toh host "mar gaya" maan lega |

---

## Kahan rakhna hai

`server.js` me, routes ke saath. `/api/v1/` ke **andar nahi** - ye API ka hissa nahi hai, app ka hai.

```js
app.get("/health", ...);                 // yahan
app.use("/api/v1/todos", todoRoutes);
```

## Test kaise karein

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/health
```

`200` aana chahiye.

---

# Part 2 - Liveness aur Readiness alag karna (Dec 19)

## Do alag sawaal hain

| Sawaal | Naam | Jawab "na" aaya toh host |
|---|---|---|
| "App **zinda** hai?" | **Liveness** | app ko **maar ke restart** karta hai |
| "App **kaam ke layak** hai?" | **Readiness** | app ko **chhodta hai**, bas traffic rok deta hai |

Asli farq jawab me nahi, **uske baad me** hai. Ek "maar do", doosra "rukne do".

## Rule - ye yaad rakhna

> Jo cheez **restart se theek ho sakti** hai -> liveness
> Jo **restart se theek nahi hogi** -> readiness

DB restart se theek nahi hota. Isliye **DB check hamesha readiness me, kabhi liveness me nahi.**

Agar DB check liveness me daal diya: DB gira -> host ne app maar di -> naya process wahi DB dhoondega -> wahi fail -> phir maar dega. **Restart loop.** App baar baar marti rahegi bina kisi wajah ke.

## Liveness khaali kyu rehta hai

Andar koi check nahi hota. **Jawab ka aa jaana hi check hai.**

Agar process mar gaya hota toh handler chalta hi nahi, jawab aata hi nahi. Response aaya = zinda hai.

Response aane se ye 4 cheezein apne aap pata chal jaati hain:
- Process zinda hai, crash nahi hua
- Event loop phansa nahi hai (Node ka wo single track jisme sab kaam line me chalta hai)
- Port pe listen ho raha hai
- Express routing kaam kar rahi hai

Char cheezein, aur ek line bhi check karne ki zaroorat nahi padi.

## Mere project me (ab bana hua hai)

```
GET /health  -> liveness   -> controllers/health.js + routes/health.js
GET /ready   -> readiness  -> controllers/ready.js  + routes/ready.js
```

Dono `server.js` me `app.use("/", ...)` se mount hain, isliye URL saaf `/health` aur `/ready` bante hain.

**Liveness** (`controllers/health.js`) - koi mongoose import nahi, koi `if` nahi:
```js
res.status(200).json({ success:true, message:"node process chal rhi hai" });
```

**Readiness** (`controllers/ready.js`) - `readyState` dekhta hai:
```
1 = connected   -> 200
0 = disconnected -> 503
2 = connecting   -> 503
3 = disconnecting-> 503
inke alawa kuch -> else -> 503
```

`else` zaroori hai. Bina uske agar `readyState` koi aur value de (jaise `99`), toh **koi response jayega hi nahi** - request latak jayegi, probe timeout hoga, aur host app ko dead samajh ke maar dega.

Dhyan: wo `else` sirf isliye kaam karta hai kyunki upar wale branches `return` karte hain. Koi ek `return` hata diya toh ye shape toot jayega.

## Naam ka dhyan

`/health` aur `/healthz` mat rakhna - ek letter ka farq, koi bhi confuse hoga. Saaf jodiyan:
- `/health` + `/ready`
- `/healthz` + `/readyz` (Kubernetes style)
- `/livez` + `/readyz`

## `GET /` se bhi toh wahi pata chalta hai?

Haan, technically bilkul wahi proof milta hai - jawab aaya matlab process zinda hai.

Phir bhi alag route isliye:
- `/` har app ka **sabse zyada badalne wala** route hota hai. Kal redirect laga, auth laga, bhaari page render hone laga -> probe chup-chaap toot gaya
- Probe har 5 second me hit karta hai. Homepage render karna mehnga, `{status:"ok"}` bhejna sasta
- Logs me asli visitors aur machine ke hits mix ho jate hain

Matlab: config bachane ke liye nahi, **future me toot-na bachane** ke liye.

## Kitne route chahiye

- **Render / Railway** - ek hi "Health Check Path" field hoti hai -> ek route kaafi
- **Kubernetes** - do alag probes bhejta hai (`livenessProbe`, `readinessProbe`) -> tab do route chahiye

---

# Part 3 - Readiness ka production version (ping)

## Problem kya hai

`mongoose.connection.readyState === 1` sirf itna kehta hai: **"line juda hua hai."**

Ye DB se poochh ke nahi bata raha - ye **mongoose ka apna flag** hai, DB ki property nahi. Connection chupke se mar jaye, ya DB itna busy ho ki jawab hi na de - `readyState` phir bhi `1` dikhata rahega.

Matlab **jhoothi green light**. Load balancer traffic bhejta rahega, aur har request DB pe jaake marti rahegi.

Phone call jaisa: line connect ho gayi, par doosri taraf wala bol raha hai ya behosh pada hai - ye line connect hone se pata nahi chalta. Jab tak bolo nahi, pata chalega hi nahi.

### Kab `1` hota hai par query fail

- DB zinda hai par itna busy ki har query timeout ho rahi hai
- Connection chupke se mar gaya, tumhare side ke socket ko abhi khabar nahi lagi
- DB read-only / recovery mode me chala gaya - connections leta hai, likhne nahi deta

**Ek taraf pakka hai:** `1` nahi hai toh DB pakka nahi hai.
**Doosri taraf pakka nahi:** `1` hona proof nahi hai.

## Ping kya karta hai

Maanta nahi, **poochhta hai**:

```js
await mongoose.connection.db.admin().ping();
```

## Poora controller

```js
const ready = async function (req, res) {
    try {
        await mongoose.connection.db.admin().ping();
        return res.status(200).json({ success:true, db:"ok" });
    } catch (err) {
        return res.status(503).json({ success:false, db:"down" });
    }
};
```

### Har line ka kyu

- **`async`** - ping network pe jata hai, time lagta hai. Bina `await` ke Promise milega, jawab nahi
- **`try/catch`** - ping fail ho sakta hai, aur yahan fail hona **normal** hai. Bina `catch` ke app crash - yani health route khud app ko maar dega
- **`503`** - "chal raha hoon, par kaam ke layak nahi"
- **`return`** - taaki dono me se ek hi response jaye

## Do cheezein jo production me aur add hoti hain

**1. Timeout** - bina timeout ke ping hamesha ke liye latak sakta hai. DB slow hua toh na `200` aayega na `503`, request bas lagi rahegi - probe timeout hoga aur host ko lagega app mar gaya. Ping ko 2-3 second me baandho; utne me jawab na aaye toh khud `503` bhej do.

**2. Cache** - probe har 5 second me aata hai. Har baar DB ko ping karoge toh khud hi DB pe load daal doge. Jawab ko 5-10 second yaad rakh lo, beech me koi poochhe toh purana jawab de do.

## Load balancer ka role

- `200` mila -> is instance ko traffic bhejo
- `503` mila -> iska traffic band, baaki instances pe bhejo
- App chalti rahegi, bas visitors usi ko nahi milenge

Isiliye `503` aur crash alag cheezein hain:
- `503` = "mujhe traffic mat do"
- crash = "main mar gaya"

## Kab kya use karein

- **Seekhte waqt / ek hi instance** -> `readyState` kaafi hai
- **Production, multiple instances, load balancer** -> ping, timeout ke saath

---

# Is route pe jo 6 bugs mile (Dec 19)

| Bug | Kism | Kaise pakda |
|---|---|---|
| `express.Router` bina `()` | load-time crash, **loud** | `TypeError: router.get is not a function` |
| `module.exports` missing (2 baar) | **silent** | file load hui par `{}` return kiya |
| Route mount hi nahi kiya | **silent** | 404, koi error nahi |
| Final `else` missing | **silent** | request latak jaati, koi response nahi |
| `success:q` | runtime crash | `ReferenceError: q is not defined` |
| Object me comma missing | load-time crash | `SyntaxError: Unexpected identifier 'message'` |

**Sabse badi seekh:** error **wahan dikhta hai jahan cheez tooti milti hai**, zaroori nahi wahan jahan likhi gayi thi.
- Comma line 3 pe chhoota, error line 4 pe dikha
- `module.exports` route file me chhoota, error `server.js` me dikha

Upar ki line hamesha dekho.
