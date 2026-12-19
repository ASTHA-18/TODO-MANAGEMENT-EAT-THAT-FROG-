# Mongoose options - poori list aur categories

Har function ka shape: `Model.kuchKaro( kya , options )`
Options hamesha **aakhri** argument hota hai, aur hamesha **optional** hota hai.

---

## PART 1 - Categorise kaise karte hai

Option ko uske **kaam** se baanto, naam se nahi. Paanch dibbe hai:

| # | Category | Sawaal jo ye answer karta hai |
|---|---|---|
| A | **Wapas kya aaye** | response me kya milega |
| B | **Likhna kaise ho** | DB me kaise jayega |
| C | **Check kitna ho** | validation chalega ya nahi |
| D | **Query kaise chale** | kaunsa, kitna, kis order me |
| E | **Safety** | transaction, timeout |

Naya option mile toh pehle poocho - "ye in paanch me se kis dibbe ka hai?"
Dibba pata chal gaya toh kaam apne aap samajh aa jayega.

---

## PART 2 - Option -> kin functions me chalta hai

### A. Wapas kya aaye

| Option | Value | Kahan chalta hai |
|---|---|---|
| `new` | `true` / `false` | sirf `findByIdAndUpdate`, `findOneAndUpdate` |
| `returnDocument` | `"before"` / `"after"` | wahi, `new` ka naya naam |
| `projection` / `select` | object ya string | jo function **document** lautate hai |
| `lean` | `true` / `false` | `find`, `findById`, `findOne`, `findOneAnd*` |

`updateOne` aur `deleteOne` me `new` nahi chalta - wo document lautate hi nahi,
sirf ginti lautate hai (`{ modifiedCount: 1 }`).

### B. Likhna kaise ho

| Option | Value | Kahan chalta hai |
|---|---|---|
| `upsert` | `true` / `false` | sirf update wale |
| `timestamps` | `true` / `false` | write wale (update, save) |
| `ordered` | `true` / `false` | `create([...])`, `insertMany` |

### C. Check kitna ho

| Option | Value | Kahan chalta hai |
|---|---|---|
| `runValidators` | `true` / `false` | sirf **update** wale |
| `context` | `"query"` | sirf update validators ke liye |
| `validateBeforeSave` | `true` / `false` | `create`, `save` |
| `strict` | `true` / `false` / `"throw"` | schema me, ya ek update pe override |

`create` aur `save` me `runValidators` ki zarurat **nahi** - wahan validators
hamesha chalte hai. Sirf update me likhna padta hai.

### D. Query kaise chale

| Option | Value | Kahan chalta hai |
|---|---|---|
| `sort` | object ya string | jahan **kai** match ho sakte hai |
| `limit` | number | `find` |
| `skip` | number | `find` (pagination) |
| `maxTimeMS` | number | har query me |

`findById...` me `sort` bekaar hai - id se ek hi milega.

### E. Safety

| Option | Value | Kahan chalta hai |
|---|---|---|
| `session` | session object | **har jagah** |
| `w`, `j` | number / boolean | write wale (write concern) |

---

## PART 3 - Function -> kaunse options sach me kaam ke hai

Ye wo table hai jo rozana dekhna padega.

| Function | Kaam ke options | Kitne |
|---|---|---|
| `create(doc, opt)` | `session`, `validateBeforeSave` | 2 |
| `find(filter, proj, opt)` | `lean`, `sort`, `limit`, `skip`, `select` | 5 |
| `findById(id, proj, opt)` | `lean`, `select` | 2 |
| `findByIdAndUpdate(id, upd, opt)` | **`new`**, **`runValidators`**, `upsert`, `select`, `lean`, `timestamps`, `context` | 7 |
| `findByIdAndDelete(id, opt)` | `select`, `lean`, `session` | 3 |
| `updateOne(filter, upd, opt)` | `runValidators`, `upsert`, `timestamps` | 3 |
| `deleteOne(filter, opt)` | `session` | 1 |
| `doc.save(opt)` | `validateBeforeSave`, `session`, `timestamps` | 3 |

Bold wale do hi rozana chahiye.

---

## PART 4 - Aaj ke liye bas itna

```js
// update
await Todo.findByIdAndUpdate(id, updates, { new: true, runValidators: true });

// delete
await Todo.findByIdAndDelete(id);

// get all (jab todos badh jayenge)
await Todo.find().sort({ createdAt: -1 }).limit(20).lean();
```

Baaki ke naam yaad rakho. Zarurat padne par ye file khol lena.

---

## Do baatein jo baar baar kaam aayengi

**1. `new` delete me kyu nahi hai**
Delete ke baad "naya" hota hi nahi. Isliye hamesha purana (deleted) document hi milta hai.

**2. `runValidators` create me kyu nahi hai**
`create` me Mongoose document banata hai, isliye validators apne aap chalte hai.
`findByIdAndUpdate` me document banta hi nahi - seedha command jaata hai -
isliye wahan maangna padta hai.
