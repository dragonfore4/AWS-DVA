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
      "id": "aurora",
      "no": "04",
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
      "no": "05",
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
      ]
    },
    {
      "id": "rds-proxy",
      "no": "07",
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
      "no": "08",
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
      "no": "10",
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
      "q": "บริษัทซอฟต์แวร์แห่งหนึ่งต้องการย้าย MySQL จาก data center มาไว้บน AWS โดยไม่อยากดูแล OS patching, backup และ failover เอง แต่ทีม DBA มี custom monitoring agent ที่ต้องติดตั้งลงบน OS ของเครื่อง database โดยตรงผ่าน SSH และ agent นี้ผูกกับ kernel module ทีมต้องการทางเลือกที่ **ตอบข้อกำหนดการเข้าถึง OS ได้จริง** ควรทำอย่างไร?",
      "options": [
        "ใช้ Amazon RDS for MySQL แล้วเปิด SSH ผ่าน key pair ที่กำหนดตอนสร้าง DB instance",
        "ใช้ Amazon Aurora MySQL แล้ว SSH เข้า writer instance ผ่าน Session Manager ตามที่ DBA ขอ",
        "ใช้ Amazon Lightsail managed database แล้ว SSH เข้า instance ผ่าน browser-based SSH client",
        "Deploy MySQL บน EC2 แล้วดูแล OS และ backup ผ่านเครื่องมืออื่นเอง"
      ],
      "answerIndex": 3,
      "explanation": "RDS (รวม Aurora) และ Lightsail managed database เป็น managed service ที่ไม่เปิด SSH/OS access ให้ลูกค้า ดังนั้นถ้าต้องติดตั้ง software ที่ผูกกับ OS ระดับล่างต้องรันบน EC2 เอง และรับผิดชอบ patch/backup เอง · RDS ไม่มี SSH key pair สำหรับ DB instance และ security group port 22 ไม่ได้เปิด OS ให้ · Aurora ก็ไม่ให้เข้า OS ของ writer และ Session Manager ใช้กับ EC2 ที่มี SSM agent ไม่ใช่ DB instance · Lightsail database เป็น managed เช่นกัน ไม่มี shell ให้เข้า"
    },
    {
      "q": "ระบบ e-commerce ใช้ RDS for PostgreSQL ที่ปริมาณข้อมูลเติบโตแบบคาดเดาไม่ได้ในช่วงแคมเปญ เมื่อเดือนก่อนพื้นที่ storage เต็มกลางคืนจนต้องมีวิศวกรตื่นมาเพิ่มขนาดเอง ทีมต้องการให้ระบบ **ขยาย storage เองโดยมีเพดานป้องกันค่าใช้จ่ายบานปลาย** และ **ไม่ต้องเขียนโค้ดหรือดูแลสคริปต์เพิ่ม** ควรตั้งค่าอย่างไร?",
      "options": [
        "เปิด RDS Storage Auto Scaling และกำหนด Maximum Storage Threshold",
        "เปิด Multi-AZ แล้วให้ standby ขยาย volume ให้ primary เมื่อพื้นที่เหลือน้อย",
        "สร้าง Read Replica ที่มี storage ใหญ่กว่า เพื่อรับข้อมูลส่วนเกินจาก primary",
        "ตั้ง CloudWatch alarm บน FreeStorageSpace ให้ trigger Lambda เรียก ModifyDBInstance"
      ],
      "answerIndex": 0,
      "explanation": "Storage Auto Scaling ขยายอัตโนมัติเมื่อพื้นที่ว่างเหลือน้อยและไม่เกิน Maximum Storage Threshold ที่กำหนด จึงไม่ต้องมีคนทำและมีเพดานค่าใช้จ่าย · Multi-AZ เป็นเรื่อง availability standby ไม่ได้ขยาย storage ของ primary · Read Replica เป็น instance แยก ไม่ได้เพิ่มพื้นที่ให้ primary · alarm + Lambda ทำได้แต่ต้องเขียนและดูแลโค้ดเอง ขัดกับการใช้ฟีเจอร์ที่มีให้ในตัว"
    },
    {
      "q": "บริษัทประกันภัยรัน RDS for MySQL แบบ Multi-AZ ซึ่งรองรับทั้งแอปหลักและรายงาน BI ที่ query แบบอ่านอย่างเดียวหลายพัน query ต่อชั่วโมง ปัจจุบัน CPU ของ primary สูงและแอปหลักช้า ทีมยอมรับข้อมูลรายงานที่ตามหลังได้เล็กน้อยและต้องการ **ลด load การอ่านบน primary** ด้วยการเปลี่ยนแปลงน้อยที่สุด ควรทำอย่างไร?",
      "options": [
        "ให้ระบบรายงานอ่านจาก standby instance ของ Multi-AZ DB instance",
        "สร้าง Read Replica และให้ระบบรายงานเชื่อมต่อ endpoint ของ replica",
        "เพิ่ม instance class ของ standby ให้ใหญ่ขึ้นเพื่อรับ query เพิ่ม",
        "เปิด automated backups แล้ว restore snapshot รายวันเป็นฐานข้อมูลรายงาน"
      ],
      "answerIndex": 1,
      "explanation": "Read Replica ใช้ asynchronous replication และมี endpoint ของตัวเอง ใช้รับ read ได้ จึงลด load ของ primary · standby ของ Multi-AZ DB instance deployment ใช้เพื่อ failover เท่านั้น ไม่รับ connection สำหรับ read · standby ไม่มี endpoint ให้ client เชื่อมต่อโดยตรงจึงปรับขนาดไม่ช่วย · restore snapshot รายวันได้ข้อมูลเก่าเป็นวันและต้องสร้าง/ดูแลฐานข้อมูลใหม่ทุกครั้ง"
    },
    {
      "q": "บริษัทระบบชำระเงินต้องการให้ RDS database ทนต่อการล่มของ Availability Zone โดย application ต้องไม่ต้องเปลี่ยน connection string ข้อมูลที่ commit แล้วต้องไม่สูญหาย (zero data loss) และ failover ต้องเป็นอัตโนมัติ ฝ่ายปฏิบัติการไม่อยากเขียนสคริปต์เพื่อสลับ endpoint ควรเลือกอะไร?",
      "options": [
        "RDS Read Replica ใน AZ อื่นที่ promote เป็น primary เมื่อ AZ ล่ม",
        "RDS Cross-Region Read Replica ที่ replicate ข้าม Region แบบ asynchronous",
        "RDS Multi-AZ ที่มี standby ใน AZ อื่นและใช้ DNS name เดียว",
        "Single-AZ RDS ที่ตั้ง automated backup retention เป็น 35 วัน"
      ],
      "answerIndex": 2,
      "explanation": "Multi-AZ ใช้ synchronous replication ไป standby ใน AZ อื่น และ failover อัตโนมัติโดย DNS name เดิมชี้ไปที่ instance ใหม่ ไม่ต้องแก้แอป · Read Replica เป็น asynchronous อาจเสียข้อมูล และ promote ต้องทำเองพร้อมเปลี่ยน endpoint · Cross-Region replica ก็ asynchronous และเป็น DR ไม่ใช่ HA ระดับ AZ · automated backup กู้ได้แต่ต้องใช้เวลา restore เป็น instance ใหม่และ endpoint เปลี่ยน"
    },
    {
      "q": "RDS for MySQL ใน production ของบริษัทโลจิสติกส์เป็น Single-AZ มาตั้งแต่เริ่มโปรเจกต์ ผู้บริหารขอให้เพิ่ม availability เป็น Multi-AZ โดย **ไม่ต้องมี downtime สำหรับผู้ใช้** และไม่ให้ทีมต้อง migrate ข้อมูลเอง ทีมมี maintenance window ทุกคืนวันอาทิตย์ แต่ไม่อยากรอ ควรทำอย่างไร?",
      "options": [
        "สร้าง Multi-AZ instance ใหม่แล้ว dump/restore ข้อมูลและสลับ connection string ช่วง maintenance window",
        "หยุด DB instance ชั่วคราวเพื่อให้ AWS สร้าง standby แล้วจึงเริ่มใหม่",
        "สร้าง Read Replica ใน AZ อื่นแล้ว promote เป็น primary ตัวใหม่ที่เป็น Multi-AZ ทันที",
        "กด Modify บน DB instance เพื่อเปิด Multi-AZ แล้ว AWS จะ snapshot และสร้าง standby ให้เบื้องหลัง"
      ],
      "answerIndex": 3,
      "explanation": "การเปลี่ยน Single-AZ เป็น Multi-AZ ทำได้ด้วย Modify โดยไม่ต้อง downtime: AWS snapshot instance แล้ว restore เป็น standby ใน AZ อื่น และ sync ให้ทัน · สร้าง instance ใหม่แล้ว dump/restore มี downtime ตอนสลับและเป็นงาน migrate เอง · ไม่ต้องหยุด DB ในการเปิด Multi-AZ · การ promote Read Replica เป็นการตัด replication และเปลี่ยน endpoint ไม่ได้ทำให้เป็น Multi-AZ อัตโนมัติ"
    },
    {
      "q": "บริษัทสตรีมมิงที่ใช้ RDS for PostgreSQL ใน ap-southeast-1 ต้องการสร้าง Read Replica ใน us-east-1 เพื่อให้ผู้ใช้ฝั่งอเมริกาอ่านเร็วขึ้น CFO ถามว่าค่า network ของ replication แต่ละแบบเป็นอย่างไรเพื่อเทียบกับการสร้าง replica ใน AZ อื่นของ Region เดิม ข้อใดถูกต้อง?",
      "options": [
        "replica ข้าม AZ ใน Region เดียวกันไม่คิดค่า replication แต่ข้าม Region คิดค่า data transfer",
        "replica ข้าม AZ ใน Region เดียวกันคิดค่า data transfer แต่ข้าม Region ไม่คิดค่าใช้จ่าย",
        "replica ทุกแบบรวมถึงข้าม Region ไม่คิดค่า replication เพราะเป็น managed service ของ AWS",
        "replica ข้าม Region ใช้ synchronous replication จึงไม่มีค่า data transfer เพิ่ม"
      ],
      "answerIndex": 0,
      "explanation": "สำหรับ RDS การ replicate ข้าม AZ ใน Region เดียวกันไม่คิดค่า data transfer แต่ Cross-Region Read Replica คิดค่า network transfer ระหว่าง Region · การกลับด้านหรือบอกว่าฟรีทั้งหมดไม่ถูกต้อง · Read Replica เป็น asynchronous replication ทุกกรณี ไม่ใช่ synchronous จึงไม่เกี่ยวกับการยกเว้นค่าใช้จ่าย"
    },
    {
      "q": "แอปของบริษัทเกมเชื่อมต่อ Aurora MySQL cluster ที่มี 1 writer และ 3 readers และมี Aurora Auto Scaling เพิ่ม reader เองช่วง peak ทีมต้องการให้ write ตามไป writer ใหม่โดยอัตโนมัติหลัง failover และให้ read กระจายไปทุก reader รวมถึงตัวที่ scale เพิ่มภายหลัง **โดยไม่ต้องแก้ connection string ของแอป** ควรตั้งค่าอย่างไร?",
      "options": [
        "ใช้ instance endpoint ของ writer และของ reader ตัวหนึ่งที่เป็น reader หลัก",
        "ใช้ Cluster (Writer) Endpoint สำหรับเขียน และ Reader Endpoint สำหรับอ่าน",
        "ใช้ Cluster Endpoint ทั้งอ่านและเขียน เพราะ Aurora กระจาย read ไปยัง replica อัตโนมัติ",
        "ใช้ Custom Endpoint ที่ระบุสมาชิก reader ปัจจุบันทั้ง 3 ตัวแบบ static list"
      ],
      "answerIndex": 1,
      "explanation": "Cluster endpoint ชี้ไป writer ปัจจุบันเสมอ และ Reader endpoint โหลดบาลานซ์ connection ข้าม reader ทั้งหมดรวมตัวที่เพิ่มภายหลัง · instance endpoint ผูกกับ instance เดียว ไม่ตามหลัง failover และไม่กระจายโหลด · Cluster endpoint รับ read/write ที่ writer เท่านั้น ไม่ได้กระจาย read ไปที่ replica · custom endpoint ที่ระบุสมาชิกแบบ static ไม่รวม reader ที่เพิ่มทีหลังโดยอัตโนมัติและต้องดูแลสมาชิกเอง"
    },
    {
      "q": "บริษัท SaaS ระดับโลกใช้ Aurora PostgreSQL ใน ap-southeast-1 และต้องออกแบบ DR ข้าม Region ให้ replication lag ต่ำกว่า 1 วินาทีโดยทั่วไป ผู้ใช้ฝั่งยุโรปอยากอ่านจาก Region ใกล้ตัวด้วย และเมื่อ Region หลักล่มต้อง promote Region สำรองเป็น primary ให้ได้ภายในไม่กี่นาที ควรใช้อะไร?",
      "options": [
        "Aurora Read Replicas ใน Region เดียวกันที่ promote เป็น writer เมื่อเกิดเหตุ",
        "RDS Cross-Region Read Replica ของ PostgreSQL ที่ promote ด้วยมือเมื่อเกิดเหตุ",
        "Aurora Global Database ที่มี primary Region และ secondary Regions แบบ read-only",
        "Aurora Backtrack ข้ามชั้นเพื่อย้อนฐานข้อมูลไปก่อนที่ Region จะล่มและ promote เป็น primary"
      ],
      "answerIndex": 2,
      "explanation": "Aurora Global Database ใช้ storage-level replication ข้าม Region (lag ปกติต่ำกว่า 1 วินาที) มี secondary Region อ่านได้และ promote เป็น primary ได้เร็ว (RTO ระดับนาที) · replica ใน Region เดียวกันไม่ช่วยเมื่อทั้ง Region ล่ม · RDS cross-Region replica เป็น asynchronous มี lag สูงกว่าและต้อง promote เอง (และ Aurora ไม่ใช่ RDS instance) · Backtrack ย้อนข้อมูลใน cluster เดิม ไม่ใช่ DR ข้าม Region และใช้ได้กับ Aurora MySQL เท่านั้น"
    },
    {
      "q": "นักพัฒนาของบริษัทฟินเทคเผลอรันคำสั่ง DELETE ที่ไม่มี WHERE บน Aurora MySQL production เมื่อ 10 นาทีก่อน ลบข้อมูลลูกค้าจำนวนมาก ทีมต้องการกู้ฐานข้อมูลกลับไปจุดก่อนลบโดยเร็ว **ไม่สร้าง cluster ใหม่และไม่ต้อง restore จาก backup** (เปิดฟีเจอร์ที่เกี่ยวข้องไว้ตอนสร้าง cluster แล้ว) ควรใช้อะไร?",
      "options": [
        "Point-in-Time Restore ที่เลือกเวลาก่อนลบและ restore ทับ cluster เดิมโดยตรง",
        "Aurora Global Database promote secondary Region ที่ยังไม่ได้รับ DELETE",
        "Manual snapshot ที่ restore ทับ cluster เดิมให้เป็นข้อมูลล่าสุดก่อนเหตุ",
        "Aurora Backtrack เพื่อ rewind cluster เดิมไปยังจุดเวลาก่อนลบ"
      ],
      "answerIndex": 3,
      "explanation": "Backtrack (Aurora MySQL) ย้อน cluster เดิมไปยังจุดเวลาที่กำหนดภายในไม่กี่นาทีโดยไม่สร้าง cluster ใหม่ · PITR และการ restore จาก snapshot สร้าง **cluster ใหม่** เสมอ ไม่ทับของเดิม · secondary Region ของ Global Database replicate การลบไปด้วยในไม่กี่วินาที จึงไม่มีข้อมูลก่อนลบ"
    },
    {
      "q": "สตาร์ตอัปมีแอปภายในที่ใช้ฐานข้อมูลแค่ไม่กี่ชั่วโมงต่อวันและแทบไม่มี traffic ช่วงอื่น ปริมาณงานคาดเดาไม่ได้ และทีมต้องการ relational database ที่ compatible กับ MySQL ที่ **ปรับ capacity เองและจ่ายตามการใช้งานจริง** ไม่อยากเลือกขนาด instance ล่วงหน้า ควรเลือกอะไร?",
      "options": [
        "Aurora Serverless v2 ที่ scale ACU อัตโนมัติและคิดเงินตามที่ใช้ต่อวินาที",
        "Aurora provisioned พร้อม Read Replica auto scaling เพื่อลดจำนวน replica ช่วงไม่มี traffic",
        "RDS for MySQL Multi-AZ ที่เลือก instance class เล็กสุดและปรับขนาดด้วยมือตามต้องการ",
        "Amazon DynamoDB on-demand พร้อม PartiQL เพื่อใช้ SQL syntax กับข้อมูล"
      ],
      "answerIndex": 0,
      "explanation": "Aurora Serverless v2 ปรับ capacity ตามโหลดเป็นหน่วย ACU และคิดเงินต่อวินาที เหมาะกับ workload ไม่สม่ำเสมอ ไม่ต้อง provision ล่วงหน้า · Aurora provisioned ยังต้องมี writer instance ที่เลือก class และจ่ายตลอด Auto Scaling เพิ่มลดเฉพาะ replica · RDS instance เล็กต้องปรับด้วยมือ (มี downtime) และจ่ายตลอด · DynamoDB ไม่ใช่ relational database แบบ MySQL-compatible และ PartiQL ไม่รองรับ JOIN"
    },
    {
      "q": "บริษัทมี RDS for MySQL ที่ไม่ได้เข้ารหัสพร้อม read replicas สองตัวใน production นโยบาย security ใหม่ต้องการให้เข้ารหัสด้วย KMS ทั้งฐานข้อมูลและ replicas โดย **ไม่เสียข้อมูล** และยอมรับ downtime สั้น ๆ ตอนสลับ endpoint ควรทำอย่างไร?",
      "options": [
        "เปิด encryption บน DB instance เดิมผ่าน Modify แล้วสร้าง replicas ที่เข้ารหัสตาม",
        "ทำ snapshot, copy snapshot พร้อมเปิด encryption, restore เป็น DB ใหม่ แล้วสร้าง replicas ใหม่",
        "สร้าง encrypted Read Replica จาก primary ที่ไม่เข้ารหัส แล้ว promote เป็น primary",
        "ตั้ง `rds.force_ssl = 1` ใน parameter group เพื่อให้ข้อมูลถูกเข้ารหัสทั้งที่เก็บและระหว่างส่ง"
      ],
      "answerIndex": 1,
      "explanation": "RDS instance ที่สร้างโดยไม่เข้ารหัสแล้วเปิด encryption ภายหลังไม่ได้ ต้อง snapshot → copy พร้อมเลือก KMS key → restore แล้วสร้าง replicas ใหม่ · การ Modify เพื่อเปิด encryption ไม่รองรับ · replica ต้องมีสถานะการเข้ารหัสเดียวกับ source จึงสร้าง encrypted replica จาก source ที่ไม่เข้ารหัสไม่ได้ · force_ssl บังคับ TLS ระหว่างทาง (in-transit) ไม่ใช่การเข้ารหัส at rest"
    },
    {
      "q": "แอป Python บน EC2 ของบริษัทประกันเชื่อมต่อ RDS for PostgreSQL โดยเก็บ username/password ไว้ใน config file ทีม security ต้องการเลิกเก็บ database password ในแอป และให้ **สิทธิ์เชื่อมต่อถูกจัดการด้วย IAM role ของ instance** โดยไม่ต้องหมุนเวียน password ใด ๆ ควรทำอย่างไร?",
      "options": [
        "เก็บ password ใน AWS Secrets Manager แล้วให้แอปดึงด้วย role ของ EC2 และเปิด rotation",
        "เก็บ password ใน SSM Parameter Store แบบ SecureString แล้วให้แอปอ่านตอนสตาร์ต",
        "เปิด IAM Database Authentication และให้แอปขอ authentication token ชั่วคราวด้วย role ของ EC2",
        "เปิด KMS encryption at rest ของ RDS เพื่อให้แอปเชื่อมต่อได้โดยไม่ต้องใช้ password เลย"
      ],
      "answerIndex": 2,
      "explanation": "IAM Database Authentication ให้แอปเรียก `generate-db-auth-token` ด้วยสิทธิ์ของ IAM role ได้ token อายุ 15 นาที ใช้แทน password จึงไม่มี password ให้เก็บหรือหมุน · Secrets Manager/Parameter Store ยังเป็นการเก็บ password อยู่ (แค่เก็บในที่ปลอดภัยกว่า) ขัดกับข้อกำหนด · KMS encryption at rest ไม่เกี่ยวกับการยืนยันตัวตนของ client"
    },
    {
      "q": "ทีมรัน RDS for PostgreSQL เวอร์ชัน 14 ที่ใช้ default parameter group อยู่ ฝ่าย compliance ต้องการ **บังคับให้ทุก client เชื่อมต่อผ่าน SSL/TLS เท่านั้น** ทั้ง instance ทีมเคยใช้ `REQUIRE SSL` กับ user ใน MySQL มาก่อนและต้องการทางเลือกที่ทำได้กับ PostgreSQL ควรทำอย่างไร?",
      "options": [
        "แก้ `rds.force_ssl` เป็น 1 ใน default parameter group แล้วมีผลทันทีโดยไม่ต้อง reboot",
        "ใช้ `GRANT ... REQUIRE SSL` กับ user ทุกคนเหมือนที่ทำใน MySQL ได้เช่นกันทั้งสองระบบ",
        "เปิด Transparent Data Encryption (TDE) บน instance เพื่อบังคับให้ client ใช้ SSL เท่านั้น",
        "สร้าง custom parameter group ตั้ง `rds.force_ssl` เป็น 1 แล้ว reboot instance ที่ผูกกับ group นั้น"
      ],
      "answerIndex": 3,
      "explanation": "PostgreSQL ใน RDS ใช้พารามิเตอร์ `rds.force_ssl` ซึ่งต้องตั้งใน **custom** parameter group (default group แก้ไม่ได้) และต้อง reboot instance เพื่อให้ใช้ parameter group ใหม่ · แก้ default group ไม่ได้ · `REQUIRE SSL` เป็นไวยากรณ์ของ MySQL ไม่ใช่ PostgreSQL (MySQL ใช้ `require_secure_transport`) · TDE เข้ารหัสข้อมูล at rest ของ Oracle/SQL Server ไม่เกี่ยวกับ TLS ระหว่าง client"
    },
    {
      "q": "แอปของบริษัทบัญชีใช้ RDS for MySQL และมีข้อกำหนดว่าต้องสามารถ restore ฐานข้อมูลไปยังเวลาใดก็ได้ภายใน 14 วันที่ผ่านมา โดยแม่นยำถึงระดับนาที เนื่องจากอาจต้องกู้ก่อนเกิดข้อผิดพลาดของผู้ใช้ ทีมไม่ต้องการจัดการ snapshot ด้วยตัวเองและยังไม่ได้ตั้งค่าอะไรเรื่อง backup ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง automated backups retention เป็น 14 วัน แล้วใช้ Point-in-Time Restore",
        "ตั้ง automated backups เป็น 0 แล้วสร้าง manual snapshot รายวันเก็บไว้ 14 วัน",
        "เปิด Multi-AZ แล้วใช้ standby เป็นจุดย้อนกลับไปยังเวลาใดก็ได้ภายใน 14 วัน",
        "สร้าง Read Replica ที่ตั้ง delayed replication เป็น 14 วันไว้เป็นจุดสำรอง"
      ],
      "answerIndex": 0,
      "explanation": "automated backups เก็บ daily snapshot รวม transaction log ทำให้ PITR กู้ไปยังเวลาใดก็ได้ (ถึง 5 นาทีล่าสุด) ในช่วง retention ที่ตั้ง (สูงสุด 35 วัน) และเก็บอัตโนมัติ · manual snapshot กู้ได้เฉพาะจุดที่ถ่าย ไม่ได้ระดับนาที · Multi-AZ standby ไม่ใช่ backup/ย้อนเวลา (ถ้า DB ถูกลบข้อมูล standby ก็ถูกลบตาม) · RDS MySQL ทำ delayed replication ได้สูงสุดเพียง 1 วัน (86,400 วินาที) จึงครอบคลุมไม่ถึง 14 วัน และไม่ใช่การย้อนเวลาระดับนาที"
    },
    {
      "q": "นักพัฒนาของบริษัทวิจัยจะลบ RDS instance ของโปรเจกต์ที่จบแล้ว แต่ต้องเก็บข้อมูลไว้อ้างอิงต่ออีก 6 เดือนโดยไม่ต้องคงตัว instance ไว้ (instance ตั้ง automated backup retention 7 วัน) ทีมต้องการให้ **ข้อมูลยังกู้คืนได้หลังลบ instance** ในราคาต่ำสุด ควรทำอย่างไร?",
      "options": [
        "เก็บ automated backups ไว้โดยตั้ง retention เป็น 35 วัน แล้วเลือกเก็บหลังลบ instance",
        "สร้าง manual snapshot ก่อนลบ ซึ่งจะอยู่ต่อหลังลบ DB instance และเก็บได้ตามต้องการ",
        "ส่งออก transaction log ไป S3 แล้ว replay ใหม่ภายหลังเมื่อต้องการข้อมูล",
        "สร้าง Read Replica ไว้แล้วลบเฉพาะ primary เพื่อใช้ replica เป็นสำเนาข้อมูล"
      ],
      "answerIndex": 1,
      "explanation": "manual snapshot ไม่ถูกลบเมื่อลบ DB instance และมีอายุจนกว่าจะลบเอง จึงเหมาะกับการเก็บข้อมูล 6 เดือน · automated backups มี retention สูงสุด 35 วัน และ (ถ้าไม่เก็บไว้ตอนลบ) จะถูกลบพร้อม instance จึงไม่ครอบคลุม 6 เดือน · transaction log อย่างเดียวไม่มี base snapshot ให้ replay · Read Replica เป็น instance ที่คิดค่าใช้จ่ายต่อเนื่อง ขัดกับความต้องการไม่คงตัว instance"
    },
    {
      "q": "บริษัทมีฟังก์ชัน Lambda จำนวนมากที่เชื่อมต่อ RDS for MySQL โดยตรงจากภายใน VPC ช่วง traffic พุ่งเกิด \"too many connections\" และเวลา failover ของ Multi-AZ นานกว่าที่ SLA รับได้ ทีมต้องการแก้ปัญหา **โดยไม่แก้โค้ด Lambda** (เปลี่ยนแค่ endpoint) และเก็บ credentials ใน Secrets Manager ควรใช้อะไร?",
      "options": [
        "สร้าง Read Replica หลายตัวแล้วให้ Lambda เลือก endpoint แบบสุ่มผ่าน environment variable",
        "เพิ่ม instance class ของ primary และตั้ง `max_connections` ใน parameter group ให้สูงขึ้น",
        "RDS Proxy ที่ทำ connection pooling และอยู่ใน VPC",
        "ใช้ Lambda provisioned concurrency เพื่อคง connection ที่เปิดไว้ให้ใช้ซ้ำ"
      ],
      "answerIndex": 2,
      "explanation": "RDS Proxy เก็บ connection pool ใช้ร่วมกันระหว่าง Lambda จำนวนมาก ลด connection ที่เปิดไปยัง DB, ลดเวลา failover (AWS ระบุว่าลดได้มากสุดถึง 66% สำหรับ Aurora) และดึง credentials จาก Secrets Manager โดยแอปเปลี่ยนแค่ endpoint · Read Replica รับได้เฉพาะ read และต้องแก้โค้ดเลือก endpoint · เพิ่ม max_connections ต้องใช้ memory มากขึ้นและไม่แก้ปัญหา connection churn/failover · provisioned concurrency ทำให้ environment พร้อม แต่แต่ละ environment ยังเปิด connection ของตัวเอง"
    },
    {
      "q": "ทีมใช้ RDS Proxy หน้า RDS for PostgreSQL ที่อยู่ใน private subnet และต้องการให้แอปบนเครื่อง laptop ของนักพัฒนาเชื่อมต่อ proxy endpoint จาก internet เพื่อทดสอบ แต่เชื่อมต่อไม่ได้แม้เปิด security group ให้ IP ของนักพัฒนาแล้ว ข้อใดเป็นสาเหตุและวิธีแก้ที่ถูกต้อง?",
      "options": [
        "ต้องเปิด public accessibility ของ RDS Proxy ผ่าน Modify proxy แล้วเชื่อมต่อจาก internet ได้",
        "RDS Proxy รองรับเฉพาะ Aurora จึงต้องย้ายฐานข้อมูลไป Aurora ก่อน",
        "ต้องเปิด IAM authentication ที่ proxy ก่อน เพราะ proxy ปฏิเสธ connection ที่ใช้ password จาก internet",
        "RDS Proxy เข้าถึงจาก public internet ไม่ได้ ต้องเชื่อมต่อจากภายใน VPC เช่น ผ่าน VPN หรือ bastion host"
      ],
      "answerIndex": 3,
      "explanation": "RDS Proxy ไม่รองรับ public accessibility ต้องเข้าถึงจากภายใน VPC (VPN/Direct Connect/bastion/peering) · ไม่มีการตั้ง public access ให้ proxy · RDS Proxy รองรับทั้ง RDS (MySQL, PostgreSQL, MariaDB, SQL Server) และ Aurora · IAM authentication เป็นทางเลือกของ proxy แต่ไม่ได้เป็นเหตุให้ connect จาก internet ไม่ได้"
    },
    {
      "q": "ทีมเกมมีระบบ session และต้องการ in-memory store ที่ทนการล่มของ node ด้วย Multi-AZ auto-failover และ replication พร้อมรองรับ leaderboard ซึ่งต้องใช้ data structure ที่ซับซ้อนกว่า key-value ธรรมดา ควรเลือก engine ใดของ ElastiCache?",
      "options": [
        "ElastiCache for Redis ที่เปิด Multi-AZ with auto-failover",
        "ElastiCache for Memcached ที่แบ่ง node แบบ multi-threaded หลายตัว",
        "ElastiCache for Memcached ที่เปิด replica node ต่อ shard เพื่อเพิ่ม availability",
        "DAX cluster ที่วางหน้า RDS เพื่อเก็บ session แบบ in-memory พร้อม Multi-AZ"
      ],
      "answerIndex": 0,
      "explanation": "Redis รองรับ data structure หลากหลาย (sorted set, hash, list), replication, Multi-AZ auto-failover และ persistence/backup · Memcached เป็น key-value ธรรมดา ไม่มี sorted set ไม่มี replication/failover · replica ต่อ shard เป็นของ Redis ไม่ใช่ Memcached · DAX เป็น cache สำหรับ DynamoDB เท่านั้น วางหน้า RDS ไม่ได้"
    },
    {
      "q": "เว็บแคตตาล็อกสินค้าอ่านข้อมูลจาก RDS บ่อยมาก แต่สินค้าที่ถูกเปิดอ่านจริงมีเพียงส่วนน้อยของทั้งตาราง ทีมยอมรับ stale เล็กน้อยได้ และต้องการ **ประหยัด memory ของ cache** โดยเก็บเฉพาะข้อมูลที่ผู้ใช้ขอจริง ใช้ ElastiCache for Redis เป็น cache ควรใช้ strategy ใด?",
      "options": [
        "Write-Through ที่อัปเดต cache ทุกครั้งที่เขียน DB ทั้งตาราง",
        "Lazy Loading (Cache-Aside) พร้อมตั้ง TTL ให้ key",
        "Write-Through อย่างเดียวโดยไม่มี TTL เพื่อให้ cache ตรงกับ DB เสมอ",
        "โหลดข้อมูลทั้งตารางลง cache ล่วงหน้าตอน deploy แล้วรีเฟรชทุกคืน"
      ],
      "answerIndex": 1,
      "explanation": "Lazy Loading โหลดเข้า cache เฉพาะเมื่อ cache miss จึงเก็บแค่ข้อมูลที่ถูกอ่านจริง และ TTL ช่วยลดข้อมูลเก่า · Write-Through เขียนทุกอย่างที่ถูกเขียนลง cache แม้ไม่มีใครอ่าน จึงเปลือง memory · Write-Through ไม่มี TTL ทำให้ cache เติบโตเรื่อย ๆ · preload ทั้งตารางต้องการ memory เท่าทั้งตารางและข้อมูลล้าสมัยระหว่างวัน"
    },
    {
      "q": "แอปธนาคารแสดงยอดคงเหลือบัญชีซึ่ง **ต้องไม่ stale แม้เพียงชั่วคราว** หลังมีการอัปเดต และยอมรับ write ช้าลงเล็กน้อยได้ ทีมใช้ ElastiCache หน้า RDS อยู่ และมี key ที่ยังไม่เคยถูกเขียนหลังจาก cache ถูกสร้างใหม่ ควรใช้ caching strategy ใด?",
      "options": [
        "Lazy Loading อย่างเดียวโดยไม่ตั้ง TTL เพื่อให้ cache เติมข้อมูลเฉพาะตอนเกิด cache miss",
        "Lazy Loading พร้อม TTL สั้นเพียง 1 วินาที เพื่อให้ข้อมูล stale อยู่ได้ไม่นานนัก",
        "Write-Through โดยอัปเดต cache พร้อมเขียน DB และเสริม lazy loading/TTL สำหรับข้อมูลที่ยังไม่เคยถูกเขียน",
        "ให้ทุก request อ่าน DB โดยตรงและใช้ cache เฉพาะข้อมูลอ้างอิงที่ไม่ค่อยเปลี่ยนแปลง"
      ],
      "answerIndex": 2,
      "explanation": "Write-Through อัปเดต cache ทุกครั้งที่เขียน DB จึงไม่ stale (แลกกับ write ช้าลงเล็กน้อย) และ lazy loading/TTL เสริมกรณี cache ว่างหรือ node ใหม่ · Lazy Loading ไม่มี TTL ทำให้ข้อมูลเก่าอยู่ได้ไม่จำกัดจนกว่าจะถูกไล่ออก · TTL 1 วินาทียังมีช่วงเวลาที่ข้อมูล stale ได้และเพิ่ม load DB · อ่าน DB ตรงทุกครั้งไม่ใช้ cache จึงไม่ได้ตอบโจทย์การใช้ ElastiCache"
    },
    {
      "q": "ทีมดูแล ElastiCache for Redis ที่เป็น cache หน้า RDS สังเกตว่ามี metric `Evictions` สูงผิดปกติ ทั้งที่ key ส่วนใหญ่ตั้ง TTL ไว้ยาวและข้อมูลที่ถูกอ่านบ่อยไม่ควรถูกไล่ออก ปริมาณข้อมูลเติบโตขึ้นในไตรมาสนี้และ CPU ยังปกติ ข้อใดคือสาเหตุที่น่าจะเป็นที่สุดและแนวทางที่ถูกต้อง?",
      "options": [
        "ตั้ง maxmemory-policy เป็น noeviction เพื่อไม่ให้มี eviction เลย โดยไม่ต้องเพิ่มทรัพยากรให้ cache",
        "การใช้ Lazy Loading ทำให้เกิด eviction ควรเปลี่ยนไปใช้ Memcached เพื่อไม่ให้มี eviction เลย",
        "เพิ่ม replica ให้ cluster เพื่อให้ replica ช่วยแบ่ง memory ของ primary โดยไม่ต้องเพิ่ม shard",
        "memory ของ cache เต็มจึงไล่ key ออกตาม eviction policy เช่น LRU ควร scale up หรือ scale out cache"
      ],
      "answerIndex": 3,
      "explanation": "Eviction เกิดเมื่อ memory เต็มและ Redis ต้องไล่ key ตาม maxmemory-policy (เช่น allkeys-lru) แก้ด้วยการเพิ่ม node type (scale up) หรือเพิ่ม shard/replica (scale out) · noeviction ไม่ไล่ key แต่ทำให้การเขียนล้มเหลวด้วย error เมื่อ memory เต็ม · Memcached ก็ evict เมื่อ memory เต็มเช่นกัน · replica เก็บข้อมูลชุดเดียวกับ primary จึงไม่เพิ่ม memory ให้ primary"
    },
    {
      "q": "ทีมแพลตฟอร์มข้อมูลต้องการ ElastiCache for Redis ที่ **แบ่งข้อมูลเป็น shards** เพื่อ scale horizontal ทั้งการอ่านและเขียน และแต่ละ shard ต้องมี primary พร้อม replicas เพื่อ failover เพราะข้อมูลมีขนาดใหญ่เกินกว่าหนึ่ง node จะเก็บได้ ควรเลือก mode ใด?",
      "options": [
        "Cluster Mode Enabled ที่แบ่งเป็นหลาย shards โดยแต่ละ shard มี primary และ replicas",
        "Cluster Mode Disabled ที่มี 1 primary และ read replicas สูงสุด 5 ตัว",
        "Cluster Mode Disabled แล้วเพิ่ม replica node ไปเรื่อย ๆ เพื่อกระจายข้อมูล",
        "Memcached cluster ที่แบ่งข้อมูลเป็น shards และใช้ replica ต่อ shard เพื่อ failover"
      ],
      "answerIndex": 0,
      "explanation": "Cluster Mode Enabled partition ข้อมูลเป็นหลาย shard (สูงสุด 500) แต่ละ shard มี primary และ replicas จึง scale ทั้ง read/write และ failover ได้ · Cluster Mode Disabled มี shard เดียว (1 primary) replicas ช่วยกระจายเฉพาะ read ข้อมูลทั้งหมดยังต้องอยู่ในหนึ่ง node · replicas ไม่ได้ partition ข้อมูล · Memcached shard ได้แต่ไม่มี replica/failover"
    },
    {
      "q": "ทีม security ของบริษัทต้องการให้แอปเชื่อมต่อ ElastiCache โดยใช้ **IAM authentication** แทน password และปัจจุบันบริษัทใช้ cluster ElastiCache for Memcached ที่รองรับ session ของระบบอยู่ ทีมไม่อยากแก้ตรรกะของแอปมากไปกว่าการเปลี่ยน client library และ endpoint ควรทำอย่างไร?",
      "options": [
        "เปิด IAM authentication บน Memcached cluster เดิมซึ่งรองรับทุก engine ของ ElastiCache",
        "ย้ายไปใช้ ElastiCache for Redis OSS 7.0+ หรือ Valkey 7.2+ เพราะ IAM authentication รองรับเฉพาะ engine เหล่านี้และต้องเปิด TLS",
        "ตั้ง Memcached SASL authentication ที่ผูกกับ IAM role ของ instance โดยตรง",
        "ใช้ IAM policy ของ ElastiCache ควบคุมสิทธิ์ระดับ command ของ cache ได้ทุก engine"
      ],
      "answerIndex": 1,
      "explanation": "IAM authentication ของ ElastiCache ใช้ได้กับ Redis OSS 7.0+ และ Valkey 7.2+ เท่านั้น (ต้องเปิด in-transit encryption/TLS) ไม่รองรับ Memcached จึงต้องย้าย engine · Memcached ไม่มี IAM authentication · SASL ของ Memcached ใช้ username/password ในตัว ไม่ได้ผูกกับ IAM role · IAM policy ของ ElastiCache คุมการจัดการ resource (create/modify cluster) ไม่ใช่สิทธิ์ระดับ command ของข้อมูล (นั่นเป็น Redis ACL/RBAC)"
    },
    {
      "q": "ทีมเกมต้องการ Redis-compatible in-memory database ที่ **ใช้เป็น primary database โดยตรง** ไม่ใช่แค่ cache ข้อมูลต้อง durable ผ่าน Multi-AZ transaction log และเมื่อ node ล่มต้องไม่ต้องโหลดข้อมูลกลับจาก database อื่น ต้องการ latency ระดับ microsecond ตอนอ่านและ single-digit millisecond ตอนเขียน ควรเลือกอะไร?",
      "options": [
        "ElastiCache for Redis ที่วางหน้า RDS แล้วใช้ lazy loading เติมข้อมูลกลับเมื่อ node ล่ม",
        "ElastiCache for Redis ที่เปิด Multi-AZ แล้วใช้ backup รายชั่วโมงเป็นความทนทาน",
        "Amazon MemoryDB",
        "Amazon DynamoDB พร้อม DAX เพื่อให้อ่านระดับ microsecond"
      ],
      "answerIndex": 2,
      "explanation": "MemoryDB เป็น Redis-compatible durable database ที่เก็บ transaction log แบบ Multi-AZ จึงใช้เป็น primary database ได้ ไม่ต้องมี DB อื่นรองรับ · ElastiCache + RDS ใช้ได้แต่ cache ที่ล่มต้องเติมใหม่จาก DB ซึ่งขัดกับข้อกำหนด · ElastiCache Multi-AZ + backup รายชั่วโมงอาจเสียข้อมูลช่วงหลัง backup ล่าสุดและไม่ durable ระดับ transaction · DynamoDB + DAX ไม่ใช่ Redis-compatible และต้องแก้โค้ดเปลี่ยน API"
    }
  ]
};

export default topic;
