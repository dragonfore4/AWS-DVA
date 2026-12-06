import type { Topic } from "../types";

const topic: Topic = {
  "slug": "rds-aurora",
  "no": "05",
  "title": "RDS, Aurora & ElastiCache",
  "subtitle": "RDS, Aurora & ElastiCache สำหรับ DVA-C02 — Managed Relational Databases และ In-Memory Caching",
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
          "text": "**Amazon RDS (Relational Database Service)** คือบริการ **managed database** สำหรับฐานข้อมูลเชิงสัมพันธ์ (relational) ที่ใช้ **SQL** ในการ query ข้อมูล AWS จัดการงานหนัก (heavy lifting) ให้ เช่น การ provisioning, patching OS, backup, monitoring และ scaling โดยที่เราไม่ต้องดูแล infrastructure เอง"
        },
        {
          "type": "heading",
          "text": "Database Engines ที่รองรับ"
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
          "type": "bulletList",
          "items": [
            "Automated **provisioning** และ OS **patching**",
            "**Continuous backups** และ restore ไปยังจุดเวลาที่กำหนด (**Point in Time Restore**)",
            "**Monitoring dashboards** ดูสุขภาพของ DB",
            "**Read Replicas** เพื่อ scale การอ่าน (read scalability)",
            "**Multi-AZ** setup สำหรับ Disaster Recovery (DR)",
            "**Maintenance windows** สำหรับ upgrades",
            "**Storage** และ **compute** scaling ได้",
            "สามารถ **encryption** และ network isolation ผ่าน VPC ได้"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "เพราะ RDS เป็น **managed service** เราจึง **ไม่สามารถ SSH เข้าไปยัง instance** ของ RDS ได้ (ยกเว้น RDS Custom สำหรับ Oracle/SQL Server) ถ้าโจทย์ต้องการสิทธิ์ระดับ OS หรือต้องลง software เพิ่มบนเครื่อง DB ต้องไป deploy DB บน EC2 เองแทน",
          "title": "กับดักข้อสอบ: เข้า SSH ไม่ได้"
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
          "desc": "ใช้สำหรับ scale การอ่าน — รองรับสูงสุด **15 Read Replicas** ต่อ instance ใช้ **asynchronous replication** ดังนั้นการอ่านจาก replica อาจเป็นแบบ **eventually consistent** Replica สามารถถูก promote ให้เป็น database ของตัวเองได้ application ต้อง **อัปเดต connection string** เองเพื่อกระจาย query การอ่านไปยัง replicas สร้างได้ทั้ง within-AZ, cross-AZ และ cross-region"
        },
        {
          "type": "subCard",
          "title": "RDS Multi-AZ (Disaster Recovery)",
          "desc": "ใช้ **synchronous replication** ไปยัง **standby instance** ในอีก AZ หนึ่ง มี **DNS name เดียว** และทำ **automatic failover** ไปยัง standby เมื่อ master ล่ม โดย application ไม่ต้องแก้อะไร standby ใช้สำหรับ failover เท่านั้น (ไม่สามารถอ่านหรือเขียนได้) — เพิ่ม availability ไม่ได้ scale"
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
          "body": "การเปลี่ยนจาก Single-AZ ไปเป็น **Multi-AZ** ทำได้แบบ **zero downtime** เพียงกด \"modify\" บน RDS database โดยไม่ต้องหยุด DB เบื้องหลัง AWS จะถ่าย snapshot ของ master นำไป restore สร้าง standby แล้วทำ synchronization ให้",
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
      "id": "multi-az-cluster-blue-green",
      "no": "04",
      "title": "Multi-AZ DB Cluster & Blue/Green Deployments",
      "blocks": [
        {
          "type": "paragraph",
          "text": "นอกจาก Multi-AZ DB instance (1 standby ที่อ่านไม่ได้) แล้ว RDS ยังมี **Multi-AZ DB cluster** (รองรับ RDS MySQL และ PostgreSQL) ซึ่งมี **writer 1 ตัว + reader 2 ตัว กระจาย 3 AZ** ใน Region เดียวกัน ใช้ **semisynchronous replication** (ต้องได้ ack จาก reader อย่างน้อย 1 ตัวจึง commit) reader ทั้งสองเป็น failover target และ **อ่านข้อมูลได้** ด้วย จึงได้ทั้ง HA และเพิ่ม read capacity พร้อม write latency ต่ำกว่า Multi-AZ DB instance"
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "อย่าสับสนกับ Aurora",
          "body": "**Multi-AZ DB cluster ไม่เหมือน Aurora DB cluster** — Multi-AZ DB cluster ยังเป็น RDS engine ปกติ (MySQL/PostgreSQL) ที่ใช้ native replication ของ engine ส่วน Aurora ใช้ shared cluster storage 6 copies"
        },
        {
          "type": "heading",
          "text": "RDS Blue/Green Deployments"
        },
        {
          "type": "paragraph",
          "text": "ใช้ทำการเปลี่ยนแปลง DB (เช่น major/minor engine upgrade, เปลี่ยน parameter group) อย่างปลอดภัย โดย RDS สร้าง **green environment** (staging) คัดลอกจาก **blue environment** (production) และ sync ข้อมูลอัตโนมัติ"
        },
        {
          "type": "bulletList",
          "items": [
            "รองรับ RDS for MariaDB, MySQL และ PostgreSQL (และ Aurora)",
            "green เป็น **read-only โดย default** ระหว่างทดสอบ",
            "**Switchover** ใช้เวลาโดยทั่วไป **ไม่ถึง 1 นาที** ไม่มี data loss และ **ไม่ต้องแก้ application** เพราะ endpoint/ชื่อของ blue ถูกย้ายไปที่ green",
            "blue เดิมถูกเปลี่ยนชื่อเป็น `-old1` และไม่ถูกลบ ไว้ทำ regression test ได้",
            "ใช้ร่วมกับ RDS Proxy ได้ เพื่อลด downtime ตอน switchover"
          ]
        }
      ]
    },
    {
      "id": "aurora",
      "no": "05",
      "title": "Amazon Aurora",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon Aurora** เป็น database technology แบบ **proprietary ของ AWS** ที่ **compatible กับ PostgreSQL และ MySQL** Aurora ถูกออกแบบมาให้ cloud-optimized โดย AWS เคลมว่าเร็วกว่า MySQL บน RDS ประมาณ **5 เท่า** และเร็วกว่า PostgreSQL บน RDS ประมาณ **3 เท่า** ในราคาที่สูงกว่า RDS ประมาณ 20% แต่คุ้มค่ากว่าในระดับ scale ใหญ่"
        },
        {
          "type": "heading",
          "text": "Storage & High Availability"
        },
        {
          "type": "bulletList",
          "items": [
            "Storage **auto-grow** ทีละ 10GB ได้สูงสุดถึง **128 TB**",
            "เก็บข้อมูล **6 copies ข้าม 3 Availability Zones**",
            "เขียนสำเร็จเมื่อได้ ack จาก **4 ใน 6** copies (write), อ่านจาก **3 ใน 6** copies (read)",
            "Storage มี **self-healing** อัตโนมัติด้วย peer-to-peer replication",
            "รองรับ Read Replicas ได้สูงสุด **15** ตัว และ failover แทบจะทันที (instantaneous) — เร็วกว่า Multi-AZ ของ RDS"
          ]
        },
        {
          "type": "heading",
          "text": "Aurora Endpoints"
        },
        {
          "type": "bulletList",
          "items": [
            "**Writer Endpoint (Cluster Endpoint)** — ชี้ไปยัง **master** เสมอ ใช้สำหรับ write; เมื่อ failover จะชี้ไป master ใหม่อัตโนมัติ จึงไม่ต้องแก้ connection string",
            "**Reader Endpoint** — ทำ **connection load balancing** กระจาย read ไปยัง read replicas ทั้งหมดอัตโนมัติ",
            "**Custom Endpoints** — กำหนด subset ของ instances เองได้"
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
          "desc": "1 **Primary Region** (read/write) และมากสุด **5 secondary regions** (read-only) replication lag ต่ำกว่า **1 วินาที** เพิ่ม secondary region ได้สูงสุด 16 read replicas ใช้ promote secondary เป็น primary ได้ภายใน **RTO < 1 นาที** — ตอบโจทย์ disaster recovery ระดับ cross-region"
        },
        {
          "type": "subCard",
          "title": "Aurora Serverless",
          "desc": "Automated database instantiation และ auto-scaling ตาม load จริง ไม่ต้อง provision capacity ล่วงหน้า จ่ายตามที่ใช้ (per-second) เหมาะกับ workload ที่ไม่สม่ำเสมอ ไม่ต่อเนื่อง หรือคาดเดายาก (intermittent/unpredictable)"
        },
        {
          "type": "subCard",
          "title": "Aurora Backtrack",
          "desc": "ย้อนเวลา (rewind) ฐานข้อมูลกลับไปยังจุดเวลาใดก็ได้โดย **ไม่ต้อง restore จาก backup** เหมาะกับการกู้คืนจากความผิดพลาด เช่น เผลอลบข้อมูล (เฉพาะ Aurora MySQL)"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "โจทย์มักถามว่า application ควรเชื่อมต่อ endpoint ไหน: **write queries => Writer/Cluster Endpoint**, **read queries => Reader Endpoint** (ได้ load balancing อัตโนมัติ) ห้ามใช้ instance endpoint ตรง ๆ ของ replica แต่ละตัวเพราะจะไม่รองรับ failover/auto scaling",
          "title": "Tip ข้อสอบ: Writer vs Reader Endpoint"
        }
      ]
    },
    {
      "id": "rds-security",
      "no": "06",
      "title": "RDS Security",
      "blocks": [
        {
          "type": "heading",
          "text": "Encryption"
        },
        {
          "type": "bulletList",
          "items": [
            "**At-rest encryption** ใช้ **AWS KMS (AES-256)** ต้องเลือกตอนสร้าง database (launch time)",
            "**In-flight / in-transit encryption** ใช้ **SSL/TLS** เพื่อเข้ารหัสข้อมูลที่วิ่งระหว่าง client กับ DB",
            "ถ้า **master ไม่ได้เข้ารหัส** Read Replica ก็ **ไม่สามารถเข้ารหัสได้**",
            "วิธีเข้ารหัส DB ที่ไม่ได้เข้ารหัสตอนแรก: ทำ **snapshot** ของ DB แล้ว **copy snapshot โดยเปิด encryption** จากนั้น **restore** จาก encrypted snapshot นั้น"
          ]
        },
        {
          "type": "heading",
          "text": "Access Management"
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
          "body": "ข้อดีของ **IAM Database Authentication** คือ network traffic ไป-มากับ RDS ถูกเข้ารหัสด้วย SSL, สามารถ **จัดการ users แบบรวมศูนย์ผ่าน IAM** แทนที่จะกระจาย credentials ในหลายที่ และใช้ **IAM Roles** ของ EC2 ในการ authenticate เข้า DB ได้ ทำให้ไม่ต้อง hardcode password — โจทย์มักถามว่าจะหลีกเลี่ยงการเก็บ DB password อย่างไร",
          "title": "Tip ข้อสอบ: IAM Authentication กับ EC2/Lambda"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "จำให้แม่น: **encrypted master => encrypted replica ได้** แต่ **unencrypted master => ทำให้ replica encrypted ไม่ได้** และไม่สามารถเปลี่ยน DB ที่ไม่เข้ารหัสให้กลายเป็นเข้ารหัสได้โดยตรง ต้องไปผ่าน snapshot + copy with encryption เท่านั้น",
          "title": "กับดักข้อสอบ: ลืมเรื่อง encrypt replica"
        }
      ]
    },
    {
      "id": "backups-ssl",
      "no": "07",
      "title": "Backups, Restore & บังคับ SSL",
      "blocks": [
        {
          "type": "heading",
          "text": "Automated Backups vs Manual Snapshots"
        },
        {
          "type": "bulletList",
          "items": [
            "**Automated backups**: RDS ทำ snapshot รายวัน + เก็บ **transaction log** ไว้ ทำให้ **Point-in-Time Restore** ไปยังเวลาใดก็ได้ภายใน **retention period** (ตั้งได้ **1–35 วัน**, ตั้งเป็น 0 = ปิด)",
            "**Manual snapshot**: สั่งเอง **เก็บได้นานเท่าที่ต้องการ** และไม่ถูกลบเมื่อลบ DB instance",
            "การ restore จะ **สร้าง DB instance ใหม่** ไม่ได้ทับตัวเดิม"
          ]
        },
        {
          "type": "heading",
          "text": "บังคับให้เชื่อมต่อด้วย SSL/TLS"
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
          "type": "bulletList",
          "items": [
            "RDS อัปโหลด **transaction log ไป S3 ทุก 5 นาที** จึง restore ได้ถึงเวลาล่าสุดที่ `LatestRestorableTime` (ต่างจาก snapshot รายวันอย่างเดียว)",
            "ถ้าอยากให้ **read replica เป็น Multi-AZ ด้วย** เพื่อ DR ก็ทำได้ (replica เป็น Multi-AZ แยกจาก primary)"
          ]
        }
      ],
    },
    {
      "id": "rds-proxy",
      "no": "08",
      "title": "RDS Proxy",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**RDS Proxy** เป็น **fully managed database proxy** สำหรับ RDS ที่ช่วยทำ **connection pooling** โดยรวม connection จากหลาย application มา share กัน ทำให้ลดจำนวน connection ที่กระแทกตรงไปยัง database ลดการใช้ CPU/RAM ของ DB"
        },
        {
          "type": "bulletList",
          "items": [
            "ทำ **connection pooling** ลดจำนวน open connections ไปยัง DB",
            "เป็น **Serverless, autoscaling, Highly Available** (ทำงานข้ามหลาย AZ)",
            "ลด **failover time** ลงได้ถึง **66%**",
            "รองรับ RDS (MySQL, PostgreSQL, MariaDB), Aurora (MySQL, PostgreSQL) และ MS SQL Server",
            "**ไม่มี code changes** ฝั่ง application (แค่เปลี่ยน endpoint ไปชี้ที่ proxy)",
            "บังคับใช้ **IAM Authentication** และเก็บ credentials ใน **AWS Secrets Manager** ได้",
            "**ไม่สามารถเข้าถึงได้จาก public internet** (เข้าถึงผ่าน VPC เท่านั้น)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์มี **AWS Lambda** ที่ scale ขึ้นจำนวนมากแล้วเปิด connection ถล่ม RDS จน **\"too many connections\"** หรือ DB connection หมด คำตอบคือ **RDS Proxy** เพราะมันรวม (pool) และ reuse connections ระหว่าง Lambda invocations หลายตัว ลด failover time และจัดการ IAM auth ให้ด้วย",
          "title": "Tip ข้อสอบ: RDS Proxy + Lambda"
        }
      ]
    },
    {
      "id": "elasticache-overview",
      "no": "09",
      "title": "Amazon ElastiCache Overview (Redis vs Memcached)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon ElastiCache** เป็น **managed in-memory cache** (Redis หรือ Memcached) ที่ให้ performance สูง latency ระดับ **sub-millisecond** ช่วยลดภาระของ database โดยเก็บผลลัพธ์ query ที่อ่านบ่อย ๆ ไว้ใน memory เหมือน RDS ที่ AWS จัดการ maintenance/patching/backups/recovery ให้"
        },
        {
          "type": "heading",
          "text": "มุมมอง Developer: ทำไมต้องใช้ Cache"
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
          "body": "จำง่าย ๆ: ต้องการ **High Availability / replication / persistence / advanced data structures (เช่น sorted set ทำ leaderboard)** => **Redis** ต้องการ cache แบบเรียบ ๆ ที่ **multi-threaded** และ **sharded หลาย nodes** โดยยอมให้ข้อมูลหายได้ (no persistence) => **Memcached**",
          "title": "Tip ข้อสอบ: เลือก Redis หรือ Memcached"
        }
      ]
    },
    {
      "id": "caching-strategies",
      "no": "10",
      "title": "ElastiCache Caching Strategies",
      "blocks": [
        {
          "type": "paragraph",
          "text": "developer ต้องเข้าใจว่าจะเอาข้อมูลเข้า cache อย่างไร 2 กลยุทธ์หลักคือ **Lazy Loading (Cache-Aside)** และ **Write-Through** พร้อมกับการจัดการ **TTL (Time To Live)** และ eviction"
        },
        {
          "type": "subCard",
          "title": "Lazy Loading (Cache-Aside / Lazy Population)",
          "desc": "application อ่านจาก cache ก่อน ถ้า **cache hit** ก็คืนค่าทันที ถ้า **cache miss** จะไปอ่านจาก DB แล้วค่อยเขียนกลับลง cache ข้อดี: cache เฉพาะข้อมูลที่ถูกร้องขอจริง (ไม่เปลือง memory) node ล่มไม่ทำให้ระบบพัง ข้อเสีย: ครั้งแรกที่ miss จะมี **read penalty** (3 trips: cache->DB->cache) และอาจเกิด **stale data** (ข้อมูลใน cache เก่ากว่า DB)"
        },
        {
          "type": "subCard",
          "title": "Write-Through",
          "desc": "ทุกครั้งที่ **เขียน DB** จะ **update cache** ไปพร้อมกันด้วย ข้อดี: ข้อมูลใน cache **ไม่เคย stale** และ read เร็ว ข้อเสีย: มี **write penalty** (เขียน 2 ที่) และมี **missing data** สำหรับข้อมูลที่ยังไม่เคยถูกเขียน (ต้องอาศัย lazy loading ร่วมด้วย) รวมถึงข้อมูลส่วนใหญ่ที่ cache อาจไม่ถูกอ่านเลย (cache churn)"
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
          "body": "**TTL (Time To Live)** กำหนดอายุของ key ใน cache เมื่อหมดอายุ key จะถูกลบ ช่วยลดปัญหา stale data ส่วน **cache eviction** เกิดได้จาก: key หมดอายุตาม TTL, key ถูกลบเอง, หรือ memory เต็มจน cache ต้องไล่ของออก (เช่น policy แบบ **LRU - Least Recently Used**) ถ้า eviction สูงผิดปกติ ควร scale up/out cache",
          "title": "TTL และ Cache Eviction"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ข้อสอบชอบถามว่ากลยุทธ์ไหน **ลด stale data**: คำตอบคือ **Write-Through** (เพราะ cache ถูก update พร้อม DB เสมอ) แต่ในทางปฏิบัติมักใช้ **Write-Through ผสมกับ TTL/Lazy Loading** เพราะ Write-Through อย่างเดียวจะมีปัญหา missing data หลัง cache node ใหม่/restart",
          "title": "กับดักข้อสอบ: Write-Through ไม่ได้แก้ stale ทุกกรณี"
        }
      ]
    },
    {
      "id": "elasticache-redis-features",
      "no": "11",
      "title": "Redis Replication, Auth & MemoryDB",
      "blocks": [
        {
          "type": "heading",
          "text": "Redis Cluster Mode"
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
          "type": "bulletList",
          "items": [
            "**IAM Authentication** รองรับเฉพาะ **ElastiCache for Redis** (ไม่รองรับ Memcached)",
            "IAM policies บน ElastiCache ใช้ได้กับ **AWS API-level security** เท่านั้น",
            "**Redis AUTH** — ตั้ง password/token ตอนสร้าง cluster เพิ่มความปลอดภัยนอกเหนือจาก Security Groups และรองรับ **SSL** in-flight encryption",
            "**Memcached** รองรับ **SASL-based authentication**"
          ]
        },
        {
          "type": "subCard",
          "title": "Amazon MemoryDB for Redis",
          "desc": "**Redis-compatible, durable, in-memory database service** ต่างจาก ElastiCache ตรงที่ MemoryDB เป็น **primary database** ที่ durable ในตัว (ไม่ใช่แค่ cache) ให้ความเร็วระดับ in-memory แต่มี **durability** ด้วย Multi-AZ transaction log รองรับข้อมูลตั้งแต่ระดับ tens of GB ถึง **100s TB** เหมาะกับ workload ที่ต้องการทั้ง ultra-fast performance และ durability เช่น web/mobile apps, online gaming, media streaming"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์ต้องการ **in-memory cache** วางหน้า database ที่มีอยู่ => **ElastiCache** แต่ถ้าต้องการ **Redis ที่เป็น primary database ในตัว มี durability** (ไม่ใช่แค่ cache ที่ข้อมูลหายได้) => **Amazon MemoryDB for Redis**",
          "title": "Tip ข้อสอบ: ElastiCache vs MemoryDB"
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
      "explanation": "Aurora เก็บข้อมูล 6 copies ข้าม 3 Availability Zones โดยเขียนสำเร็จเมื่อได้ ack จาก 4 ใน 6 copies และอ่านจาก 3 ใน 6 storage มี self-healing และ auto-grow ได้ถึง 128 TB"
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
    },
    {
      "q": "ทีมต้องการ upgrade major version ของ RDS for MySQL production โดยทดสอบบนสำเนาก่อน และสลับใช้งานโดยแทบไม่มี downtime และไม่ต้องแก้ connection string ควรใช้อะไร?",
      "options": [
        "สร้าง Read Replica แล้ว promote เอง แล้วแก้ endpoint ในแอป",
        "RDS Blue/Green Deployments",
        "เปิด Multi-AZ แล้ว reboot with failover",
        "Restore snapshot เป็น instance ใหม่แล้วแก้ DNS เอง"
      ],
      "answerIndex": 1,
      "explanation": "Blue/Green Deployments สร้าง green (staging) ที่ sync กับ blue ให้ ทดสอบ/upgrade ได้ แล้ว switchover โดยทั่วไปไม่ถึง 1 นาที ไม่มี data loss และไม่ต้องเปลี่ยน endpoint ในแอป"
    },
    {
      "q": "ข้อใดอธิบาย RDS Multi-AZ DB cluster ได้ถูกต้อง?",
      "options": [
        "1 writer + 1 standby ที่อ่านไม่ได้ ใน 2 AZ",
        "1 writer + 2 reader ใน 3 AZ ใช้ semisynchronous replication และ reader อ่านข้อมูลได้",
        "เหมือน Aurora ใช้ shared storage 6 copies",
        "มีเฉพาะ RDS Oracle และ SQL Server"
      ],
      "answerIndex": 1,
      "explanation": "Multi-AZ DB cluster (RDS MySQL/PostgreSQL) มี writer 1 + reader 2 กระจาย 3 AZ, semisynchronous replication, reader เป็นทั้ง failover target และรับ read traffic ได้ ไม่ใช่ Aurora"
    }
  ]
};

export default topic;
