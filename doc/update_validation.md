# Update ke waqt schema check hota hai ya nahi

## Teen line ka jawab
- **Casting hamesha chalti hai** - update me bhi. `priorityNumber: "abc"` -> `CastError`. Kuch likhna nahi padta.
- **Validators (min, max, enum, custom) tabhi chalte hai jab `{runValidators: true}` likho.** Default me skip ho jate hai.
- **Update me validators sirf un fields pe chalte hai jo tum bhej rahe ho.** Jo field update me nahi hai, uspe kuch check nahi hoga - `required` bhi nahi.

```js
await Todo.findByIdAndUpdate(id, updates, {new:true, runValidators:true});
```

> Create me poora document check hota hai. Update me sirf jo bheja wo check hota hai.

Isliye PATCH me `runValidators:true` lagana safe hai - wo rokega nahi, bas jo bhej rahe ho uspe nazar rakhega.

## Kyu - asli wajah
`create()` me Mongoose pehle apne paas document **banata** hai, check karta hai, phir bhejta hai.
`findByIdAndUpdate()` me document banta hi **nahi** - seedha MongoDB ko command jaati hai.
Validators document pe chalte hai. Document hai hi nahi, isliye default me kuch nahi chalta.

## Controller me khud check kyu karna hai
Mongoose sab nahi rokta. Chala ke dekha:

```
title = 0         ->  "0"           (chup-chaap string ban gaya)
title = false     ->  "false"
title = {"a":1}   ->  CastError
num = "abc"       ->  CastError
num = "7"         ->  7             (chup-chaap number ban gaya)
```

`0` aur `false` ruke hi nahi. Unhe tumhara `if(!title)` hi rokta hai.

> Mongoose aakhri deewar hai. Pehli deewar controller hona chahiye.
> Jo cheez tum khud rok sakte ho, usse Mongoose pe mat chhodo.
