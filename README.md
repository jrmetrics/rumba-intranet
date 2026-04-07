# Rumba Cubana — Manager Portal

Internal intranet app for the Rumba Cubana restaurant group. Allows managers at each location to submit commissary orders, log customer reviews, upload files, and manage their accounts.

---

## Tech Stack

- **Next.js 15** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Supabase** (Auth, Database, Storage)

---

## Features

| Feature | Description |
|---|---|
| Login / Logout | Email + password via Supabase Auth |
| Protected Routes | Middleware redirects unauthenticated users |
| Role-Based Access | `admin` sees all records; `manager` sees only their own |
| Dashboard | Summary stats and quick-action cards |
| Commissary Orders | Submit and track supply orders |
| Google Reviews | Log customer reviews with star ratings |
| File Upload | Upload PDFs, CSVs, DOCs with drag & drop |
| File Library | Browse and download uploaded files |
| Profile | Edit name, location, and change password |

---

## Local Setup (Step-by-Step)

### Step 1 — Prerequisites

Make sure you have installed:

- [Node.js 18+](https://nodejs.org/) — run `node -v` to check
- [npm](https://www.npmjs.com/) — comes with Node.js

### Step 2 — Clone the repo

```bash
git clone https://github.com/your-org/rumba-intranet.git
cd rumba-intranet
```

### Step 3 — Install dependencies

```bash
npm install
```

### Step 4 — Configure environment variables

Copy the example file and fill in your Supabase credentials:

```bash
cp .env.example .env.local
```

Open `.env.local` in a text editor and replace the placeholder values:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

**Where to find these values:**

1. Go to [supabase.com](https://supabase.com) and open your project
2. Click **Project Settings** in the left sidebar
3. Click **API**
4. Copy the **Project URL** → paste as `NEXT_PUBLIC_SUPABASE_URL`
5. Copy the **anon (public)** key → paste as `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Step 5 — Set up the Supabase database

Your Supabase project needs these 4 tables. Run this SQL in the Supabase SQL Editor:

```sql
-- Profiles table (extends auth.users)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  full_name text,
  role text not null default 'manager' check (role in ('admin', 'manager')),
  location text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Auto-create profile on user signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- Commissary orders
create table commissary_orders (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  location text not null,
  items jsonb not null default '[]',
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'fulfilled', 'cancelled')),
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Google reviews
create table google_reviews (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  location text not null,
  reviewer_name text not null,
  rating integer not null check (rating between 1 and 5),
  review_text text not null,
  platform text not null default 'google' check (platform in ('google', 'yelp', 'tripadvisor')),
  submitted_at date not null,
  created_at timestamptz default now()
);

-- Files
create table files (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  location text not null,
  name text not null,
  file_path text not null,
  file_type text not null,
  file_size bigint not null,
  description text,
  created_at timestamptz default now()
);
```

### Step 6 — Set up Row Level Security (RLS)

Run this SQL to secure data access by role:

```sql
-- Enable RLS on all tables
alter table profiles enable row level security;
alter table commissary_orders enable row level security;
alter table google_reviews enable row level security;
alter table files enable row level security;

-- Profiles: users can read/update their own profile; admins can read all
create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);
create policy "Admins can view all profiles" on profiles for select using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- Orders: managers see own; admins see all
create policy "Managers see own orders" on commissary_orders for select using (auth.uid() = user_id);
create policy "Admins see all orders" on commissary_orders for select using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "Users can insert own orders" on commissary_orders for insert with check (auth.uid() = user_id);

-- Reviews: same pattern
create policy "Managers see own reviews" on google_reviews for select using (auth.uid() = user_id);
create policy "Admins see all reviews" on google_reviews for select using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "Users can insert own reviews" on google_reviews for insert with check (auth.uid() = user_id);

-- Files: same pattern
create policy "Managers see own files" on files for select using (auth.uid() = user_id);
create policy "Admins see all files" on files for select using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "Users can insert own files" on files for insert with check (auth.uid() = user_id);
```

### Step 7 — Create the Storage bucket

1. In Supabase, go to **Storage**
2. Click **New Bucket**
3. Name it exactly: `company-files`
4. Check **Public bucket** (so download links work)
5. Click **Save**

### Step 8 — Create your first user

1. In Supabase, go to **Authentication → Users**
2. Click **Invite user** (or use **Add user**)
3. Enter the manager's email and a temporary password
4. After the user is created, find their ID
5. In the SQL editor, update their profile:

```sql
update profiles
set full_name = 'Manager Name', role = 'admin', location = 'Rumba Cubana - Lincoln Park'
where email = 'manager@rumbacubana.com';
```

### Step 9 — Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Deployment (Vercel)

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) and import the repo
3. Add environment variables in Vercel project settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy

---

## Project Structure

```
src/
├── app/
│   ├── login/              # Login page
│   ├── (dashboard)/        # Protected pages (require login)
│   │   ├── layout.tsx      # Sidebar layout
│   │   ├── dashboard/      # Home dashboard
│   │   ├── orders/         # Order history + new order
│   │   ├── reviews/        # Google review form + list
│   │   ├── files/          # File library + upload
│   │   └── profile/        # User profile
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Redirects to /dashboard
├── components/             # Shared UI components
├── lib/
│   ├── supabase/           # Supabase client setup
│   └── types.ts            # TypeScript types
└── middleware.ts            # Auth route protection
```

---

## Support

For access issues, contact your administrator.
