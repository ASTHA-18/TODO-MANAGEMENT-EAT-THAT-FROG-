# Truthy aur Falsy values

## Q1. Topic ka asli naam kya hai?
**Truthy and Falsy values.** JavaScript ka core concept - `if()` ke andar koi bhi value daalne par
JS use "haan" samjhega ya "naa", ye wahi decide karta hai.

## Q2. Matlab kya hai?
`if()` ko `true`/`false` chahiye. Par usme kuch bhi daal sakte ho - string, number, object, `null`.
JS har cheez ko chupchaap `true` ya `false` me badal deta hai.

Jo `true` ban jaye = **truthy**. Jo `false` ban jaye = **falsy**.

## Q3. Kaunsi values falsy hai?
Sirf **saat**. Yahi yaad karne hai, baaki sab apne aap truthy hai.

```
false      0      -0      ""      null      undefined      NaN
```

Isse zyada falsy kuch nahi hai poori JS me.

## Q4. Toh baaki sab truthy hai?
Haan - aur yahi wo jagah hai jahan log phasten hai. Ye asli output hai:

```
value        | if(value) chalega?
-------------|--------------------
false        | NAHI (falsy)
0            | NAHI (falsy)
-0           | NAHI (falsy)
"" (khali)   | NAHI (falsy)
null         | NAHI (falsy)
undefined    | NAHI (falsy)
NaN          | NAHI (falsy)
"false"      | HAAN (truthy)      <- jaal
"0"          | HAAN (truthy)      <- jaal
" " (space)  | HAAN (truthy)      <- jaal
[]           | HAAN (truthy)      <- jaal
{}           | HAAN (truthy)      <- jaal
-1           | HAAN (truthy)
"abc"        | HAAN (truthy)
```

## Q5. `"false"` truthy kyu hai?
Kyunki JS uske **andar** nahi dekhta. Wo sirf poochta hai - "string khali hai ya nahi?"

`"false"` me paanch akshar hai, khali nahi hai, toh truthy.
JS ko nahi pata ki un aksharo ka matlab "jhooth" hota hai. Uske liye wo `"abc"` jaisa hi hai.

## Q6. `if(x)` aur `x === true` me farak?

```js
if("true")        // chalega       -> truthy hai
if("true"===true) // nahi chalega  -> string boolean ke barabar nahi
```

`if(x)` poochta hai: "ye truthy hai?"
`x === true` poochta hai: "ye bilkul `true` hai, type bhi same?"

Pehla dhila, doosra sakht.

## Q7. Mere apne code me ye kahan laga hai?

```js
if(!title)       // "" falsy hai, isliye ye kaam karta hai        - SAHI
if(!update)      // null falsy hai, isliye 404 pakda jata hai     - SAHI
if(!todoo)       // wahi                                          - SAHI
{new:"true"}     // "true" truthy hai, isliye GALTI SE chal gaya  - GALAT
```

Char me se teen sahi, chautha galti se chal raha tha. `true` likhna chahiye tha, `"true"` nahi.

## Q8. Kahan dhokha deta hai?

```js
if(!count)       // count = 0 ho toh "missing" samajh lega - par 0 sahi value hai
if(!isActive)    // isActive = false ho toh wahi gadbad
if(!arr.length)  // THEEK - 0 falsy hai, khali array pakad lega
if(!arr)         // GALAT - [] truthy hai, khali array kabhi nahi pakdega
```

> Niyam: jahan `0` ya `false` **sahi** value ho sakti hai, wahan `!x` mat likho.
> Wahan `x == null` ya `x === undefined` likho.

## Q9. Isse seekhte kaise hai?
Padh ke nahi. **Chala ke.**

```bash
node -e 'console.log( !!"false", !![], !!0, !!"0" )'
```

`!!` ka matlab - "isse boolean me badal ke dikha". Do baar `!` lagane se wahi hota hai.

Roz 5 values guess karo, phir chala ke milao. Jo galat nikle wahi tumhara blind spot hai.
Ek hafte me khatam.

---

## Jodne layak baatein
- `!title` teeno pakadta hai: `""`, `null`, `undefined` - kyunki teeno falsy hai
- `title == null` sirf do pakadta hai: `null` aur `undefined` ([[params_vs_body]] wale note me bhi hai)
- `Object.keys(obj).length` pe `!` lagana safe hai, kyunki `0` falsy hai
