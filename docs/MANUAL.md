# Balouch Tailors: System Manual

Is file mein system ka har page, tab aur button likha hai: **wo kya karta hai** aur **kyun banaya gaya hai**. Button aur page ke naam English mein hain taake screen se mila sakein.

Code aur technology ke liye alag file hai: [TECHNOLOGY.md](TECHNOLOGY.md)

## Fehrist

1. [System ek nazar mein](#1-system-ek-nazar-mein)
2. [Pehli dafa setup](#2-pehli-dafa-setup)
3. [Rozana ka kaam: shuru se aakhir tak](#3-rozana-ka-kaam-shuru-se-aakhir-tak)
4. [Customer ki website](#4-customer-ki-website)
5. [Admin panel](#5-admin-panel)
6. [Order banana aur edit karna](#6-order-banana-aur-edit-karna)
7. [Order ki details, QC, delivery aur cancel](#7-order-ki-details-qc-delivery-aur-cancel)
8. [Karigar ka portal](#8-karigar-ka-portal)
9. [Print aur parchiyan](#9-print-aur-parchiyan)
10. [Hisaab ke qaide](#10-hisaab-ke-qaide)
11. [Kaun kya kar sakta hai](#11-kaun-kya-kar-sakta-hai)
12. [Aam masle aur un ka hal](#12-aam-masle-aur-un-ka-hal)
13. [Alfaaz ka matlab](#13-alfaaz-ka-matlab)

---

## 1. System ek nazar mein

System ke teen hisse hain:

| Hissa | Kaun use karta hai | Kis kaam ke liye |
|---|---|---|
| **Website** | Customer | Services, designs aur rates dekhna, apna order track karna |
| **Admin panel** | Dukan ka malik | Orders, customers, khata, karigar, kharcha, reports |
| **Karigar portal** | Karigar | Apne suits, naap aur kamai dekhna; ijazat ho to order book aur deliver karna |

### Login ke pate

Admin aur karigar dono ek hi browser mein sath login reh sakte hain. Website ke menu mein login ka link nahi hai. Pata khud likhna hota hai, is liye browser mein bookmark kar lein.

| Page | Pata |
|---|---|
| Admin login | `/admin/login` |
| Karigar login | `/worker/login` |
| Pehla admin banana (sirf ek dafa) | `/admin-register` |

---

## 2. Pehli dafa setup

Naya system chalate waqt ye kaam isi tarteeb se karein.

1. **Admin account banayein** (`/admin-register`). Pehla account bante hi ye page band ho jata hai, taake koi aur admin na ban sake.
2. **Shop Settings → General**: dukan ka naam, phone, pata aur logo. Yehi har parchi aur website par aate hain.
3. **Shop Settings → Rates**: garment categories (jaise Shalwar Qameez) aur add-ons ke rate. **In ke baghair order nahi banega.**
4. **Shop Settings → Templates**: naap ke khane, jaise Lambai, Bazu, Tera.
5. **Shop Settings → Capacity**: dukan rozana kitne suits si sakti hai.
6. **Karigars & Workers**: har karigar ka account aur fi suit wage.
7. **Website ka maal**: Design Catalogue, Services aur Rates & Pricing.

---

## 3. Rozana ka kaam: shuru se aakhir tak

Ek order ka poora safar:

| Qadam | Kya karna hai | Kahan |
|---|---|---|
| 1 | Customer register karein aur naap likhein | Customers |
| 2 | Order book karein, advance lein, parchi print karein | Customer profile → New Order |
| 3 | Suit karigar ko dein, job parchi print karein | All Orders → View Details |
| 4 | Karigar suit bana kar **Submit QC** dabata hai | Karigar portal |
| 5 | Suit check karein: **Approve** ya **Rework** | All Orders → View Details |
| 6 | Sab suits pass hote hi order khud **Completed** ho jata hai | Khud |
| 7 | Suit customer ko dein aur paise lein | **Deliver** button |
| 8 | Karigar ko salary dein | Karigars & Workers |

### Order ke status

| Status | Matlab |
|---|---|
| **Pending** | Order book hua, kaam shuru nahi |
| **In Progress** | Kaam chal raha hai |
| **Completed** | Sab suits tayar, customer ka intezar |
| **Delivered** | Sab de diya. Order lock ho jata hai |
| **Cancelled** | Order khatam. Ye bhi lock ho jata hai |

*Partly Delivered* alag status nahi, ek nishan hai: kuch suits de diye, kuch baqi hain.

### Suit ke status

Har suit ka apna status hota hai, order se alag:

`Pending` → `Assigned` → `Submitted for Inspection` → `Stitched`

Naqs nikle to `Rework Required` ho jata hai, aur karigar theek karke dobara submit karta hai.

---

## 4. Customer ki website

| Page | Kya karta hai | Kyun |
|---|---|---|
| **Home** | Hero tasveer, services, catalogue, rates aur dukan ka pata ek hi page par | Naye customer ko dukan ka taaruf |
| **Services** | "What we offer our Clients" ke cards. **Learn More** se poori tafseel | Kaunsa kaam hota hai |
| **Catalogue** | Categories ke hisaab se designs. **View Design** se bari tasveer; **Inquire on WhatsApp** se usi design par message | Customer design pasand karke seedha rabta kare |
| **Pricing** | Rates ki table | Customer pehle se rate jaan le |
| **Contact** | Pata, phone, waqt, aur **Get Directions** se map | Dukan tak pohanchna |

### Order tracking

- **Kahan:** parchi ka QR code scan karein, ya `/track/` ke baad order number likhein.
- **Kya mangta hai:** customer ke phone ke **aakhri 4 digits**. Is se koi dusra shakhs sirf number badal kar kisi ka order nahi dekh sakta.
- **Kya dikhata hai:** naam, booking aur delivery ki tareekh, kaam kis marhale par hai, aur har suit ka haal.
- **Kya nahi dikhata:** paise ya phone number.

### Zuban ka button (English / اردو)

Poora system Urdu ya English mein dikhata hai. Pasand isi browser mein yaad rehti hai. Customer ka naam aur notes waise hi rehte hain jaise likhe gaye.

---

## 5. Admin panel

### 5.1 Dashboard

Subah sab se pehle dekhne wala page.

| Hissa | Kya karta hai |
|---|---|
| **Book New Order** | Customers page kholta hai, kyun ke order customer se shuru hota hai |
| **QC Inspection** | Wo orders jin ka suit check hona baqi hai. Bracket mein tadaad |
| **Financial Reports**, **Customers** | In pages ke shortcut |
| **6 cards** | Kul suits, cutting baqi, silai mein, QC mein, rework mein, aur tayar |
| **Deliveries ki list** | *Due Today*, *Next 3 Days*, *Next Week*, *Overdue*, *All Deliveries* |

*Overdue* ka tab sirf tab nazar aata hai jab koi order late ho.

### 5.2 Design Catalogue

- **Kya:** website ke designs. Tasveer lagayein, category chunein (Shalwar Qameez, Shirts ya Kurta), badlein ya hatayein.
- **Kyun:** customer dukan aaye baghair design dekh sake.
- **Tip:** tasveer khari (3:4) ho, jaise 750 × 1000 px.

### 5.3 Services

- **Kya:** website ke "What we offer" cards.
- **Options:** title, tafseel, features ki list, tasveer, aur **Display Order** (kaunsa card pehle aaye). **Preview** se dekh sakte hain ke card kaisa lagega.

### 5.4 Rates & Pricing

- **Kya:** website par dikhne wali rate list: naam, tafseel, waqt aur rate.

> **Ghaur karein:** ye rate **sirf website par** dikhte hain. Order ke bill mein jo rate lagta hai wo **Shop Settings → Rates** se aata hai. Rate badle to dono jagah badlein.

### 5.5 Customers

Sab customers ki list. Naam, phone ya ID se talash hoti hai, aur har ek ka baqaya ya jama samne hota hai.

**Add New Customer** mein naam aur phone zaroori hain. WhatsApp, sheher, CNIC, tasveer, pata aur naap baad mein bhi de sakte hain. Ek phone number par do customers nahi ban sakte.

#### Customer ki profile

Upar ke buttons: WhatsApp, maloomat badalna, naya naap, naya order aur profile delete.

| Tab | Kya hai | Kyun |
|---|---|---|
| **Overview** | Maloomat, aur **Permanent Stitching Preferences**: collar, bazu, daman, jeb, patti, silai | Pasand ek dafa likhein, agle order mein khud lag jati hai |
| **Family** | Ghar ke log | Ek ghar ka ek hi khata |
| **Measurements** | Har garment ka alag naap, tareekh aur notes ke sath | Dobara naap lene ki zaroorat nahi |
| **Orders** | Purane aur naye sab orders, status ke filter ke sath | Poori history |
| **Payments** | Khata: kitna lena hai, kitna jama hai, aur har len-den | Paise ka saaf hisaab |

#### Payments tab ke buttons

| Button | Kya karta hai |
|---|---|
| **Receive Payment** | Purana baqaya wasool. Khud sab se purane baqaye par lagta hai, ya aap order chun lein. Zyada raqam customer ke credit mein chali jati hai |
| **Pay** | Sirf usi order ka baqaya |
| **Refund Credit** | Customer ke jama paise wapas dena |
| **Print Statement** | Poora khata print ya PDF |
| **WhatsApp** | Customer ko WhatsApp par message |

#### Family

Ghar ka ek **Family Head** hota hai. Orders aur khata head par, naam aur naap har member ke apne. Har naya customer akela hota hai; jab us mein pehla member jore to wo head banta hai.

| Button | Kya karta hai |
|---|---|
| **Add Member** | Bacha ya ghar ka fard. Sirf naam zaroori hai |
| **Link Existing Customer** | Pehle se register customer ko family mein lana. Us ke purane order aur khata usi ke naam rehte hain |
| **Add Size** | Us member ka naap |
| **New Order** | Order head par, suit us member ke liye |
| **Make Head** | Head badalna. System poochta hai ke purana khata naye head par jaye ya purane ke paas rahe |
| **Make Independent** | Member ko alag customer banana. Us ka apna phone chahiye. Purane family bill head ke paas rehte hain |

Rishta: *Son*, *Brother* ya *Other*. Other mein khud likh sakte hain, jaise Bhatija.

> Family member par alag order nahi banta. Order head par banta hai aur suit par member chuna jata hai.

#### Customer delete kab nahi hota

Jab us ke orders ya payments hon, khata zero na ho, ya wo family head ho. Is se hisaab ka record bacha rehta hai.

### 5.6 Contact Diary

- **Kya:** sab customers ke phone aur WhatsApp number ek jagah.
- **Copy All Numbers:** sab WhatsApp number copy, taake broadcast list ya group mein daal sakein.
- **WhatsApp:** usi customer ki chat kholta hai.
- Ghalat number laal nazar aata hai aur copy mein shamil nahi hota. Profile mein ja kar theek karein.

### 5.7 Karigars & Workers

**Add New Karigar** ke khane:

| Khana | Matlab |
|---|---|
| **Phone Number** | Isi se karigar login karta hai |
| **Password** | Kam az kam 8 characters aur ek khaas nishan, jaise `@` |
| **Stitching Wage** | Fi suit mazdoori. Suit assign karte waqt yehi lagti hai |
| **Specialization** | Complete Suit, Kameez, Cutter, Helper waghera |
| **Allow Order Booking** | Karigar bhi order book kar sake |
| **Allow Order Delivery & Cash Collection** | Karigar suit de aur paise le sake |
| **Worker Active** | Band karein to login foran khatam, aur naya kaam nahi milta |

**Advance** button se karigar ko diya hua kharcha likha jata hai. Ye agli salary se khud kat jata hai.

#### Karigar Ledger & Salary Manager

Karigar ki profile mein **View Khata Statement & Salary** se khulta hai.

| Tab | Kya hai |
|---|---|
| **Assigned** | Abhi us ke paas kaunse suits hain |
| **Stitched** | Kaunse suits pass hue |
| **Ledger / Khata** | Har suit ki mazdoori aur har advance. Jo entry paid nahi hui wo badal ya hata sakte hain |
| **Calculate & Pay Salary** | Tareekh chunein, hisaab dekhein, phir pay karein |
| **Payment History** | Di hui salaries aur un ki slip |

Karigar tab tak delete nahi hota jab tak us ki mazdoori ya advance baqi ho. Us waqt **inactive** kar dein.

### 5.8 Expenses & Khata

**Material Vendors** (bukram, button, dhaga wali dukanein):

| Button | Kya karta hai |
|---|---|
| **Add new Vender** | Nayi dukan ka khata |
| **Purchase** | Kharida hua maal. *Outstanding Due* yani udhar, *Paid Cash Directly* yani naqad |
| **Khata Book** | Vendor ka poora hisaab. Tareekh ka filter, **Pay Vendor** aur **Print Statement** |
| **Delete Vendor** | Sirf tab jab us ka koi paisa baqi na ho |

**Shop Expenses** (kiraya, bijli, chai, machine ka tel): naam, category, raqam, tareekh, kis ko diya aur kaise diya. Yahan se maal ki khareed delete karein to vendor ke khate se bhi nikal jati hai; us udhar par payment ho chuki ho to delete nahi hoti.

### 5.9 Financial Reports

Upar se waqt chunein: *Today*, *Month Wise*, *Yearly*, *Custom Date* ya *All Time*.

| Khana | Matlab |
|---|---|
| **Total Work / Sales** | Is arse mein **deliver** hue suits ki raqam |
| **Total Expenses** | Karigaron ki mazdoori + dukan ka kharcha aur maal |
| **Net Business Profit** | Sales − Expenses |
| **Total Receiving** | Is arse mein haath mein aaye paise (wapsi nikal kar) |
| **Amount Receivable** | Customers se abhi kitna lena hai |
| **Amount Payable** | Karigaron aur vendors ko abhi kitna dena hai |
| **Active Orders Pipeline** | Jo orders abhi deliver nahi hue. Ye sales mein nahi gine jate |

*Receivable* aur *Payable* **aaj ka** haal batate hain. Tareekh badalne se ye nahi badalte.

> **Receiving aur Profit alag cheezein hain.** Advance aaya to receiving barhti hai, magar sales tab banti hai jab suit de diya jaye.

### 5.10 Invoices & Payments

Har order ka bill aur us ki payment ka haal.

- **Cards:** aaj ka cash, aadhe paid orders, kul udhar, poore paid aur bilkul unpaid.
- **Filter:** All, Partial, Paid, Unpaid.
- **Settle:** baqi raqam wasool karna. **WhatsApp:** customer ko message. **Print Slip:** parchi.

### 5.11 All Orders

Sab orders ki list. Order number, naam ya phone se talash.

- **Filter:** All, Active, Partly Delivered, QC Inspection, aur har status.
- **Status ka dropdown:** order ka marhala badalna. *Completed* tab tak nahi hota jab tak sab suits pass na hon.
- **Deliver:** suit dena aur paise lena.
- **View Details:** order ki poori tafseel ([hissa 7](#7-order-ki-details-qc-delivery-aur-cancel)).
- **Delete:** sirf ghalti se bana order. Payment, delivery ya mazdoori likhi ho to delete nahi hota, **Cancel** karein.

### 5.12 Booking Calendar

- **Kya:** har tareekh par kitne suits aur liye ja sakte hain.
- **Kyun:** itna kaam na pakrein ke waqt par de na sakein.
- **Rang aur alfaaz:** *Available*, *Few places left*, *Full*, *Off*.
- **Tareekh par click:** us din ke orders, aur ye ke number kaise bana.

Number ek din ka nahi hota. 20 tareekh ka suit 20 se pehle kisi bhi din sil sakta hai, is liye system **aaj se us tareekh tak** ki gunjaish ginta hai aur pehle se liya hua kaam nikal deta hai.

### 5.13 Shop Settings

| Tab | Kya set hota hai |
|---|---|
| **Rates → Categories** | Garment ka naam aur base price. *Counts as how many suits*: Sherwani jaisa lamba kaam 2 ya 3 suit gina ja sakta hai |
| **Rates → Customizations** | Add-ons ke rate, jaise Double Silai ya Jali Kanta |
| **Templates** | Har garment ke naap ke khane |
| **General** | Naam, tagline, malik ka naam, phone, pata, logo. Sath hi parchi ka preview |
| **Capacity** | Rozana ke suits, haftawar chutti, Ramzan ya Eid ke khaas din, aur suit delivery se kitne din pehle tayar ho |

*Suits per day* khali chhor dein to calendar ki rok band ho jati hai.

### 5.14 Profile & Security

Upar daayin taraf apne naam par click karein. Naam, email aur password yahan badalta hai. Password badalne ke liye purana password zaroori hai.

**Password bhool gaye?** Login page par *Forgot Password*. Email par link aata hai jo **1 ghanta** chalta hai.

### 5.15 Measurements Directory

Sab customers ke naap ek jagah, cutting master ke liye. Is ka sidebar mein link nahi hai: `/admin/measurements` likh kar kholein.

---

## 6. Order banana aur edit karna

Rasta: **Customers → customer → New Order**.

### Hissa 1: Customer

Customer chunein. Us ka purana baqaya ya jama yahin nazar aa jata hai. Ye sirf ittila hai, naye bill mein nahi jurta.

### Hissa 2: Garments & Customizations

| Option | Kya karta hai |
|---|---|
| **Suit For** | Suit kis ka hai: customer ya family member. Naya member yahin se bhi ban sakta hai |
| **Garment Category** | Rate khud aa jata hai |
| **Add-on Customization** | Extra kaam. Rate bill mein jur jata hai |
| **Fabric & Color**, **Vol #** | Kapre ki pehchan |
| **Suit Price** | Rate list se aata hai. Sirf admin badal sakta hai |
| **Capture Photo**, **Gallery** | Kapre ki tasveer, taake suit badal na jaye |
| **Design Specifications** | Half Bain, Gol Daman, Front Pocket jaise tayar nishan |
| **Voice Typing** | Bol kar hidayat likhna. Chrome mein chalta hai |
| **Add Blank Suit** | Khali naya suit |
| **Add Suit (Same Specs as Above)** | Pichle suit jaisa hi naya suit |
| **Same as Suit #** | Kisi aur suit ki sab specs is mein copy |
| **Add Alteration** | Purane kapre ki tabdeeli, jaise lambai kam karna |

### Hissa 3: Order Summary

Har suit, add-on aur alteration ki raqam aur kul bill.

### Hissa 4: Delivery & Payment

| Option | Kya karta hai |
|---|---|
| **Booking Date**, **Delivery Due Date** | Tareekhein. Din bhara ho to system batata hai aur agli khali tareekh deta hai |
| **Book on this date anyway** | Admin bhare din par bhi book kar sakta hai. Karigar nahi kar sakta, server bhi use rokta hai |
| **Special Discount (%)** | Riayat. Sirf admin |
| **Advance Payment** | Pehle li hui raqam. Bill se zyada nahi ho sakti |

Save ke baad order number aur har suit ka number milta hai, jaise `BT-25-1`. Ye number kapre par laga dein. **Print Customer Booking Slip** se parchi nikalti hai.

### Edit karte waqt

- *Delivered* aur *Cancelled* order edit nahi hote.
- Order ka customer nahi badalta.
- Jis suit par kaam shuru ho gaya ya jo de diya, wo hataya nahi ja sakta.
- Purane suit ka rate wahi rehta hai jo booking ke waqt tha, chahe rate list badal jaye.

---

## 7. Order ki details, QC, delivery aur cancel

**View Details** mein order ki har cheez hai: customer, tareekhein, paisa, aur har suit ka naap aur tasveer.

### Karigar Assignment

| Button | Kya karta hai |
|---|---|
| **Karigar ki list** | Suit kis ko dena hai. **Owner / Self** ka matlab dukan ne khud banaya, mazdoori zero |
| **Approve** / **Pass & Stitched** | Suit pass. Mazdoori karigar ke khate mein chali jati hai |
| **Rework** | Naqs ki wajah likh kar wapas. Mazdoori ruk jati hai |

Suit QC mein ho ya pass ho chuka ho to karigar nahi badal sakte.

### Payments History

Har raseed ka number, tareekh, tareeqa aur raqam. Ghalat entry ho to **Void**: wajah likhein. Payment mitti nahi, sirf hisaab se nikal jati hai aur wajah ke sath nazar aati rehti hai.

### Deliver & Settle Payment

1. **Suits to Deliver Now:** kaunse suits abhi dene hain. Sab ya kuch.
2. **Received for this order bill:** is bill ke paise.
3. **Available Credit Balance:** customer ke jama paise bhi laga sakte hain.
4. **Previous Open Dues:** purana baqaya bhi sath wasool.
5. **Payment Method** aur note, phir confirm.

Aakhir mein delivery slip khulti hai, jo print ya WhatsApp ho sakti hai.

- **Kuch suits dein to** sirf unhi ki raqam customer par banti hai. Baqi advance agle suits ke liye rehta hai.
- **Sirf QC se pass suit diya ja sakta hai.** Baqi suits par "QC not passed" likha aata hai aur wo chune nahi ja sakte. Pehle un ko order ki details mein **Pass & Stitched** karein. Is se karigar ki mazdoori kabhi nahi rehti. Alteration par ye shart nahi.

### Deliveries aur dobara slip

Order ki details mein har delivery ki list hai. **Print Delivery Slip** wahi slip dobara nikalta hai, "copy" ke nishan ke sath.

### Cancel Order

Wajah likhna zaroori hai. Paise aa chuke hon to do raaste:

- **Keep in Customer Credit Balance:** paise agle order ke liye jama.
- **Refund Directly Now:** paise abhi wapas.

Kuch suits de chuke hon to button **Cancel Remaining Suits** ban jata hai aur sirf baqi suits cancel hote hain. Karigar ki jo mazdoori charh chuki hai wo khud wapas nahi hoti.

---

## 8. Karigar ka portal

`/worker/login` par phone number aur password se. Upar cards: pass hui kamai, pass suits, liya hua advance, aur baqi raqam.

| Tab | Kya hai |
|---|---|
| **Assigned** | Us ke suits. Naap aur specs dekhna, aur **Submit QC** |
| **In QC** | Jo suits malik check kar raha hai |
| **Rework** | Wapas aaye suits aur wajah. Sirf tab nazar aata hai jab koi ho |
| **Approved** | Pass hue suits aur un ki mazdoori |
| **Ledger** | Apna khata aur mili hui salaries |
| **Delivery Counter** | Suit dena aur paise lena. **Sirf ijazat walon ke liye** |

**Book Order** ka button bhi sirf ijazat walon ko milta hai. Karigar rate nahi badal sakta aur discount nahi de sakta.

---

## 9. Print aur parchiyan

| Parchi | Kis ke liye | Kahan se |
|---|---|---|
| **Booking Slip / Invoice** | Customer. Bill, baqaya aur tracking QR | Order save hone par, ya Print Slip |
| **Suit Job Parchi** | Karigar. Naap Urdu mein, specs aur hidayat | Order details → Print Parchi |
| **Delivery Slip** | Customer. Kya diya aur kya wasool hua | Delivery ke baad |
| **Customer Khata** | Customer ka poora hisaab | Customer → Payments |
| **Vendor Khata** | Dukan wale ka hisaab | Expenses → Khata Book |
| **Salary Slip** | Karigar | Payment History → Receipt |

**Print ke options:** kaghaz (58mm, 80mm ya A4) aur likhai (Small, Normal, Large). Pasand yaad rehti hai. PDF ke liye print window mein *Save as PDF* chunein.

QR code internet se banta hai. Net na ho to parchi us ke baghair nikal aati hai.

---

## 10. Hisaab ke qaide

### Order ka bill

> Bill = (suits + add-ons + alterations) − discount

Misal: do suits 1,500 aur 2,000, discount 10%. Bill = 3,500 − 350 = **3,150**.

Rate server ki list se lagta hai, browser se nahi. Is liye koi screen se rate badal kar order nahi bana sakta.

### Customer ka khata

> Khata = Dues − Credit

- **Dues:** jo suits **de diye** aur un ke paise baqi hain, aur purana baqaya.
- **Credit:** customer ke jo paise hamare paas jama hain.
- Jo suit abhi diya nahi, us ka baqaya khate mein **nahi** aata. Wo order par *Balance* mein dikhta hai.

Misal: bill 3,150, advance 1,000. Delivery se pehle khata 0 hai. Suits diye aur 1,500 liye, to khata **650 lena**.

### Karigar ki salary

> Salary = chune hue dinon ke pass suits ki mazdoori − baqi advance

- Aakhri tareekh tak ka har baqi advance kat ta hai, chahe purana ho.
- Advance zyada ho to salary zero hoti hai aur bacha hua advance agli dafa ke liye chala jata hai.

Misal: 10 suits × 800 = 8,000. Advance 3,000. Salary = **5,000**.

### Vendor ka khata

> Dena hai = udhar kharida maal − di hui raqam

Payment sab se purane bill par pehle lagti hai. Maal ka kharcha **khareedte waqt** gina jata hai, is liye vendor ko payment karne se kharcha dobara nahi barhta.

### Profit

> Profit = deliver hue suits ki raqam − (karigaron ki mazdoori + dukan ka kharcha)

Mazdoori suit pass hone par ginti hai, chahe salary abhi di na ho.

---

## 11. Kaun kya kar sakta hai

| Kaam | Admin | Karigar | Karigar (ijazat ke sath) |
|---|:---:|:---:|:---:|
| Apne suits aur khata dekhna | ✔ | ✔ | ✔ |
| Suit QC ke liye bhejna | ✔ | ✔ | ✔ |
| Order book karna | ✔ | – | ✔ booking ki ijazat |
| Suit dena aur paise lena | ✔ | – | ✔ delivery ki ijazat |
| Rate badalna, discount dena | ✔ | – | – |
| Suit pass ya rework karna | ✔ | – | – |
| Order ka status badalna, cancel karna | ✔ | – | – |
| Payment void, refund | ✔ | – | – |
| Kharcha, reports, settings | ✔ | – | – |

---

## 12. Aam masle aur un ka hal

| Masla | Wajah aur hal |
|---|---|
| Suit deliver karne ke liye chuna nahi ja raha | Wo QC se pass nahi. Karigar ya **Owner / Self** chun kar **Pass & Stitched** karein |
| Order *Completed* nahi ho raha | Koi suit abhi pass nahi. Order details mein har suit ka status dekhein |
| Customer delete nahi ho raha | Us ke orders, payments ya baqaya hai. Ye record bachane ke liye hai |
| Order delete nahi ho raha | Payment ya mazdoori likhi hui hai. **Cancel** karein |
| Naye order mein kisi customer ka naam list mein nahi | Wo family member hai. Head ko chunein, phir suit par member |
| "Suit price does not match the price list" | Rate abhi badla hai. Page refresh karein |
| Tareekh *Full* bata raha hai | Booking Calendar dekhein. Admin phir bhi book kar sakta hai |
| Payment ghalat likh di | Order details → Payments History → **Void**, phir sahi payment likhein |
| Login band ho gaya | Kai dafa ghalat password par 15 minute ki rok lagti hai. Thora intezar karein |
| Karigar ke portal par customer ki jaga koi aur naam hai | Suit family member ka hai. Upar pehenne wale ka naam, neeche customer ka |
| Karigar login nahi kar pa raha | Us ka account *Active* hai ya nahi, aur phone number sahi hai ya nahi |
| Karigar ko order ka button nahi dikhta | Us ki profile mein ijazat on karein |

---

## 13. Alfaaz ka matlab

| Lafz | Matlab |
|---|---|
| **QC** | Quality Check: suit dene se pehle janch |
| **Rework** | Naqs theek karne ke liye wapas |
| **Dues** | Jo raqam customer se leni hai |
| **Credit** | Customer ki jama raqam |
| **Ledger / Khata** | Len-den ka record |
| **Settle** | Hisaab barabar karna |
| **Void** | Payment ko hisaab se nikalna, record rakhte hue |
| **Wearer** | Jis ne suit pehenna hai |
| **Vendor / Supplier** | Bukram, button waghera bechne wala |
| **Capacity** | Dukan kitna kaam kar sakti hai |
