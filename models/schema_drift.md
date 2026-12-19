# Schema Drift - jab file aur DB alag ho jaate hai

Date: 15 Dec 2026. Ye asli cheez hai jo mere project me hui.

---

## 1. Ek line me

**Schema mere file me hai. Data aur index MongoDB ke andar hai.**
Do alag jagah. File badalne se DB apne aap nahi badalta.

Jab dono alag ho jaate hai, usko **schema drift** kehte hai.

---

## 2. Mere saath kya hua

### Problem A - purana index DB me reh gaya

POST karne pe ye aaya:

```
E11000 duplicate key error
index: priorityClass_1   dup key: { priorityClass: "A" }
```

Indexes check kiye:

```
_id_              key: {"_id":1}             unique: false
priorityClass_1   key: {"priorityClass":1}   unique: TRUE   <- ye
```

`priorityClass` par taala laga tha. Matlab sirf ek "A" todo ban sakta tha.

**Par mere `Todo.js` me `unique:true` kahin likha hi nahi tha.**

Wajah: kabhi pehle likha hoga. Mongoose ne MongoDB me index bana diya.
Baad me file se line hata di - par MongoDB ko kisi ne hatane ko nahi kaha.
Index wahi ka wahi laga reh gaya.

> File se line mitane se DB ka taala nahi khulta.

### Problem B - field rename kiya, do spelling ho gayi

Schema me `prioritynumber` ko `priorityNumber` kar diya (capital N).
Par controllers me purani spelling hi rahi.

Compass me (asli DB):
```
prioritynumber: 1
```

Postman me (Mongoose se hoke):
```json
"priorityNumber": 1,     <- ye DB me hai hi nahi
"prioritynumber": 1,     <- ye asli hai
```

Dono dikhe. Kyu?

1. Mongoose ne DB se document uthaya
2. Schema bola - `priorityNumber` hona chahiye
3. Document me mila nahi
4. Schema me `default: 1` tha -> Mongoose ne khud daal diya
5. `prioritynumber` schema me nahi tha, par DB me tha -> wo bhi saath aa gaya

Sabut: JSON me `priorityNumber` sabse upar tha, `_id` se bhi pehle.
Kyunki wo Mongoose ne baad me joda.

**Ye khatarnak kyu:** `priorityNumber: 1` jhooth hai. DB me 50 hota to bhi
client ko 1 hi dikhta. Koi error nahi. Bas galat jawab.

---

## 3. Client ka koi role nahi

Postman ne kuch nahi kiya. Usne bas wahi dikhaya jo server ne bheja.
Browser, React, curl - sabko wahi JSON milega.

> Client sirf aaina hai. Galti server me hoti hai.

---

## 4. Kaise pakda (commands yaad rakhne ke liye)

Indexes dekhne ke liye:
```js
await mongoose.connection.db.collection("todos").indexes()
```

Asli document dekhne ke liye (bina Mongoose ke beech me aaye):
```js
await mongoose.connection.db.collection("todos").find({}).toArray()
```

`.collection()` Mongoose ko bypass karta hai. Isliye sach dikhta hai.
Normal `Todo.find()` me Mongoose defaults laga deta hai - sach chhup jata hai.

Purana index hatane ke liye (mongosh me):
```js
use todoapp
db.todos.dropIndex("priorityClass_1")
```

---

## 5. Production me kaise sambhalte hai

### a) Migration script - sabse zaroori

DB ka badlav bhi code ka hissa hota hai. Alag se chhoti script likhte hai,
git me commit karte hai, deploy pe chalti hai.

Tool: `migrate-mongo`

Script me kya hota hai - jaise:
- field rename kar do purane documents me
- purana index drop kar do

> Rule: schema badla toh DB ko badalne wali script bhi likhni padegi.
> Manual Compass me chhed-chhad nahi.

### b) Raw document client ko mat bhejo

`res.json(doc)` me poora document chala jata hai - `__v`, extra fields, sab.
Iske bajaye response khud banao, field by field.
Phir koi fake ya extra field bahar ja hi nahi sakta.

### c) `strict: "throw"`

Schema me ye option lagane se, unknown field chup-chaap girne ke bajaye
**error** deta hai. Galti turant pakdi jaati hai, mahino baad nahi.

---

## 6. Mere liye aage ke rules

1. Field rename = teen jagah ek saath - schema, controller, aur DB ke purane documents
2. Schema se `unique` ya `index` hataya -> DB se bhi `dropIndex` karna padega
3. Kuch ajeeb lage toh pehle `.collection()` se asli data dekho, `Todo.find()` se nahi
4. Postman ka JSON aur Compass ka document alag dikhe = schema drift hai
