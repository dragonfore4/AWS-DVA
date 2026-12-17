import type { Topic } from "../types";

const topic: Topic = {
  "slug": "rds-aurora",
  "no": "05",
  "title": "RDS, Aurora & ElastiCache",
  "subtitle": "RDS, Aurora & ElastiCache สำหรับ DVA-C03 — Managed Relational Databases และ In-Memory Caching",
  "category": "database",
  "icon": "Database",
  "summary": "เนื้อหาทบทวนครอบคลุม Amazon RDS (managed relational DB หลาย engine, storage auto scaling), Read Replicas vs Multi-AZ, RDS security (KMS encryption, SSL/TLS, IAM auth), RDS Proxy (connection pooling สำหรับ Lambda), Amazon Aurora (6 copies ข้าม 3 AZ, writer/reader endpoints, Global Database, Serverless, Backtrack), Amazon ElastiCache (Redis vs Memcached), caching strategies (Lazy Loading vs Write-Through), และ MemoryDB for Redis พร้อมมุมมอง developer และ quiz แนวข้อสอบจริง",
  "readMin": 28,
  "sections": [
    {
      "id": "rds-overview",
      "no": "01",
      "title": "Amazon RDS Overview",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon RDS (Relational Database Service)** คือบริการ **managed database** สำหรับฐานข้อมูลเชิงสัมพันธ์ (relational) ที่ใช้ภาษา **SQL** ในการ query ข้อมูล"
        },
        {
          "type": "bulletList",
          "items": [
            "**managed คืออะไร:** AWS ดูแลงานหนักให้ เราไม่ต้องดูแลเครื่องเอง",
            "**งานที่ AWS ทำให้:** สร้างเครื่อง (provisioning), อัปเดต OS (patching = ติดตั้งแพตช์แก้บั๊ก/ช่องโหว่), backup, monitoring และ scaling",
            "**relational** = เก็บข้อมูลเป็นตาราง (แถว/คอลัมน์) ที่เชื่อมกันด้วย key ต่างจาก DynamoDB ที่เป็น NoSQL"
          ]
        },
        {
          "type": "heading",
          "text": "Database Engines ที่รองรับ"
        },
        {
          "type": "paragraph",
          "text": "**Engine** = ซอฟต์แวร์ฐานข้อมูลที่รันอยู่ข้างใน RDS เราเลือกได้ตอนสร้าง ตัวเลือกคือ:"
        },
        {
          "type": "bulletList",
          "items": [
            "**PostgreSQL**",
            "**MySQL**",
            "**MariaDB**",
            "**Oracle**",
            "**Microsoft SQL Server**",
            "**IBM Db2**",
            "**Aurora** (AWS proprietary database — MySQL/PostgreSQL compatible)"
          ]
        },
        {
          "type": "heading",
          "text": "ข้อดีของ RDS เทียบกับการ deploy DB เองบน EC2"
        },
        {
          "type": "paragraph",
          "text": "ถ้าติดตั้ง DB เองบน EC2 เราต้องทำทุกอย่างเอง แต่ RDS ทำสิ่งเหล่านี้ให้ (ข้อสอบมักถามว่า \"RDS ให้อะไรที่ EC2 ไม่ให้\"):"
        },
        {
          "type": "bulletList",
          "items": [
            "Automated **provisioning** และ OS **patching**",
            "**Continuous backups** และ restore ไปยังจุดเวลาที่กำหนด (**Point in Time Restore**)",
            "**Monitoring dashboards** ดูสุขภาพของ DB",
            "**Read Replicas** (DB สำเนาที่ไว้อ่านอย่างเดียว) เพื่อ scale การอ่าน (read scalability)",
            "**Multi-AZ** (สำรอง DB ไว้อีก Availability Zone หนึ่ง) สำหรับ Disaster Recovery (DR = แผนกู้ระบบเมื่อเกิดเหตุ)",
            "**Maintenance windows** (ช่วงเวลาที่เรากำหนดให้ AWS อัปเกรด/ซ่อมบำรุงได้) สำหรับ upgrades",
            "**Storage** และ **compute** scaling ได้",
            "สามารถ **encryption** และ network isolation ผ่าน VPC ได้"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "เพราะ RDS เป็น **managed service** เราจึง **ไม่สามารถ SSH เข้าไปยัง instance** ของ RDS ได้ (ยกเว้น RDS Custom สำหรับ Oracle/SQL Server)",
          "title": "กับดักข้อสอบ: เข้า SSH ไม่ได้"
        },
        {
          "type": "paragraph",
          "text": "ผลที่ตามมาจากการที่ AWS คุมเครื่องเอง (เราเข้าถึงได้แค่ระดับ database ไม่ใช่ระดับ OS):"
        },
        {
          "type": "bulletList",
          "items": [
            "**จำไว้สอบ:** ถ้าโจทย์ต้องการสิทธิ์ระดับ OS หรือต้องลง software เพิ่มบนเครื่อง DB ต้องไป deploy DB บน EC2 เองแทน"
          ]
        }
      ]
    },
    {
      "id": "rds-storage-autoscaling",
      "no": "02",
      "title": "RDS Storage Auto Scaling",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**RDS Storage Auto Scaling** ช่วยเพิ่มพื้นที่จัดเก็บ (storage) ของ RDS instance ให้โดยอัตโนมัติเมื่อพื้นที่ใกล้เต็ม โดยที่เราไม่ต้องเข้าไปปรับขนาดด้วยมือ (no manual intervention)"
        },
        {
          "type": "paragraph",
          "text": "วิธีทำงานและเงื่อนไขที่ RDS จะขยายพื้นที่ให้ (ถ้าไม่เปิดฟีเจอร์นี้ DB จะเต็มแล้วหยุดรับข้อมูล):"
        },
        {
          "type": "bulletList",
          "items": [
            "ทำงานเมื่อ RDS ตรวจพบว่าพื้นที่ว่างเหลือน้อย",
            "เราตั้งค่า **Maximum Storage Threshold** (เพดานสูงสุดที่ยอมให้ขยายได้)",
            "เพิ่ม storage อัตโนมัติเมื่อ: free storage เหลือ **น้อยกว่า 10%**, สถานะ low-storage นานเกิน **5 นาที**, และผ่านการ modify storage ครั้งล่าสุดมาแล้วอย่างน้อย **6 ชั่วโมง**",
            "มีประโยชน์มากกับ workload ที่คาดเดาไม่ได้ (unpredictable)",
            "รองรับทุก database engine ของ RDS"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์บอกว่า application มี traffic ที่คาดเดาไม่ได้ และทีมไม่อยากมานั่งเฝ้าเพิ่ม storage เอง คำตอบคือเปิด **RDS Storage Auto Scaling** และกำหนด **Maximum Storage Threshold**",
          "title": "Tip ข้อสอบ"
        }
      ]
    },
    {
      "id": "read-replicas-multi-az",
      "no": "03",
      "title": "Read Replicas vs Multi-AZ",
      "blocks": [
        {
          "type": "paragraph",
          "text": "นี่เป็นหัวข้อที่ออกสอบบ่อยที่สุดของ RDS ต้องแยกให้ชัดว่า **Read Replicas** มีไว้เพื่อ **scale การอ่าน (read scalability)** ส่วน **Multi-AZ** มีไว้เพื่อ **disaster recovery / high availability** ไม่ใช่เพื่อ scaling"
        },
        {
          "type": "subCard",
          "title": "RDS Read Replicas",
          "desc": "ใช้สำหรับ **scale การอ่าน** (read scalability) = สร้าง DB สำเนาหลายตัวไว้รับ query แบบ SELECT แบ่งภาระจาก DB หลัก (ตัวหลักเรียก master/primary)"
        },
        {
          "type": "bulletList",
          "items": [
            "มีได้สูงสุด **15 Read Replicas** ต่อ instance",
            "ข้อมูลถูกคัดลอกแบบ **asynchronous** (ไม่รอให้ replica เสร็จก่อน)",
            "อ่านจาก replica อาจได้ข้อมูลเก่านิดหน่อย เรียกว่า **eventually consistent**",
            "Replica ถูก promote (ยกระดับ) ให้เป็น database ตัวเดี่ยวของตัวเองที่รับเขียนได้ด้วย",
            "application ต้อง **เปลี่ยน connection string** เองเพื่อส่ง query อ่านไปที่ replicas",
            "สร้างได้ทั้งใน AZ เดียวกัน, ข้าม AZ และข้าม region"
          ]
        },
        {
          "type": "subCard",
          "title": "RDS Multi-AZ (Disaster Recovery)",
          "desc": "ใช้เพื่อ **availability / disaster recovery** ไม่ใช่เพื่อ scale = มี DB สำรองอีก AZ หนึ่ง ถ้าตัวหลักพัง ระบบสลับไปใช้ตัวสำรองเอง"
        },
        {
          "type": "bulletList",
          "items": [
            "ข้อมูลถูกคัดลอกแบบ **synchronous** (รอให้เสร็จก่อน) ไปยัง **standby instance** ใน AZ อื่น",
            "ใช้ **DNS name เดียว** เมื่อ master ล่ม ระบบทำ **automatic failover** (สลับไปใช้ตัวสำรองอัตโนมัติ) ไป standby ให้เอง application ไม่ต้องแก้อะไร",
            "standby ไว้สำรองเท่านั้น อ่านหรือเขียนไม่ได้",
            "Multi-AZ ช่วยให้ระบบไม่ล่ม (availability) แต่ไม่ได้ช่วย scale"
          ]
        },
        {
          "type": "comparison",
          "headers": [
            "มิติ",
            "Read Replicas",
            "Multi-AZ"
          ],
          "rows": [
            [
              "จุดประสงค์หลัก",
              "Scale การอ่าน (read scaling)",
              "High Availability / DR / failover"
            ],
            [
              "ชนิด Replication",
              "Asynchronous (eventually consistent)",
              "Synchronous"
            ],
            [
              "จำนวน",
              "สูงสุด 15",
              "1 standby (Multi-AZ instance) หรือหลาย readable standby (Multi-AZ cluster)"
            ],
            [
              "อ่าน/เขียนจาก replica/standby",
              "อ่านได้ (read-only)",
              "อ่านไม่ได้ (เฉพาะ failover)"
            ],
            [
              "ขอบเขต",
              "Within-AZ / Cross-AZ / Cross-Region",
              "ภายใน Region เดียว (ข้าม AZ)"
            ],
            [
              "Connection string",
              "ต้องแก้เองให้ชี้ไป replica",
              "ไม่ต้องแก้ (DNS เดียว, failover อัตโนมัติ)"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "การเปลี่ยนจาก Single-AZ ไปเป็น **Multi-AZ** ทำได้แบบ **zero downtime** (ไม่ต้องหยุดระบบ) เพียงกด \"modify\" บน RDS database โดยไม่ต้องหยุด DB เบื้องหลัง AWS จะถ่าย snapshot (ภาพถ่ายข้อมูล ณ ขณะนั้น) ของ master นำไป restore สร้าง standby แล้วทำ synchronization ให้",
          "title": "การเปลี่ยน Single-AZ เป็น Multi-AZ"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "Read Replica ภายใน Region เดียว (across AZ) การโอนข้อมูล replication **ฟรี** แต่ถ้าเป็น **Cross-Region Read Replica** จะมี **ค่า network transfer** ของ replication ข้าม region ระวังโจทย์ที่ถามเรื่องค่าใช้จ่าย network",
          "title": "กับดักข้อสอบ: Cross-Region replication cost"
        }
      ]
    },
    {
      "id": "aurora",
      "no": "04",
      "title": "Amazon Aurora",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon Aurora** เป็น database technology แบบ **proprietary ของ AWS** ที่ **compatible กับ PostgreSQL และ MySQL**"
        },
        {
          "type": "paragraph",
          "text": "Aurora คือ \"RDS รุ่นพรีเมียม\" ที่ AWS ออกแบบ storage ใหม่ให้เร็วและทนทานกว่า ลักษณะสำคัญคือ:"
        },
        {
          "type": "bulletList",
          "items": [
            "**compatible คือ:** driver ของ MySQL/PostgreSQL ใช้กับ Aurora ได้เลย",
            "ออกแบบมาให้ทำงานบน cloud โดยเฉพาะ",
            "AWS บอกว่าเร็วกว่า MySQL บน RDS ประมาณ **5 เท่า** และเร็วกว่า PostgreSQL บน RDS ประมาณ **3 เท่า**",
            "ราคาสูงกว่า RDS ประมาณ 20% แต่คุ้มกว่าเมื่อ scale ใหญ่"
          ]
        },
        {
          "type": "heading",
          "text": "Storage & High Availability"
        },
        {
          "type": "paragraph",
          "text": "Aurora แยก storage ออกจากตัว instance: ข้อมูลอยู่ใน storage ชั้นเดียวที่ทุก instance ใช้ร่วมกัน (เรียกรวมว่า cluster) จึงทนทานและ failover เร็ว:"
        },
        {
          "type": "bulletList",
          "items": [
            "Storage **ขยายเองอัตโนมัติ** (auto-grow) ไม่ต้องกำหนดขนาดล่วงหน้า และจ่ายเฉพาะส่วนที่ใช้จริง",
            "ขนาดสูงสุด **256 TiB** ต่อ cluster สำหรับ engine version ใหม่ (Aurora MySQL 3.10 ขึ้นไป, Aurora PostgreSQL 17.5+ / 16.9+ / 15.13+)",
            "version เก่ากว่านั้นยังเป็น **128 TiB** (เดิมเอกสารและข้อสอบเก่าระบุ 128 TB)",
            "เก็บข้อมูล **6 copies ข้าม 3 Availability Zones**",
            "เขียนสำเร็จเมื่อได้ ack (การตอบรับว่าเขียนแล้ว) จาก **4 ใน 6** copies (write), อ่านจาก **3 ใน 6** copies (read)",
            "Storage มี **self-healing** (ซ่อมตัวเองเมื่อ disk เสีย) อัตโนมัติด้วย peer-to-peer replication",
            "รองรับ Read Replicas ได้สูงสุด **15** ตัว และ failover แทบจะทันที (instantaneous) — เร็วกว่า Multi-AZ ของ RDS"
          ]
        },
        {
          "type": "heading",
          "text": "Aurora Endpoints"
        },
        {
          "type": "paragraph",
          "text": "**Endpoint** = ชื่อ host ที่ application ใช้เชื่อมต่อ Aurora มีหลายแบบ เพื่อให้ส่ง write กับ read ไปถูกที่ (ข้อสอบชอบถามว่าใช้ตัวไหน):"
        },
        {
          "type": "bulletList",
          "items": [
            "**Writer Endpoint (Cluster Endpoint)** — ชี้ไปยัง **master** เสมอ ใช้สำหรับ write; เมื่อ failover จะชี้ไป master ใหม่อัตโนมัติ จึงไม่ต้องแก้ connection string",
            "**Reader Endpoint** — ทำ **connection load balancing** กระจาย read ไปยัง read replicas ทั้งหมดอัตโนมัติ",
            "**Custom Endpoints** — กำหนด subset ของ instances เองได้ (เช่น แยก replica ตัวใหญ่ไว้ให้ query หนัก ๆ)"
          ]
        },
        {
          "type": "subCard",
          "title": "Aurora Replica Auto Scaling",
          "desc": "Aurora สามารถ **auto scaling** จำนวน read replicas ขึ้น-ลงตาม load ได้ และ Reader Endpoint จะรวม replicas ใหม่เข้า load balancing ให้อัตโนมัติ"
        },
        {
          "type": "subCard",
          "title": "Aurora Global Database",
          "desc": "ใช้ทำ disaster recovery ระดับ cross-region = ขยาย Aurora cluster ไปอีกหลาย Region (ใช้รองรับผู้ใช้ทั่วโลกหรือกู้ระบบเมื่อทั้ง Region ล่ม)"
        },
        {
          "type": "paragraph",
          "text": "ตัวเลขของ Global Database ที่ต้องจำ (RTO = เวลาที่ใช้กู้ระบบกลับมา):"
        },
        {
          "type": "bulletList",
          "items": [
            "1 **Primary Region** (read/write) และมากสุด **5 secondary regions** (read-only)",
            "replication lag (ความล่าช้าที่ข้อมูลไปถึง region อื่น) ต่ำกว่า **1 วินาที**",
            "เพิ่ม secondary region ได้สูงสุด 16 read replicas",
            "promote secondary เป็น primary ได้ภายใน **RTO < 1 นาที**"
          ]
        },
        {
          "type": "subCard",
          "title": "Aurora Serverless",
          "desc": "Automated database instantiation และ auto-scaling ตาม load จริง ไม่ต้อง provision capacity ล่วงหน้า จ่ายตามที่ใช้ (per-second) เหมาะกับ workload ที่ไม่สม่ำเสมอ ไม่ต่อเนื่อง หรือคาดเดายาก (intermittent/unpredictable)"
        },
        {
          "type": "subCard",
          "title": "Aurora Backtrack",
          "desc": "ย้อนเวลา (rewind) ฐานข้อมูลกลับไปยังจุดเวลาใดก็ได้โดย **ไม่ต้อง restore จาก backup** (ต่างจาก Point-in-Time Restore ของ RDS ที่สร้าง DB ใหม่) เหมาะกับการกู้คืนจากความผิดพลาด เช่น เผลอลบข้อมูล (เฉพาะ Aurora MySQL)"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "โจทย์มักถามว่า application ควรเชื่อมต่อ endpoint ไหน: เขียนข้อมูลใช้ Writer Endpoint, อ่านข้อมูลใช้ Reader Endpoint (รายละเอียดข้างล่าง)",
          "title": "Tip ข้อสอบ: Writer vs Reader Endpoint"
        },
        {
          "type": "paragraph",
          "text": "สรุปการเลือก endpoint ตามชนิด query:"
        },
        {
          "type": "bulletList",
          "items": [
            "**write queries =>** Writer/Cluster Endpoint",
            "**read queries =>** Reader Endpoint (ได้ load balancing อัตโนมัติ)",
            "ห้ามใช้ instance endpoint ตรง ๆ ของ replica แต่ละตัว เพราะจะไม่รองรับ failover/auto scaling"
          ]
        }
      ]
    },
    {
      "id": "rds-security",
      "no": "05",
      "title": "RDS Security",
      "blocks": [
        {
          "type": "heading",
          "text": "Encryption"
        },
        {
          "type": "paragraph",
          "text": "RDS เข้ารหัสได้ 2 จังหวะ: ตอนข้อมูลนอนอยู่บน disk (at-rest) และตอนวิ่งผ่านเครือข่าย (in-transit):"
        },
        {
          "type": "bulletList",
          "items": [
            "**At-rest encryption** (เข้ารหัสข้อมูลที่เก็บบน disk) ใช้ **AWS KMS (AES-256)** (KMS = บริการจัดการ key เข้ารหัส) ต้องเลือกตอนสร้าง database (launch time)",
            "**In-flight / in-transit encryption** ใช้ **SSL/TLS** เพื่อเข้ารหัสข้อมูลที่วิ่งระหว่าง client กับ DB",
            "**SSL/TLS ฝั่ง client**: ถ้าอยากเช็กว่าเราคุยกับ DB ตัวจริง ให้ดาวน์โหลด **certificate bundle (root CA)** ของ RDS เช่น `global-bundle.pem`",
            "จากนั้นใส่ไฟล์นั้นใน trust store ของ application แล้วเชื่อมต่อด้วย SSL/TLS ตามวิธีของแต่ละ engine (ถ้าเชื่อมผ่าน **RDS Proxy** ไม่ต้องทำ เพราะใช้ certificate จาก ACM)",
            "**Audit logs** (บันทึกว่าใครทำอะไรกับ DB เพื่อตรวจสอบย้อนหลัง; Aurora MySQL): ใช้ **Advanced Auditing** เปิดด้วย cluster parameter `server_audit_logging` แล้วเลือกชนิด event ด้วย `server_audit_events` (เช่น `CONNECT,QUERY_DDL`)",
            "เปิดให้ **publish ไป CloudWatch Logs** จะดู/ค้นหา log ของทุก instance ได้ในที่เดียว",
            "ถ้า **master ไม่ได้เข้ารหัส** Read Replica ก็ **ไม่สามารถเข้ารหัสได้**",
            "วิธีเข้ารหัส DB ที่ไม่ได้เข้ารหัสตอนแรก: ทำ **snapshot** ของ DB แล้ว **copy snapshot โดยเปิด encryption** จากนั้น **restore** จาก encrypted snapshot นั้น"
          ]
        },
        {
          "type": "heading",
          "text": "Access Management"
        },
        {
          "type": "paragraph",
          "text": "การคุมว่าใครเข้า DB ได้ แบ่งเป็น 2 ชั้น: ชั้น network (Security Group) และชั้นตัวตนผู้ใช้ (password หรือ IAM):"
        },
        {
          "type": "bulletList",
          "items": [
            "**Security Groups** ควบคุม network access (เปิด/ปิด port และ IP/SG ที่เข้าถึงได้)",
            "**IAM Database Authentication** — ใช้ได้กับ MySQL, PostgreSQL และ MariaDB: ดึง **authentication token** ที่มีอายุ **15 นาที** จาก IAM แทนการใช้ username/password",
            "**IAM policies** ควบคุมว่าใครจัดการ RDS (management actions) ได้",
            "ค่า traditional username/password ยังใช้ login เข้า DB ได้ตามปกติ"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ข้อดีของ **IAM Database Authentication** มี 3 ข้อ (ข้อสุดท้ายคือสิ่งที่โจทย์ชอบถาม: ใช้ IAM Role ของ EC2/Lambda เข้า DB โดยไม่ต้องเก็บ password ในโค้ด)",
          "title": "Tip ข้อสอบ: IAM Authentication กับ EC2/Lambda"
        },
        {
          "type": "paragraph",
          "text": "สามข้อดีของ IAM Database Authentication ได้แก่:"
        },
        {
          "type": "bulletList",
          "items": [
            "**ข้อ 1:** traffic ระหว่างแอปกับ RDS ถูกเข้ารหัสด้วย SSL",
            "**ข้อ 2:** จัดการ users ที่ IAM จุดเดียว ไม่ต้องกระจาย password หลายที่",
            "**ข้อ 3:** ใช้ **IAM Role** ของ EC2/Lambda เข้า DB ได้ จึงไม่ต้อง hardcode password"
          ]
        },
        {
          "type": "paragraph",
          "text": "**โจทย์มักถามว่า** \"จะหลีกเลี่ยงการเก็บ DB password ในโค้ดอย่างไร\" คำตอบคือ IAM Database Authentication (หรือ Secrets Manager)"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "จำให้แม่น: Read Replica จะเข้ารหัสได้ก็ต่อเมื่อ master เข้ารหัสอยู่แล้ว และเข้ารหัส DB ที่สร้างไปแล้วโดยตรงไม่ได้ (รายละเอียดข้างล่าง)",
          "title": "กับดักข้อสอบ: ลืมเรื่อง encrypt replica"
        },
        {
          "type": "paragraph",
          "text": "กฎเรื่องการเข้ารหัส replica และ DB เดิม:"
        },
        {
          "type": "bulletList",
          "items": [
            "**encrypted master =>** encrypted replica ได้",
            "**unencrypted master =>** ทำให้ replica encrypted ไม่ได้",
            "ไม่สามารถเปลี่ยน DB ที่ไม่เข้ารหัสให้กลายเป็นเข้ารหัสได้โดยตรง",
            "ต้องไปผ่าน snapshot + copy with encryption เท่านั้น"
          ]
        }
      ]
    },
    {
      "id": "backups-ssl",
      "no": "06",
      "title": "Backups, Restore & บังคับ SSL",
      "blocks": [
        {
          "type": "heading",
          "text": "Automated Backups vs Manual Snapshots"
        },
        {
          "type": "bulletList",
          "items": [
            "**Automated backups**: RDS ทำ 2 อย่างอัตโนมัติ คือ (1) **snapshot เต็มวันละ 1 ครั้ง** และ (2) อัปโหลด **transaction log** (บันทึกทุกการเปลี่ยนแปลงข้อมูล) ไป S3 **ทุก 5 นาที**",
            "**retention period** = จำนวนวันที่เก็บ backup ไว้ ตั้งได้ **1–35 วัน** (ตั้งเป็น 0 = ปิด automated backups)",
            "**Point-in-Time Restore (PITR)** = กู้ไปยัง **วินาทีไหนก็ได้** ภายใน retention period (ถึงเวลาล่าสุดที่ `LatestRestorableTime` ซึ่งช้ากว่าปัจจุบันประมาณ 5 นาที)",
            "**ทำไม snapshot รายวันแต่กู้ได้ทุกเวลา:** RDS หยิบ snapshot ล่าสุดก่อนเวลาที่เลือก แล้ว **เล่น transaction log ซ้ำ** ต่อจากนั้นจนถึงเวลานั้น",
            "ตัวอย่าง: snapshot ตอน 02:00, ลบตารางผิดตอน 14:37 -> กู้ไปที่ 14:36 ได้ โดยใช้ snapshot 02:00 + log จนถึง 14:36",
            "**Manual snapshot**: สั่งเอง **เก็บได้นานเท่าที่ต้องการ** และไม่ถูกลบเมื่อลบ DB instance",
            "การ restore จะ **สร้าง DB instance ใหม่** ไม่ได้ทับตัวเดิม"
          ]
        },
        {
          "type": "heading",
          "text": "บังคับให้เชื่อมต่อด้วย SSL/TLS"
        },
        {
          "type": "paragraph",
          "text": "โดย default RDS อนุญาตให้เชื่อมต่อแบบไม่เข้ารหัสด้วย ถ้าต้องการบังคับว่าทุก connection ต้องใช้ SSL/TLS ต้องตั้งค่าตาม engine (parameter group = ชุดค่าตั้ง config ของ DB):"
        },
        {
          "type": "bulletList",
          "items": [
            "**RDS for PostgreSQL**: ตั้ง parameter **`rds.force_ssl = 1`** ใน **custom parameter group** (default เป็น 1 ตั้งแต่ PostgreSQL 15 ขึ้นไป, เวอร์ชัน 14 ลงไป default = 0) ต้อง **reboot** instance หลังเปลี่ยน parameter group",
            "**RDS for MySQL**: ใช้ `GRANT ... REQUIRE SSL` กับ user",
            "**TDE (Transparent Data Encryption)** ใช้ได้กับ **Oracle และ SQL Server**"
          ]
        },
        {
          "type": "paragraph",
          "text": "เรื่องที่เกี่ยวกับ Read Replica อีกข้อ (เชื่อมกับหัวข้อ Multi-AZ ก่อนหน้า):"
        },
        {
          "type": "bulletList",
          "items": [
            "ถ้าอยากให้ **read replica เป็น Multi-AZ ด้วย** เพื่อ DR ก็ทำได้ (replica เป็น Multi-AZ แยกจาก primary)"
          ]
        }
      ]
    },
    {
      "id": "rds-proxy",
      "no": "07",
      "title": "RDS Proxy",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**RDS Proxy** เป็น **fully managed database proxy** (ตัวกลางที่อยู่หน้า DB) สำหรับ RDS ที่ช่วยทำ **connection pooling**. สำคัญกับ developer เพราะ Lambda จำนวนมากมักเปิด connection ถล่ม DB"
        },
        {
          "type": "bulletList",
          "items": [
            "**connection pooling คือ:** เก็บ connection ไว้เป็นกลุ่มแล้วให้หลาย application ใช้ร่วมกัน (ไม่ต้องเปิดใหม่ทุกครั้ง)",
            "ผลคือจำนวน connection ที่เข้า database ลดลง และ CPU/RAM ของ DB ถูกใช้น้อยลง"
          ]
        },
        {
          "type": "paragraph",
          "text": "คุณสมบัติของ RDS Proxy ที่ต้องรู้:"
        },
        {
          "type": "bulletList",
          "items": [
            "ทำ **connection pooling** ลดจำนวน open connections ไปยัง DB",
            "เป็น **Serverless, autoscaling, Highly Available** (ทำงานข้ามหลาย AZ)",
            "ลด **failover time** ลงได้ถึง **66%**",
            "รองรับ RDS (MySQL, PostgreSQL, MariaDB), Aurora (MySQL, PostgreSQL) และ MS SQL Server",
            "**ไม่มี code changes** ฝั่ง application (แค่เปลี่ยน endpoint ไปชี้ที่ proxy)",
            "บังคับใช้ **IAM Authentication** และเก็บ credentials ใน **AWS Secrets Manager** (บริการเก็บ password/secret อย่างปลอดภัย) ได้",
            "**ไม่สามารถเข้าถึงได้จาก public internet** (เข้าถึงผ่าน VPC เท่านั้น)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์มี **AWS Lambda** ที่ scale ขึ้นจำนวนมากแล้วเปิด connection ถล่ม RDS จน **\"too many connections\"** หรือ DB connection หมด คำตอบคือ **RDS Proxy**",
          "title": "Tip ข้อสอบ: RDS Proxy + Lambda"
        },
        {
          "type": "paragraph",
          "text": "RDS Proxy แก้ปัญหานี้ได้เพราะ:"
        },
        {
          "type": "bulletList",
          "items": [
            "รวม (pool) และ reuse connections ระหว่าง Lambda invocations หลายตัว",
            "ลด failover time",
            "จัดการ IAM auth ให้ด้วย"
          ]
        }
      ]
    },
    {
      "id": "elasticache-overview",
      "no": "08",
      "title": "Amazon ElastiCache Overview (Redis vs Memcached)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon ElastiCache** เป็น **managed in-memory cache** คือที่เก็บข้อมูลไว้ใน memory (เร็วกว่า disk มาก) วางหน้า database เพื่อตอบข้อมูลที่ถูกอ่านบ่อยให้เร็วขึ้น"
        },
        {
          "type": "bulletList",
          "items": [
            "ให้เลือก engine **Valkey**, **Redis OSS** หรือ **Memcached** (Valkey คือ fork แบบ open-source ของ Redis)",
            "latency ต่ำระดับ **sub-millisecond**",
            "ช่วยลดภาระ database โดยเก็บผล query ที่อ่านบ่อยไว้ใน memory",
            "เหมือน RDS ตรงที่ AWS ดูแล maintenance, patching, backups และ recovery ให้"
          ]
        },
        {
          "type": "heading",
          "text": "มุมมอง Developer: ทำไมต้องใช้ Cache"
        },
        {
          "type": "paragraph",
          "text": "สองเหตุผลหลักที่ developer ใช้ ElastiCache:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Cache database query** — ลด load บน DB โดยเก็บผลลัพธ์ query ที่ใช้บ่อยไว้ใน cache",
            "**Store session / user state** — เก็บ session ไว้ใน ElastiCache เพื่อให้ application เป็น **stateless** (ไม่ว่า request จะวิ่งไป instance ไหนก็เห็น session เดียวกัน)",
            "การใช้ cache บังคับให้เราคิดเรื่อง **data invalidation** (ทำให้ข้อมูลเก่าหายไปเมื่อ source เปลี่ยน)"
          ]
        },
        {
          "type": "comparison",
          "headers": [
            "มิติ",
            "Redis",
            "Memcached"
          ],
          "rows": [
            [
              "Multi-AZ / Failover",
              "รองรับ (Multi-AZ with auto-failover)",
              "ไม่รองรับ"
            ],
            [
              "Replication (Read Replicas)",
              "รองรับ (read replicas เพื่อ scale อ่าน + HA)",
              "ไม่มี replication"
            ],
            [
              "Data Persistence (AOF)",
              "รองรับ persistence / backup & restore",
              "ไม่มี persistence (in-memory ล้วน)"
            ],
            [
              "Data structures",
              "หลากหลาย: Sets, Sorted Sets, Lists ฯลฯ",
              "เป็น object cache แบบเรียบง่าย"
            ],
            [
              "Architecture",
              "ออกแบบมาเพื่อ HA และ durability",
              "Multi-node sharding (partition ข้อมูล), multi-threaded"
            ],
            [
              "เหมาะกับ",
              "ต้องการ HA, durability, leaderboards, pub/sub",
              "cache ที่ไม่ต้อง persistent, ต้องการ scale horizontally แบบ sharded"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำง่าย ๆ ว่าเลือก engine ตามความต้องการ: ต้องการความทนทาน/HA/โครงสร้างข้อมูลพิเศษ -> Redis, ต้องการ cache เรียบ ๆ แบบเร็วและกระจายหลาย node -> Memcached",
          "title": "Tip ข้อสอบ: เลือก Redis หรือ Memcached"
        },
        {
          "type": "paragraph",
          "text": "คีย์เวิร์ดในโจทย์ที่ชี้ไปแต่ละ engine:"
        },
        {
          "type": "bulletList",
          "items": [
            "ต้องการ **High Availability / replication / persistence (เก็บข้อมูลลง disk ไม่หายเมื่อ restart) / advanced data structures (เช่น sorted set ทำ leaderboard)** => **Redis**",
            "ต้องการ cache แบบเรียบ ๆ ที่ **multi-threaded** และ **sharded หลาย nodes** โดยยอมให้ข้อมูลหายได้ (no persistence) => **Memcached**"
          ]
        }
      ]
    },
    {
      "id": "caching-strategies",
      "no": "09",
      "title": "ElastiCache Caching Strategies",
      "blocks": [
        {
          "type": "paragraph",
          "text": "developer ต้องเข้าใจว่าจะเอาข้อมูลเข้า cache อย่างไร 2 กลยุทธ์หลักคือ **Lazy Loading (Cache-Aside)** และ **Write-Through** พร้อมกับการจัดการ **TTL (Time To Live)** และ eviction"
        },
        {
          "type": "subCard",
          "title": "Lazy Loading (Cache-Aside / Lazy Population)",
          "desc": "application อ่านจาก cache ก่อน ถ้าไม่เจอจึงไปอ่าน DB แล้วเขียนกลับลง cache"
        },
        {
          "type": "paragraph",
          "text": "ขั้นตอนและข้อดีข้อเสียของ Lazy Loading:"
        },
        {
          "type": "bulletList",
          "items": [
            "**cache hit:** เจอใน cache ก็ใช้ได้เลย",
            "**cache miss:** ไปอ่านจาก DB แล้วเขียนผลกลับลง cache",
            "ข้อดี: cache เฉพาะข้อมูลที่มีคนขอจริง (ไม่เปลือง memory)",
            "ข้อดี: node ล่มไม่ทำให้ระบบพัง แค่ช้าลงช่วงแรก",
            "ข้อเสีย: ตอน miss ต้องไป-กลับ 3 ครั้ง (cache -> DB -> cache) จึงช้ากว่าปกติ (**read penalty**)",
            "ข้อเสีย: ข้อมูลใน cache อาจเก่ากว่า DB (**stale data**)"
          ]
        },
        {
          "type": "subCard",
          "title": "Write-Through",
          "desc": "ทุกครั้งที่ **เขียน DB** ให้ **เขียน cache** ตามไปด้วย"
        },
        {
          "type": "paragraph",
          "text": "ข้อดีข้อเสียของ Write-Through (เทียบกับ Lazy Loading ที่ cache เมื่อมีคนอ่าน):"
        },
        {
          "type": "bulletList",
          "items": [
            "ข้อดี: ข้อมูลใน cache **ไม่เก่า** และอ่านเร็ว",
            "ข้อเสีย 1: **write penalty** เขียนทีละ 2 ที่",
            "ข้อเสีย 2: **missing data** ข้อมูลที่ยังไม่เคยถูกเขียนจะไม่อยู่ใน cache จึงมักใช้ lazy loading ร่วมด้วย",
            "ข้อเสีย 3: ข้อมูลส่วนใหญ่อาจไม่มีใครอ่านเลย เปลือง memory (cache churn)"
          ]
        },
        {
          "type": "comparison",
          "headers": [
            "มิติ",
            "Lazy Loading (Cache-Aside)",
            "Write-Through"
          ],
          "rows": [
            [
              "เขียน cache เมื่อ",
              "ตอนเกิด cache miss (อ่าน)",
              "ตอนเขียน DB"
            ],
            [
              "Stale data",
              "เป็นไปได้ (ต้องใช้ TTL ช่วย)",
              "ไม่ stale"
            ],
            [
              "Penalty",
              "Read penalty ตอน miss",
              "Write penalty ทุกครั้งที่เขียน"
            ],
            [
              "ข้อมูลใน cache",
              "เฉพาะที่ถูกร้องขอ (ประหยัด memory)",
              "ทุกอย่างที่ถูกเขียน (อาจมีของไม่ถูกอ่าน)"
            ],
            [
              "Missing data หลัง node restart",
              "ทยอยเติมเมื่อมีการอ่าน",
              "ข้อมูลที่ยังไม่เคยเขียนจะหาย ต้องผสม lazy loading"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "**TTL (Time To Live)** กำหนดอายุของ key ใน cache เมื่อหมดอายุ key จะถูกลบ ช่วยลดปัญหา stale data",
          "title": "TTL และ Cache Eviction"
        },
        {
          "type": "paragraph",
          "text": "**Cache eviction** = การที่ข้อมูลถูกเอาออกจาก cache. เกิดได้ 3 กรณี:"
        },
        {
          "type": "bulletList",
          "items": [
            "**cache eviction** เกิดได้จาก: key หมดอายุตาม TTL",
            "หรือ key ถูกลบเอง",
            "หรือ memory เต็มจน cache ต้องไล่ของออก (เช่น policy แบบ **LRU - Least Recently Used**)",
            "ถ้า eviction สูงผิดปกติ ควร scale up/out cache"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ข้อสอบชอบถามว่ากลยุทธ์ไหน **ลด stale data** คำตอบคือ **Write-Through** (เพราะ cache ถูก update พร้อม DB เสมอ)",
          "title": "กับดักข้อสอบ: Write-Through ไม่ได้แก้ stale ทุกกรณี"
        },
        {
          "type": "paragraph",
          "text": "ดังนั้นในงานจริงไม่ได้เลือกกลยุทธ์เดียว:"
        },
        {
          "type": "bulletList",
          "items": [
            "ในทางปฏิบัติมักใช้ **Write-Through ผสมกับ TTL/Lazy Loading**",
            "เหตุผล: Write-Through อย่างเดียวจะมีปัญหา missing data หลัง cache node ใหม่/restart"
          ]
        }
      ]
    },
    {
      "id": "elasticache-redis-features",
      "no": "10",
      "title": "Redis Replication, Auth & MemoryDB",
      "blocks": [
        {
          "type": "heading",
          "text": "Redis Cluster Mode"
        },
        {
          "type": "paragraph",
          "text": "Redis ใน ElastiCache มี 2 โหมด ต่างกันที่ว่าข้อมูลถูกแบ่งเป็นหลายส่วน (shard = ชิ้นข้อมูลที่แบ่งไปเก็บคนละกลุ่ม node) หรือไม่:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Cluster Mode Disabled** — มี 1 primary node และมากสุด 5 replicas, replication แบบ async, primary ใช้ read/write ส่วน replicas ใช้ read + standby สำหรับ failover; รองรับ Multi-AZ",
            "**Cluster Mode Enabled** — แบ่งข้อมูลเป็น **shards** (สูงสุด 500 nodes ต่อ cluster) แต่ละ shard มี primary + replicas เหมาะกับ scaling แบบ horizontal และ data partitioning"
          ]
        },
        {
          "type": "heading",
          "text": "ElastiCache Security & Auth"
        },
        {
          "type": "paragraph",
          "text": "วิธียืนยันตัวตนกับ ElastiCache มีหลายแบบ แยกตาม engine และตามความละเอียดของสิทธิ์:"
        },
        {
          "type": "bulletList",
          "items": [
            "**IAM Authentication** รองรับเฉพาะ **Valkey / Redis OSS** (ไม่รองรับ Memcached) ต้องใช้ **Valkey 7.2+ หรือ Redis OSS 7.0+** และต้องเปิด **TLS** (in-transit encryption = เข้ารหัสข้อมูลระหว่างทาง)",
            "IAM auth ใช้ **token ชั่วคราวอายุ 15 นาที** แทน password ถาวร. ถ้า connection ค้างนาน ต้องออก token ใหม่ก่อนหมดอายุ",
            "IAM policies บน ElastiCache ใช้ได้กับ **AWS API-level security** เท่านั้น",
            "**AUTH token** — ตั้ง password ตอนสร้าง cluster (ทุก client ใช้ password เดียวกัน) เพิ่มความปลอดภัยนอกเหนือจาก Security Groups และต้องใช้คู่กับ **TLS**",
            "**RBAC (users และ user groups)** — แต่ละ user มี password และสิทธิ์ของตัวเอง (เช่น user นี้อ่านได้อย่างเดียว) ใช้ได้กับ Valkey 7.2+ และ Redis OSS 6.0+ ต่างจาก AUTH token ที่ใครผ่านก็ได้สิทธิ์เต็ม",
            "**Memcached** รองรับ **SASL-based authentication** (SASL = กลไกมาตรฐานสำหรับยืนยันตัวตน)"
          ]
        },
        {
          "type": "subCard",
          "title": "Amazon MemoryDB for Redis",
          "desc": "**Redis-compatible, durable, in-memory database service** ที่เป็น **primary database** ไม่ใช่แค่ cache"
        },
        {
          "type": "paragraph",
          "text": "MemoryDB ต่างจาก ElastiCache ตรงที่ใช้เป็นที่เก็บข้อมูลหลักได้ ข้อมูลไม่หายเมื่อ node ล่ม:"
        },
        {
          "type": "bulletList",
          "items": [
            "ต่างจาก ElastiCache ตรงที่ข้อมูลไม่หาย (durable)",
            "เร็วระดับ in-memory และเก็บข้อมูลปลอดภัยด้วย Multi-AZ transaction log (log บันทึกการเปลี่ยนแปลงที่เก็บไว้หลาย AZ)",
            "รองรับข้อมูลตั้งแต่หลักสิบ GB ถึง **หลักร้อย TB**",
            "เหมาะกับงานที่ต้องการทั้งความเร็วสูงและข้อมูลไม่หาย เช่น web/mobile apps, online gaming, media streaming"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์ต้องการ **in-memory cache** วางหน้า database ที่มีอยู่ => **ElastiCache** แต่ถ้าต้องการ **Redis ที่เป็น primary database ในตัว มี durability** (ไม่ใช่แค่ cache ที่ข้อมูลหายได้) => **Amazon MemoryDB for Redis**",
          "title": "Tip ข้อสอบ: ElastiCache vs MemoryDB"
        }
      ]
    },
    {
      "id": "aurora-data-api",
      "no": "11",
      "title": "Aurora Data API (RDS Data API)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ปกติการคุยกับ database ต้องเปิด connection (เช่น ผ่าน JDBC) และ Lambda ต้องอยู่ใน VPC เดียวกับ DB. **Data API** ให้ทางลัด: ส่ง SQL ผ่าน **HTTPS API** ได้เลย ไม่ต้องจัดการ connection"
        },
        {
          "type": "paragraph",
          "text": "วิธีใช้ Data API และ API หลักที่ต้องรู้ (transaction = กลุ่มคำสั่ง SQL ที่ต้องสำเร็จทั้งหมดหรือยกเลิกทั้งหมด):"
        },
        {
          "type": "bulletList",
          "items": [
            "เรียกผ่าน AWS SDK/CLI (service ชื่อ `rds-data`) ต้องเปิด Data API ที่ Aurora cluster ก่อน",
            "**Lambda ไม่ต้องตั้งค่า VPC** เพื่อเข้าถึง DB",
            "ไม่ต้องส่ง DB password ในโค้ด: Data API อ่าน credentials จาก **AWS Secrets Manager** ส่วนสิทธิ์ใช้ API คุมด้วย **IAM**",
            "`ExecuteStatement` รัน SQL หนึ่งคำสั่ง ถ้าไม่ใส่ `transactionId` จะ **commit อัตโนมัติ**",
            "ถ้าต้องการ transaction: `BeginTransaction` ได้ `transactionId` กลับมา -> ส่งไปกับทุก `ExecuteStatement` -> จบด้วย `CommitTransaction` หรือ `RollbackTransaction`",
            "ถ้าไม่มี call ที่ใช้ `transactionId` นั้นนาน **3 นาที** transaction จะถูก **rollback อัตโนมัติ**"
          ]
        },
        {
          "type": "code",
          "text": "import boto3\nrds = boto3.client(\"rds-data\")\ndb = dict(resourceArn=CLUSTER_ARN, secretArn=SECRET_ARN)\n\ntx = rds.begin_transaction(**db, database=\"mydb\")[\"transactionId\"]\ntry:\n    rds.execute_statement(**db, database=\"mydb\", sql=SQL, transactionId=tx)\n    rds.commit_transaction(**db, transactionId=tx)\nexcept Exception:\n    rds.rollback_transaction(**db, transactionId=tx)\n    raise",
          "lang": "python"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "เลือกระหว่าง Data API กับ RDS Proxy ตามโจทย์: ถ้าไม่อยากให้ Lambda อยู่ใน VPC ใช้ Data API, ถ้าต้องการ connection pooling ใช้ RDS Proxy",
          "title": "Tip ข้อสอบ: Data API vs RDS Proxy"
        },
        {
          "type": "paragraph",
          "text": "สองตัวนี้แก้ปัญหา Lambda + database คนละแบบ:"
        },
        {
          "type": "bulletList",
          "items": [
            "Lambda เข้าถึง Aurora **โดยไม่ต้องใส่ Lambda ใน VPC และไม่ต้องจัดการ connection pool** -> **Aurora Data API** (เก็บ credentials ใน Secrets Manager)",
            "ต้องการ connection pooling ให้ Lambda ที่อยู่ใน VPC -> **RDS Proxy**"
          ]
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "Application ใช้ RDS MySQL และมี read traffic หนักมากจน CPU ของ primary instance สูง ทีม developer ต้องการ scale การอ่านโดยกระทบ write performance ให้น้อยที่สุด ควรทำอย่างไร?",
      "options": [
        "เปิดใช้ RDS Multi-AZ deployment",
        "เพิ่มขนาด storage ด้วย Storage Auto Scaling",
        "เปลี่ยนไปใช้ Memcached",
        "สร้าง RDS Read Replicas และให้ application ส่ง read queries ไปยัง replica"
      ],
      "answerIndex": 3,
      "explanation": "Read Replicas ออกแบบมาเพื่อ scale การอ่านโดยเฉพาะ ใช้ async replication รองรับสูงสุด 15 ตัว แล้ว application ส่ง read queries ไปที่ replicas Multi-AZ ใช้เพื่อ HA/DR และ standby อ่านไม่ได้ ส่วน Storage Auto Scaling แก้เรื่อง disk เต็มไม่ใช่ read scaling"
    },
    {
      "q": "ทีมต้องการเพิ่ม high availability ให้ RDS database โดยให้ failover เป็นอัตโนมัติเมื่อ AZ ล่ม และ application ไม่ต้องแก้ connection string ควรใช้อะไร?",
      "options": [
        "Cross-Region Read Replica",
        "RDS Proxy",
        "เพิ่ม Read Replicas 15 ตัว",
        "Multi-AZ deployment"
      ],
      "answerIndex": 3,
      "explanation": "Multi-AZ ใช้ synchronous replication ไปยัง standby ในอีก AZ มี DNS เดียว และทำ automatic failover โดย application ไม่ต้องแก้ connection string Read Replica ต้องแก้ connection string เองและเป็น async"
    },
    {
      "q": "AWS Lambda functions ของระบบ scale ขึ้นพร้อมกันจำนวนมาก ทำให้ RDS เกิด error \"too many connections\" เป็นประจำ วิธีแก้ที่เหมาะสมที่สุดคือ?",
      "options": [
        "เพิ่ม instance size ของ RDS ให้ใหญ่ขึ้น",
        "เปลี่ยนไปใช้ Multi-AZ",
        "เปิด Storage Auto Scaling",
        "ใช้ RDS Proxy ทำ connection pooling"
      ],
      "answerIndex": 3,
      "explanation": "RDS Proxy ทำ connection pooling รวมและ reuse connections ระหว่าง Lambda invocations จำนวนมาก ลดจำนวน open connections ที่กระแทก DB และยังลด failover time ได้ถึง 66% เหมาะกับ serverless workload โดยเฉพาะ"
    },
    {
      "q": "บริษัทมี RDS database ที่ตอนสร้างไม่ได้เปิด encryption ตอนนี้ต้องการให้ข้อมูล at-rest ถูกเข้ารหัส วิธีที่ถูกต้องคือ?",
      "options": [
        "กด Modify บน RDS แล้วเปิด encryption ได้ทันที",
        "ทำ snapshot ของ DB, copy snapshot โดยเปิด encryption, แล้ว restore จาก encrypted snapshot",
        "สร้าง Read Replica แบบเข้ารหัสจาก master ที่ไม่เข้ารหัส",
        "เปิด SSL/TLS แล้วข้อมูล at-rest จะถูกเข้ารหัสอัตโนมัติ"
      ],
      "answerIndex": 1,
      "explanation": "ไม่สามารถเปิด encryption บน DB ที่มีอยู่ได้โดยตรง และ unencrypted master จะสร้าง encrypted replica ไม่ได้ ต้องทำ snapshot แล้ว copy snapshot พร้อมเปิด encryption จากนั้น restore จาก snapshot ที่เข้ารหัสนั้น SSL/TLS เป็น in-transit ไม่เกี่ยวกับ at-rest"
    },
    {
      "q": "Aurora cluster มี writer และ reader instances หลายตัว application ส่วน reporting ต้องการ query แบบ read-only และอยากได้ load balancing ข้าม read replicas อัตโนมัติ ควรเชื่อมต่อ endpoint ใด?",
      "options": [
        "Writer (Cluster) Endpoint",
        "Instance Endpoint ของ replica แต่ละตัว",
        "Custom Endpoint ที่ชี้ไป writer",
        "Reader Endpoint"
      ],
      "answerIndex": 3,
      "explanation": "Reader Endpoint ทำ connection load balancing กระจาย read queries ไปยัง read replicas ทั้งหมดอัตโนมัติ และรองรับ replica auto scaling การใช้ instance endpoint ตรง ๆ จะไม่ได้ load balancing และไม่ปลอดภัยเมื่อ topology เปลี่ยน"
    },
    {
      "q": "Developer ต้องการ caching strategy ที่ cache เฉพาะข้อมูลที่ถูกร้องขอจริง เพื่อประหยัด memory และยอมรับได้ว่าครั้งแรกที่ขอข้อมูลจะช้าหน่อย ควรใช้กลยุทธ์ใด?",
      "options": [
        "Write-Through",
        "Write-Behind",
        "Lazy Loading (Cache-Aside)",
        "Full table preload"
      ],
      "answerIndex": 2,
      "explanation": "Lazy Loading (Cache-Aside) จะเขียน cache เฉพาะตอนเกิด cache miss จึง cache เฉพาะข้อมูลที่ถูกร้องขอจริง ประหยัด memory แต่มี read penalty ในครั้งแรกที่ miss (3 trips) Write-Through จะ cache ทุกอย่างที่ถูกเขียนรวมถึงของที่อาจไม่ถูกอ่าน"
    },
    {
      "q": "ระบบ leaderboard ของเกมต้องการ in-memory store ที่รองรับ sorted sets, high availability ด้วย Multi-AZ failover และ data persistence ควรเลือกอะไร?",
      "options": [
        "ElastiCache for Memcached",
        "ElastiCache for Redis",
        "RDS MySQL",
        "DynamoDB DAX"
      ],
      "answerIndex": 1,
      "explanation": "ElastiCache for Redis รองรับ sorted sets (เหมาะกับ leaderboard), replication, Multi-AZ with auto-failover และ persistence Memcached ไม่มี persistence ไม่มี replication และไม่มี advanced data structures"
    },
    {
      "q": "Application ต้องการ cache แบบ multi-threaded ที่ scale แบบ horizontal ด้วย sharding กระจายข้อมูลข้ามหลาย nodes และไม่ต้องการ persistence หรือ HA ควรเลือกอะไร?",
      "options": [
        "ElastiCache for Redis with cluster mode",
        "Amazon MemoryDB for Redis",
        "Aurora Serverless",
        "ElastiCache for Memcached"
      ],
      "answerIndex": 3,
      "explanation": "Memcached เป็น multi-threaded รองrับ multi-node sharding เพื่อ partition ข้อมูล เหมาะกับการ scale แบบ horizontal โดยยอมให้ข้อมูลหายได้ (no persistence, no replication) ตรงกับ requirement ที่ไม่ต้องการ persistence/HA"
    },
    {
      "q": "ทีมต้องการให้ EC2 instances authenticate เข้า RDS MySQL โดยไม่ต้อง hardcode database password และจัดการ users แบบรวมศูนย์ ควรใช้ฟีเจอร์ใด?",
      "options": [
        "Redis AUTH",
        "IAM Database Authentication",
        "Security Groups",
        "KMS encryption at rest"
      ],
      "answerIndex": 1,
      "explanation": "IAM Database Authentication (รองรับ MySQL/PostgreSQL/MariaDB) ให้ดึง auth token อายุ 15 นาทีจาก IAM ใช้ IAM Role ของ EC2 authenticate เข้า DB ได้โดยไม่ต้อง hardcode password และจัดการ users ผ่าน IAM แบบรวมศูนย์ network ยังถูกเข้ารหัสด้วย SSL"
    },
    {
      "q": "บริษัทต้องการ disaster recovery แบบ cross-region สำหรับ database ที่มี read/write ใน region หลัก และมี read-only ในหลาย region โดย replication lag ต่ำกว่า 1 วินาที และ promote secondary เป็น primary ได้เร็ว ควรใช้อะไร?",
      "options": [
        "RDS Multi-AZ",
        "ElastiCache Global Datastore",
        "RDS Cross-AZ Read Replica",
        "Aurora Global Database"
      ],
      "answerIndex": 3,
      "explanation": "Aurora Global Database มี 1 primary region (read/write) และมากสุด 5 secondary regions (read-only) replication lag ต่ำกว่า 1 วินาที และ promote secondary เป็น primary ได้ภายใน RTO < 1 นาที เหมาะกับ cross-region DR Multi-AZ อยู่ภายใน region เดียว"
    },
    {
      "q": "Workload ของ database ไม่สม่ำเสมอและคาดเดายาก (intermittent) ทีมไม่อยากจ่ายค่า capacity ตลอดเวลาและไม่อยากบริหาร capacity เอง ควรใช้อะไร?",
      "options": [
        "RDS with reserved instances",
        "Aurora Global Database",
        "Aurora Serverless",
        "Multi-AZ RDS"
      ],
      "answerIndex": 2,
      "explanation": "Aurora Serverless ทำ automated database instantiation และ auto-scaling capacity ตาม load จริง จ่ายตามที่ใช้ เหมาะกับ workload ที่ไม่สม่ำเสมอ ไม่ต่อเนื่อง หรือคาดเดายาก โดยไม่ต้อง provision capacity ล่วงหน้า"
    },
    {
      "q": "Developer เผลอรัน DELETE ผิดทำให้ข้อมูลใน Aurora MySQL หายบางส่วน ต้องการย้อนข้อมูลกลับไปยังจุดเวลาก่อนเกิดเหตุอย่างรวดเร็วโดยไม่ต้อง restore จาก backup ควรใช้อะไร?",
      "options": [
        "Aurora Backtrack",
        "Point-in-Time Restore จาก snapshot",
        "Read Replica promotion",
        "Multi-AZ failover"
      ],
      "answerIndex": 0,
      "explanation": "Aurora Backtrack ช่วย rewind ฐานข้อมูล Aurora MySQL กลับไปยังจุดเวลาใด ๆ ได้โดยไม่ต้อง restore จาก backup เหมาะกับการกู้คืนจากความผิดพลาดเช่นการลบข้อมูลโดยไม่ตั้งใจ ทำได้เร็วกว่าการ restore snapshot"
    },
    {
      "q": "RDS database ของระบบมี free storage เหลือน้อยลงเรื่อย ๆ จาก unpredictable growth ทีมไม่อยากเฝ้าปรับขนาด storage เอง ควรทำอย่างไร?",
      "options": [
        "เปลี่ยนเป็น Multi-AZ",
        "สร้าง Read Replica เพิ่ม",
        "เปิด RDS Proxy",
        "เปิด RDS Storage Auto Scaling และตั้ง Maximum Storage Threshold"
      ],
      "answerIndex": 3,
      "explanation": "RDS Storage Auto Scaling เพิ่ม storage อัตโนมัติเมื่อ free storage เหลือน้อย (น้อยกว่า 10% นานเกิน 5 นาที และห่างจาก modify ครั้งก่อนอย่างน้อย 6 ชั่วโมง) โดยไม่ต้องแทรกแซงด้วยมือ เราตั้ง Maximum Storage Threshold เป็นเพดาน"
    },
    {
      "q": "ทีมต้องการ caching strategy ที่ลด stale data ให้มากที่สุด โดยให้ข้อมูลใน cache ตรงกับ DB เสมอ ควรใช้กลยุทธ์ใด (อาจผสมกับ TTL)?",
      "options": [
        "Lazy Loading อย่างเดียว",
        "Write-Through",
        "ไม่ใช้ cache",
        "เพิ่มจำนวน Memcached nodes"
      ],
      "answerIndex": 1,
      "explanation": "Write-Through จะ update cache ทุกครั้งที่เขียน DB ทำให้ข้อมูลใน cache ไม่ stale และ read เร็ว แต่มี write penalty และมี missing data สำหรับข้อมูลที่ยังไม่เคยเขียน จึงมักผสมกับ TTL/Lazy Loading ในทางปฏิบัติ"
    },
    {
      "q": "ระบบต้องการ Redis ที่เป็น primary database ในตัว มีความ durable (ข้อมูลไม่หายแม้ node ล่ม) ไม่ใช่แค่ cache วางหน้า DB ควรเลือกบริการใด?",
      "options": [
        "Amazon MemoryDB for Redis",
        "ElastiCache for Redis",
        "ElastiCache for Memcached",
        "Aurora PostgreSQL"
      ],
      "answerIndex": 0,
      "explanation": "Amazon MemoryDB for Redis เป็น Redis-compatible, durable, in-memory database ที่ใช้เป็น primary database ได้ มี durability ผ่าน Multi-AZ transaction log ต่างจาก ElastiCache ที่เป็นแค่ cache (ข้อมูลหายได้)"
    },
    {
      "q": "ข้อใดถูกต้องเกี่ยวกับ Aurora storage architecture?",
      "options": [
        "เก็บ 3 copies ใน 1 AZ",
        "เก็บ 6 copies ข้าม 3 Availability Zones",
        "เก็บ 2 copies ข้าม 2 regions",
        "เก็บ 6 copies ใน 6 regions"
      ],
      "answerIndex": 1,
      "explanation": "Aurora เก็บข้อมูล 6 copies ข้าม 3 Availability Zones โดยเขียนสำเร็จเมื่อได้ ack จาก 4 ใน 6 copies และอ่านจาก 3 ใน 6 storage มี self-healing และ auto-grow ได้ถึง 128 TiB (256 TiB ใน engine version ใหม่)"
    },
    {
      "q": "Application แบบ stateless ต้องการให้ user session คงอยู่แม้ request จะถูก route ไปยัง EC2 instance ตัวใดก็ได้หลัง load balancer ควรเก็บ session ไว้ที่ไหน?",
      "options": [
        "เก็บไว้ใน local disk ของแต่ละ EC2",
        "เก็บไว้ใน CloudWatch Logs",
        "เก็บไว้ใน EBS volume ของ instance แรก",
        "เก็บไว้ใน ElastiCache (เช่น Redis)"
      ],
      "answerIndex": 3,
      "explanation": "การเก็บ session state ไว้ใน ElastiCache (in-memory store) ทำให้ application เป็น stateless ทุก instance เห็น session เดียวกัน latency ระดับ sub-millisecond การเก็บใน local disk/EBS ของแต่ละ instance จะทำให้ session ไม่ sync กัน"
    },
    {
      "q": "เกี่ยวกับ RDS Read Replicas ข้อใดถูกต้องเรื่อง consistency และ connection?",
      "options": [
        "ใช้ synchronous replication และ application ไม่ต้องแก้ connection string",
        "Replica ใช้ทั้ง read และ write ได้",
        "รองรับสูงสุด 5 replicas เท่านั้น",
        "ใช้ asynchronous replication อาจ eventually consistent และ application ต้องอัปเดต connection string ให้ชี้ไป replica"
      ],
      "answerIndex": 3,
      "explanation": "Read Replicas ใช้ asynchronous replication การอ่านจาก replica จึงอาจ eventually consistent และ application ต้องอัปเดต connection string เองเพื่อกระจาย read ไปยัง replicas Replica เป็น read-only และรองรับสูงสุด 15 ตัว"
    },
    {
      "q": "ข้อใดเป็นข้อจำกัดด้านความปลอดภัยของ RDS ในฐานะ managed service?",
      "options": [
        "ไม่สามารถ SSH เข้าไปยัง underlying instance ได้",
        "ไม่สามารถใช้ KMS encryption ได้",
        "ไม่รองรับ Security Groups",
        "ไม่สามารถใช้ SSL/TLS in-transit ได้"
      ],
      "answerIndex": 0,
      "explanation": "เพราะ RDS เป็น managed service จึงไม่สามารถ SSH เข้า underlying instance ได้ (ยกเว้น RDS Custom) RDS รองรับทั้ง KMS at-rest encryption, Security Groups และ SSL/TLS in-transit ตามปกติ"
    },
    {
      "q": "การ migrate RDS database จาก Single-AZ ไปเป็น Multi-AZ ส่งผลอย่างไรต่อ availability ระหว่างดำเนินการ?",
      "options": [
        "ต้องหยุด database (downtime) ตลอดกระบวนการ",
        "ทำได้แบบ zero downtime โดยกด modify เบื้องหลัง AWS จะ snapshot, restore standby และ sync ให้",
        "ต้องสร้าง database ใหม่และ migrate ข้อมูลด้วยมือ",
        "ต้องลบ Read Replicas ทั้งหมดก่อน"
      ],
      "answerIndex": 1,
      "explanation": "การเปลี่ยน Single-AZ เป็น Multi-AZ ทำได้แบบ zero downtime เพียงกด modify โดย AWS จะถ่าย snapshot ของ master นำไป restore สร้าง standby ในอีก AZ แล้วทำ synchronization ให้โดยไม่ต้องหยุด DB"
    },
    {
      "q": "ข้อใดถูกต้องเกี่ยวกับ Aurora Writer (Cluster) Endpoint เมื่อเกิด failover?",
      "options": [
        "Writer Endpoint จะชี้ไปยัง master instance ใหม่โดยอัตโนมัติ ทำให้ไม่ต้องแก้ connection string",
        "Writer Endpoint จะหยุดทำงานและต้องสร้างใหม่",
        "application ต้องเปลี่ยนไปใช้ instance endpoint แทน",
        "Writer Endpoint จะกลายเป็น read-only"
      ],
      "answerIndex": 0,
      "explanation": "Writer (Cluster) Endpoint ชี้ไปยัง master เสมอ เมื่อเกิด failover Aurora จะ promote replica เป็น master ใหม่และ Writer Endpoint จะชี้ไปยัง master ใหม่โดยอัตโนมัติ application จึงไม่ต้องแก้ connection string"
    },
    {
      "q": "IAM Database Authentication ของ RDS รองรับ engine ใดบ้าง?",
      "options": [
        "เฉพาะ Oracle และ SQL Server",
        "เฉพาะ Aurora เท่านั้น",
        "MySQL, PostgreSQL และ MariaDB",
        "ทุก engine รวมถึง Memcached"
      ],
      "answerIndex": 2,
      "explanation": "IAM Database Authentication รองรับ MySQL, PostgreSQL และ MariaDB โดยใช้ auth token อายุ 15 นาทีแทน password Memcached ไม่ใช่ relational DB และไม่เกี่ยวกับ RDS IAM auth"
    },
    {
      "q": "ต้องการให้ RDS for PostgreSQL (เวอร์ชัน 14) ปฏิเสธการเชื่อมต่อที่ไม่ใช้ SSL ควรทำอย่างไร?",
      "options": [
        "เปิด Multi-AZ",
        "แก้ Security Group ให้เปิดพอร์ต 443",
        "ตั้ง rds.force_ssl = 1 ใน custom parameter group แล้ว reboot",
        "เปิด automated backups"
      ],
      "answerIndex": 2,
      "explanation": "parameter **rds.force_ssl** ต้องตั้งเป็น 1 ใน **custom parameter group** (ค่าเริ่มต้น 0 ในเวอร์ชัน 14 ลงไป) แล้ว reboot ให้ instance ใช้ parameter group นั้น"
    },
    {
      "q": "ทีมต้องการกู้ข้อมูล RDS ไปยังเวลา 14:32 เมื่อวานโดยไม่มี manual snapshot ที่ตรงเวลา ควรใช้อะไร?",
      "options": [
        "Read Replica",
        "Multi-AZ failover",
        "Export ไป S3",
        "Point-in-Time Restore จาก automated backups"
      ],
      "answerIndex": 3,
      "explanation": "**Automated backups** เก็บ snapshot รายวันพร้อม transaction log จึง restore ไปเวลาใดก็ได้ภายใน retention period (1–35 วัน) ผลลัพธ์เป็น DB instance ตัวใหม่"
    }
  ],
  "midQuestions": [
    {
      "q": "ทีมต้องการ MySQL ที่ใช้งานบน AWS โดยไม่ต้องดูแล OS patching, backup และ monitoring เอง แต่ DBA ขอสิทธิ์ SSH เข้าเครื่อง database เพื่อติดตั้ง custom agent ของบริษัทที่ผูกกับ OS ระดับล่าง ข้อใดเป็นทางเลือกที่ **ตอบข้อกำหนดนี้ได้จริง**?",
      "options": [
        "Deploy MySQL บน EC2 เอง เพราะ RDS ไม่เปิดให้ SSH เข้า instance",
        "ใช้ Amazon RDS for MySQL แล้ว SSH เข้า instance ผ่าน key pair ที่กำหนดตอนสร้าง",
        "ใช้ Amazon RDS for MySQL แล้วเปิด SSH ผ่าน Security Group ให้ port 22 จาก IP ของ DBA",
        "ใช้ Amazon Aurora MySQL เพราะ Aurora เปิดให้เข้าถึง OS ของ writer instance ได้"
      ],
      "answerIndex": 0,
      "explanation": "RDS เป็น **managed service ไม่สามารถ SSH เข้า instance ได้** (ยกเว้น RDS Custom สำหรับ Oracle/SQL Server) — ถ้าต้องการสิทธิ์ระดับ OS หรือลง software เพิ่ม ต้อง deploy DB บน EC2 เอง · key pair/Security Group ไม่ทำให้ RDS เปิด SSH ได้ · Aurora ก็เป็น managed เช่นกัน ไม่เปิด OS access"
    },
    {
      "q": "ระบบ e-commerce ใช้ RDS for PostgreSQL ที่ traffic คาดเดายาก ทีมเคยเจอ disk เต็มกลางคืนจนต้องมีคนตื่นมาเพิ่ม storage ต้องการให้ระบบเพิ่ม storage ให้เอง **โดยมีเพดานค่าใช้จ่าย** ควรตั้งค่าอย่างไร?",
      "options": [
        "เปิด Multi-AZ เพื่อให้ standby ขยาย storage ของ primary เมื่อพื้นที่ใกล้เต็ม",
        "เปิด RDS Storage Auto Scaling และกำหนด Maximum Storage Threshold",
        "สร้าง Read Replica ไว้รับข้อมูลส่วนเกินเมื่อ storage ของ primary ใกล้เต็ม",
        "ตั้ง CloudWatch alarm ให้ส่ง email เตือนเมื่อพื้นที่ว่างต่ำกว่า 10%"
      ],
      "answerIndex": 1,
      "explanation": "**Storage Auto Scaling** เพิ่ม storage อัตโนมัติ (เมื่อว่าง <10%, low-storage เกิน 5 นาที และ modify ล่าสุดเกิน 6 ชั่วโมง) โดยตั้ง **Maximum Storage Threshold** เป็นเพดาน · Multi-AZ เพื่อ HA/DR ไม่ได้เพิ่มพื้นที่ · Read Replica เป็นสำเนาสำหรับอ่าน ไม่รับข้อมูลส่วนเกินของ primary · alarm แค่แจ้งเตือน ยังต้องมีคนไปเพิ่มเอง"
    },
    {
      "q": "RDS database ของบริษัทมี CPU สูงจากการ query รายงานแบบอ่านอย่างเดียวหลายพัน query ต่อชั่วโมง ทำให้แอปหลักช้า ทีมต้องการ **ลด load การอ่านบน primary** และยอมรับข้อมูลที่ตามหลังเล็กน้อยได้ ควรทำอย่างไร?",
      "options": [
        "เปลี่ยนเป็น Multi-AZ (DB instance deployment) แล้วให้ระบบรายงานอ่านจาก standby instance",
        "เพิ่ม Maximum Storage Threshold ของ storage auto scaling ให้สูงขึ้น",
        "สร้าง Read Replicas และให้ระบบรายงานเชื่อมต่อ endpoint ของ replica",
        "เปิด automated backups แล้ว restore snapshot รายวันเป็นฐานข้อมูลสำหรับรายงาน"
      ],
      "answerIndex": 2,
      "explanation": "**Read Replicas** มีไว้ **scale การอ่าน** (async replication, eventually consistent, สูงสุด 15 ตัว) และ app ต้องชี้ connection string ไปที่ replica เอง · standby ของ Multi-AZ แบบ DB instance deployment **ใช้อ่านหรือเขียนไม่ได้** (ไว้ failover เท่านั้น) · storage threshold เกี่ยวกับพื้นที่ ไม่ใช่ CPU · restore จาก snapshot รายวันได้ข้อมูลเก่าและสร้าง instance ใหม่ ไม่ใช่การแก้ load แบบต่อเนื่อง"
    },
    {
      "q": "บริษัทต้องการให้ RDS database ทนต่อการล่มของ AZ โดย **application ไม่ต้องเปลี่ยน connection string** และ failover ทำงานอัตโนมัติ ข้อมูลต้องซิงก์แบบ synchronous ควรเลือกอะไร?",
      "options": [
        "RDS Read Replica ใน AZ อื่นที่ promote เป็น primary เมื่อ AZ ล่ม",
        "RDS Cross-Region Read Replica ที่ replicate แบบ asynchronous ไปอีก Region",
        "Single-AZ RDS ที่ตั้ง automated backup retention เป็น 35 วัน",
        "RDS Multi-AZ ที่มี standby ใน AZ อื่นและ DNS name เดียว"
      ],
      "answerIndex": 3,
      "explanation": "**Multi-AZ** ใช้ **synchronous replication** ไป standby ใน AZ อื่น มี **DNS name เดียว** และ **automatic failover** โดย app ไม่ต้องแก้ · Read Replica เป็น async และ promote/เปลี่ยน connection string ต้องทำเอง · Cross-Region replica เพิ่มค่า network และไม่ใช่ failover อัตโนมัติ · backup 35 วันกู้ได้แต่ต้อง restore เป็น instance ใหม่ ซึ่ง downtime สูง"
    },
    {
      "q": "RDS production ปัจจุบันเป็น Single-AZ และทีมต้องการเปลี่ยนเป็น Multi-AZ เพื่อเพิ่ม availability **โดยไม่ให้ downtime** และไม่ต้อง migrate ข้อมูลเอง ควรทำอย่างไร?",
      "options": [
        "กด Modify บน DB instance เพื่อเปิด Multi-AZ ซึ่ง AWS จะ snapshot และสร้าง standby ให้เบื้องหลัง",
        "สร้าง Multi-AZ instance ใหม่แล้ว dump ข้อมูลไป restore และสลับ connection string ตอนปิดระบบ",
        "หยุด DB ชั่วคราวเพื่อให้ AWS สร้าง standby แล้วจึงเปิดใช้งานกลับ",
        "สร้าง Read Replica แล้ว promote เป็น primary ตัวใหม่ที่เป็น Multi-AZ ทันที แล้วรอให้ AWS จัดการให้เองทั้งหมด"
      ],
      "answerIndex": 0,
      "explanation": "การเปลี่ยน Single-AZ เป็น **Multi-AZ** ทำได้ **zero downtime** เพียงกด Modify — AWS ถ่าย snapshot ของ master, restore เป็น standby แล้ว sync ให้เบื้องหลัง · dump/restore เองมี downtime และงานมาก · ไม่ต้องหยุด DB · promote Read Replica ทำให้เสีย master เดิมและไม่ใช่ Multi-AZ ทันที"
    },
    {
      "q": "ทีมต้องการ Read Replica ใน Region อื่นเพื่อให้ผู้ใช้ในเอเชียอ่านเร็วขึ้น และ CFO ถามว่าค่า network ของ replication แต่ละแบบเป็นอย่างไร ข้อใดถูกต้องที่สุด?",
      "options": [
        "Read Replica ทุกแบบฟรีค่า replication รวมถึงข้าม Region เพราะเป็น managed service",
        "replica ข้าม AZ ใน Region เดียวกันไม่คิดค่า replication แต่ Cross-Region คิดค่า network transfer",
        "Read Replica ข้าม AZ ใน Region เดียวกันคิดค่า transfer แต่ข้าม Region ฟรี",
        "Cross-Region Read Replica ใช้ synchronous replication จึงไม่มีค่า transfer เพิ่มเติม ให้เหมือนกันทั้งสองกรณี"
      ],
      "answerIndex": 1,
      "explanation": "Read Replica ภายใน Region เดียว (ข้าม AZ) **ค่า replication ฟรี** แต่ **Cross-Region Read Replica มีค่า network transfer** ของ replication ข้าม Region · ไม่ใช่ทุกแบบที่ฟรี · ข้อความที่สลับกันผิดข้อเท็จจริง · Read Replica ใช้ **asynchronous** replication ไม่ใช่ synchronous"
    },
    {
      "q": "แอปเชื่อมต่อ Aurora MySQL cluster ที่มี 1 writer และ 3 readers ทีมต้องการให้ write ตามไป writer ใหม่เองหลัง failover และ read กระจายไปทุก reader อัตโนมัติ รวมถึง reader ที่ scale เพิ่มภายหลัง **โดยไม่แก้ connection string** ควรตั้งค่าอย่างไร?",
      "options": [
        "ใช้ instance endpoint ของ writer ปัจจุบัน และ instance endpoint ของ reader ตัวหนึ่งสำหรับอ่านทั้งหมด",
        "ใช้ Writer Endpoint ทั้งอ่านและเขียน เพราะ Aurora กระจายการอ่านไป replicas ให้เองอยู่แล้ว",
        "ใช้ Writer (Cluster) Endpoint สำหรับเขียน และ Reader Endpoint สำหรับอ่าน",
        "ใช้ Custom Endpoint ที่รวม instance ทุกตัวและให้ app เลือก instance เองตามชนิด query"
      ],
      "answerIndex": 2,
      "explanation": "**Writer/Cluster Endpoint** ชี้ master เสมอ (หลัง failover ชี้ master ใหม่เอง) ส่วน **Reader Endpoint** ทำ **connection load balancing** ไปยัง replicas และรวม replica ใหม่จาก auto scaling ให้อัตโนมัติ · instance endpoint ตรง ๆ ไม่รองรับ failover/auto scaling · Writer Endpoint ชี้ writer ตัวเดียว ไม่ได้กระจายอ่านไป replicas · Custom endpoint ต้องกำหนด subset เอง ไม่ใช่ทางที่ง่ายที่สุด"
    },
    {
      "q": "บริษัทมี Aurora PostgreSQL ที่ต้องการ DR ข้าม Region โดย **replication lag ปกติต่ำกว่า 1 วินาที** และต้อง promote Region สำรองเป็น primary ได้เร็วโดยไม่ต้อง restore จาก backup ควรใช้อะไร?",
      "options": [
        "Aurora Read Replicas ภายใน Region เดียวกันที่ promote เป็น writer เมื่อ Region ล่ม",
        "Cross-Region read replica ที่ใช้ replication ระดับ engine แบบ asynchronous แล้ว promote ด้วยมือเมื่อเกิดเหตุ",
        "Aurora Backtrack ที่ย้อนฐานข้อมูลกลับไปยังจุดเวลาก่อนเกิด Region failure",
        "Aurora Global Database ที่มี primary Region และ secondary Regions แบบ read-only"
      ],
      "answerIndex": 3,
      "explanation": "**Aurora Global Database** มี primary Region (read/write) และ secondary Region แบบ read-only หลาย Region (เอกสารปัจจุบันระบุได้ถึง 10 secondary เดิม 5) replicate ระดับ storage ด้วย lag ปกติต่ำกว่า 1 วินาที และ promote secondary เป็น primary ได้เร็ว · replica ใน Region เดียวไม่รอด Region failure · cross-Region replica ระดับ engine เป็น async ไม่การันตี lag ระดับนี้และต้องดำเนินการเอง · Backtrack ย้อนเวลาข้อมูล ไม่ใช่ DR ข้าม Region (และ Aurora Global Database ไม่รองรับ Backtrack)"
    },
    {
      "q": "นักพัฒนาเผลอรันคำสั่ง DELETE ลบข้อมูลลูกค้าจำนวนมากบน Aurora MySQL production เมื่อ 10 นาทีก่อน ทีมต้องการ **กู้ฐานข้อมูลกลับไปจุดก่อนลบโดยไม่ต้อง restore จาก backup** และไม่สร้าง cluster ใหม่ ควรใช้อะไร?",
      "options": [
        "Aurora Backtrack เพื่อ rewind ฐานข้อมูลไปยังจุดเวลาก่อนลบ",
        "Point-in-Time Restore ที่เลือกเวลาก่อนลบและ restore ทับ DB เดิมโดยตรง",
        "Aurora Global Database promote secondary Region ที่ยังไม่ได้รับ DELETE",
        "Manual snapshot ที่ restore ทับ cluster เดิมเพื่อย้อนกลับเป็นข้อมูลล่าสุด"
      ],
      "answerIndex": 0,
      "explanation": "**Aurora Backtrack** ย้อนเวลาฐานข้อมูลไปจุดใดก็ได้ **โดยไม่ต้อง restore จาก backup** (เฉพาะ Aurora MySQL) เหมาะกับเผลอลบข้อมูล · PITR/snapshot restore **สร้าง DB instance ใหม่ ไม่ทับตัวเดิม** · Global Database ซิงก์ DELETE ไปแล้วด้วย lag < 1 วินาที จึงไม่ใช่ทางกู้"
    },
    {
      "q": "สตาร์ทอัพมีแอปภายในที่ใช้ฐานข้อมูลแค่ไม่กี่ชั่วโมงต่อวัน ช่วงอื่นแทบไม่มี traffic และปริมาณใช้งานคาดเดาไม่ได้ ต้องการ relational database ที่ **จ่ายตามการใช้งานจริงและไม่ต้อง provision capacity ล่วงหน้า** ควรเลือกอะไร?",
      "options": [
        "Aurora provisioned พร้อม Read Replica auto scaling เพื่อลดจำนวน replica ช่วงไม่มี traffic",
        "Aurora Serverless ที่ scale อัตโนมัติและคิดเงินตามที่ใช้ต่อวินาที",
        "RDS for MySQL แบบ Multi-AZ ที่ตั้ง instance class ขนาดเล็กไว้ตลอดเวลา",
        "Amazon MemoryDB for Redis เพื่อให้ข้อมูลอยู่ใน memory และจ่ายเฉพาะตอนใช้"
      ],
      "answerIndex": 1,
      "explanation": "**Aurora Serverless** ทำ instantiation และ auto-scaling ตามโหลดจริง ไม่ต้อง provision ล่วงหน้า จ่ายตามที่ใช้ (per-second) เหมาะกับ workload ไม่สม่ำเสมอ/คาดเดายาก · replica auto scaling ปรับเฉพาะ read replicas ส่วน writer ยังคิดเงินตลอด · RDS Multi-AZ จ่ายตลอด 24 ชม. · MemoryDB เป็น Redis database ไม่ใช่ relational"
    },
    {
      "q": "ทีมมี RDS for MySQL ที่ **ไม่ได้เข้ารหัส** และได้นโยบายใหม่ให้เข้ารหัสด้วย KMS ทั้งฐานข้อมูลและ read replicas โดย **ไม่เสียข้อมูล** ควรทำอย่างไร?",
      "options": [
        "เปิด encryption บน DB instance เดิมผ่าน Modify แล้วสร้าง replica ที่เข้ารหัสตาม",
        "สร้าง encrypted Read Replica จาก master ที่ไม่เข้ารหัส แล้ว promote เป็น master",
        "ทำ snapshot, copy snapshot โดยเปิด encryption, restore จาก encrypted snapshot แล้วสร้าง replicas ใหม่",
        "ตั้ง require_secure_transport = ON ใน parameter group ให้ข้อมูลถูกเข้ารหัสทั้ง at rest และ in-transit เพราะเป็นการเข้ารหัสทั้งระบบ"
      ],
      "answerIndex": 2,
      "explanation": "at-rest encryption ต้องเลือกตอนสร้าง — DB ที่ไม่เข้ารหัสต้องไป **snapshot → copy พร้อมเปิด encryption → restore** แล้วสร้าง replica ต่อจากตัวที่เข้ารหัส · แก้ผ่าน Modify ตรง ๆ ไม่ได้ · **unencrypted master ทำให้ replica เข้ารหัสไม่ได้** · `require_secure_transport` (ของ MySQL) บังคับใช้ SSL/TLS เป็นการเข้ารหัส **in-transit** ไม่ใช่ at rest"
    },
    {
      "q": "แอป Python บน EC2 เชื่อมต่อ RDS for PostgreSQL โดยเก็บ username/password ไว้ใน config file ทีม security ต้องการเลิกเก็บ database password ในแอปและ **จัดการสิทธิ์ผ่าน IAM role ของ instance** แทน ควรทำอย่างไร?",
      "options": [
        "เปิด IAM Database Authentication แล้วฝัง access key ของ IAM user ไว้ใน config file ของแอปแทน password",
        "ย้าย password ไปไว้ใน User Data ของ EC2 แล้วให้แอปอ่านจาก instance metadata",
        "เปิด KMS encryption at rest ของ RDS เพื่อให้แอปไม่ต้องใช้ password ตอนเชื่อมต่อ",
        "เปิด IAM Database Authentication และให้แอปขอ authentication token อายุ 15 นาทีด้วย role ของ EC2"
      ],
      "answerIndex": 3,
      "explanation": "**IAM Database Authentication** (MySQL, PostgreSQL, MariaDB) ใช้ **token อายุ 15 นาที** จาก IAM แทน password และใช้ IAM role ของ EC2 ได้ จัดการแบบรวมศูนย์ ทราฟฟิกถูกเข้ารหัสด้วย SSL · access key ใน config ยังเป็น long-term credential ในแอปและไม่ได้ใช้ role ของ instance · User Data/metadata ก็ยังเป็นการเก็บ password ไว้ · KMS at rest ไม่เกี่ยวกับ authentication"
    },
    {
      "q": "ทีมต้องการ **บังคับให้ทุก client เชื่อมต่อ RDS for PostgreSQL เวอร์ชัน 14 ผ่าน SSL/TLS เท่านั้น** ตอนนี้ใช้ default parameter group อยู่ ควรทำอย่างไร?",
      "options": [
        "ตั้ง rds.force_ssl เป็น 1 ใน custom parameter group แล้ว reboot instance",
        "แก้ rds.force_ssl เป็น 1 ใน default parameter group แล้วระบบมีผลทันทีโดยไม่ reboot",
        "ใช้คำสั่ง GRANT ... REQUIRE SSL กับ user ซึ่งใช้ได้กับ PostgreSQL เช่นเดียวกับ MySQL",
        "เปิด Transparent Data Encryption (TDE) บน instance เพื่อบังคับให้ใช้ SSL"
      ],
      "answerIndex": 0,
      "explanation": "PostgreSQL ใช้ parameter **`rds.force_ssl = 1`** ใน **custom parameter group** (default 0 สำหรับ v14 ลงไป; v15 ขึ้นไป default = 1) และต้อง **reboot** เพื่อให้ instance ใช้ custom parameter group · default parameter group แก้ไม่ได้ · `GRANT ... REQUIRE SSL` เป็นวิธีของ **MySQL** · **TDE** ใช้กับ Oracle/SQL Server และเป็นการเข้ารหัสข้อมูล ไม่ใช่การบังคับ SSL"
    },
    {
      "q": "แอปที่ใช้ RDS มีข้อกำหนดให้ restore ฐานข้อมูลไปยังเวลาใดก็ได้ในช่วง 14 วันที่ผ่านมา และต้องกู้ถึงนาทีก่อนเกิดข้อผิดพลาดได้ ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง automated backups retention เป็น 0 แล้วสร้าง manual snapshot รายวันเก็บไว้ 14 วัน",
        "เปิด automated backups โดยตั้ง retention period เป็น 14 วัน เพื่อใช้ Point-in-Time Restore",
        "ตั้ง retention เป็น 14 วัน แต่ restore ได้เฉพาะเวลาของ snapshot รายวัน ไม่ใช่เวลาใดก็ได้",
        "เปิด Multi-AZ แล้วใช้ standby เป็นจุดย้อนกลับไปยังเวลาใดก็ได้ภายใน 14 วัน"
      ],
      "answerIndex": 1,
      "explanation": "**Automated backups** (snapshot รายวัน + **transaction log**, retention **1–35 วัน**) ทำ **Point-in-Time Restore** ได้ถึงเวลาใดก็ได้ในช่วง retention (log ขึ้น S3 ทุก 5 นาที) · retention = 0 คือปิด และ manual snapshot ให้ได้แค่จุดที่ถ่าย · PITR ไม่จำกัดที่เวลาของ snapshot · Multi-AZ standby ไม่ใช่กลไกย้อนเวลา"
    },
    {
      "q": "นักพัฒนาลบ RDS instance ที่ไม่ใช้แล้วและต้องการเก็บข้อมูลไว้อ้างอิงต่ออีก 6 เดือน โดยไม่ต้องคงตัว instance ไว้ ข้อใดทำให้ข้อมูลไม่หายหลังลบ instance และเก็บได้ตามเวลาที่ต้องการ?",
      "options": [
        "เปิด automated backups ตั้ง retention 35 วัน เพราะจะถูกเก็บไว้ครบ 6 เดือนหลังลบ instance",
        "เก็บเฉพาะ transaction log ใน S3 ไว้ แล้ว restore ใหม่จาก log ทั้งหมดภายหลัง",
        "สร้าง manual snapshot ก่อนลบ เพราะไม่ถูกลบเมื่อลบ DB instance และเก็บได้นานตามต้องการ",
        "สร้าง Read Replica ไว้แล้วลบเฉพาะ primary เพื่อเก็บสำเนาข้อมูลต่อ"
      ],
      "answerIndex": 2,
      "explanation": "**Manual snapshot** เก็บได้ **นานเท่าที่ต้องการ** และ **ไม่ถูกลบเมื่อลบ DB instance** · automated backups มี retention สูงสุด 35 วัน จึงไม่ครบ 6 เดือน · transaction log ใช้ร่วมกับ snapshot ไม่ใช่ที่เก็บเดี่ยว ๆ · Read Replica ยังเป็น instance ที่คิดเงินต่อเนื่อง ไม่ใช่การเก็บแบบถาวร"
    },
    {
      "q": "ฟังก์ชัน Lambda จำนวนมากเชื่อมต่อ RDS for MySQL ช่วง traffic พุ่ง ทำให้เกิด \"too many connections\" และ failover ช้า ทีมต้องการแก้ปัญหา **โดยไม่แก้โค้ด Lambda** (แค่เปลี่ยน endpoint) และเก็บ credentials ใน Secrets Manager ควรใช้อะไร?",
      "options": [
        "สร้าง Read Replica หลายตัวแล้วให้ Lambda สุ่มเลือก endpoint ของ replica ในโค้ด",
        "เปิด Multi-AZ (DB instance deployment) เพื่อให้ standby รับ connection ส่วนเกินจาก Lambda",
        "เพิ่ม Maximum Storage Threshold เพื่อให้ database รองรับ connection ได้มากขึ้น",
        "RDS Proxy ที่ทำ connection pooling และอยู่ใน VPC"
      ],
      "answerIndex": 3,
      "explanation": "**RDS Proxy** ทำ **connection pooling** (รวมและ reuse connection ระหว่าง Lambda หลายตัว) ช่วยลดเวลา failover ไม่ต้องแก้โค้ด (เปลี่ยนแค่ endpoint) และเก็บ credentials ใน **Secrets Manager** ได้ · Read Replica ต้องแก้โค้ดและใช้ได้เฉพาะ read · standby ของ Multi-AZ แบบ DB instance deployment รับ connection ไม่ได้ · storage ไม่เกี่ยวกับจำนวน connection"
    },
    {
      "q": "ทีมใช้ RDS Proxy หน้า RDS for PostgreSQL และต้องการให้แอปบนเครื่อง laptop ของ developer เชื่อมต่อ proxy endpoint จาก internet เพื่อทดสอบ ปรากฏว่าเชื่อมต่อไม่ได้ ข้อใดเป็นสาเหตุและวิธีที่ถูกต้อง?",
      "options": [
        "RDS Proxy เข้าถึงจาก public internet ไม่ได้ ต้องเชื่อมต่อจากภายใน VPC (เช่น ผ่าน VPN หรือ bastion)",
        "ต้องเปิด public accessibility ของ RDS Proxy ผ่าน Modify แล้วเชื่อมต่อจาก internet ได้",
        "RDS Proxy รองรับเฉพาะ Aurora จึงต้องย้ายฐานข้อมูลไป Aurora ก่อนจึงใช้งานได้",
        "ต้องเปิด Multi-AZ ให้ proxy ก่อน เพราะ proxy ใช้งานได้เฉพาะ DB ที่เป็น Multi-AZ และบริหารจัดการผ่าน IAM"
      ],
      "answerIndex": 0,
      "explanation": "**RDS Proxy เข้าถึงจาก public internet ไม่ได้** เข้าถึงผ่าน VPC เท่านั้น ดังนั้นต้องต่อจากภายใน VPC (VPN/bastion ฯลฯ) · ไม่มีตัวเลือก public accessibility ให้ proxy · RDS Proxy รองรับ RDS (MySQL/PostgreSQL/MariaDB) และ Aurora และ SQL Server ไม่ได้จำกัดเฉพาะ Aurora · ไม่ต้องเป็น Multi-AZ"
    },
    {
      "q": "ทีมมี cache ที่เก็บ session และต้องการ in-memory store ที่ **ทนการล่มของ node ด้วย Multi-AZ auto-failover, มี replication** และต้องใช้ sorted set ทำ leaderboard ของเกมด้วย ควรเลือก engine ใดของ ElastiCache?",
      "options": [
        "ElastiCache for Memcached ที่แบ่ง sharding หลาย node แบบ multi-threaded",
        "ElastiCache for Redis ที่เปิด Multi-AZ with auto-failover",
        "ElastiCache for Memcached ที่เปิด read replicas เพื่อเพิ่ม availability",
        "ElastiCache for Memcached ที่เปิด AOF persistence เพื่อไม่ให้ข้อมูลหาย"
      ],
      "answerIndex": 1,
      "explanation": "ต้องการ **HA/replication/persistence/advanced data structures (sorted set)** → **Redis** (Multi-AZ with auto-failover, read replicas) · Memcached **ไม่รองรับ Multi-AZ failover, ไม่มี replication, ไม่มี persistence** และเป็น object cache แบบเรียบ ๆ จึงไม่ตอบโจทย์ แม้จะ multi-threaded และ shard ได้"
    },
    {
      "q": "ทีมมีเว็บอ่านข้อมูลสินค้าจาก RDS บ่อยมาก ข้อมูลสินค้าที่ถูกเปิดอ่านมีเพียงส่วนน้อยของทั้งตาราง และยอมรับ stale ได้ช่วงสั้น ๆ ต้องการ **ประหยัด memory ของ cache** โดย cache เฉพาะข้อมูลที่ผู้ใช้ขอจริง ควรใช้ strategy ใด?",
      "options": [
        "Write-Through ที่ update cache ทุกครั้งที่เขียน DB เพื่อให้ cache มีทุกแถวข้อมูลสินค้า",
        "Write-Through อย่างเดียวโดยไม่มี TTL เพราะไม่เคย stale จึงไม่ต้องใช้ lazy loading",
        "Lazy Loading (Cache-Aside) พร้อมตั้ง TTL ให้ key",
        "เขียนข้อมูลทั้งตารางลง cache ล่วงหน้า แล้วปิด TTL เพื่อไม่ให้ key หมดอายุ"
      ],
      "answerIndex": 2,
      "explanation": "**Lazy Loading** cache เฉพาะข้อมูลที่ถูกร้องขอ (ประหยัด memory) และ node ล่มไม่ทำให้ระบบพัง มี read penalty ตอน miss และ stale ได้ จึงใช้ **TTL** ช่วย · Write-Through เขียน cache ทุกอย่างที่เขียน (อาจมีของที่ไม่ถูกอ่าน) และมี write penalty · Write-Through อย่างเดียวมี missing data สำหรับข้อมูลที่ไม่เคยถูกเขียน · โหลดทั้งตารางสิ้นเปลือง memory"
    },
    {
      "q": "แอปแสดงยอดคงเหลือบัญชีที่ **ต้องไม่ stale** แม้เพียงชั่วคราว และยอมรับ write ช้าลงเล็กน้อยได้ ทีมใช้ ElastiCache หน้า RDS อยู่ ควรใช้ caching strategy ใด?",
      "options": [
        "Lazy Loading อย่างเดียวโดยไม่ตั้ง TTL เพื่อให้ cache เติมตอน miss เสมอ",
        "Lazy Loading พร้อม TTL สั้น 1 วินาที เพื่อให้ทุก request อ่านจาก DB เกือบเสมอ",
        "ปิด cache แล้วให้ทุก request อ่าน DB โดยตรงเพราะ cache ย่อมมี stale เสมอ",
        "Write-Through โดยอัปเดต cache พร้อมเขียน DB และเสริม lazy loading/TTL สำหรับข้อมูลที่ยังไม่เคยถูกเขียน"
      ],
      "answerIndex": 3,
      "explanation": "**Write-Through** อัปเดต cache พร้อม DB จึง **ไม่เคย stale** (ยอมรับ write penalty) แต่มี missing data สำหรับข้อมูลที่ยังไม่เคยถูกเขียน จึงมักผสม lazy loading/TTL · Lazy Loading อาจ stale และไม่มี TTL ยิ่งเก่านาน · TTL 1 วินาทีทำลายประโยชน์ของ cache · ไม่ใช้ cache ไม่ตอบโจทย์ที่ต้องการให้ cache ยังใช้งานได้โดยไม่ stale"
    },
    {
      "q": "ทีม ElastiCache for Redis สังเกตว่ามี eviction สูงผิดปกติ ทั้งที่ key ส่วนใหญ่ตั้ง TTL ไว้ยาวและข้อมูลที่อ่านบ่อยต้องไม่ถูกไล่ออก ข้อใดคือสาเหตุที่เป็นไปได้มากที่สุดและแนวทางที่ถูกต้อง?",
      "options": [
        "memory ของ cache เต็มจึงไล่ key ออกตาม policy เช่น LRU ควร scale up หรือ scale out cache",
        "TTL ยาวทำให้ key ถูกลบเร็ว ควรตั้ง TTL ให้สั้นลงเพื่อลด eviction เพราะ TTL ถูกกำหนดไว้นานเกิน",
        "ใช้ Lazy Loading จึงเกิด eviction ควรเปลี่ยนเป็น Memcached เพื่อไม่มี eviction",
        "เพิ่มจำนวน read replicas ของ shard เดิมเพื่อให้ memory รวมของ cache เพิ่มขึ้นและลด eviction"
      ],
      "answerIndex": 0,
      "explanation": "**Cache eviction** เกิดจาก key หมดอายุตาม TTL, ถูกลบ, หรือ **memory เต็มจนต้องไล่ของออก (เช่น LRU)** — ถ้า eviction สูงผิดปกติให้ **scale up/out** cache · TTL สั้นลงยิ่งเพิ่มการหมดอายุ ไม่ใช่การลดไล่ออกจากสาเหตุ memory · Memcached ก็ evict ได้เช่นกัน · read replicas เก็บสำเนาข้อมูลของ primary เดิม ไม่ได้เพิ่ม memory ให้ shard ที่เต็ม"
    },
    {
      "q": "ทีมต้องการ ElastiCache for Redis ที่ **แบ่งข้อมูลเป็น shards** เพื่อ scale horizontally และ partition ข้อมูล โดยแต่ละ shard มี primary พร้อม replicas เพื่อ failover ควรเลือก mode ใดของ Redis?",
      "options": [
        "Cluster Mode Disabled ที่มี 1 primary และ replicas สูงสุด 5 ตัวต่อ cluster",
        "Cluster Mode Enabled ที่แบ่งเป็น shards โดยแต่ละ shard มี primary และ replicas",
        "Cluster Mode Disabled แล้วเพิ่ม replicas ไปเรื่อย ๆ เพื่อ partition ข้อมูล",
        "ใช้ Memcached ที่แบ่งข้อมูลเป็น shards และมี replica ต่อ shard สำหรับ failover"
      ],
      "answerIndex": 1,
      "explanation": "**Cluster Mode Enabled** แบ่งข้อมูลเป็น **shards** แต่ละ shard มี primary + replicas เหมาะกับ horizontal scaling และ data partitioning · **Cluster Mode Disabled** มี primary เดียว + replicas สูงสุด 5 ไม่ partition ข้อมูล · การเพิ่ม replicas เพิ่มแค่การอ่าน ไม่ได้ partition ข้อมูล · Memcached แบ่งข้อมูลได้ แต่ **ไม่มี replica และ failover** จึงไม่ตรงกับ \"shard มี primary + replicas\""
    },
    {
      "q": "ทีม security ต้องการให้แอปเชื่อมต่อ ElastiCache โดยใช้ **IAM authentication** แทน password และบริษัทใช้ cluster ElastiCache for Memcached อยู่ ควรทำอย่างไร?",
      "options": [
        "เปิด IAM authentication บน Memcached cluster เดิมเพราะรองรับทั้งสอง engine",
        "ใช้ Memcached SASL-based authentication ซึ่งผูกกับ IAM role ของ instance โดยตรง",
        "ย้ายไปใช้ ElastiCache for Redis เพราะ IAM authentication รองรับเฉพาะ Redis",
        "ใช้ IAM policy ของ ElastiCache ควบคุมการเชื่อมต่อระดับ command ของ cache"
      ],
      "answerIndex": 2,
      "explanation": "**IAM Authentication** ของ ElastiCache รองรับเฉพาะ engine ตระกูล Redis OSS/Valkey (Redis OSS 7.0 ขึ้นไป และต้องเปิด TLS) ไม่รองรับ Memcached จึงต้องย้ายไป Redis · Memcached ใช้ **SASL-based authentication** ซึ่งไม่ใช่ IAM · IAM policies บน ElastiCache ใช้ได้กับ **AWS API-level security เท่านั้น** ไม่ได้คุมระดับ command ของ cache"
    },
    {
      "q": "ทีมเกมต้องการ Redis-compatible in-memory database ที่ **ใช้เป็น primary database โดยตรง** ไม่ใช่แค่ cache และต้องมี durability ผ่าน Multi-AZ transaction log โดยไม่อยากโหลดข้อมูลกลับจาก database อื่นหาก node ล่ม ควรเลือกอะไร?",
      "options": [
        "ElastiCache for Redis ที่วางหน้า RDS แล้วใช้ lazy loading เติมข้อมูลกลับเมื่อ node ล่ม",
        "ElastiCache for Memcached ที่เปิด multi-node sharding เพื่อกระจายข้อมูลในหลาย node",
        "Aurora Serverless ที่เก็บข้อมูลหลักไว้ใน storage 6 copies ข้าม 3 AZ",
        "Amazon MemoryDB for Redis"
      ],
      "answerIndex": 3,
      "explanation": "**MemoryDB for Redis** เป็น Redis-compatible **primary database ที่ durable** (Multi-AZ transaction log) ให้ความเร็ว in-memory พร้อม durability · ElastiCache เป็น cache วางหน้า DB ที่มีอยู่ ต้องพึ่ง DB หลักเมื่อ cache หาย · Memcached ไม่มี persistence · Aurora Serverless เป็น relational database ไม่ใช่ in-memory"
    }
  ],
  "examQuestions": [
    {
      "q": "A software company wants to move its MySQL database from an on-premises data center to AWS without having to manage OS patching, backups and failover. However, the DBA team has a custom monitoring agent that must be installed directly on the database server's OS over SSH, and the agent depends on a kernel module. The team needs an option that **actually satisfies the OS access requirement**. What should the company do?",
      "options": [
        "Use Amazon RDS for MySQL and enable SSH with a key pair specified when the DB instance is created",
        "Use Amazon Aurora MySQL and SSH into the writer instance through Session Manager as the DBAs requested",
        "Use an Amazon Lightsail managed database and SSH into the instance with a browser-based SSH client",
        "Deploy MySQL on Amazon EC2 and manage the OS and backups with other tooling"
      ],
      "answerIndex": 3,
      "explanation": "RDS (including Aurora) and Lightsail managed databases are managed services that do not give customers SSH or OS access. If you must install software that depends on the low-level OS, you must run the database on EC2 yourself and take responsibility for patching and backups · RDS has no SSH key pair for DB instances, and opening port 22 in a security group does not expose the OS · Aurora does not allow access to the writer's OS, and Session Manager works with EC2 instances that run the SSM agent, not DB instances · A Lightsail database is also managed and provides no shell"
    },
    {
      "q": "An e-commerce system uses RDS for PostgreSQL, and its data volume grows unpredictably during campaigns. Last month the storage filled up overnight and an engineer had to wake up to increase it manually. The team wants the system to **scale storage automatically with a ceiling to prevent runaway costs**, and **without writing or maintaining any extra code or scripts**. How should they configure this?",
      "options": [
        "Enable RDS Storage Auto Scaling and set a Maximum Storage Threshold",
        "Enable Multi-AZ and let the standby expand the volume for the primary when free space is low",
        "Create a Read Replica with larger storage to absorb the excess data from the primary",
        "Set a CloudWatch alarm on FreeStorageSpace that triggers a Lambda function to call ModifyDBInstance"
      ],
      "answerIndex": 0,
      "explanation": "Storage Auto Scaling expands storage automatically when free space is low, up to the Maximum Storage Threshold you set, so no one has to do it manually and costs have a ceiling · Multi-AZ is about availability, and the standby does not expand the primary's storage · A Read Replica is a separate instance and adds no space to the primary · An alarm plus Lambda would work, but you must write and maintain the code yourself, which goes against using the built-in feature"
    },
    {
      "q": "An insurance company runs RDS for MySQL in a Multi-AZ deployment that serves both its main application and BI reports, which run thousands of read-only queries per hour. The primary's CPU is currently high and the main application is slow. The team can accept slightly delayed report data and wants to **reduce the read load on the primary** with the **fewest changes**. What should they do?",
      "options": [
        "Have the reporting system read from the standby instance of the Multi-AZ DB instance",
        "Create a Read Replica and point the reporting system to the replica's endpoint",
        "Increase the instance class of the standby so it can serve more queries",
        "Enable automated backups and restore a daily snapshot as the reporting database"
      ],
      "answerIndex": 1,
      "explanation": "A Read Replica uses asynchronous replication and has its own endpoint that can serve reads, so it reduces the load on the primary · The standby in a Multi-AZ DB instance deployment is used only for failover and does not accept read connections · The standby has no endpoint that clients can connect to directly, so resizing it does not help · Restoring a daily snapshot gives data that is a day old and requires creating and managing a new database each time"
    },
    {
      "q": "A payment processing company wants its RDS database to survive an Availability Zone failure. The application must not need to change its connection string, committed data must not be lost (zero data loss), and failover must be automatic. The operations team does not want to write scripts to switch endpoints. Which solution should they choose?",
      "options": [
        "An RDS Read Replica in another AZ that is promoted to primary when the AZ fails",
        "An RDS cross-Region Read Replica that replicates asynchronously across Regions",
        "RDS Multi-AZ with a standby in another AZ and a single DNS name",
        "A Single-AZ RDS instance with automated backup retention set to 35 days"
      ],
      "answerIndex": 2,
      "explanation": "Multi-AZ replicates synchronously to a standby in another AZ and fails over automatically, with the same DNS name pointing to the new instance, so the app needs no changes · A Read Replica is asynchronous and may lose data, and promoting it must be done manually along with an endpoint change · A cross-Region replica is also asynchronous and is a DR solution, not AZ-level HA · Automated backups allow recovery, but restoring takes time to create a new instance and the endpoint changes"
    },
    {
      "q": "A logistics company's production RDS for MySQL instance has been Single-AZ since the start of the project. Executives ask to increase availability by converting it to Multi-AZ with **no downtime for users** and without the team migrating data manually. The team has a maintenance window every Sunday night but does not want to wait. What should they do?",
      "options": [
        "Create a new Multi-AZ instance, dump and restore the data, and switch the connection string during the maintenance window",
        "Temporarily stop the DB instance so AWS can create the standby, then start it again",
        "Create a Read Replica in another AZ and promote it as a new primary that is immediately Multi-AZ",
        "Choose Modify on the DB instance to enable Multi-AZ, and AWS will take a snapshot and create the standby in the background"
      ],
      "answerIndex": 3,
      "explanation": "Converting from Single-AZ to Multi-AZ can be done with Modify without downtime: AWS snapshots the instance, restores the snapshot as a standby in another AZ, and syncs it up · Creating a new instance and doing a dump and restore causes downtime during the switch and is a manual migration · You do not need to stop the DB to enable Multi-AZ · Promoting a Read Replica breaks replication and changes the endpoint; it does not automatically make the instance Multi-AZ"
    },
    {
      "q": "A streaming company that runs RDS for PostgreSQL in ap-southeast-1 wants to create a Read Replica in us-east-1 so that users in the Americas get faster reads. The CFO asks how the network cost of replication differs between the two approaches, compared with creating a replica in another AZ within the original Region. Which statement is correct?",
      "options": [
        "A replica in another AZ in the same Region has no replication charge, but cross-Region replication incurs data transfer charges",
        "A replica in another AZ in the same Region incurs data transfer charges, but cross-Region replication is free",
        "All replicas, including cross-Region ones, have no replication charge because it is an AWS managed service",
        "A cross-Region replica uses synchronous replication, so there is no extra data transfer charge"
      ],
      "answerIndex": 0,
      "explanation": "For RDS, replicating across AZs in the same Region does not incur data transfer charges, but a cross-Region Read Replica incurs network transfer charges between Regions · Reversing this, or saying that everything is free, is incorrect · Read Replicas always use asynchronous replication, never synchronous, and that has nothing to do with exemption from charges"
    },
    {
      "q": "A gaming company's app connects to an Aurora MySQL cluster with 1 writer and 3 readers, and Aurora Auto Scaling adds readers during peak times. The team wants writes to follow the new writer automatically after a failover, and reads to be distributed across all readers, including ones added later by scaling, **without changing the app's connection strings**. How should they configure this?",
      "options": [
        "Use the writer's instance endpoint and the instance endpoint of one reader designated as the main reader",
        "Use the Cluster (Writer) Endpoint for writes and the Reader Endpoint for reads",
        "Use the Cluster Endpoint for both reads and writes because Aurora distributes reads to replicas automatically",
        "Use a Custom Endpoint that lists the 3 current readers as a static list"
      ],
      "answerIndex": 1,
      "explanation": "The cluster endpoint always points to the current writer, and the reader endpoint load-balances connections across all readers, including ones added later · An instance endpoint is tied to a single instance, does not follow a failover and does not spread load · The cluster endpoint sends both reads and writes to the writer only and does not distribute reads to replicas · A custom endpoint with a static member list does not automatically include readers added later, and you must maintain the members yourself"
    },
    {
      "q": "A global SaaS company uses Aurora PostgreSQL in ap-southeast-1 and must design cross-Region DR with replication lag typically under 1 second. Users in Europe also want to read from a Region close to them, and when the primary Region fails, the secondary Region must be promoted to primary within a few minutes. What should they use?",
      "options": [
        "Aurora Read Replicas in the same Region, promoted to writer when an incident occurs",
        "An RDS cross-Region Read Replica for PostgreSQL, promoted manually when an incident occurs",
        "Aurora Global Database with a primary Region and read-only secondary Regions",
        "Aurora Backtrack across Regions to rewind the database to before the Region failed and promote it to primary"
      ],
      "answerIndex": 2,
      "explanation": "Aurora Global Database uses storage-level replication across Regions (lag is normally under 1 second), with readable secondary Regions that can be promoted to primary quickly (RTO measured in minutes) · Replicas in the same Region do not help when the entire Region fails · An RDS cross-Region replica is asynchronous with higher lag and must be promoted manually (and Aurora is not an RDS instance) · Backtrack rewinds data within the same cluster; it is not cross-Region DR and is available only for Aurora MySQL"
    },
    {
      "q": "A developer at a fintech company accidentally ran a DELETE statement with no WHERE clause on a production Aurora MySQL database 10 minutes ago, deleting a large amount of customer data. The team wants to restore the database to the point before the deletion quickly, **without creating a new cluster and without restoring from a backup** (the relevant feature was enabled when the cluster was created). What should they use?",
      "options": [
        "Point-in-Time Restore, choosing a time before the deletion and restoring directly over the existing cluster",
        "Aurora Global Database, promoting a secondary Region that has not yet received the DELETE",
        "A manual snapshot restored over the existing cluster to the latest data before the incident",
        "Aurora Backtrack to rewind the existing cluster to a point in time before the deletion"
      ],
      "answerIndex": 3,
      "explanation": "Backtrack (Aurora MySQL) rewinds the existing cluster to a specified point in time within minutes without creating a new cluster · PITR and snapshot restores always create a **new cluster** and never overwrite the existing one · The secondary Region of a Global Database replicates the deletion within seconds, so it does not hold the pre-deletion data"
    },
    {
      "q": "A startup has an internal app that uses a database only a few hours a day, with almost no traffic the rest of the time. The workload is unpredictable, and the team wants a MySQL-compatible relational database that **scales capacity automatically and charges for actual usage**, without choosing an instance size in advance. What should they choose?",
      "options": [
        "Aurora Serverless v2, which scales ACUs automatically and bills per second of usage",
        "Aurora provisioned with Read Replica auto scaling to reduce the number of replicas during idle periods",
        "RDS for MySQL Multi-AZ with the smallest instance class, resized manually as needed",
        "Amazon DynamoDB on-demand with PartiQL to use SQL syntax on the data"
      ],
      "answerIndex": 0,
      "explanation": "Aurora Serverless v2 adjusts capacity with load in ACUs and bills per second, which suits irregular workloads and requires no advance provisioning · Aurora provisioned still needs a writer instance with a chosen class that you pay for continuously, and Auto Scaling adds or removes only replicas · A small RDS instance must be resized manually (with downtime) and is paid for continuously · DynamoDB is not a MySQL-compatible relational database, and PartiQL does not support JOINs"
    },
    {
      "q": "A company has an unencrypted production RDS for MySQL database with two read replicas. A new security policy requires both the database and its replicas to be encrypted with KMS, with **no data loss** and with only a short downtime acceptable when endpoints are switched. What should the company do?",
      "options": [
        "Enable encryption on the existing DB instance through Modify, then create replicas that inherit the encryption",
        "Take a snapshot, copy the snapshot with encryption enabled, restore it as a new DB, and then create new replicas",
        "Create an encrypted Read Replica from the unencrypted primary and promote it to primary",
        "Set `rds.force_ssl = 1` in a parameter group so that data is encrypted both at rest and in transit"
      ],
      "answerIndex": 1,
      "explanation": "An RDS instance created without encryption cannot have encryption enabled afterward. You must snapshot, copy with a KMS key selected, restore, and then create new replicas · Enabling encryption through Modify is not supported · A replica must have the same encryption state as its source, so you cannot create an encrypted replica from an unencrypted source · force_ssl enforces TLS in transit, not encryption at rest"
    },
    {
      "q": "An insurance company's Python app on EC2 connects to RDS for PostgreSQL and stores the username and password in a config file. The security team wants to stop storing database passwords in the app and have **connection permissions managed by the instance's IAM role**, without rotating any passwords. What should they do?",
      "options": [
        "Store the password in AWS Secrets Manager, have the app retrieve it with the EC2 role, and enable rotation",
        "Store the password in SSM Parameter Store as a SecureString and have the app read it at startup",
        "Enable IAM Database Authentication and have the app request a temporary authentication token using the EC2 role",
        "Enable KMS encryption at rest for RDS so the app can connect without a password at all"
      ],
      "answerIndex": 2,
      "explanation": "With IAM Database Authentication, the app calls `generate-db-auth-token` using the IAM role's permissions and receives a token valid for 15 minutes to use instead of a password, so there is no password to store or rotate · Secrets Manager and Parameter Store still store a password (just more securely), which contradicts the requirement · KMS encryption at rest has nothing to do with client authentication"
    },
    {
      "q": "A team runs RDS for PostgreSQL version 14 using the default parameter group. The compliance team wants to **force all clients to connect only over SSL/TLS** for the whole instance. The team previously used `REQUIRE SSL` on users in MySQL and wants the equivalent that works with PostgreSQL. What should they do?",
      "options": [
        "Change `rds.force_ssl` to 1 in the default parameter group, which takes effect immediately without a reboot",
        "Use `GRANT ... REQUIRE SSL` on all users, as in MySQL, which works the same way on both systems",
        "Enable Transparent Data Encryption (TDE) on the instance to force clients to use SSL only",
        "Create a custom parameter group, set `rds.force_ssl` to 1, and reboot the instance associated with that group"
      ],
      "answerIndex": 3,
      "explanation": "PostgreSQL on RDS uses the `rds.force_ssl` parameter, which must be set in a **custom** parameter group (the default group cannot be modified), and the instance must be rebooted to apply the new parameter group · The default group cannot be modified · `REQUIRE SSL` is MySQL syntax, not PostgreSQL (MySQL uses `require_secure_transport`) · TDE encrypts data at rest for Oracle and SQL Server and has nothing to do with TLS between clients"
    },
    {
      "q": "An accounting firm's app uses RDS for MySQL and must be able to restore the database to any point in the last 14 days, accurate to the minute, because it may need to recover to before a user error. The team does not want to manage snapshots themselves and has not yet configured anything for backups. How should they configure this?",
      "options": [
        "Set the automated backup retention period to 14 days and use Point-in-Time Restore",
        "Set automated backups to 0 and create a daily manual snapshot kept for 14 days",
        "Enable Multi-AZ and use the standby as a rollback point to any time within 14 days",
        "Create a Read Replica with delayed replication set to 14 days to serve as a backup"
      ],
      "answerIndex": 0,
      "explanation": "Automated backups keep a daily snapshot plus transaction logs, so PITR can restore to any time (up to the last 5 minutes) within the configured retention period (up to 35 days), and they are managed automatically · A manual snapshot restores only to the moment it was taken, not to the minute · A Multi-AZ standby is not a backup and cannot rewind time (if data is deleted in the DB, the standby is deleted too) · RDS for MySQL supports delayed replication of at most 1 day (86,400 seconds), so it does not cover 14 days and is not minute-level rewind"
    },
    {
      "q": "A developer at a research company is about to delete the RDS instance of a finished project, but the data must be kept for reference for another 6 months without keeping the instance running (the instance has an automated backup retention of 7 days). The team wants the **data to remain recoverable after the instance is deleted** at the lowest cost. What should they do?",
      "options": [
        "Keep the automated backups by setting retention to 35 days and choosing to retain them after the instance is deleted",
        "Create a manual snapshot before deleting, which remains after the DB instance is deleted and can be kept as long as needed",
        "Export the transaction logs to S3 and replay them later when the data is needed",
        "Create a Read Replica and delete only the primary so the replica serves as a copy of the data"
      ],
      "answerIndex": 1,
      "explanation": "A manual snapshot is not deleted when the DB instance is deleted and lives until you delete it, so it suits keeping data for 6 months · Automated backups have a maximum retention of 35 days and (unless retained at deletion) are deleted along with the instance, so they do not cover 6 months · Transaction logs alone have no base snapshot to replay onto · A Read Replica is an instance with ongoing charges, which contradicts the requirement to not keep an instance running"
    },
    {
      "q": "A company has many Lambda functions that connect directly to RDS for MySQL from inside a VPC. During traffic spikes, \"too many connections\" errors occur, and the Multi-AZ failover time is longer than the SLA allows. The team wants to fix the problem **without changing the Lambda code** (only changing the endpoint) and to keep credentials in Secrets Manager. What should they use?",
      "options": [
        "Create several Read Replicas and have Lambda pick an endpoint at random through an environment variable",
        "Increase the primary's instance class and raise `max_connections` in the parameter group",
        "RDS Proxy, which provides connection pooling and runs inside the VPC",
        "Use Lambda provisioned concurrency to keep open connections available for reuse"
      ],
      "answerIndex": 2,
      "explanation": "RDS Proxy maintains a connection pool shared among many Lambda functions, reduces the connections opened to the DB, reduces failover time (AWS states up to 66% for Aurora), and gets credentials from Secrets Manager, with the app changing only the endpoint · Read Replicas serve only reads and would require code changes to choose an endpoint · Raising max_connections uses more memory and does not solve connection churn or failover · Provisioned concurrency keeps environments ready, but each environment still opens its own connections"
    },
    {
      "q": "A team uses RDS Proxy in front of an RDS for PostgreSQL database in a private subnet and wants an app on a developer's laptop to connect to the proxy endpoint over the internet for testing. The connection fails even after the security group has been opened to the developer's IP. What is the cause and the correct fix?",
      "options": [
        "Public accessibility must be enabled for the RDS Proxy through Modify proxy, and then it can be reached from the internet",
        "RDS Proxy supports only Aurora, so the database must be migrated to Aurora first",
        "IAM authentication must be enabled on the proxy first because the proxy rejects password connections from the internet",
        "RDS Proxy is not reachable from the public internet; the developer must connect from inside the VPC, for example through a VPN or a bastion host"
      ],
      "answerIndex": 3,
      "explanation": "RDS Proxy does not support public accessibility and must be accessed from inside the VPC (VPN, Direct Connect, bastion host or peering) · There is no public access setting for a proxy · RDS Proxy supports both RDS (MySQL, PostgreSQL, MariaDB, SQL Server) and Aurora · IAM authentication is an optional proxy feature, but it is not the reason an internet connection fails"
    },
    {
      "q": "A game team has a session system and needs an in-memory store that survives node failures with Multi-AZ automatic failover and replication, and that also supports a leaderboard, which requires a more complex data structure than plain key-value. Which ElastiCache engine should it choose?",
      "options": [
        "ElastiCache for Redis with Multi-AZ and automatic failover enabled",
        "ElastiCache for Memcached with multiple multi-threaded nodes",
        "ElastiCache for Memcached with a replica node per shard enabled for higher availability",
        "A DAX cluster placed in front of RDS to hold sessions in memory with Multi-AZ"
      ],
      "answerIndex": 0,
      "explanation": "Redis supports a wide range of data structures (sorted sets, hashes, lists), replication, Multi-AZ automatic failover and persistence and backups · Memcached is plain key-value with no sorted sets and no replication or failover · A replica per shard is a Redis feature, not a Memcached one · DAX is a cache for DynamoDB only and cannot be placed in front of RDS"
    },
    {
      "q": "A product catalog website reads from RDS very often, but only a small portion of the whole table's products are actually viewed. The team can accept slightly stale data and wants to **save cache memory** by storing only the data users actually request. They use ElastiCache for Redis as the cache. Which strategy should they use?",
      "options": [
        "Write-Through, which updates the cache on every DB write for the entire table",
        "Lazy Loading (Cache-Aside) with a TTL set on the keys",
        "Write-Through only, without a TTL, so the cache always matches the DB",
        "Preload the entire table into the cache at deployment time and refresh it every night"
      ],
      "answerIndex": 1,
      "explanation": "Lazy Loading loads data into the cache only on a cache miss, so only data that is actually read is stored, and a TTL helps limit stale data · Write-Through writes everything that is written into the cache even if no one reads it, which wastes memory · Write-Through without a TTL makes the cache grow indefinitely · Preloading the whole table needs memory as large as the whole table, and the data becomes stale during the day"
    },
    {
      "q": "A banking app shows account balances that **must never be stale, even temporarily**, after an update, and slightly slower writes are acceptable. The team uses ElastiCache in front of RDS, and some keys have not been written since the cache was recreated. Which caching strategy should they use?",
      "options": [
        "Lazy Loading only, with no TTL, so that the cache is populated only on a cache miss",
        "Lazy Loading with a short TTL of only 1 second, so that stale data lives for a limited time",
        "Write-Through, updating the cache at the same time as the DB write, supplemented by lazy loading and TTL for data that has not been written yet",
        "Have every request read the DB directly and use the cache only for rarely changing reference data"
      ],
      "answerIndex": 2,
      "explanation": "Write-Through updates the cache on every DB write, so data is not stale (at the cost of slightly slower writes), and lazy loading and TTL cover the case of an empty cache or a new node · Lazy Loading without a TTL lets old data live indefinitely until it is evicted · A 1-second TTL still leaves windows where data can be stale and increases DB load · Reading the DB directly every time does not use the cache, so it does not address the goal of using ElastiCache"
    },
    {
      "q": "A team operates an ElastiCache for Redis cache in front of RDS and notices that the `Evictions` metric is unusually high, even though most keys have long TTLs and frequently read data should not be evicted. The data volume has grown this quarter and CPU is still normal. What is the most likely cause and the correct approach?",
      "options": [
        "Set maxmemory-policy to noeviction so there are no evictions at all, without adding resources to the cache",
        "Using Lazy Loading causes evictions, so switch to Memcached to avoid evictions entirely",
        "Add replicas to the cluster so that the replicas share the primary's memory without adding shards",
        "The cache's memory is full, so keys are evicted according to the eviction policy (such as LRU); scale up or scale out the cache"
      ],
      "answerIndex": 3,
      "explanation": "Evictions occur when memory is full and Redis must remove keys according to maxmemory-policy (such as allkeys-lru). Fix this by increasing the node type (scale up) or adding shards or replicas (scale out) · noeviction does not evict keys, but writes fail with an error when memory is full · Memcached also evicts when memory is full · A replica holds the same data as the primary, so it does not add memory for the primary"
    },
    {
      "q": "A data platform team needs ElastiCache for Redis that **partitions data into shards** to scale both reads and writes horizontally, with each shard having a primary and replicas for failover, because the data is too large for a single node to hold. Which mode should it choose?",
      "options": [
        "Cluster Mode Enabled, with multiple shards where each shard has a primary and replicas",
        "Cluster Mode Disabled with 1 primary and up to 5 read replicas",
        "Cluster Mode Disabled, adding more and more replica nodes to spread out the data",
        "A Memcached cluster that shards data and uses a replica per shard for failover"
      ],
      "answerIndex": 0,
      "explanation": "Cluster Mode Enabled partitions data across multiple shards (up to 500), each with a primary and replicas, so it scales reads and writes and supports failover · Cluster Mode Disabled has a single shard (1 primary), and replicas spread only reads, while all the data must still fit on one node · Replicas do not partition data · Memcached can shard but has no replicas or failover"
    },
    {
      "q": "A company's security team wants its app to connect to ElastiCache using **IAM authentication** instead of a password. The company currently runs an ElastiCache for Memcached cluster that supports its session system. The team does not want to change the app's logic beyond swapping the client library and the endpoint. What should it do?",
      "options": [
        "Enable IAM authentication on the existing Memcached cluster, because it is supported on every ElastiCache engine",
        "Migrate to ElastiCache for Redis OSS 7.0+ or Valkey 7.2+, because IAM authentication is supported only on these engines and requires TLS to be enabled",
        "Configure Memcached SASL authentication bound directly to the instance's IAM role",
        "Use an ElastiCache IAM policy to control command-level permissions on the cache for every engine"
      ],
      "answerIndex": 1,
      "explanation": "ElastiCache IAM authentication works only with Redis OSS 7.0+ and Valkey 7.2+ (in-transit encryption/TLS must be enabled) and does not support Memcached, so the engine must be changed · Memcached has no IAM authentication · Memcached SASL uses its own built-in username and password and is not tied to an IAM role · An ElastiCache IAM policy controls resource management (creating or modifying clusters), not data command-level permissions (that is Redis ACL/RBAC)"
    },
    {
      "q": "A game team needs a Redis-compatible in-memory database that it can **use directly as its primary database**, not just as a cache. The data must be durable through a Multi-AZ transaction log, and when a node fails, data must not have to be reloaded from another database. It needs microsecond latency for reads and single-digit millisecond latency for writes. What should it choose?",
      "options": [
        "ElastiCache for Redis in front of RDS, using lazy loading to repopulate data when a node fails",
        "ElastiCache for Redis with Multi-AZ enabled, using hourly backups for durability",
        "Amazon MemoryDB",
        "Amazon DynamoDB with DAX to get microsecond reads"
      ],
      "answerIndex": 2,
      "explanation": "MemoryDB is a Redis-compatible durable database that stores a Multi-AZ transaction log, so it can be used as a primary database with no other DB behind it · ElastiCache plus RDS works, but a failed cache must be repopulated from the DB, which violates the requirement · ElastiCache with Multi-AZ and hourly backups can lose data written after the last backup and is not transaction-level durable · DynamoDB with DAX is not Redis-compatible and would require code changes to switch APIs"
    }
  ]
};

export default topic;
