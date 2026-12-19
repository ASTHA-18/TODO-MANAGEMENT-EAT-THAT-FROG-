# PUT vs PATCH

- **PUT** = poora todo replace karo -> client ko sab fields bhejne padenge, isliye "sab aaya kya?" wala check **zaroori** hai.
- **PATCH** = sirf jo bheja wo badlo -> wo check **hata do**, aur `updates` object sirf un fields se banao jo `undefined` nahi hai.

> Check likhne ka sahi tareeka `if(!title)` hai. `title==(""||null||undefined)` kaam nahi karta - bracket khud solve hokar sirf `undefined` bach jata hai, aur khali string `""` nikal bhagti hai.
