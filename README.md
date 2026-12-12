# AWS Developer Associate (DVA-C02) — โน้ตทบทวนสอบ

เว็บสรุปเนื้อหาเตรียมสอบ **AWS Certified Developer – Associate (DVA-C02)** เป็นภาษาไทย
เรียงลำดับตามคอร์ส *Ultimate AWS Certified Developer Associate* ของ Stephane Maarek
ออกแบบให้คล้ายเว็บ [aws-cpp.sirasith.net](https://aws-cpp.sirasith.net/)

- **29 หัวข้อ** เรียงตามลำดับคอร์สจริงของ Stephane Maarek + จัดกลุ่มตามหมวด
- **~1,430 คำถามทบทวน** แบบ interactive แยกเป็น 2 ชุดต่อหัวข้อ: **พื้นฐาน** (~740) และ **แนวข้อสอบจริง** (~690) เลือกสลับได้ที่ส่วนคำถามของแต่ละหัวข้อ
- เนื้อหาสองภาษา (ไทย/อังกฤษ) พร้อม callouts (หมายเหตุ/เคล็ดลับ/ระวัง), ตารางเปรียบเทียบ, code/config
- ดีไซน์โทน warm stone + IBM Plex Serif headings (ฟีลสบายตาแบบ Notion), sidebar แสดงสองมุมมองพร้อมกัน (ตามคอร์ส + ตามหมวด)

## Tech stack

- Next.js 15 (App Router) + static export (`output: 'export'`)
- Tailwind CSS v4 + lucide-react
- เนื้อหาเป็น typed data files ใน [src/content/topics/](src/content/topics/)

## รันโปรเจกต์

```bash
npm install
npm run dev      # โหมดพัฒนา
npm run build    # สร้าง static export ไปที่ ./out
```

ไฟล์ static ทั้งหมดอยู่ใน `./out` — นำไปวางบน static host ใด ๆ ได้ (Vercel, S3 + CloudFront, Netlify ฯลฯ)

## โครงสร้าง

```
src/
  app/                     หน้า (home, topics/[slug]) + layout + globals.css
  components/              Sidebar, TopicCard, ContentRenderer, Callout, CodeBlock,
                           ComparisonTable, Toc, Quiz, PrevNext, Icon
  content/
    types.ts               Data model (Topic, Section, ContentBlock, QuizQuestion)
    index.ts               ลำดับคอร์ส + นิยามหมวด + helpers
    topics/<slug>.ts        เนื้อหาแต่ละหัวข้อ (29 ไฟล์)
scripts/                   เครื่องมือ generate เนื้อหา (topic-meta, write-topics, content.json)
```

## แก้/เพิ่มเนื้อหา

แก้ไฟล์ใน `src/content/topics/<slug>.ts` ได้โดยตรง (เป็น typed object) แล้ว `npm run build`
ลำดับหัวข้อและหมวดกำหนดใน [src/content/index.ts](src/content/index.ts)

---

เนื้อหาเป็นโน้ตสรุปเพื่อการทบทวน ควรอ้างอิงเอกสารทางการของ AWS ประกอบ
