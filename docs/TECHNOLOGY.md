# Balouch Tailors: Technology aur Seekhne ki Guide

Is project mein kaunsi technology lagi hai, **kya kaam** karti hai, **kyun** chuni gayi, aur use **seekhne ke liye kya parhna** hai. Har hisse mein isi project ki file ka link hai, taake parhi hui cheez asal code mein dekh sakein.

System ke features ke liye: [MANUAL.md](MANUAL.md)

## Fehrist

1. [Bari tasveer](#1-bari-tasveer)
2. [Ek button dabane par kya hota hai](#2-ek-button-dabane-par-kya-hota-hai)
3. [Frontend](#3-frontend)
4. [Backend](#4-backend)
5. [Database](#5-database)
6. [Login aur security](#6-login-aur-security)
7. [Tests aur hosting](#7-tests-aur-hosting)
8. [Is project ke khaas tareeqe](#8-is-project-ke-khaas-tareeqe)
9. [Folder ka naqsha](#9-folder-ka-naqsha)
10. [Kis tarteeb se seekhein](#10-kis-tarteeb-se-seekhein)
11. [Mashq](#11-mashq)
12. [Apne computer par chalana](#12-apne-computer-par-chalana)

---

## 1. Bari tasveer

Ye **MERN** project hai: **M**ongoDB, **E**xpress, **R**eact, **N**ode.js.

```
 Browser                      Server                    Database
 React (screen)   ──JSON──▶   Node + Express   ──────▶  MongoDB
                  ◀──JSON──   (qaide, hisaab)  ◀──────  (record)
 Vercel par                   Heroku par                Atlas par
```

| Hissa | Misal | Kaam |
|---|---|---|
| **Frontend** | Dukan ka counter | Jo user dekhta aur dabata hai |
| **Backend** | Dukan ka munshi | Ijazat check karna, hisaab lagana, qaide lagana |
| **Database** | Register | Sab record sambhal kar rakhna |

Frontend aur backend **do alag Git repositories** hain. Backend `BT_backend` folder mein hai.

---

## 2. Ek button dabane par kya hota hai

Misal: All Orders par aap ne status *In Progress* kiya. Ye safar samajh aa gaya to poora project samajh aa jayega.

| # | Kya hua | File |
|---|---|---|
| 1 | React ne aap ka click suna | [Allorders.jsx](../src/pages/Allorders.jsx) |
| 2 | Hook `useUpdateOrderStatus` chala | [useOrder.js](../src/hooks/useOrder.js) |
| 3 | Axios ne login token laga kar request bheji | [axios.js](../src/api/axios.js) |
| 4 | Express ne request li aur security ke marhale chalaye | [server.js](../BT_backend/server.js) |
| 5 | Route ne login aur admin hona check kiya | [orderRoutes.js](../BT_backend/routes/orderRoutes.js) |
| 6 | Controller ne qaida dekha: kya ye status badal sakta hai? | [orderController.js](../BT_backend/controllers/orderController.js) |
| 7 | Mongoose ne MongoDB mein save kiya | [Order.js](../BT_backend/models/Order.js) |
| 8 | Jawab wapas aaya, TanStack Query ne list taza ki | [refresh.js](../src/hooks/refresh.js) |

---

## 3. Frontend

### React 19

- **Kya hai:** screen ko chote hisson (**components**) se banane ki library.
- **Yahan kahan:** [src/pages](../src/pages) mein poore pages, [src/components](../src/components) mein chote hisse.
- **Kyun:** ek dafa banaya hua hissa baar baar lagta hai. Data badle to screen khud badalti hai.
- **Seekhein:** JSX → components aur props → `useState` → lists aur `key` → forms → `useEffect` → custom hooks.
- **Yahan se shuru karein:** [Pagination.jsx](../src/components/Pagination.jsx). Choti file hai aur kai pages par lagi hai.

```jsx
const [currentPage, setCurrentPage] = useState(1);
// currentPage: abhi ki value. setCurrentPage(2): value badlo aur screen dobara banao
```

`lazy()` bhi dekhein, [App.jsx](../src/App.jsx) mein. Har page tab download hota hai jab khule, is liye website ka visitor admin panel download nahi karta.

### Vite 8

- **Kya hai:** development server aur build tool.
- **Yahan kahan:** [vite.config.js](../vite.config.js).
- **Kyun:** code save karte hi browser mein nazar aata hai, aur `npm run build` live website ke liye choti files banata hai.
- **Seekhein:** `npm run dev`, `npm run build`, aur `VITE_` wale environment variables.

### Tailwind CSS 4

- **Kya hai:** tayar CSS classes jo seedha JSX mein likhi jati hain.
- **Yahan kahan:** har component mein. Apna golden rang [index.css](../src/index.css) mein `gold` ke naam se hai.
- **Kyun:** alag CSS files nahi banani partin, aur rang ek jagah se badalta hai.
- **Seekhein:** pehle **aam CSS** (box model, flexbox, grid), phir Tailwind.

```jsx
<div className="p-3 sm:p-6 bg-gold rounded">
// p-3: andar ki jagah. sm:p-6: bari screen par zyada jagah. bg-gold: hamara golden rang
```

### React Router 7

- **Kya hai:** pate (URL) ke hisaab se page dikhana, baghair poori website dobara load kiye.
- **Yahan kahan:** [App.jsx](../src/App.jsx) mein sab routes, [AdminLayout.jsx](../src/Layouts/AdminLayout.jsx) mein login ki rok.
- **Seekhein:** `Route`, `useNavigate`, `useParams` (`/orders/edit/:id` ka id), `useSearchParams`, nested routes.
- **Achi misal:** [useNavigationState.js](../src/hooks/useNavigationState.js) khula hua tab URL mein rakhta hai, is liye refresh par wahi tab khulta hai.

### TanStack Query 5

- **Kya hai:** server ka data lana, yaad rakhna aur taza karna.
- **Yahan kahan:** [src/hooks](../src/hooks) ki `use...js` files.
- **Kyun:** is ke baghair har page par loading, error aur dobara lane ka code khud likhna parta.
- **Seekhein:** `useQuery` (parhna), `useMutation` (badalna), `queryKey`, `invalidateQueries`, `staleTime`.

```js
useQuery({
  queryKey: ['orders', params],                          // is data ka naam
  queryFn: async () => (await API.get('/orders', { params })).data
});
```

### Axios

- **Kya hai:** server ko request bhejne ka tool.
- **Yahan kahan:** [axios.js](../src/api/axios.js).
- **Kyun:** is ke **interceptors** har request par login token khud lagate hain, aur token khatam ho to chupke se naya le aate hain.
- **Seekhein:** HTTP methods (GET, POST, PUT, DELETE), status codes (200, 400, 401, 403, 404, 500), `async/await`, interceptors.

### Zustand

- **Kya hai:** wo data jo kai pages ko chahiye, ek jagah rakhna.
- **Yahan kahan:** [authStore.js](../src/Store/authStore.js): kaun login hai.
- **TanStack Query se farq:** Query **server ka data** rakhti hai, Zustand **browser ka apna haal**.
- **Seekhein:** `create`, `set`, `persist`. Choti si file hai, poori parh lein.

### i18next (Urdu / English)

- **Kya hai:** ek system ko kai zubanon mein dikhana.
- **Yahan kahan:** [src/i18n](../src/i18n). Urdu alfaaz [ui.ur.json](../src/i18n/locales/ui.ur.json) mein.
- **Khaas baat:** screens English mein likhi hain, aur screen par jane se pehle har lafz Urdu file mein dhoonda jata hai.
- **Naya lafz likhein to:** us ki ek line `ui.ur.json` mein bhi likhein, warna Urdu mein wo English hi rahega.

### Choti libraries

| Library | Kaam | Misal |
|---|---|---|
| **react-icons** | Icons | [AdminSidebar.jsx](../src/Layouts/AdminSidebar.jsx) |
| **react-toastify** | Kone mein "Saved" jaisa paigham | [main.jsx](../src/main.jsx) |
| **ESLint** | Code ki ghaltiyan pakarna | `npm run lint` |

### Browser ki apni sahulatein

| Sahulat | Kahan use hui |
|---|---|
| Camera | Kapre ki tasveer ([AdminOrder.jsx](../src/pages/AdminOrder.jsx)) |
| Speech Recognition | Voice Typing, usi file mein |
| `window.print()` | Sab parchiyan ([PrintSlip.jsx](../src/components/print/PrintSlip.jsx)) |
| localStorage | Zuban, kaghaz ka size aur login yaad rakhna |

---

## 4. Backend

### Node.js

- **Kya hai:** JavaScript ko browser ke bahar, server par chalana.
- **Kyun:** frontend aur backend dono ek hi zuban mein.
- **Seekhein:** `require` aur `module.exports`, npm, `async/await`, environment variables.
- **Farq:** frontend `import` likhta hai, backend `require`. Kaam ek hi hai, tareeqa purana aur naya.

### Express 5

- **Kya hai:** server ka dhancha: kaunsa pata kaunsa code chalaye.
- **Yahan kahan:** [server.js](../BT_backend/server.js) se shuru.
- **Seekhein:** routes, `req` aur `res`, **middleware**, error handling, REST API.

Backend ke hisse:

| Folder | Sawal jis ka jawab deta hai |
|---|---|
| [routes](../BT_backend/routes) | Ye pata kis ke liye hai, aur kis ko ijazat hai? |
| [middleware](../BT_backend/middleware) | Kaam se pehle kya check karna hai? |
| [controllers](../BT_backend/controllers) | Ab karna kya hai? |
| [services](../BT_backend/services) | Hisaab ka asal formula kya hai? |
| [models](../BT_backend/models) | Record kis shakal mein save hota hai? |
| [utils](../BT_backend/utils) | Chote madadgaar functions |

**Middleware** ko chowkidaar samjhein. Request har chowkidaar se guzarti hai, aur har ek use aage bhej sakta hai ya rok sakta hai:

```js
router.put('/:id/cancel', protect, adminOnly, cancelOrder);
//                        login?   admin?     phir asal kaam
```

### Backend ki libraries

| Library | Kaam | Kahan |
|---|---|---|
| **multer** | Browser se aayi tasveer lena (5 MB tak) | [cloudinary.js](../BT_backend/config/cloudinary.js) |
| **sharp** | Tasveer ko halki WebP mein badalna | wahi file |
| **cloudinary** | Tasveer internet par rakhna. Database mein sirf link | wahi file |
| **nodemailer** | Password reset ki email | [sendEmail.js](../BT_backend/utils/sendEmail.js) |
| **compression** | Jawab ko chota karke bhejna | [server.js](../BT_backend/server.js) |
| **dotenv** | Khufiya cheezein `.env` file se parhna | [server.js](../BT_backend/server.js) |
| **nodemon** | Code badalne par server khud dobara chalana | `npm run dev` |

---

## 5. Database

### MongoDB

- **Kya hai:** database jo record ko JSON jaisi shakal mein rakhta hai. Ek record **document**, aur ek qism ke sab documents **collection**.
- **Kyun:** ek order ke andar us ke suits, aur suit ke andar us ke add-ons, sab ek hi document mein aa jate hain.
- **Kahan:** MongoDB Atlas, yani MongoDB ki apni cloud service.

### Mongoose 9

- **Kya hai:** Node aur MongoDB ke beech ka pul. **Schema** batata hai ke record mein kya kya hoga.
- **Seekhein:** Schema aur Model → `find`, `create`, `save` → `populate` → `lean` → index → aggregate → transaction.
- **Yahan se shuru karein:** [Pricing.js](../BT_backend/models/Pricing.js) sab se asaan. [Order.js](../BT_backend/models/Order.js) sab se bari.

```js
Order.findById(id).populate('customer', 'name phone')
// order mein sirf customer ki id hai. populate us ka naam aur phone bhi le aata hai
```

### Ahem collections

| Model | Kya rakhta hai |
|---|---|
| **Customer** | Maloomat, naap, pasand aur family |
| **Order** | Suits, un ka status, bill aur deliveries |
| **Payment** | Har raseed. Customer ka khata isi se banta hai |
| **Worker**, **WorkerLedger**, **WorkerPayment** | Karigar, us ki mazdoori aur salary |
| **Supplier**, **SupplierLedger**, **Expense** | Vendor ka khata aur kharcha |
| **TailoringService**, **Template**, **ShopSetting** | Order ke rates, naap ke khane, dukan ki settings |
| **Catalogue**, **Offer**, **Pricing** | Website ka maal |
| **User**, **Session** | Admin aur khule hue logins |
| **AuditLog** | Kis ne cancel, void ya delete kiya aur kyun |
| **Counter**, **IdempotencyKey** | Agla number, aur double click se bachao |

### Teen baatein jo zaroor samajhni chahiyein

- **Index:** kitab ke aakhir ki fehrist. Is ke baghair MongoDB har dafa poori collection parhta hai.
- **Transaction:** "sab ho ya kuch na ho". Delivery mein order, payment aur khata teenon badalte hain; beech mein ghalti ho to teenon wapas. Dekhein [withTransaction.js](../BT_backend/utils/withTransaction.js).
- **Pagination:** sab orders ek sath nahi, 10-10 karke bhejna.

---

## 6. Login aur security

| Cheez | Kis khatre se bachati hai | File |
|---|---|---|
| **bcryptjs** | Database chori ho to bhi asal password nahi milta, sirf us ka hash | [User.js](../BT_backend/models/User.js) |
| **jsonwebtoken (JWT)** | Har request par sabit karta hai ke aap kaun hain | [authTokens.js](../BT_backend/utils/authTokens.js) |
| **cookie-parser** | Refresh token wali cookie parhna | [authController.js](../BT_backend/controllers/authController.js) |
| **express-rate-limit** | Baar baar password guess karna | [rateLimiters.js](../BT_backend/middleware/rateLimiters.js) |
| **helmet** | Browser ko hifazati hidayat bhejna | [server.js](../BT_backend/server.js) |
| **cors** | Sirf hamari website browser se API use kar sake | [server.js](../BT_backend/server.js) |
| **sanitizeInput** | Database ko dhoka dene wali input (NoSQL injection) | [sanitizeInput.js](../BT_backend/middleware/sanitizeInput.js) |

### Login kaise chalta hai

Do tokens hain:

- **Access token:** 15 minute ka pass. Har request ke sath jata hai.
- **Refresh token:** 30 din ka pass. Aisi cookie mein rehta hai jise JavaScript nahi parh sakti. Is ka kaam sirf naya access token lena hai.

Fayda: access token chori bhi ho to jald bekaar ho jata hai, aur user ko har 15 minute baad login nahi karna parta. Logout par session database se mit jata hai, is liye purana token foran band.

> **`.env` file kabhi GitHub par na dalein aur na kisi ko bhejein.** Is mein database aur email ki chabiyan hain.

---

## 7. Tests aur hosting

### Tests

| Tool | Kaam |
|---|---|
| **Jest** | Tests chalana aur natija batana |
| **Supertest** | API ko asal request ki tarah bulana |
| **mongodb-memory-server** | Test ke liye waqti database, taake asal data na chhere |

101 tests hain, zyada tar paise ke hisaab ke. [accountingCore.test.js](../BT_backend/tests/accountingCore.test.js) se shuru karein: ye dikhati hai ke formula se kya jawab aana chahiye.

### Hosting

| Service | Kya chalta hai |
|---|---|
| **Vercel** | Frontend |
| **Heroku** | Backend |
| **MongoDB Atlas** | Database |
| **Cloudinary** | Tasveerein |
| **GitHub** | Code |

> **GitHub par push karte hi live system badal jata hai.** Backend Heroku par aur frontend Vercel par khud deploy hota hai. Is liye push se pehle test chalayein.

`vercel.json` har pate par `index.html` deta hai, warna `/admin/dashboard` par refresh karne se 404 aata.

---

## 8. Is project ke khaas tareeqe

Ye kisi library ka naam nahi, balke samajhdari ke faisle hain. Interview aur agle projects dono mein kaam aayenge.

1. **Browser par bharosa nahi.** Browser jo rate bheje, server apni list se milata hai. Dekhein [orderPricing.js](../BT_backend/utils/orderPricing.js).
2. **Khata payments se banta hai.** Customer ka baqaya orders aur payments se dobara gina ja sakta hai, is liye number ghalat ho kar atakta nahi. Dekhein [accountingCore.js](../BT_backend/services/accountingCore.js).
3. **Formula alag, database alag.** `accountingCore.js` aur [capacityCore.js](../BT_backend/services/capacityCore.js) mein sirf hisaab hai. Is liye test aasan hai.
4. **Idempotency.** Har save ke sath ek anokha number jata hai. Do dafa click ho to server doosri dafa wahi purana jawab deta hai, paise do dafa nahi katte.
5. **Paise ka record mitate nahi.** Payment *void* hoti hai, delete nahi.
6. **Debounce.** Search har harf par request nahi bhejti, likhna rukne ka intezar karti hai. Dekhein [useDebouncedValue.js](../src/hooks/useDebouncedValue.js).

---

## 9. Folder ka naqsha

```
Balouch_Tailors/
├── index.html            Website ka pehla page
├── vite.config.js        Vite ki settings
├── docs/                 Ye files
├── src/
│   ├── main.jsx          React yahan se shuru hota hai
│   ├── App.jsx           Sab pages ke pate
│   ├── pages/            Poore pages
│   ├── components/       Chote hisse
│   ├── Layouts/          Admin ka sidebar aur navbar
│   ├── hooks/            Server se data lana
│   ├── api/axios.js      Server se rabta
│   ├── Store/            Login ka haal
│   ├── utils/            Madadgaar functions
│   └── i18n/             Urdu / English
└── BT_backend/
    ├── server.js         Server yahan se shuru hota hai
    ├── routes/  controllers/  services/  models/
    ├── middleware/  utils/  config/
    └── tests/
```

### Packages jo likhe hain magar use nahi ho rahe

| Package | Kahan |
|---|---|
| `lucide-react`, `react-to-print` | Frontend |
| `autoprefixer`, `postcss` | Frontend. Tailwind 4 ko in ki alag zaroorat nahi |
| `multer-storage-cloudinary` | Backend |

In ko seekhne par waqt na lagayein.

---

## 10. Kis tarteeb se seekhein

Har marhale ke baad usi ki file is project mein kholein. Agla marhala tab shuru karein jab us file ko apne alfaaz mein samjha sakein.

| # | Kya seekhein | Is project mein kya parhein | Kahan se seekhein |
|---|---|---|---|
| 1 | HTML aur CSS (flexbox, grid) | Browser mein website par right click → Inspect | [MDN](https://developer.mozilla.org) |
| 2 | JavaScript: functions, arrays (`map`, `filter`, `reduce`), objects, `async/await` | [formatters.js](../src/utils/formatters.js) | [javascript.info](https://javascript.info) |
| 3 | Git: commit, branch, push | `git log` | [git-scm.com](https://git-scm.com/book) |
| 4 | React ki bunyad | [Pagination.jsx](../src/components/Pagination.jsx), phir [AdminPricing.jsx](../src/pages/AdminPricing.jsx) | [react.dev/learn](https://react.dev/learn) |
| 5 | Tailwind | Usi page ki classes badal kar dekhein | [tailwindcss.com](https://tailwindcss.com/docs) |
| 6 | React Router | [App.jsx](../src/App.jsx) | [reactrouter.com](https://reactrouter.com) |
| 7 | Node aur Express | [pricingRoutes.js](../BT_backend/routes/pricingRoutes.js), [pricingController.js](../BT_backend/controllers/pricingController.js) | [expressjs.com](https://expressjs.com) |
| 8 | MongoDB aur Mongoose | [Pricing.js](../BT_backend/models/Pricing.js) | [mongoosejs.com](https://mongoosejs.com/docs) |
| 9 | Axios aur TanStack Query | [usePricing.js](../src/hooks/usePricing.js) | [tanstack.com/query](https://tanstack.com/query/latest) |
| 10 | Login: hash, JWT, cookies | [authMiddleware.js](../BT_backend/middleware/authMiddleware.js) | [jwt.io](https://jwt.io/introduction) |
| 11 | Hisaab, transactions, tests | [accountingCore.js](../BT_backend/services/accountingCore.js) aur us ke tests | [jestjs.io](https://jestjs.io) |

**Pricing** ka feature is liye baar baar aata hai ke ye sab se chota **mukammal** feature hai: page, hook, route, controller aur model. Pehle isi ko poora samjhein, phir Customers, aur aakhir mein Orders.

---

## 11. Mashq

Apne computer par, alag Git branch mein karein. Asaan se mushkil:

1. Kisi button ka rang badlein aur browser mein dekhein.
2. Ek naya English lafz likhein aur us ka Urdu `ui.ur.json` mein dalein.
3. Pricing ki table mein tarteeb ka button lagayein (sasta pehle).
4. Pricing mein ek naya khana jorein: model → controller → hook → page.
5. [accountingCore.test.js](../BT_backend/tests/accountingCore.test.js) mein ek naya test likhein: advance 1,000 aur bill 3,150 ho to delivery ke baad baqaya kitna?
6. Bilkul naya chota feature banayein, jaise dukan ke notes ki list, sab hisson ke sath.

**Atak jayein to:** browser mein F12 dabayein. *Console* mein React ki ghalti, *Network* mein server ka jawab, aur backend ke terminal mein server ki ghalti nazar aati hai.

---

## 12. Apne computer par chalana

Node.js install hona chahiye. Do terminal kholein.

**Backend** (port 3000):

```bash
cd BT_backend
npm install
npm run dev
```

**Frontend** (port 5173):

```bash
npm install
npm run dev
```

Phir browser mein `http://localhost:5173` kholein.

Backend ko `BT_backend/.env` file chahiye. Us mein ye naam hote hain: `PORT`, `MONGO_URI`, `JWT_SECRET`, `ALLOWED_ORIGINS`, `FRONTEND_URL`, `CLOUDINARY_...` aur `EMAIL_...`.

> **Khabardar:** `MONGO_URI` jis database ka ho, computer par kiya hua kaam usi mein save hota hai. Mashq ke liye alag test database rakhein, live wala nahi.

| Command | Kahan | Kaam |
|---|---|---|
| `npm run dev` | dono | Development mein chalana |
| `npm run build` | frontend | Live website ki files banana |
| `npm run lint` | frontend | Code ki ghaltiyan dekhna |
| `npm test` | backend | Sab tests chalana |
