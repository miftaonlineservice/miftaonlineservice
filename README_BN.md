# MIFTA ONLINE SERVICE — বিনামূল্যের আবেদন ও অ্যাডমিন সিস্টেম

এটি Cloudflare Pages + Pages Functions + D1 Database-এর জন্য একটি প্রাথমিক MVP।
ডোমেইন কেনা বাধ্যতামূলক নয়; Cloudflare Pages-এর `*.pages.dev` ঠিকানা ব্যবহার করা যাবে।
Cloudflare-এর ফ্রি প্ল্যানের সীমা/শর্ত পরিবর্তিত হতে পারে।

## কী আছে
- বাংলা New Internet Connection Application form
- আবেদন জমা হলে D1 ডেটাবেজে সংরক্ষণ
- স্বয়ংক্রিয় Application ID
- Admin login
- Pending / Approved / Rejected স্ট্যাটাস
- আবেদন তালিকা ও CSV ডাউনলোড
- মোবাইল-ফ্রেন্ডলি ডিজাইন

## প্রকাশ করার আগে যা লাগবে
1. Cloudflare account (নিজের ইমেইল দিয়ে খুলবেন)
2. Cloudflare Pages project
3. Cloudflare D1 database
4. Pages project-এর Environment Variables:
   - `ADMIN_PASSWORD`: শক্তিশালী আলাদা অ্যাডমিন পাসওয়ার্ড
   - `SESSION_SECRET`: অন্তত 32 অক্ষরের এলোমেলো গোপন মান
5. Pages project-এর D1 binding:
   - Variable name: `DB`
   - Database: আপনার তৈরি D1 database

**পাসওয়ার্ড বা SESSION_SECRET কাউকে দেবেন না এবং এখানে চ্যাটেও পাঠাবেন না।**

## D1 database তৈরি
Cloudflare Dashboard → Workers & Pages → D1 → Create database।
নাম দিন `mifta-applications`।
D1 Console-এ `schema.sql` ফাইলের SQL চালান।

## Pages project তৈরি
1. এই ZIP ফাইলটি unzip করুন।
2. ফোল্ডারটি GitHub repository-তে upload করুন (অথবা Cloudflare Pages-এ সমর্থিত Git deployment পদ্ধতি ব্যবহার করুন)।
3. Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git।
4. Build command ফাঁকা রাখুন।
5. Build output directory দিন `public`।
6. Functions ফোল্ডারটি project root-এ থাকবে; `public`-এর ভিতরে নয়।
7. Settings → Functions → D1 database bindings-এ `DB` binding যুক্ত করুন।
8. Settings → Variables and Secrets-এ `ADMIN_PASSWORD` ও `SESSION_SECRET` যোগ করুন।
9. Deploy করুন।

Deploy হলে `https://your-project.pages.dev` ঠিকানায় ফর্ম এবং
`https://your-project.pages.dev/admin.html` ঠিকানায় অ্যাডমিন প্যানেল থাকবে।

## গুরুত্বপূর্ণ
- এটি একটি প্রাথমিক সংস্করণ; লাইভে দেওয়ার আগে নিজের Cloudflare account-এ deploy ও পরীক্ষা করতে হবে।
- Cloudflare-এর ফ্রি ব্যবহারের সীমা থাকতে পারে।
- আবেদনকারীর সংবেদনশীল পরিচয়পত্র/পাসওয়ার্ড সংগ্রহ করবেন না।
- নিয়মিত ডেটাবেজ backup/export রাখুন।
- এই ফর্মে WhatsApp পাঠানোর বদলে আবেদন সরাসরি ডেটাবেজে জমা হয়।
