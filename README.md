# OneTanyongmas — Executive Portal (เทศบาลตำบลตันหยงมัส)

ศูนย์รวมเว็บแอปพลิเคชันสำหรับผู้บริหารเทศบาลตำบลตันหยงมัส (Unified Executive Portal) พัฒนาด้วย **React + TypeScript + Tailwind CSS (PWA)** เชื่อมต่อกับ **Supabase** และพร้อม Deploy บน **Cloudflare Pages**

---

## ระบบเดิมที่รวมไว้ในเฟสแรก
1. **เฝ้าน้ำหยงมัส** — ระบบรายงานสถานการณ์น้ำท่วมเทศบาลตำบลตันหยงมัส (`https://tanyongmasflood.pages.dev/`)
2. **TMCare** — ระบบติดตามและดูแลผู้พิการและกลุ่มเปราะบางระดับท้องถิ่น (`https://tanyongmas.github.io/TMCare/`)
3. **SmartLight** — ระบบ Dashboard แจ้งซ่อมปัญหาไฟสาธารณะ (`https://tanyongmas.github.io/SmartLight/dashboard.html`)

---

## ขั้นตอนการติดตั้งและ Deploy

### 1. ตั้งค่า Supabase
1. สร้างโปรเจกต์ใหม่บน [Supabase](https://supabase.com)
2. เปิด **SQL Editor** แล้วนำโค้ดทั้งหมดจากไฟล์ `supabase/migrations/001_initial_schema.sql` ไปรัน เพื่อสร้างตาราง (`profiles`, `categories`, `apps`, `user_pinned_apps`, `access_logs`), RLS Policies และข้อมูลตั้งต้นทั้ง 3 ระบบ
3. สร้างบัญชี **ผู้ดูแลระบบ (Admin) คนแรก**:
   - ไปที่ **Authentication -> Users -> Add user**
   - ใส่อีเมลรูปแบบ `admin@onetanyongmas.internal` และรหัสผ่านที่ต้องการ (ติ๊ก Auto Confirm User)
   - คัดลอก `User UID` ที่ได้ แล้วนำไปรันใน **SQL Editor**:
     ```sql
     INSERT INTO public.profiles (id, username, full_name, position_title, role, is_active)
     VALUES (
       'วาง-USER-UID-ที่นี่',
       'admin',
       'ผู้ดูแลระบบสารสนเทศ',
       'ผู้ดูแลระบบ',
       'admin',
       true
     );
     ```
4. Deploy Edge Function `admin-manage-users` (เพื่อให้แอดมินสร้าง/แก้ไขบัญชีนายกฯ และรองนายกฯ จากหน้าเว็บได้):
   ```bash
   npx supabase login
   npx supabase link --project-ref <YOUR_PROJECT_REF>
   npx supabase functions deploy admin-manage-users
   ```

### 2. ตั้งค่า Environment สำหรับ Local Development
```bash
copy .env.example .env
```
แก้ไข `.env` โดยใส่ `VITE_SUPABASE_URL` และ `VITE_SUPABASE_ANON_KEY` จากหน้า Project Settings -> API ของ Supabase แล้วรัน:
```bash
npm run dev
```

### 3. Deploy ขึ้น Cloudflare Pages
1. Push โค้ดขึ้น GitHub Repository
2. เข้า Cloudflare Dashboard -> **Workers & Pages -> Create -> Pages -> Connect to Git**
3. ตั้งค่า Build:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. เพิ่ม Environment Variables ใน Cloudflare Pages:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. กด **Save and Deploy**
