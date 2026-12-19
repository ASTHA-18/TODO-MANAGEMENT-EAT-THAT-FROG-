# req.params vs req.body

## Rule
- URL me jo hai -> `req.params`
- Client ne data bheja -> `req.body`

## req.params
Route me `:id` likhne se banta hai. Dono ek pair hai.

```js
router.patch("/:id", updatebyid);   // yha :id likha
```

```
PATCH /api/v1/todos/68f3a1
```

```js
req.params = { id: "68f3a1" }
const {id} = req.params;
```

`:id` nhi likha route me -> `req.params.id` undefined.

## req.body
JSON jo client attach krta hai. `express.json()` isko parse krta hai.
Woh line hatao toh `req.body` undefined ho jata hai.

```js
// body: { "title": "new title" }
const {title} = req.body;
```

GET aur DELETE me body hoti hi nhi. Isliye id kabhi body me nhi rakhte.

## Update me dono chahiye
```js
const {id} = req.params;              // KONSA todo
const {title,description} = req.body; // KYA change krna hai
```

## Destructuring ke {} kyu
`req.params` khud ek object hai, toh `{}` usme se key nikalta hai.

```js
const id = req.params.id;   // seedha
const {id} = req.params;    // destructuring - same cheez
```

`{}` ka faida jab 2-3 cheezein ek saath nikalni ho:
```js
const {title,description,priorityClass} = req.body;
```

## Teesra bhi hai - req.query
`?` ke baad jo aata hai.
```
GET /api/v1/todos?priority=A&limit=10
req.query = { priority: "A", limit: "10" }
```
Filter, search, pagination ke liye. Abhi nhi, baad me.

## Yaad rakhne ki ek line
> params = address (konsa), body = saamaan (kya), query = chhanni (filter)
