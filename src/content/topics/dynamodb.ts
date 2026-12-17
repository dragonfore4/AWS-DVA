import type { Topic } from "../types";

const topic: Topic = {
  "slug": "dynamodb",
  "no": "19",
  "title": "Amazon DynamoDB",
  "subtitle": "NoSQL key-value & document database",
  "category": "database",
  "icon": "Table",
  "summary": "DynamoDB: NoSQL serverless, RCU/WCU, LSI/GSI, Streams, DAX, transactions, TTL",
  "readMin": 11,
  "sections": [
    {
      "id": "dynamodb-overview",
      "no": "01",
      "title": "ภาพรวม DynamoDB (NoSQL Overview)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon DynamoDB** คือ database แบบ **NoSQL** (ไม่ใช้ตารางสัมพันธ์แบบ SQL) ที่เป็น **fully managed** และ **serverless** (AWS ดูแลเครื่องให้ เราไม่ต้องสร้างหรือดูแล server)"
        },
        {
          "type": "bulletList",
          "items": [
            "AWS ดูแลให้ทั้งหมด เราไม่ต้องจัดการ server เอง",
            "scale ได้ระดับใหญ่มาก: millions of requests per second, trillions of rows, 100s of TB storage",
            "ตอบเร็วสม่ำเสมอ ระดับ **single-digit millisecond** (ไม่เกินหลักหน่วยมิลลิวินาที)"
          ]
        },
        {
          "type": "paragraph",
          "text": "DynamoDB เก็บข้อมูลได้ 2 แบบ และมีคุณสมบัติเด่นดังนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "**key-value**: ใช้ key หาค่า",
            "**document**: เก็บ JSON ซ้อนกันได้",
            "ข้อมูลถูก copy ไป **3 Availability Zones (AZ = data center คนละกลุ่มใน Region เดียวกัน)** อัตโนมัติ จึง **available** (ใช้งานได้ต่อเนื่อง) และทนทานสูง",
            "คุมสิทธิ์ด้วย IAM (ระบบจัดการสิทธิ์ของ AWS) ได้โดยตรง",
            "มี auto scaling (ปรับ capacity ขึ้นลงเองตามโหลด) ช่วยคุมต้นทุน"
          ]
        },
        {
          "type": "heading",
          "text": "NoSQL vs SQL Database"
        },
        {
          "type": "paragraph",
          "text": "ข้อสอบมักถามว่าเมื่อไหร่ใช้ NoSQL แทน SQL จึงต้องรู้ข้อจำกัดของ NoSQL ที่ส่งผลต่อการออกแบบ"
        },
        {
          "type": "bulletList",
          "items": [
            "**NoSQL** databases ไม่รองรับ **query joins** (การดึงข้อมูลจากหลายตารางมารวมกัน) (หรือรองรับจำกัด) และไม่มีการทำ aggregation แบบ SUM, AVG ฝั่ง database",
            "NoSQL databases scale แบบ **horizontally** (เพิ่ม node = เพิ่มจำนวนเครื่อง) ต่างจาก SQL ที่มักจะ scale แบบ vertical (ใช้เครื่องใหญ่ขึ้น)",
            "ข้อมูลทุกอย่างที่ query ควรอยู่ใน row/item เดียว (denormalized = เก็บข้อมูลซ้ำรวมไว้ที่เดียว ไม่แยกตาราง) เพราะไม่มี join",
            "DynamoDB เป็น NoSQL database (ไม่ใช่ relational) ต่างจาก RDS/Aurora ที่เป็น SQL"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์ต้องการ **serverless NoSQL** ที่ scale อัตโนมัติ, latency ระดับ millisecond, ไม่ต้องจัดการ server เลย -> ตอบ **DynamoDB**. ถ้าต้องการ relational/SQL/JOIN/transactions แบบ ACID เต็มรูปแบบ -> RDS/Aurora.",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "tables-items-keys",
      "no": "02",
      "title": "Tables, Items, Attributes & Primary Keys",
      "blocks": [
        {
          "type": "paragraph",
          "text": "DynamoDB ประกอบด้วย **Tables** และมีองค์ประกอบดังนี้ (เทียบกับ SQL เพื่อให้เห็นภาพ)"
        },
        {
          "type": "bulletList",
          "items": [
            "**Primary Key** (ค่าที่ใช้ระบุตัว item แต่ละตัวให้ไม่ซ้ำกัน): ต้องกำหนดตอนสร้าง table และเปลี่ยนทีหลังไม่ได้",
            "**Items** (เหมือน row = แถวข้อมูล 1 รายการ): ใน table มีได้ไม่จำกัดจำนวน",
            "**Attributes** (เหมือน column = ช่องข้อมูลใน item): เพิ่มได้ตลอดเวลา และเป็น **null** ได้"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ขนาด item สูงสุดใน DynamoDB คือ **400 KB** (รวมทั้ง attribute names และ values) ถ้าโจทย์ถามว่าจะเก็บข้อมูลใหญ่กว่านี้ (เช่น รูปภาพ/ไฟล์) ทำอย่างไร -> ห้ามตอบว่าเก็บลง DynamoDB ตรง ๆ ให้ดู section Large Items Pattern",
          "title": "กับดักข้อสอบ: Maximum Item Size"
        },
        {
          "type": "heading",
          "text": "ประเภทของ Primary Key"
        },
        {
          "type": "paragraph",
          "text": "Primary key มี 2 แบบ ต่างกันที่ใช้ attribute เดียวหรือสองตัว (partition = กลุ่มที่เก็บข้อมูลจริง DynamoDB ใช้ hash ของ partition key เลือกว่า item ไปอยู่ที่ไหน)"
        },
        {
          "type": "subCard",
          "title": "1) Partition Key only (Hash)",
          "desc": "Primary key เป็น attribute เดียว เช่น User_ID ค่า partition key ต้องเป็น **unique** สำหรับทุก item และต้อง **diverse** (กระจายค่าหลากหลาย) เพื่อให้กระจายข้อมูลข้าม partitions ได้ดี"
        },
        {
          "type": "subCard",
          "title": "2) Partition Key + Sort Key (Composite)",
          "desc": "Primary key ประกอบจาก 2 attributes เช่น User_ID (partition) + Game_Timestamp (sort). **คู่ของสองค่า** ต้อง unique ต่อ item (partition key ซ้ำกันได้ ถ้า sort key ต่างกัน). ข้อมูลที่ partition key เดียวกันอยู่รวมกลุ่ม และเรียงตาม sort key. (Sort key เดิมเรียกว่า Range key)"
        },
        {
          "type": "heading",
          "text": "Data Types ที่รองรับ"
        },
        {
          "type": "paragraph",
          "text": "attribute แต่ละตัวมีชนิดข้อมูล แบ่งเป็น 3 กลุ่มดังนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "**Scalar Types**: String, Number, Binary, Boolean, Null",
            "**Document Types**: List (รายการเรียงลำดับ), Map (คู่ key-value) (รองรับ nested JSON = JSON ซ้อนกัน)",
            "**Set Types**: String Set, Number Set, Binary Set (กลุ่มค่าที่ไม่ซ้ำกัน)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "เลือก partition key ที่มี **high cardinality** (ค่ากระจายหลากหลาย) เพื่อกระจาย load ให้ทั่วทุก partition หลีกเลี่ยงค่าที่ซ้ำกันมาก ๆ เพราะจะเกิด **hot partition** ทำให้ throttling ได้",
          "title": "Tips: การเลือก Partition Key"
        }
      ]
    },
    {
      "id": "capacity-modes",
      "no": "03",
      "title": "Read/Write Capacity Modes",
      "blocks": [
        {
          "type": "paragraph",
          "text": "DynamoDB มี 2 capacity modes ในการควบคุมว่าจะจัดการ read/write capacity อย่างไร และเลือกได้ว่าจะใช้แบบไหน และสามารถ **switch mode ได้ทุก 24 ชั่วโมง**"
        },
        {
          "type": "subCard",
          "title": "Provisioned Mode (default)",
          "desc": "**คืออะไร:** กำหนด **RCU (Read Capacity Units)** และ **WCU (Write Capacity Units)** ล่วงหน้า และจ่ายตามที่กำหนด. **ใช้เมื่อ:** workload คาดการณ์ได้ และถูกกว่าเมื่อ traffic สม่ำเสมอ. เปิด **Auto Scaling** ให้ปรับตามโหลดได้. **จำไว้สอบ:** เกินนิดหน่อยชั่วคราวได้ด้วย **Burst Capacity** (capacity สำรองที่สะสมไว้ใช้ชั่วคราว) แต่ถ้าเกินมากจะเจอ ProvisionedThroughputExceededException (error แปลว่าถูก throttle = ถูกจำกัดเพราะขอเกินที่ provision)"
        },
        {
          "type": "subCard",
          "title": "On-Demand Mode",
          "desc": "**คืออะไร:** scale ขึ้นลงเองตาม workload ไม่ต้องวางแผน capacity และไม่ถูก throttle จาก capacity. **ใช้เมื่อ:** traffic **unpredictable/spiky** หรือ workload ใหม่ที่ยังไม่รู้ pattern. **ค่าใช้จ่าย:** จ่ายตามจำนวน request จริง หน่วยคือ **RRU/WRU (Read/Write Request Units)** และแพงกว่า provisioned ราว 2.5 เท่า"
        },
        {
          "type": "comparison",
          "headers": [
            "ประเด็น",
            "Provisioned",
            "On-Demand"
          ],
          "rows": [
            [
              "การวางแผน capacity",
              "ต้อง provision RCU/WCU",
              "ไม่ต้องวางแผน"
            ],
            [
              "Auto Scaling",
              "รองรับ (min/max + target utilization)",
              "scale อัตโนมัติเต็มที่"
            ],
            [
              "หน่วย",
              "RCU / WCU",
              "RRU / WRU"
            ],
            [
              "ราคา",
              "ถูกกว่าเมื่อ load สม่ำเสมอ",
              "แพงกว่า แต่จ่ายตามใช้จริง"
            ],
            [
              "เหมาะกับ",
              "predictable traffic",
              "unpredictable/spiky traffic, workload ใหม่"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "โจทย์บอกว่า traffic **unpredictable/spiky** หรือไม่อยากจัดการ capacity เลย -> ตอบ **On-Demand**. โจทย์บอก traffic **คาดการณ์ได้/สม่ำเสมอ** และต้องการประหยัดค่าใช้จ่าย -> ตอบ **Provisioned + Auto Scaling**",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "heading",
          "text": "Table Classes: Standard vs Standard-IA"
        },
        {
          "type": "paragraph",
          "text": "นอกจาก capacity mode แล้ว ทุก table ยังมี **table class** อีกแกนหนึ่งที่กำหนดโครงสร้างราคา (แยกจาก Provisioned/On-Demand และใช้ร่วมกันได้)"
        },
        {
          "type": "heading",
          "text": "เปรียบเทียบ Standard กับ Standard-IA"
        },
        {
          "type": "paragraph",
          "text": "สองคลาสนี้ต่างกันที่ว่าราคาส่วนไหนถูก ระหว่างค่า throughput (ค่าอ่าน/เขียน) กับค่า storage (ค่าเก็บข้อมูล)"
        },
        {
          "type": "bulletList",
          "items": [
            "**DynamoDB Standard** (default): ค่า throughput (read/write) ถูกกว่า เหมาะเมื่อ **throughput เป็นต้นทุนหลัก** — AWS แนะนำสำหรับ workload ส่วนใหญ่",
            "**DynamoDB Standard-IA (Infrequent Access)**: ค่า **storage ถูกกว่า** แต่ค่า read/write แพงกว่า (**storage เป็นต้นทุนหลัก**)",
            "เหมาะกับ table ที่ข้อมูลเยอะแต่ถูกเข้าถึงน้อย เช่น application log, ประวัติ order เก่า",
            "ถ้าค่า storage เกิน **50%** ของค่า throughput ใน Standard การย้ายไป Standard-IA ช่วยลดค่าใช้จ่ายรวมได้",
            "performance, durability และ availability **เท่ากัน**; ใช้ API และ endpoint เดิม **ไม่ต้องแก้โค้ด**; ใช้ร่วมกับ auto scaling, on-demand, TTL, backup, PITR (Point-in-Time Recovery = กู้ table ย้อนไปจุดเวลาใดก็ได้), GSI ได้",
            "**GSI/LSI ใช้ table class เดียวกับ table**; **เปลี่ยน class ภายหลังได้** (Console/CLI/SDK/CloudFormation) โดย table ยังใช้งานได้ตามปกติ แต่เปลี่ยนได้ **ไม่เกิน 2 ครั้งใน 30 วัน**"
          ]
        }
      ]
    },
    {
      "id": "rcu-wcu-calculation",
      "no": "04",
      "title": "การคำนวณ RCU & WCU (สำคัญมาก)",
      "blocks": [
        {
          "type": "heading",
          "text": "Write Capacity Units (WCU)"
        },
        {
          "type": "paragraph",
          "text": "ใน Provisioned mode เราต้องบอก DynamoDB ว่าต้องการเขียน/อ่านเท่าไรต่อวินาที หน่วยนั้นคือ WCU (ฝั่งเขียน) และ RCU (ฝั่งอ่าน) ข้อสอบชอบให้คำนวณ เริ่มจาก WCU"
        },
        {
          "type": "bulletList",
          "items": [
            "**1 WCU = 1 write per second** สำหรับ item ขนาด **สูงสุด 1 KB**",
            "ถ้า item ใหญ่กว่า 1 KB ต้องใช้ WCU มากขึ้น โดย **ปัดเศษขึ้น (round up)** ไปที่ 1 KB ที่ใกล้ที่สุด",
            "สูตร: WCU = (จำนวน writes/วินาที) x ceil(item size / 1 KB)"
          ]
        },
        {
          "type": "paragraph",
          "text": "ตัวอย่าง WCU: เขียน 10 items/วินาที ขนาด item 2 KB -> 10 x ceil(2/1) = 10 x 2 = **20 WCU**. เขียน 6 items/วินาที ขนาด 4.5 KB -> 6 x ceil(4.5/1) = 6 x 5 = **30 WCU**"
        },
        {
          "type": "heading",
          "text": "Read Capacity Units (RCU)"
        },
        {
          "type": "paragraph",
          "text": "RCU ขึ้นกับขนาด item (ปัดขึ้นทีละ 4 KB) และชนิดการอ่าน คือ eventually consistent (อาจเห็นข้อมูลเก่าเล็กน้อย) หรือ strongly consistent (เห็นข้อมูลล่าสุดเสมอ)"
        },
        {
          "type": "bulletList",
          "items": [
            "**1 RCU = 1 Strongly Consistent Read/วินาที** สำหรับ item ขนาดสูงสุด **4 KB**",
            "**1 RCU = 2 Eventually Consistent Reads/วินาที** สำหรับ item ขนาดสูงสุด 4 KB",
            "Read size **ปัดเศษขึ้น** ไปที่ 4 KB ที่ใกล้ที่สุด",
            "**Eventually Consistent Read** (default): อาจอ่านข้อมูลเก่า (stale) ได้ถ้าอ่านทันทีหลัง write แต่ throughput ดีกว่า 2 เท่า",
            "**Strongly Consistent Read**: อ่านได้ข้อมูลล่าสุดเสมอ ใช้ RCU มากกว่า 2 เท่า และ latency สูงกว่า เปิดด้วย parameter **ConsistentRead = true** ใน GetItem/Query/Scan"
          ]
        },
        {
          "type": "paragraph",
          "text": "ตัวอย่าง RCU (Strongly Consistent): อ่าน 10 reads/วินาที ขนาด item 4 KB -> 10 x ceil(4/4) = **10 RCU**. ขนาด item 6 KB -> ceil(6/4) = 2 -> 10 x 2 = **20 RCU**"
        },
        {
          "type": "paragraph",
          "text": "ตัวอย่าง RCU (Eventually Consistent): อ่าน 16 reads/วินาที ขนาด item 12 KB -> ceil(12/4) = 3 RCU ต่อ strongly read แต่ eventual ได้ 2 reads ต่อ RCU -> (16/2) x 3 = 8 x 3 = **24 RCU**"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "อย่าลืม **ปัดเศษขึ้น (round up)** เสมอ! Read ปัดเป็นช่วง 4 KB, Write ปัดเป็นช่วง 1 KB. และ Eventually Consistent ใช้ RCU **ครึ่งหนึ่ง** ของ Strongly Consistent (อ่านได้ 2 เท่าต่อ RCU). ข้อสอบชอบหลอกด้วยการสลับสองค่านี้",
          "title": "กับดักข้อสอบ: rounding & consistency"
        }
      ]
    },
    {
      "id": "basic-operations",
      "no": "05",
      "title": "Basic Operations (APIs): Put/Get/Update/Delete, Query, Scan & Batch",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Basic Operations (APIs)** ของ DynamoDB แบ่งเป็นกลุ่ม **Write** (เขียน/แก้/ลบ), **Read** (อ่าน) และ **Batch** (ทำหลาย item ใน call เดียว) ต้องแยกให้ออกว่า API ไหนทำอะไร"
        },
        {
          "type": "heading",
          "text": "Write: PutItem / UpdateItem / DeleteItem"
        },
        {
          "type": "bulletList",
          "items": [
            "**PutItem**: สร้าง item ใหม่ หรือ **แทนที่ทั้ง item** ถ้า primary key เดิมมีอยู่ (ใช้ WCU)",
            "**UpdateItem**: แก้ **เฉพาะ attribute** ของ item ที่มีอยู่ หรือสร้าง item ใหม่ถ้ายังไม่มี (upsert) รองรับ **Atomic Counter** (ตัวนับที่เพิ่ม/ลดค่าได้ถูกต้อง ดูหัวข้อ 06)",
            "**DeleteItem**: ลบ item เดียว (เลือกใส่ condition ได้) | **DeleteTable**: ลบทั้ง table เร็วกว่า DeleteItem ทีละตัวมาก",
            "ถ้าเพิ่งสร้าง table แล้วเขียนทันที อาจได้ **ResourceNotFoundException** เพราะ table ยังไม่เป็น **ACTIVE** (ยังเป็น CREATING) -> เรียก `DescribeTable` เช็กซ้ำจน status เป็น ACTIVE ก่อนค่อยเขียน"
          ]
        },
        {
          "type": "heading",
          "text": "Read: GetItem / Query / Scan"
        },
        {
          "type": "paragraph",
          "text": "GetItem อ่าน item เดียวตาม key ส่วน Query และ Scan อ่านหลาย item (ดูรายละเอียดด้านล่าง)"
        },
        {
          "type": "bulletList",
          "items": [
            "**GetItem**: อ่านตาม primary key (ต้องระบุ key ครบ) default เป็น **eventually consistent**, ตั้ง `ConsistentRead=true` เพื่อ strongly consistent (ใช้ RCU เป็น 2 เท่า)",
            "**ProjectionExpression** เลือกเฉพาะ attribute ที่ต้องการ (ใช้ได้กับ GetItem, Query, Scan)"
          ]
        },
        {
          "type": "heading",
          "text": "Query Operation"
        },
        {
          "type": "paragraph",
          "text": "Query คือวิธีอ่านหลาย item ที่มี partition key เดียวกันอย่างมีประสิทธิภาพ ควรเลือกใช้แทน Scan เสมอเมื่อทำได้"
        },
        {
          "type": "bulletList",
          "items": [
            "**Query** ดึง items ตาม **partition key value** (ต้องระบุ =) และ optional sort key condition (=, <, <=, >, >=, between, begins_with)",
            "**FilterExpression**: คัดผลลัพธ์ที่ server หลัง Query อ่านเสร็จ ก่อนส่งกลับมาหาเรา",
            "FilterExpression ใช้ได้เฉพาะ **non-key attributes** (ห้ามใส่ partition key / sort key)",
            "FilterExpression **ไม่ลด RCU** เพราะ filter ทำหลังอ่านแล้ว และข้อจำกัด 1 MB นับก่อน filter",
            "Query มีประสิทธิภาพดีกว่า Scan มาก เพราะอ่านเฉพาะ partition ที่เกี่ยวข้อง",
            "Query ได้สูงสุด 1 MB ของข้อมูลต่อครั้ง ใช้ **pagination** (แบ่งผลลัพธ์เป็นหน้าๆ แล้วอ่านต่อทีละหน้า) เพื่ออ่านต่อ"
          ]
        },
        {
          "type": "heading",
          "text": "Scan Operation"
        },
        {
          "type": "paragraph",
          "text": "Scan คือการอ่านทุก item ใน table จึงแพงและช้า ใช้เฉพาะเมื่อจำเป็นจริงๆ"
        },
        {
          "type": "bulletList",
          "items": [
            "**Scan** อ่าน **ทั้ง table** แล้วค่อย filter ออก -> ใช้ RCU เยอะ ช้า ไม่มีประสิทธิภาพ",
            "อ่านได้สูงสุด 1 MB ต่อครั้ง ต้องใช้ pagination ต่อ",
            "เพิ่มความเร็วด้วย **Parallel Scan** (หลาย worker scan พร้อมกัน) แต่จะใช้ RCU มากขึ้น",
            "ใช้ **ProjectionExpression** เพื่อเลือกเฉพาะ attribute ที่ต้องการ (ลดข้อมูลที่ส่งกลับ) และ **FilterExpression** เพื่อกรองผลลัพธ์ก่อนส่งกลับ (กรองที่ server หลังอ่านแล้ว จึงไม่ประหยัด RCU)"
          ]
        },
        {
          "type": "heading",
          "text": "Batch Operations (BatchGetItem / BatchWriteItem)"
        },
        {
          "type": "paragraph",
          "text": "Batch ช่วยลดจำนวน network call เมื่อต้องอ่าน/เขียนหลาย item แต่ไม่ใช่ transaction และมีเพดานจำนวน item ต่อครั้ง"
        },
        {
          "type": "bulletList",
          "items": [
            "**BatchGetItem**: อ่านได้สูงสุด **100 items** และ **16 MB** ต่อ call (ข้ามหลาย table ได้). ขอเกิน 100 items -> `ValidationException`",
            "ถ้า BatchGetItem เกินขนาดหรือโดน throttle จะคืนผลเท่าที่ทำได้ พร้อม **UnprocessedKeys** ให้เรา retry ส่วนที่เหลือ",
            "**BatchWriteItem**: ส่ง **PutRequest / DeleteRequest** ได้สูงสุด **25 requests** และ **16 MB** ต่อ call, แต่ละ item ไม่เกิน **400 KB**",
            "BatchWriteItem **UpdateItem ไม่ได้** และห้ามมีหลาย operation กับ item เดียวกันใน batch เดียว",
            "ส่วนที่ทำไม่สำเร็จจะอยู่ใน **UnprocessedItems** ให้ retry ด้วย **exponential backoff** (รอนานขึ้นเรื่อย ๆ ทุกครั้งที่ลองใหม่)",
            "Batch **ไม่ใช่ transaction**: บาง item อาจสำเร็จ บาง item ล้มเหลว (ถ้าต้อง all-or-nothing ใช้ **TransactWriteItems**)"
          ]
        },
        {
          "type": "heading",
          "text": "สรุปตัวช่วยของ Read: Projection, Filter, Pagination"
        },
        {
          "type": "paragraph",
          "text": "สามตัวนี้ใช้กับ Query/Scan เพื่อเลือก attribute กรองผล และอ่านต่อเมื่อผลลัพธ์เกิน 1 MB"
        },
        {
          "type": "bulletList",
          "items": [
            "**ProjectionExpression**: ระบุ attribute ที่จะ return กลับมา (เหมือน SELECT columns)",
            "**FilterExpression**: กรอง item หลังอ่าน ใช้ได้กับ non-key attribute แต่ไม่ช่วยประหยัด RCU",
            "**Pagination**: เมื่อผลลัพธ์เกิน 1 MB จะมี LastEvaluatedKey ให้ส่งต่อใน ExclusiveStartKey ครั้งถัดไป"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ถ้าโจทย์บอกว่า performance ช้า/ใช้ RCU เยอะเพราะอ่านทั้ง table -> สาเหตุคือใช้ **Scan**. แก้โดยเปลี่ยนเป็น **Query** หรือออกแบบ index (GSI/LSI) ให้ query ได้. อย่าตอบว่าเพิ่ม RCU เป็นทางแก้หลัก",
          "title": "กับดักข้อสอบ: Scan vs Query"
        }
      ]
    },
    {
      "id": "conditional-writes",
      "no": "06",
      "title": "Conditional Writes & Atomic Counters",
      "blocks": [
        {
          "type": "paragraph",
          "text": "DynamoDB รองรับการเขียนแบบมีเงื่อนไขเพื่อป้องกัน race condition (หลายคนเขียนพร้อมกันจนผลผิด) และ data corruption (ข้อมูลเสียหาย) โดยใช้ **ConditionExpression** (เงื่อนไขที่ต้องเป็นจริงก่อนจึงจะเขียน)"
        },
        {
          "type": "heading",
          "text": "Conditional Writes"
        },
        {
          "type": "paragraph",
          "text": "Conditional write คือการสั่งเขียนแบบ \"ทำเมื่อเงื่อนไขจริงเท่านั้น\" ใช้ได้กับ API เขียนทุกตัว"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ **ConditionExpression** ใน PutItem/UpdateItem/DeleteItem/BatchWriteItem ให้เขียนเฉพาะเมื่อเงื่อนไขเป็นจริง",
            "ฟังก์ชันที่ใช้ได้: **attribute_exists**, **attribute_not_exists**, **attribute_type**, **contains**, **begins_with**, size",
            "ถ้าเงื่อนไขไม่ผ่านจะได้ ConditionalCheckFailedException และไม่เสีย write capacity เต็ม"
          ]
        },
        {
          "type": "paragraph",
          "text": "รูปแบบที่ใช้บ่อยและจุดที่ต้องไม่สับสนกับ filter มีดังนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "**Conditional Delete/Update** ใช้ได้เหมือนกัน เช่น ลบเฉพาะ item ที่ `status = \"inactive\"`",
            "ใช้ **attribute_not_exists(partitionKey)** เพื่อบังคับให้ PutItem เป็น **create-only** (ไม่เขียนทับ item เดิม)",
            "**Conditional write ไม่ใช่ filter**: ต่างจาก FilterExpression ของ Query/Scan ที่กรองผลลัพธ์ตอนอ่าน"
          ]
        },
        {
          "type": "heading",
          "text": "Atomic Counters"
        },
        {
          "type": "paragraph",
          "text": "**Atomic Counter** คือตัวนับที่บวก/ลบค่าได้ถูกต้อง แม้หลายคนเขียนพร้อมกัน"
        },
        {
          "type": "paragraph",
          "text": "วิธีทำคือใช้ UpdateItem บอกให้ DynamoDB บวกค่าเองที่ฝั่ง server ไม่ต้องอ่านมาแก้แล้วเขียนกลับ จึงไม่มีปัญหาเขียนทับกัน"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ UpdateItem กับ **UpdateExpression** เช่น `SET attr = attr + :val` โดยไม่ต้องอ่านค่าก่อน",
            "ตัวอย่างงาน: นับจำนวนคนเข้าเว็บ (website visits) หรือ view count"
          ]
        },
        {
          "type": "code",
          "text": "# Conditional write: เขียนเฉพาะเมื่อ item ยังไม่มี (ป้องกันการเขียนทับ)\naws dynamodb put-item \\\n  --table-name Users \\\n  --item '{\"UserId\": {\"S\": \"u123\"}, \"Name\": {\"S\": \"Alice\"}}' \\\n  --condition-expression \"attribute_not_exists(UserId)\"\n\n# Atomic counter: เพิ่ม view count ขึ้น 1 แบบ atomic\naws dynamodb update-item \\\n  --table-name Pages \\\n  --key '{\"PageId\": {\"S\": \"home\"}}' \\\n  --update-expression \"SET ViewCount = ViewCount + :inc\" \\\n  --expression-attribute-values '{\":inc\": {\"N\": \"1\"}}'",
          "lang": "bash"
        }
      ]
    },
    {
      "id": "lsi-gsi-indexes",
      "no": "07",
      "title": "Secondary Indexes: LSI vs GSI",
      "blocks": [
        {
          "type": "paragraph",
          "text": "โดย default เรา query ได้เฉพาะตาม primary key (partition + sort) เท่านั้น ถ้าต้องการ query/sort ตาม attribute อื่น ต้องสร้าง **Secondary Index** มี 2 แบบคือ **LSI** และ **GSI**"
        },
        {
          "type": "subCard",
          "title": "Local Secondary Index (LSI)",
          "desc": "เป็น **alternative sort key** (sort key ทางเลือก ให้เรียง/query ตาม attribute อื่นได้) สำหรับ table โดยใช้ **partition key เดียวกัน** กับ base table. **จำไว้สอบ:** ต้องสร้างตอน **create table เท่านั้น** (เพิ่ม/ลบ/แก้ภายหลังไม่ได้), มีได้สูงสุด **5 LSI** ต่อ table, ใช้ RCU/WCU **ร่วมกับ base table** (ไม่มี throughput แยก). รองรับ attribute projection (เลือกว่า index เก็บ attribute อะไรของ item มาด้วย): KEYS_ONLY, INCLUDE, ALL"
        },
        {
          "type": "subCard",
          "title": "Global Secondary Index (GSI)",
          "desc": "ใช้ **partition key ใหม่** (และ optional sort key ใหม่) สามารถ query ได้คล้าย table ใหม่. สร้าง/ลบ/แก้ได้ **หลัง table สร้างแล้ว** (any time). มี **RCU/WCU ของตัวเอง** แยกจาก base table. รองรับ attribute projection เช่นกัน"
        },
        {
          "type": "comparison",
          "headers": [
            "ประเด็น",
            "LSI",
            "GSI"
          ],
          "rows": [
            [
              "Partition Key",
              "เหมือน base table",
              "ใหม่ได้ (เปลี่ยน partition key)"
            ],
            [
              "Sort Key",
              "alternative sort key",
              "optional sort key ใหม่"
            ],
            [
              "สร้างเมื่อไหร่",
              "ตอน create table เท่านั้น",
              "ได้ทุกเมื่อ (add/remove ภายหลังได้)"
            ],
            [
              "จำนวนสูงสุด",
              "5 LSI ต่อ table",
              "20 GSI ต่อ table (default soft limit)"
            ],
            [
              "Throughput",
              "ใช้ร่วมกับ base table",
              "มี RCU/WCU แยกของตัวเอง"
            ],
            [
              "Consistency",
              "รองรับ strongly consistent ได้",
              "Eventually consistent เท่านั้น"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "**writes ถูก throttle บน GSI** -> main table ก็ถูก throttle ตามไปด้วย แม้ WCU ของ main table จะเหลือก็ตาม! ดังนั้นต้องเลือก GSI partition key ที่ดี และ provision WCU ให้ GSI เพียงพอ. ส่วน LSI ใช้ throughput ร่วมกับ base table จึงไม่มีปัญหานี้",
          "title": "กับดักข้อสอบ: GSI throttling"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ต้องการ query ด้วย **partition key เดิม แต่ sort key ใหม่** และ strongly consistent -> **LSI** (แต่ต้องสร้างตั้งแต่แรก). ต้องการ query ด้วย **partition key ใหม่** หรือเพิ่ม index ภายหลัง -> **GSI**",
          "title": "Tips: เลือก LSI หรือ GSI"
        }
      ]
    },
    {
      "id": "partiql",
      "no": "08",
      "title": "PartiQL (SQL-compatible Query Language)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**PartiQL** เป็น SQL-compatible query language สำหรับ DynamoDB ช่วยให้คนที่คุ้นกับ SQL เขียน query ได้โดยไม่ต้องจำ API เฉพาะของ DynamoDB"
        },
        {
          "type": "bulletList",
          "items": [
            "รองรับ **SELECT, INSERT, UPDATE, DELETE** (ไม่มี JOIN)",
            "ใช้ได้ทั้งใน **console, NoSQL Workbench, CLI และ API**",
            "API ที่ใช้: **ExecuteStatement / BatchExecuteStatement / ExecuteTransaction**"
          ]
        },
        {
          "type": "paragraph",
          "text": "PartiQL จะถูกแปลงเป็น Query หรือ Scan ตามเงื่อนไข WHERE จึงมีผลต่อ RCU เหมือนกัน"
        },
        {
          "type": "bulletList",
          "items": [
            "`SELECT * FROM Orders WHERE OrderId = '123'` — ถ้าระบุ partition key ใน WHERE จะทำเป็น **Query**; ถ้าไม่ระบุจะเป็น **Scan ทั้ง table**",
            "ใช้ได้กับ **index** ด้วย: `FROM \"Orders\".\"MyGSI\"`",
            "รองรับ **batch** (สูงสุด 25 statements ต่อ BatchExecuteStatement) และ **transaction** (ExecuteTransaction)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "โจทย์ที่ถามว่าจะ query DynamoDB ด้วย syntax แบบ SQL โดยไม่ต้องเรียนรู้ API เฉพาะ -> **PartiQL** (ไม่ใช่ Athena ซึ่งใช้กับข้อมูลใน S3)",
          "title": "Tips: PartiQL"
        }
      ]
    },
    {
      "id": "optimistic-locking",
      "no": "09",
      "title": "Optimistic Locking",
      "blocks": [
        {
          "type": "heading",
          "text": "Optimistic Locking (Version Attribute)"
        },
        {
          "type": "paragraph",
          "text": "**Optimistic Locking** ใช้ **version number attribute** เพื่อเช็กว่า item ยังไม่ถูกคนอื่นแก้ ก่อนเรา update/delete โดยใส่ ConditionExpression เทียบ version"
        },
        {
          "type": "paragraph",
          "text": "ตัวอย่าง: A และ B อ่าน item ที่ version = 1 พร้อมกัน แล้วต่างคนต่างจะเขียนกลับ (optimistic = คิดในแง่ดีว่าไม่ชนกัน แต่ตรวจตอนเขียน)"
        },
        {
          "type": "bulletList",
          "items": [
            "A เขียนก่อน: version ตรง จึงสำเร็จและ version กลายเป็น 2",
            "B เขียนทีหลัง: version ไม่ตรงแล้ว จึงล้มเหลว"
          ]
        },
        {
          "type": "paragraph",
          "text": "วิธีทำจริงใน DynamoDB คือเก็บเลข version ไว้ใน item แล้วใช้ ConditionExpression ตรวจตอนเขียน"
        },
        {
          "type": "bulletList",
          "items": [
            "เก็บ **version attribute** ใน item (เช่น `version = 1`) | ตอน update ใส่ `ConditionExpression: version = :expected` และ `SET version = version + 1`",
            "ถ้ามีคนแก้ไปก่อน จะได้ **ConditionalCheckFailedException** -> อ่านใหม่แล้ว retry",
            "ไม่ใช้ lock จริง จึงเหมาะกับ workload ที่ conflict ไม่บ่อย | **DynamoDB Mapper (Java `@DynamoDBVersionAttribute`)** รองรับให้อัตโนมัติ"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ต้องการนับเลขแบบ increment ที่ทนต่อ concurrent (เช่น likes/visits) -> **Atomic Counter**. ต้องการป้องกันไม่ให้สองคน update item เดียวกันทับกัน (lost update) -> **Optimistic Locking ด้วย version attribute + ConditionExpression**",
          "title": "Tips: counter vs optimistic locking"
        }
      ]
    },
    {
      "id": "dax-caching",
      "no": "10",
      "title": "DynamoDB Accelerator (DAX)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**DAX (DynamoDB Accelerator)** เป็น **fully managed, in-memory cache** (ที่เก็บข้อมูลชั่วคราวใน RAM ให้อ่านซ้ำได้เร็ว) ที่ทำมาสำหรับ DynamoDB โดยเฉพาะ"
        },
        {
          "type": "bulletList",
          "items": [
            "ลด latency ของการอ่านที่ cache ไว้จากระดับ millisecond เหลือ **microsecond**",
            "ไม่ต้องแก้ logic ของแอป เพราะ DAX ใช้ API เดียวกับ DynamoDB",
            "สิ่งที่ต้องทำมีแค่ใช้ DAX client และชี้ไปที่ DAX endpoint"
          ]
        },
        {
          "type": "heading",
          "text": "รายละเอียดการทำงานของ DAX"
        },
        {
          "type": "paragraph",
          "text": "DAX อยู่หน้า DynamoDB ในรูป cluster (กลุ่มเครื่อง) แอปอ่านผ่าน DAX ก่อน ถ้ามีใน cache ก็ตอบทันที ดูค่าสำคัญได้ดังนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "แก้ปัญหา **hot key** (อ่าน item เดิมซ้ำ ๆ จำนวนมาก) ได้ดี",
            "**TTL ของ cache** (อายุของข้อมูลใน cache ก่อนหมดอายุ) default **5 นาที** (300 วินาที) ปรับได้",
            "DAX มี 2 caches: **Item Cache** (สำหรับ GetItem/BatchGetItem) และ **Query Cache** (สำหรับ Query/Scan)",
            "Cluster มีได้สูงสุด **10 nodes** ต่อ cluster, แนะนำ multi-AZ (อย่างน้อย 3 nodes ใน production)",
            "Secured ด้วย encryption at rest (KMS = บริการจัดการ key เข้ารหัส), VPC (เครือข่ายส่วนตัว), IAM, CloudTrail (บันทึก API call)"
          ]
        },
        {
          "type": "paragraph",
          "text": "ข้อสอบชอบให้เลือกระหว่าง DAX กับ ElastiCache (cache ทั่วไป) ต่างกันตรงที่ DAX ใช้ API ของ DynamoDB ไม่ต้องแก้โค้ดมาก"
        },
        {
          "type": "comparison",
          "headers": [
            "ประเด็น",
            "DAX",
            "ElastiCache"
          ],
          "rows": [
            [
              "ออกแบบมาเพื่อ",
              "DynamoDB โดยเฉพาะ",
              "cache ทั่วไป (Redis/Memcached)"
            ],
            [
              "การแก้ application",
              "ไม่ต้องแก้ logic (compatible API)",
              "ต้องเขียน cache logic เอง"
            ],
            [
              "เหมาะกับ",
              "cache individual objects / query-scan results",
              "store aggregation results / cross-table results"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "อ่าน DynamoDB ซ้ำ ๆ ตัวเดิม latency สูง อยากได้ microsecond โดยไม่แก้โค้ดมาก -> **DAX**. ต้องการเก็บผล aggregation/computation หรือ cache ที่ใช้ร่วมหลาย data source -> **ElastiCache**. ข้อสอบชอบให้เลือกระหว่างสองตัวนี้",
          "title": "Tips: DAX vs ElastiCache"
        }
      ]
    },
    {
      "id": "dynamodb-streams",
      "no": "11",
      "title": "DynamoDB Streams",
      "blocks": [
        {
          "type": "heading",
          "text": "DynamoDB Streams"
        },
        {
          "type": "paragraph",
          "text": "**DynamoDB Streams** คือบันทึกการเปลี่ยนแปลงของ item ใน table (create/update/delete) เรียงตามลำดับที่เกิดขึ้น. ใช้ทำงานต่อเมื่อข้อมูลเปลี่ยนแบบ real-time เช่น ส่ง email. ข้อมูลใน stream เก็บไว้ **24 ชั่วโมง**"
        },
        {
          "type": "paragraph",
          "text": "Streams ปกติไม่ได้ทำอะไรเอง ต้องมีตัวอ่าน เช่น Lambda (บริการรันโค้ดโดยไม่ต้องมี server) เพื่อให้เกิดงานต่อเมื่อข้อมูลเปลี่ยน"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ร่วมกับ **Lambda triggers** (Event Source Mapping) เพื่อประมวลผลเมื่อข้อมูลเปลี่ยน",
            "หรืออ่านผ่าน **Kinesis Client Library (KCL)** applications",
            "Use cases: ส่ง notification, สร้าง analytics, replicate ข้าม region, อัปเดต ElasticSearch/OpenSearch, derived tables"
          ]
        },
        {
          "type": "heading",
          "text": "StreamViewType (ข้อมูลที่ส่งใน stream)"
        },
        {
          "type": "paragraph",
          "text": "StreamViewType คือตัวเลือกตอนเปิด Streams ว่าจะให้แต่ละ record มีข้อมูลของ item มากน้อยแค่ไหน (image = สำเนา item ทั้งตัว)"
        },
        {
          "type": "bulletList",
          "items": [
            "**KEYS_ONLY**: เฉพาะ key attributes ของ item ที่เปลี่ยน",
            "**NEW_IMAGE**: item ทั้งตัวหลังการเปลี่ยนแปลง",
            "**OLD_IMAGE**: item ทั้งตัวก่อนการเปลี่ยนแปลง",
            "**NEW_AND_OLD_IMAGES**: ทั้งก่อนและหลัง"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "โจทย์ต้องการ **trigger Lambda เมื่อมีข้อมูลใหม่/เปลี่ยน** ใน DynamoDB (เช่น ส่ง welcome email เมื่อมี user ใหม่) -> เปิด **DynamoDB Streams** แล้วต่อ **Lambda trigger** ผ่าน Event Source Mapping. ต้องเปิด Streams ก่อน เพราะ Lambda อ่าน records ได้ตั้งแต่ตอนนั้นเป็นต้นไป (records ก่อนหน้าจะไม่เห็น)",
          "title": "Tips: Streams + Lambda"
        },
        {
          "type": "heading",
          "text": "รายละเอียดเพิ่มเติมของ Streams"
        },
        {
          "type": "paragraph",
          "text": "หัวข้อนี้อธิบายว่า Streams แบ่งข้อมูลอย่างไร Lambda ต้องมีสิทธิ์อะไร และเมื่อไหร่ควรย้ายไปใช้ Kinesis"
        },
        {
          "type": "bulletList",
          "items": [
            "**Shard**: Streams ถูกแบ่งเป็น shard (ช่องย่อยที่เก็บ record, จัดการอัตโนมัติ) ต่างจาก Kinesis Data Streams ที่ตั้ง shard เอง",
            "Records ที่ **ไม่ถูกเก็บย้อนหลัง** — จะเห็นเฉพาะการเปลี่ยนแปลงหลังเปิด Streams",
            "Lambda ต้องมี IAM permission อ่าน stream: `dynamodb:GetRecords`, `GetShardIterator`, `DescribeStream`, `ListStreams`",
            "Lambda อ่านผ่าน **Event Source Mapping** ซึ่ง **poll stream เอง** แล้วเรียก function แบบ **synchronous** พร้อม batch ของ records",
            "ถ้าต้องเก็บนานกว่า 24 ชม. หรือมีผู้อ่านจำนวนมาก ให้ใช้ **Kinesis Data Streams for DynamoDB** (ปลายทางต่อไปยัง **Amazon Data Firehose** เพื่อส่งเข้า S3 หรือ Redshift ได้ — Firehose ชื่อเดิม Kinesis Data Firehose)"
          ]
        }
      ]
    },
    {
      "id": "dynamodb-ttl",
      "no": "12",
      "title": "Time To Live (TTL)",
      "blocks": [
        {
          "type": "heading",
          "text": "Time To Live (TTL)"
        },
        {
          "type": "paragraph",
          "text": "**TTL (Time To Live)** ใช้ล้างข้อมูลหมดอายุ เช่น session โดยไม่ต้องเขียนโค้ดลบเอง และไม่เสียค่า write"
        },
        {
          "type": "bulletList",
          "items": [
            "**TTL** ลบ item โดยอัตโนมัติหลังจากเวลาที่กำหนด (expiry timestamp = เวลาหมดอายุ ใน Unix epoch seconds = จำนวนวินาทีนับจาก 1 ม.ค. 1970)",
            "การลบเกิดขึ้นภายในประมาณ **48 ชั่วโมง** หลังหมดอายุ (ไม่ใช่ทันที)",
            "TTL **ไม่ใช้ WCU** (ไม่มีค่าใช้จ่าย capacity ในการลบ)",
            "Item ที่ถูก TTL ลบ จะถูกลบจาก LSI/GSI ด้วย และส่ง event เข้า DynamoDB Streams (REMOVE)",
            "Use case: reduce stored data, session data, regulatory/compliance, expire ข้อมูลเก่า"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "TTL ลบ item ภายใน **48 ชม.** หลังหมดอายุ ไม่ใช่ทันที! application อาจยังเห็น expired item อยู่ ถ้าต้องการให้ query ไม่เห็น expired item ควรใช้ **FilterExpression** กรอง item ที่หมดอายุออกฝั่ง app เอง",
          "title": "กับดักข้อสอบ: TTL ไม่ลบทันที"
        },
        {
          "type": "heading",
          "text": "วิธีเปิด TTL และพฤติกรรมของ item ที่หมดอายุ"
        },
        {
          "type": "paragraph",
          "text": "TTL ต้องระบุ attribute ที่เก็บเวลาหมดอายุ และ item ที่หมดอายุยังมีสถานะพิเศษจนกว่าจะถูกลบจริง"
        },
        {
          "type": "bulletList",
          "items": [
            "เปิด TTL ที่ **attribute ชื่อที่เรากำหนด** ซึ่งต้องเป็นชนิด **Number** (Unix epoch seconds)",
            "Item ที่ **หมดอายุแล้วแต่ยังไม่ถูกลบ** ยังอ่าน/เขียนได้ปกติ | ถ้ามี **Streams** เปิดอยู่ record ที่ถูก TTL ลบจะมี `userIdentity.principalId = dynamodb.amazonaws.com`",
            "ใช้ **PITR/backup** ก็ได้เพื่อกู้ item ที่ถูก TTL ลบ"
          ]
        }
      ]
    },
    {
      "id": "dynamodb-cli",
      "no": "13",
      "title": "CLI: Pagination & Options",
      "blocks": [
        {
          "type": "paragraph",
          "text": "คำสั่ง `aws dynamodb` (เช่น `scan`, `query`) รองรับ option ที่ควบคุมปริมาณข้อมูลและการแบ่งหน้า"
        },
        {
          "type": "bulletList",
          "items": [
            "**`--projection-expression`**: เลือกเฉพาะ attribute ที่ต้องการให้คืนกลับ",
            "**`--filter-expression`**: กรองผลลัพธ์ฝั่ง server หลังอ่านแล้ว (ไม่ประหยัด RCU)",
            "**`--page-size`**: จำนวน item ต่อ **API call** (การเรียก API 1 ครั้ง) (default 1000) — ใช้ลด timeout เมื่อ table ใหญ่ CLI ยังดึงครบทุกหน้าให้",
            "**`--max-items`**: จำนวน item สูงสุดที่ **CLI คืนทั้งหมด** — ถ้ามีเหลือ จะคืน **`NextToken`** (ตัวชี้ตำแหน่งสำหรับอ่านหน้าถัดไป)",
            "**`--starting-token`**: ใส่ `NextToken` จากครั้งก่อนเพื่ออ่านต่อ",
            "ต่างจาก API ดิบที่ใช้ `Limit` + `LastEvaluatedKey` / `ExclusiveStartKey`"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "`--max-items`/`--starting-token`/`NextToken` เป็น **ของ AWS CLI** ส่วน `Limit`/`LastEvaluatedKey`/`ExclusiveStartKey` เป็น **ของ DynamoDB API/SDK**",
          "title": "Tips: CLI vs API pagination"
        }
      ]
    },
    {
      "id": "transactions",
      "no": "14",
      "title": "DynamoDB Transactions",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**DynamoDB Transactions** ให้ความสามารถ **ACID** (Atomicity, Consistency, Isolation, Durability) ข้ามหลาย items และหลาย tables แบบ all-or-nothing — ทุก operation สำเร็จทั้งหมด หรือ fail ทั้งหมด"
        },
        {
          "type": "paragraph",
          "text": "Transaction มีสองโหมด และใช้ capacity มากกว่า operation ปกติ จึงต้องจำตัวคูณนี้ไว้คำนวณ"
        },
        {
          "type": "bulletList",
          "items": [
            "มี 2 modes: **Read Transactions** (TransactGetItems) และ **Write Transactions** (TransactWriteItems)",
            "เป็น **strongly consistent** reads สำหรับ transactional reads",
            "**ใช้ capacity 2 เท่า**: transactional write ใช้ **2 WCU** ต่อ item (1 KB), transactional read ใช้ **2 RCU** ต่อ item (4 KB) เพราะต้อง prepare + commit (เตรียมการก่อน แล้วค่อยยืนยันผลจริง)",
            "รองรับสูงสุด **100 items** หรือ **4 MB** ของข้อมูลต่อ transaction",
            "Use cases: financial transactions, ระบบจองที่ต้อง consistency, multiplayer games"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "Transaction ใช้ capacity **2 เท่า** ของ operation ปกติ! ข้อสอบชอบให้คำนวณ capacity ของ transactional writes/reads — อย่าลืมคูณ 2. เช่น transactional write 10 items/วินาที ขนาด 1 KB = 10 x 2 = **20 WCU**",
          "title": "กับดักข้อสอบ: capacity ของ transaction"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "โจทย์เน้นคำว่า **all-or-nothing**, **ACID**, หรือ **ต้อง update หลาย table พร้อมกันให้ consistent** (เช่น โอนเงินระหว่างบัญชี) -> ตอบ **DynamoDB Transactions**",
          "title": "Tips: เมื่อไหร่ใช้ transaction"
        }
      ]
    },
    {
      "id": "session-state",
      "no": "15",
      "title": "Session State Cache & Storage Comparison",
      "blocks": [
        {
          "type": "paragraph",
          "text": "การเก็บ **session state** ของ web app (เช่น login session, shopping cart) ที่ใช้ร่วมกันหลาย server"
        },
        {
          "type": "paragraph",
          "text": "เปรียบเทียบที่เก็บ session ตัวเลือกต่างๆ ว่าตัวไหนแชร์ข้าม server ได้ และตัวไหนเหมาะกับเงื่อนไขใด"
        },
        {
          "type": "bulletList",
          "items": [
            "**DynamoDB**: serverless, TTL ลบอัตโนมัติ, ทนทาน (เหมาะ session ที่ต้องอยู่รอด)  |  **ElastiCache**: เร็วที่สุด แต่เป็น in-memory (ต้องจัดการ cluster)",
            "**EBS/Instance Store**: ผูกกับ instance เดียว จึงไม่เหมาะกับ session ที่ต้องแชร์  |  **EFS**: แชร์ได้แต่ช้ากว่า  |  **S3**: ช้า ไม่เหมาะกับ session ที่เปลี่ยนบ่อย"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ต้องการ session ที่ **serverless + durable + หมดอายุอัตโนมัติ** -> **DynamoDB + TTL**; ต้องการ **เร็วสุด** -> **ElastiCache**",
          "title": "Tips: Session state"
        }
      ]
    },
    {
      "id": "partitioning-strategies",
      "no": "16",
      "title": "Partitioning Strategies, Hot Keys & Throttling",
      "blocks": [
        {
          "type": "paragraph",
          "text": "DynamoDB กระจายข้อมูลไปหลาย **partition** ตาม hash ของ partition key — การออกแบบ key ที่ **high cardinality** และกระจายสม่ำเสมอคือหัวใจ"
        },
        {
          "type": "heading",
          "text": "Throttling & ProvisionedThroughputExceededException"
        },
        {
          "type": "paragraph",
          "text": "ถ้า exceed provisioned RCU/WCU จะได้ **ProvisionedThroughputExceededException** สาเหตุที่พบบ่อย: **hot keys** (partition key ถูกอ่านบ่อยเกินไป), **hot partitions**, หรือ item ใหญ่เกินไป"
        },
        {
          "type": "heading",
          "text": "วิธีแก้ Throttling"
        },
        {
          "type": "paragraph",
          "text": "แนวทางแก้มีทั้งฝั่งโค้ด (retry) ฝั่งการออกแบบ key และฝั่ง capacity ดังนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "**Exponential Backoff** (ลองใหม่โดยรอนานขึ้นเรื่อยๆ ทุกครั้ง) เมื่อเจอ exception (SDK ทำ retry แบบ exponential backoff ให้อัตโนมัติ)",
            "ออกแบบ **partition key ให้กระจายดี** (high cardinality) เพื่อเลี่ยง hot partition",
            "ถ้า RCU เป็นปัญหาเพราะอ่าน item เดิมซ้ำ ๆ -> ใช้ **DAX**",
            "เปิด **DynamoDB Auto Scaling** หรือเปลี่ยนเป็น **On-Demand mode**"
          ]
        },
        {
          "type": "heading",
          "text": "Write Sharding"
        },
        {
          "type": "paragraph",
          "text": "Write sharding คือเทคนิคเพิ่มส่วนต่อท้ายให้ partition key เพื่อกระจายการเขียนที่กระจุกอยู่ที่ key เดียว"
        },
        {
          "type": "bulletList",
          "items": [
            "ปัญหา: partition key ที่มีค่าซ้ำมาก (เช่น วันที่วันนี้) ทำให้ **hot partition / throttling**",
            "แก้ด้วย **เพิ่ม suffix ให้ partition key** เช่น `2014-07-09.1` ถึง `2014-07-09.200` เพื่อกระจายการเขียนไปหลาย partition",
            "**Random suffix**: กระจายดีที่สุด แต่ **อ่าน item เฉพาะตัวยาก** เพราะไม่รู้ suffix  |  **Calculated suffix**: คำนวณ suffix จากข้อมูลที่ใช้ query ทำให้ **อ่านกลับได้ง่าย**"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ProvisionedThroughputExceededException -> ใช้ **exponential backoff** (SDK ทำให้) + แก้ design. ConditionalCheckFailedException -> conditional write ไม่ผ่าน (ปกติในกรณี optimistic locking). สองตัวนี้เป็น error ที่ข้อสอบชอบถาม",
          "title": "Tips: API errors"
        }
      ]
    },
    {
      "id": "s3-patterns",
      "no": "17",
      "title": "Patterns with S3 (Large Objects)",
      "blocks": [
        {
          "type": "heading",
          "text": "Large Items Pattern (เก็บข้อมูลใหญ่)"
        },
        {
          "type": "paragraph",
          "text": "เนื่องจาก item สูงสุด **400 KB** ถ้าต้องเก็บข้อมูลใหญ่กว่านี้ (เช่น รูปภาพ, ไฟล์, blob) ให้ใช้ pattern: เก็บ object จริงใน **Amazon S3** แล้วเก็บเฉพาะ **metadata + reference (S3 object key/URL)** ใน DynamoDB"
        },
        {
          "type": "paragraph",
          "text": "S3 (บริการเก็บไฟล์/object) รับไฟล์ใหญ่ได้ ส่วน DynamoDB เก็บเฉพาะข้อมูลอธิบายไฟล์และตัวชี้ไปหาไฟล์"
        },
        {
          "type": "bulletList",
          "items": [
            "เก็บไฟล์ใหญ่ใน **S3**, เก็บ pointer/metadata ใน DynamoDB",
            "สำหรับ attribute ขนาดใหญ่ที่อยากเก็บใน DynamoDB เอง อาจ **compress** ข้อมูล (GZIP) ก่อนเก็บเป็น Binary",
            "Pattern นี้ช่วยลดขนาด item, ลด RCU/WCU, และหลบ 400 KB limit"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "โจทย์ถามว่าจะเก็บรูป/ไฟล์ใหญ่กว่า 400 KB อย่างไร -> **เก็บไฟล์ใน S3 แล้วเก็บ S3 reference/metadata ใน DynamoDB**. อย่าตอบว่าเก็บ binary ลง DynamoDB ตรง ๆ หรือ split หลาย item (เป็นทางเลือกที่ผิดในข้อสอบ)",
          "title": "กับดักข้อสอบ: เก็บไฟล์ใหญ่"
        },
        {
          "type": "heading",
          "text": "ทางเลือกเสริม: ให้ S3 แจ้ง Lambda เมื่อมีไฟล์ใหม่"
        },
        {
          "type": "bulletList",
          "items": [
            "อีกทางหนึ่ง: ตั้ง **S3 Event Notification** -> Lambda เพื่ออัปเดต metadata ใน DynamoDB เมื่ออัปโหลดไฟล์ | และใช้ **DynamoDB เป็น index/metadata store** สำหรับค้นหาวัตถุใน S3"
          ]
        }
      ]
    },
    {
      "id": "dynamodb-operations",
      "no": "18",
      "title": "Operations: Backup, Export/Import & Cleanup",
      "blocks": [
        {
          "type": "heading",
          "text": "Backup & Restore"
        },
        {
          "type": "paragraph",
          "text": "DynamoDB มี backup 2 แบบ คือ สั่งทำเองเมื่อต้องการ (on-demand) และกู้ย้อนเวลาต่อเนื่อง (PITR)"
        },
        {
          "type": "bulletList",
          "items": [
            "**On-demand backup**: เก็บตามต้องการ ไม่กระทบ performance  |  **PITR (Point-in-Time Recovery)**: กู้คืนได้ถึง **35 วัน** ระดับวินาที ตั้งช่วงได้ 1–35 วัน (restore ได้ข้าม Region)",
            "restore สร้าง **table ใหม่** เสมอ  |  คัดลอก table: ใช้ **backup/restore** (ปัจจุบัน) หรือ export ไป S3"
          ]
        },
        {
          "type": "heading",
          "text": "Export to / Import from Amazon S3"
        },
        {
          "type": "paragraph",
          "text": "Export/Import ใช้ย้ายข้อมูลทั้ง table ระหว่าง DynamoDB กับ S3 โดยไม่กินความสามารถอ่าน/เขียนของ table"
        },
        {
          "type": "bulletList",
          "items": [
            "**Export to S3**: ส่งข้อมูล table ไป S3 (รูปแบบ **DynamoDB JSON** หรือ **Amazon Ion**) ต้องเปิด **PITR** ไว้ และ **ไม่ใช้ RCU** ของ table (ไม่กระทบ performance)",
            "**Import from S3**: นำข้อมูล **CSV / DynamoDB JSON / Ion** (บีบอัด GZIP หรือ ZSTD ได้) จาก S3 เข้า **table ใหม่** เท่านั้น (ยังไม่รองรับ import เข้า table เดิม) และ **ไม่ใช้ WCU** — ใช้ได้กับ GSI แต่ไม่รองรับ LSI",
            "การทำงานทั้งสองถูกบันทึกใน **CloudTrail**"
          ]
        },
        {
          "type": "heading",
          "text": "Table Cleanup & Copy"
        },
        {
          "type": "paragraph",
          "text": "เมื่อต้องล้างหรือคัดลอก table ทั้งก้อน มีวิธีที่เร็วและถูกกว่าการลบทีละ item"
        },
        {
          "type": "bulletList",
          "items": [
            "**ล้างทั้ง table**: **DeleteTable แล้วสร้างใหม่** (เร็วและถูกกว่า Scan + DeleteItem ทีละ item มาก)",
            "**คัดลอก table**: backup/restore, export/import ผ่าน S3",
            "**DynamoDB Streams -> Kinesis Data Streams** ส่งต่อได้ | **TTL attribute** ต้องเป็น Number"
          ]
        },
        {
          "type": "heading",
          "text": "Global Tables (multi-Region, multi-active)"
        },
        {
          "type": "paragraph",
          "text": "Global Table คือ table เดียวที่มีสำเนา (replica) อยู่หลาย Region และ sync กันเอง ใช้ทำ DR (Disaster Recovery = แผนกู้ระบบ) และลด latency ให้ผู้ใช้ทั่วโลก"
        },
        {
          "type": "bulletList",
          "items": [
            "ทำ **replication ข้าม Region อัตโนมัติ** โดยไม่ต้องสร้างระบบ replicate เอง",
            "**replica ใดก็รับทั้ง read และ write ได้** (multi-active) ใช้ API เดิม ไม่ต้องแก้แอป",
            "เหมาะกับ high availability / disaster recovery และ latency ต่ำใกล้ผู้ใช้ทั่วโลก",
            "ถ้า Region หนึ่งมีปัญหา แอปย้าย traffic ไป replica ใน Region อื่นได้",
            "ถ้าแก้ item เดียวกันต่าง Region พร้อมกัน ใช้ **last writer wins** ตัดสิน",
            "consistency เริ่มต้นคือ **MREC (multi-Region eventual consistency)**",
            "มี **MRSC (multi-Region strong consistency)** ให้เลือกตอนสร้าง (เปลี่ยนทีหลังไม่ได้)",
            "**Transaction** การันตี ACID เฉพาะใน **Region ที่เขียนต้นทาง** ไม่ข้าม Region | CloudWatch metric ของ global table คือ **`ReplicationLatency`**"
          ]
        },
        {
          "type": "heading",
          "text": "DynamoDB Local (พัฒนาและทดสอบในเครื่อง)"
        },
        {
          "type": "paragraph",
          "text": "DynamoDB Local ให้นักพัฒนาลองเขียนโค้ดกับ DynamoDB บนเครื่องตัวเองโดยไม่ต้องใช้ AWS จริง ข้อควรรู้มีดังนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "**DynamoDB Local** คือ DynamoDB เวอร์ชันดาวน์โหลดที่รัน **ในเครื่อง** ไว้ **พัฒนา/ทดสอบเท่านั้น** ไม่ใช้บน production",
            "ดาวน์โหลดเป็น JAR (ต้องมี JRE), Apache Maven dependency หรือ Docker image",
            "ประหยัดค่า throughput, storage, data transfer และไม่ต้องต่ออินเทอร์เน็ต",
            "ใช้งานโดยชี้ endpoint ไปที่ **`http://localhost:8000`** (port default 8000, เปลี่ยนด้วย `-port`) เช่น `aws dynamodb list-tables --endpoint-url http://localhost:8000`",
            "AWS CLI ต้องใส่ `--endpoint-url` **ทุกคำสั่ง**",
            "ตอนขึ้น production แค่เอา local endpoint ออกจากโค้ด",
            "option ที่ควรรู้: **`-inMemory`** (เก็บใน memory ข้อมูลหายเมื่อหยุด), **`-sharedDb`** (ใช้ไฟล์ database ไฟล์เดียวร่วมกัน), **`-dbPath`**",
            "**ข้อต่างจาก web service**: ค่า provisioned throughput ถูก **ละเลย**, ไม่รองรับ **PITR**, ไม่รองรับ tagging, parallel `Scan` ไม่รองรับ, ไม่ throw `TransactionConflictException`",
            "ใช้คู่กับ **AWS SAM CLI** (เครื่องมือสร้าง/ทดสอบแอป serverless) ได้: `sam local invoke` รัน Lambda ใน Docker container ในเครื่อง",
            "option `--docker-network` ให้ container ของ Lambda ต่อเข้า Docker network เดียวกับ container ของ DynamoDB Local ได้",
            "`sam local generate-event dynamodb ...` สร้าง event จำลองของ DynamoDB Streams ไว้ทดสอบ Lambda"
          ]
        }
      ]
    },
    {
      "id": "dynamodb-security",
      "no": "19",
      "title": "Security & Other",
      "blocks": [
        {
          "type": "heading",
          "text": "Security"
        },
        {
          "type": "paragraph",
          "text": "ความปลอดภัยของ DynamoDB แบ่งเป็นการคุมสิทธิ์ระดับ item (fine-grained = ละเอียดถึงระดับ item) การเข้ารหัส และเส้นทางเครือข่าย"
        },
        {
          "type": "bulletList",
          "items": [
            "**IAM fine-grained access**: ใช้ condition **`dynamodb:LeadingKeys`** ให้ผู้ใช้เข้าถึงเฉพาะ item ที่ partition key ตรงกับตัวเอง",
            "ข้อควรจำ: ชื่อ key เป็นพหูพจน์ (`LeadingKeys`) และต้องใช้คู่กับ **`ForAllValues`** เช่น `ForAllValues:StringEquals`",
            "**Encryption at rest** ด้วย **KMS** (เปิดตลอด) และ **TLS** ระหว่างทาง  |  **VPC endpoint (gateway)** (ทางลัดส่วนตัวจาก VPC ไป DynamoDB) เพื่อเข้าถึงโดยไม่ออก internet"
          ]
        },
        {
          "type": "heading",
          "text": "Encryption, การยืนยันตัวตน และ audit"
        },
        {
          "type": "paragraph",
          "text": "ต่อจากภาพรวมด้านบน นี่คือรายละเอียดเรื่องชนิด key เข้ารหัส วิธียืนยันตัวตนของแอป และการบันทึก API call"
        },
        {
          "type": "bulletList",
          "items": [
            "**Encryption at rest** มี 3 แบบ: **AWS owned key** (default, ฟรี), **AWS managed key** (`aws/dynamodb`), **customer managed key** (KMS CMK) — เปิดตลอดเวลา ปิดไม่ได้",
            "**Authentication/authorization**: IAM — ใช้ **IAM role** กับ application (ไม่ฝัง access key) | **Web Identity Federation / Cognito** (ให้ผู้ใช้ล็อกอินผ่านผู้ให้บริการภายนอก/บริการ user ของ AWS แล้วได้สิทธิ์ชั่วคราว) ให้ mobile app เข้าถึงแบบจำกัดสิทธิ์ผ่าน `dynamodb:LeadingKeys`",
            "**CloudTrail** บันทึก API call ระดับ control plane และ data plane (ถ้าเปิด data events)"
          ]
        },
        {
          "type": "heading",
          "text": "Resource-based Policy และการแยกข้อมูลหลาย tenant"
        },
        {
          "type": "paragraph",
          "text": "นอกจาก IAM policy ที่แนบกับผู้ใช้แล้ว DynamoDB ยังรับ policy ที่แนบกับตัว resource เอง และใช้แยกข้อมูลของลูกค้าหลายรายใน table เดียวได้"
        },
        {
          "type": "bulletList",
          "items": [
            "**Resource-based policy** คือ policy ที่แนบกับ **table, index หรือ stream** โดยตรง (ต่างจาก IAM policy ที่แนบกับ user/role) บอกว่าใครทำ action อะไรกับ resource นั้นได้",
            "ช่วยให้ให้สิทธิ์ข้าม AWS account ง่ายขึ้น และขนาด policy สูงสุด **20 KB**",
            "ระบบมี **Block Public Access** ช่วยกันไม่ให้เผลอเปิด table เป็นสาธารณะ",
            "**ตัวอย่าง multi-tenant** (SaaS หลายลูกค้าใช้ table เดียว): ให้ partition key ขึ้นต้นด้วย tenant ID เช่น `tenantA#order1` แล้วใช้ `dynamodb:LeadingKeys` ใน IAM policy จำกัดว่าแต่ละ tenant เห็นเฉพาะ key ที่ขึ้นต้นด้วยของตัวเอง",
            "ระวัง: policy แบบ LeadingKeys ไม่ให้สิทธิ์ `Scan` เพราะ Scan คืนทุก item โดยไม่สนใจ key"
          ]
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "แอปพลิเคชันต้องการเก็บไฟล์รูปภาพขนาด 5 MB พร้อม metadata ของผู้ใช้ใน DynamoDB วิธีออกแบบที่ดีที่สุดคือข้อใด?",
      "options": [
        "เก็บรูปเป็น Binary attribute ใน DynamoDB item โดยตรง",
        "แบ่งรูปเป็นหลาย item แล้วเก็บแต่ละส่วนใน DynamoDB",
        "เก็บรูปใน S3 แล้วเก็บ S3 object reference/metadata ใน DynamoDB",
        "เปิด On-Demand mode เพื่อรองรับ item ขนาดใหญ่"
      ],
      "answerIndex": 2,
      "explanation": "DynamoDB item มีขนาดสูงสุด 400 KB จึงเก็บรูป 5 MB ตรง ๆ ไม่ได้ (ข้อ A ผิด) การแบ่งหลาย item ทำได้ยากและไม่ใช่ best practice (ข้อ B ผิด) capacity mode ไม่เกี่ยวกับ item size limit (ข้อ D ผิด) วิธีที่ถูกคือ Large Items Pattern: เก็บไฟล์ใน S3 และเก็บ reference/metadata ใน DynamoDB"
    },
    {
      "q": "Table ต้องการ Strongly Consistent Reads 10 ครั้งต่อวินาที โดย item แต่ละตัวมีขนาด 6 KB ต้อง provision RCU เท่าใด?",
      "options": [
        "10 RCU",
        "20 RCU",
        "15 RCU",
        "30 RCU"
      ],
      "answerIndex": 1,
      "explanation": "1 RCU = 1 strongly consistent read สำหรับ item สูงสุด 4 KB. item 6 KB ปัดขึ้นเป็น ceil(6/4) = 2 ดังนั้น 10 reads x 2 = 20 RCU. ถ้าเป็น eventually consistent จะใช้ครึ่งหนึ่งคือ 10 RCU"
    },
    {
      "q": "นักพัฒนาต้องการเพิ่มจำนวน view count ของหน้าเว็บแบบ atomic เมื่อมี request หลายตัวพร้อมกัน ควรใช้วิธีใด?",
      "options": [
        "อ่านค่าปัจจุบันด้วย GetItem แล้ว PutItem ค่าใหม่",
        "ใช้ UpdateItem พร้อม UpdateExpression แบบ ADD/increment (Atomic Counter)",
        "ใช้ DynamoDB Streams เพื่อบวกค่า",
        "ใช้ Scan แล้วนับจำนวน item"
      ],
      "answerIndex": 1,
      "explanation": "Atomic Counter ใช้ UpdateItem กับ UpdateExpression แบบ increment ทำงาน atomic ทนต่อ concurrent updates โดยไม่ต้องอ่านก่อน. การ Get แล้ว Put (ข้อ A) เกิด race condition/lost update ได้. Streams ไม่ได้ใช้บวกค่า (ข้อ C). Scan ไม่เกี่ยวกับการนับ counter (ข้อ D)"
    },
    {
      "q": "แอปมี traffic ที่ไม่สามารถคาดเดาได้และมี spike แบบสุ่ม ไม่ต้องการจัดการ capacity ควรเลือก capacity mode ใด?",
      "options": [
        "Provisioned mode พร้อมตั้ง RCU/WCU สูงสุด",
        "Provisioned mode พร้อม Auto Scaling",
        "Reserved Capacity",
        "On-Demand mode"
      ],
      "answerIndex": 3,
      "explanation": "On-Demand mode scale ขึ้นลงอัตโนมัติเต็มที่ตาม workload จ่ายตามที่ใช้จริง ไม่ต้องวางแผน capacity เหมาะกับ traffic ที่ unpredictable/spiky. Provisioned + Auto Scaling เหมาะกับ traffic ที่คาดการณ์ได้ (ข้อ B). Reserved Capacity เป็นเรื่อง billing ของ provisioned ไม่ใช่ mode"
    },
    {
      "q": "นักพัฒนาต้องการ query items โดยใช้ partition key เดิม แต่ต้องการ sort key ที่แตกต่างจาก base table และ table ยังไม่ได้สร้าง ควรใช้อะไร?",
      "options": [
        "Global Secondary Index (GSI)",
        "DynamoDB Streams",
        "Scan พร้อม FilterExpression",
        "Local Secondary Index (LSI)"
      ],
      "answerIndex": 3,
      "explanation": "LSI ใช้ partition key เดียวกับ base table แต่มี alternative sort key ได้ และต้องสร้างตอน create table เท่านั้น ซึ่งตรงกับโจทย์ที่ table ยังไม่ได้สร้าง. GSI ใช้ partition key ใหม่ (ข้อ A ไม่ตรงเงื่อนไข partition key เดิม). Streams และ Scan ไม่เกี่ยวกับ alternative sort key"
    },
    {
      "q": "เมื่อเขียนข้อมูลผ่าน GSI ถูก throttle แต่ WCU ของ main table ยังเหลือ จะเกิดอะไรขึ้น?",
      "options": [
        "เฉพาะ GSI ถูก throttle main table ไม่ได้รับผลกระทบ",
        "DynamoDB ย้าย write ไป LSI โดยอัตโนมัติ",
        "writes ไปยัง main table จะถูก throttle ตามไปด้วย",
        "ระบบเปลี่ยนไปใช้ On-Demand mode อัตโนมัติ"
      ],
      "answerIndex": 2,
      "explanation": "ถ้า writes บน GSI ถูก throttle main table ก็จะถูก throttle ตามไปด้วย แม้ WCU ของ main table จะเหลือ เพราะการเขียน item ต้อง propagate ไป GSI ด้วย จึงต้อง provision WCU ของ GSI ให้เพียงพอและเลือก partition key ของ GSI ให้ดี"
    },
    {
      "q": "ต้องการ trigger Lambda function ทุกครั้งที่มี item ใหม่ถูกเพิ่มเข้า DynamoDB table เพื่อส่ง welcome email ควรทำอย่างไร?",
      "options": [
        "ตั้ง CloudWatch alarm บน WCU แล้ว trigger Lambda",
        "ใช้ DAX เพื่อ cache item ใหม่",
        "เปิด DynamoDB Streams แล้วผูก Lambda trigger (Event Source Mapping)",
        "ใช้ Scan แบบ scheduled ทุกนาทีเพื่อหา item ใหม่"
      ],
      "answerIndex": 2,
      "explanation": "DynamoDB Streams จับ item-level changes (insert/update/delete) แล้วใช้ Lambda trigger ประมวลผลแบบ real-time เหมาะกับการส่ง welcome email เมื่อมี user ใหม่. CloudWatch alarm บน WCU (ข้อ A) ไม่ได้บอกว่ามี item ไหนใหม่. DAX เป็น cache (ข้อ C). Scheduled Scan สิ้นเปลืองและช้า (ข้อ D)"
    },
    {
      "q": "แอปอ่าน item เดิมซ้ำ ๆ จำนวนมาก (hot key) ทำให้ latency สูงและเปลือง RCU ต้องการลด latency เหลือ microseconds โดยแก้โค้ดน้อยที่สุด ควรใช้อะไร?",
      "options": [
        "Amazon ElastiCache for Redis",
        "เพิ่ม Strongly Consistent Reads",
        "สร้าง GSI เพิ่ม",
        "DynamoDB Accelerator (DAX)"
      ],
      "answerIndex": 3,
      "explanation": "DAX เป็น in-memory cache สำหรับ DynamoDB โดยเฉพาะ ลด latency เหลือ microseconds, แก้ปัญหา hot key ได้ดี และใช้ API ที่ compatible กับ DynamoDB จึงแก้โค้ดน้อยมาก. ElastiCache ต้องเขียน cache logic เอง (ข้อ A). Strongly consistent reads ยิ่งเปลือง RCU (ข้อ C). GSI ไม่ใช่ cache (ข้อ D)"
    },
    {
      "q": "ระบบโอนเงินต้องการให้การหักเงินจากบัญชี A และเพิ่มเงินให้บัญชี B สำเร็จพร้อมกันทั้งคู่ หรือ fail ทั้งคู่ ควรใช้คุณสมบัติใดของ DynamoDB?",
      "options": [
        "Conditional Writes แบบแยกแต่ละ item",
        "DynamoDB Transactions (TransactWriteItems)",
        "Atomic Counters",
        "BatchWriteItem"
      ],
      "answerIndex": 1,
      "explanation": "DynamoDB Transactions ให้ ACID แบบ all-or-nothing ข้ามหลาย items/tables ตรงกับ use case โอนเงินที่ต้องสำเร็จทั้งคู่หรือ fail ทั้งคู่. BatchWriteItem ไม่ใช่ atomic transaction — แต่ละ write อาจสำเร็จหรือ fail แยกกัน (ข้อ D ผิด). Conditional writes แยก item ไม่รับประกัน all-or-nothing (ข้อ A)"
    },
    {
      "q": "Transactional write 5 items ต่อวินาที โดยแต่ละ item ขนาด 1 KB ต้องใช้ WCU เท่าใด?",
      "options": [
        "10 WCU",
        "5 WCU",
        "15 WCU",
        "20 WCU"
      ],
      "answerIndex": 0,
      "explanation": "Transactional write ใช้ capacity 2 เท่าของ write ปกติ. ปกติ 1 WCU = 1 write 1 KB ดังนั้น 5 writes = 5 WCU แต่ transaction คูณ 2 = 10 WCU"
    },
    {
      "q": "นักพัฒนาพบว่า query ทำงานช้าและเปลือง RCU มากเพราะอ่านข้อมูลทั้ง table แล้วค่อยกรอง สาเหตุและวิธีแก้ที่ดีที่สุดคือ?",
      "options": [
        "ใช้ Scan อยู่ ควรเพิ่ม RCU ให้สูงขึ้นเป็นทางแก้หลัก",
        "ใช้ Query อยู่ ควรเพิ่ม FilterExpression",
        "ใช้ Scan อยู่ ควรเปลี่ยนเป็น Query หรือออกแบบ index (GSI/LSI) ให้ query ตรง key",
        "ใช้ Query อยู่ ควรเปิด Strongly Consistent Reads"
      ],
      "answerIndex": 2,
      "explanation": "อาการอ่านทั้ง table แล้วค่อยกรองคือลักษณะของ Scan ซึ่งไม่มีประสิทธิภาพ. วิธีแก้ที่ดีคือเปลี่ยนไปใช้ Query (อ่านเฉพาะ partition ที่ต้องการ) หรือสร้าง GSI/LSI ให้ query ได้ตาม attribute ที่ต้องการ. การเพิ่ม RCU เป็นการแก้ปลายเหตุและเปลืองเงิน (ข้อ A)"
    },
    {
      "q": "ต้องการให้ session data ถูกลบอัตโนมัติเมื่อหมดอายุโดยไม่ต้องเขียน job ลบเอง และไม่ต้องการเสีย WCU ควรใช้อะไร?",
      "options": [
        "Time To Live (TTL)",
        "DynamoDB Streams + Lambda ลบ item",
        "Scheduled Scan แล้ว DeleteItem",
        "Conditional Delete"
      ],
      "answerIndex": 0,
      "explanation": "TTL ลบ item อัตโนมัติตาม expiry timestamp โดยไม่ใช้ WCU เหมาะกับ session data/expire ข้อมูลเก่า. Streams+Lambda หรือ Scan+Delete ต้องเขียน logic เองและเสีย capacity (ข้อ A, C). Conditional Delete ยังต้องสั่งลบเอง (ข้อ D)"
    },
    {
      "q": "เกี่ยวกับ TTL ใน DynamoDB ข้อใดถูกต้องที่สุด?",
      "options": [
        "Item ถูกลบทันทีที่หมดอายุ",
        "Item ถูกลบภายในประมาณ 48 ชั่วโมงหลังหมดอายุ และ application อาจยังเห็น item ที่หมดอายุได้",
        "TTL ใช้ WCU ในการลบ item",
        "TTL ทำงานได้เฉพาะกับ table ที่เป็น On-Demand mode"
      ],
      "answerIndex": 1,
      "explanation": "TTL ลบ item ภายในประมาณ 48 ชั่วโมงหลังหมดอายุ ไม่ใช่ทันที ดังนั้น app อาจยังเห็น expired item อยู่ ควรใช้ FilterExpression กรองออกฝั่ง app. TTL ไม่ใช้ WCU (ข้อ C ผิด) และทำงานได้ทั้งสอง capacity mode (ข้อ D ผิด)"
    },
    {
      "q": "นักพัฒนาต้องการป้องกันไม่ให้สอง process update item เดียวกันทับกันจนเกิด lost update ควรใช้เทคนิคใด?",
      "options": [
        "Optimistic Locking ด้วย version attribute + ConditionExpression",
        "Atomic Counter",
        "DAX caching",
        "Parallel Scan"
      ],
      "answerIndex": 0,
      "explanation": "Optimistic Locking ใช้ version number attribute ร่วมกับ ConditionExpression เพื่อตรวจว่า item ไม่ถูกแก้โดยคนอื่นก่อน update/delete ป้องกัน lost update. Atomic Counter เหมาะกับ increment ตัวเลข ไม่ใช่ป้องกัน concurrent overwrite ทั่วไป (ข้อ A). DAX และ Parallel Scan ไม่เกี่ยวกับ concurrency control"
    },
    {
      "q": "เมื่อ application เจอ ProvisionedThroughputExceededException ควรทำอย่างไรเป็นแนวทางที่ AWS แนะนำ?",
      "options": [
        "หยุด application ทันทีและแจ้ง admin",
        "Retry ด้วย exponential backoff (SDK ทำให้) และปรับปรุง partition key/capacity design",
        "เปลี่ยนทุก read เป็น strongly consistent",
        "ลบ GSI ทั้งหมดออกจาก table"
      ],
      "answerIndex": 1,
      "explanation": "เมื่อเกิน provisioned throughput ควร retry ด้วย exponential backoff (AWS SDK จัดการ retry นี้ให้อัตโนมัติ) และแก้ที่ root cause เช่น ออกแบบ partition key ให้กระจาย, เปิด auto scaling หรือใช้ DAX/On-Demand. การเปลี่ยนเป็น strongly consistent ยิ่งใช้ RCU มากขึ้น (ข้อ C)"
    },
    {
      "q": "ต้องการเลือกเฉพาะบาง attribute ที่จะส่งกลับมาในผลลัพธ์ Query เพื่อลดข้อมูลที่ส่ง ควรใช้ parameter ใด?",
      "options": [
        "ProjectionExpression",
        "FilterExpression",
        "ConditionExpression",
        "KeyConditionExpression"
      ],
      "answerIndex": 0,
      "explanation": "ProjectionExpression ระบุ attribute ที่จะ return กลับมา (เหมือน SELECT columns). FilterExpression ใช้กรอง item หลังอ่าน (ไม่ลด RCU). KeyConditionExpression ใช้ระบุ key ในการ query. ConditionExpression ใช้กับ conditional writes"
    },
    {
      "q": "ข้อใดอธิบาย Eventually Consistent Read ใน DynamoDB ได้ถูกต้อง?",
      "options": [
        "อ่านได้ข้อมูลล่าสุดเสมอ และใช้ RCU มากกว่า strongly consistent 2 เท่า",
        "อาจอ่านข้อมูลเก่า (stale) ได้หากอ่านทันทีหลัง write แต่ใช้ RCU เพียงครึ่งหนึ่งของ strongly consistent",
        "ใช้กับ GSI ไม่ได้",
        "เป็นค่า default เฉพาะใน On-Demand mode เท่านั้น"
      ],
      "answerIndex": 1,
      "explanation": "Eventually Consistent Read (ค่า default ของ read) อาจได้ข้อมูลเก่าได้หากอ่านทันทีหลัง write เพราะ replication ยังไม่เสร็จ แต่ 1 RCU อ่านได้ 2 eventually consistent reads (ครึ่งหนึ่งของ strongly). GSI รองรับ eventually consistent เท่านั้น (ข้อ C ผิด)"
    },
    {
      "q": "ขนาดสูงสุดของ item เดียวใน DynamoDB คือเท่าใด?",
      "options": [
        "64 KB",
        "256 KB",
        "1 MB",
        "400 KB"
      ],
      "answerIndex": 3,
      "explanation": "ขนาด item สูงสุดใน DynamoDB คือ 400 KB รวมทั้ง attribute names และ values. ส่วน 1 MB คือขนาดสูงสุดของผลลัพธ์ Query/Scan ต่อครั้ง ไม่ใช่ขนาด item"
    },
    {
      "q": "นักพัฒนาต้องการ query DynamoDB ด้วย syntax คล้าย SQL (SELECT/INSERT/UPDATE/DELETE) ควรใช้อะไร?",
      "options": [
        "Amazon Athena",
        "JDBC driver",
        "PartiQL",
        "DynamoDB Streams"
      ],
      "answerIndex": 2,
      "explanation": "PartiQL เป็น SQL-compatible query language สำหรับ DynamoDB รองรับ SELECT/INSERT/UPDATE/DELETE ผ่าน console/CLI/API. Athena ใช้ query S3 (ข้อ B). Streams ใช้จับ change events (ข้อ D)"
    },
    {
      "q": "Provisioned table ต้องเขียน 8 items ต่อวินาที โดยแต่ละ item ขนาด 3.5 KB ต้อง provision WCU เท่าใด?",
      "options": [
        "8 WCU",
        "16 WCU",
        "28 WCU",
        "32 WCU"
      ],
      "answerIndex": 3,
      "explanation": "1 WCU = 1 write 1 KB, item ปัดเศษขึ้นเป็น 1 KB. item 3.5 KB ปัดเป็น ceil(3.5/1) = 4. ดังนั้น 8 writes x 4 = 32 WCU"
    },
    {
      "q": "ข้อใดคือความแตกต่างหลักระหว่าง DAX และ ElastiCache เมื่อใช้กับ DynamoDB?",
      "options": [
        "DAX ต้องเขียน cache logic เองมากกว่า ElastiCache",
        "ElastiCache มี latency microseconds ส่วน DAX มี latency milliseconds",
        "DAX ใช้ได้กับ RDS เท่านั้น",
        "DAX ออกแบบมาสำหรับ DynamoDB โดยเฉพาะและใช้ API compatible ไม่ต้องแก้ logic ส่วน ElastiCache ต้องเขียน cache logic เอง"
      ],
      "answerIndex": 3,
      "explanation": "DAX ออกแบบมาเฉพาะ DynamoDB ใช้ API ที่ compatible จึงไม่ต้องแก้ application logic มาก เหมาะกับ cache individual objects/query results. ElastiCache เป็น general cache ต้องเขียน logic เอง เหมาะกับเก็บ aggregation/cross-source results. DAX ให้ latency microseconds (ข้อ C สลับผิด)"
    },
    {
      "q": "DynamoDB Streams เก็บข้อมูล records ไว้นานเท่าใด และ StreamViewType ใดที่ให้ทั้งภาพก่อนและหลังการเปลี่ยนแปลง?",
      "options": [
        "7 วัน และ NEW_IMAGE",
        "24 ชั่วโมง และ NEW_AND_OLD_IMAGES",
        "48 ชั่วโมง และ KEYS_ONLY",
        "1 ชั่วโมง และ OLD_IMAGE"
      ],
      "answerIndex": 1,
      "explanation": "DynamoDB Streams เก็บ records ไว้ 24 ชั่วโมง. StreamViewType ที่ให้ทั้งก่อนและหลังคือ NEW_AND_OLD_IMAGES. NEW_IMAGE ให้เฉพาะหลัง, OLD_IMAGE ให้เฉพาะก่อน, KEYS_ONLY ให้เฉพาะ key"
    },
    {
      "q": "เมื่อต้องการ migrate จาก provisioned mode ไป on-demand mode ข้อจำกัดที่ต้องทราบคือข้อใด?",
      "options": [
        "ต้องสร้าง table ใหม่และ migrate ข้อมูลด้วยตนเอง",
        "เปลี่ยนได้เฉพาะตอนสร้าง table เท่านั้น",
        "สามารถสลับ capacity mode ได้ แต่จำกัดที่ทุก ๆ 24 ชั่วโมง",
        "ต้องลบ GSI ทั้งหมดก่อนถึงจะเปลี่ยน mode ได้"
      ],
      "answerIndex": 2,
      "explanation": "DynamoDB อนุญาตให้สลับระหว่าง provisioned และ on-demand mode ได้ แต่จำกัดความถี่ที่ทุก ๆ 24 ชั่วโมง โดยไม่ต้องสร้าง table ใหม่หรือลบ GSI"
    },
    {
      "q": "ตาราง DynamoDB ใช้วันที่ปัจจุบันเป็น partition key และเกิด throttling จาก hot partition ควรแก้อย่างไร?",
      "options": [
        "เพิ่ม RCU อย่างเดียว",
        "เปลี่ยนเป็น Scan",
        "เปิด DAX",
        "เพิ่ม suffix สุ่มให้ partition key (write sharding)"
      ],
      "answerIndex": 3,
      "explanation": "**Write sharding** เพิ่ม suffix (เช่น 1–200) เพื่อกระจายการเขียนไปหลาย partition ส่วนการเพิ่ม capacity รวมไม่ช่วยถ้าเขียนกระจุกที่ partition เดียว และ DAX ช่วยเฉพาะการอ่าน"
    },
    {
      "q": "ต้องการลบ item ทั้งหมดใน DynamoDB table ให้เร็วและประหยัดที่สุด ควรทำอย่างไร?",
      "options": [
        "DeleteTable แล้วสร้างใหม่",
        "Scan แล้ว DeleteItem ทีละ item",
        "BatchWriteItem ทุก item",
        "ตั้ง TTL ทุก item เป็นเวลาปัจจุบัน"
      ],
      "answerIndex": 0,
      "explanation": "การ **Scan + DeleteItem** ใช้ RCU/WCU มากและช้า ส่วน **DeleteTable แล้วสร้างใหม่** เร็วและถูกที่สุด (ถ้าไม่ต้องการเก็บ schema/config ให้ทำสำเนาไว้)"
    },
    {
      "q": "แอปต้องการเก็บ session state ที่ต้องอยู่รอดแม้ instance ล้ม และลบอัตโนมัติเมื่อหมดอายุ ควรเลือกอะไรที่ serverless ที่สุด?",
      "options": [
        "DynamoDB พร้อม TTL",
        "EBS volume ที่ติดกับ EC2",
        "Instance Store",
        "EC2 memory ใน instance"
      ],
      "answerIndex": 0,
      "explanation": "**DynamoDB + TTL** ทนทาน ไม่ผูก instance และลบ item หมดอายุอัตโนมัติ ส่ง EBS/Instance Store ผูกกับ instance เดียว"
    },
    {
      "q": "ต้องการนำข้อมูล CSV ใน S3 เข้า DynamoDB โดยไม่ใช้ WCU ของ table ข้อใดถูกต้อง?",
      "options": [
        "ใช้ DynamoDB Import from S3 ซึ่งสร้าง table ใหม่",
        "ใช้ Import from S3 เข้า table เดิมที่มี LSI",
        "ใช้ BatchWriteItem ซึ่งไม่ใช้ WCU",
        "ใช้ DynamoDB Streams อ่านจาก S3"
      ],
      "answerIndex": 0,
      "explanation": "Import from S3 รองรับ CSV/DynamoDB JSON/Ion, สร้าง table ใหม่เสมอ (ไม่รองรับ table เดิม) และไม่ใช้ WCU. BatchWriteItem ใช้ WCU (ข้อ C ผิด)"
    },
    {
      "q": "ต้อง export ข้อมูลทั้ง table ไป S3 โดยไม่กระทบ RCU ของ table ต้องเปิดคุณสมบัติใดก่อน?",
      "options": [
        "DynamoDB Streams",
        "Point-in-Time Recovery (PITR)",
        "Global Tables",
        "DAX"
      ],
      "answerIndex": 1,
      "explanation": "Export to S3 ต้องเปิด PITR และไม่ใช้ RCU ของ table"
    },
    {
      "q": "ใน AWS CLI ต้องการจำกัดจำนวน item ที่คืนทั้งหมดและอ่านต่อด้วย token ใช้ option ใด?",
      "options": [
        "--page-size และ --filter-expression",
        "--max-items และ --starting-token",
        "--limit และ --exclusive-start-key",
        "--projection-expression"
      ],
      "answerIndex": 1,
      "explanation": "--max-items จำกัดจำนวนที่ CLI คืน แล้วให้ NextToken ใช้กับ --starting-token. --page-size คุมจำนวนต่อ API call"
    },
    {
      "q": "PartiQL statement แบบ SELECT ที่ไม่ระบุ partition key ใน WHERE จะทำงานเป็นอะไร?",
      "options": [
        "Query",
        "GetItem",
        "Scan ทั้ง table",
        "ถูกปฏิเสธ"
      ],
      "answerIndex": 2,
      "explanation": "ถ้า WHERE ไม่ระบุ partition key PartiQL จะทำเป็น Scan ทั้ง table (ใช้ RCU มาก)"
    }
  ],
  "midQuestions": [
    {
      "q": "แอปเขียนข้อมูล sensor ลง DynamoDB table แบบ provisioned โดยเขียนเฉลี่ย 50 items ต่อวินาที แต่ละ item ขนาด 2.5 KB ทีมต้องการตั้ง **write capacity ให้พอดีและไม่ถูก throttle** ควร provision กี่ WCU?",
      "options": [
        "ตั้ง 125 WCU ให้ table นี้",
        "ตั้ง 100 WCU ให้ table นี้",
        "ตั้ง 150 WCU ให้ table นี้",
        "ตั้ง 75 WCU ให้ table นี้"
      ],
      "answerIndex": 2,
      "explanation": "1 WCU = 1 write/วินาทีต่อ item ไม่เกิน **1 KB** และ **ปัดขึ้น** ที่ 1 KB: ceil(2.5/1) = 3 → 50 × 3 = **150 WCU** · 125 คือการคูณ 2.5 โดยไม่ปัดเศษขึ้น · 100 ปัดเป็น 2 KB ซึ่งปัดลงผิดกฎ · 75 คือการหาร 2 ที่ผิดสำหรับ write (การลดครึ่งใช้กับ eventually consistent read เท่านั้น)"
    },
    {
      "q": "ระบบรายงานอ่าน item ขนาด 9 KB จาก DynamoDB ด้วย **strongly consistent read** เฉลี่ย 80 ครั้งต่อวินาที เพราะต้องเห็นข้อมูลล่าสุดเสมอ ทีมต้องการ provision read capacity ให้พอดี ควรตั้งกี่ RCU?",
      "options": [
        "ตั้ง 180 RCU ให้ table นี้",
        "ตั้ง 360 RCU ให้ table นี้",
        "ตั้ง 120 RCU ให้ table นี้",
        "ตั้ง 240 RCU ให้ table นี้"
      ],
      "answerIndex": 3,
      "explanation": "1 RCU = 1 strongly consistent read/วินาทีต่อ item ไม่เกิน **4 KB** ปัดขึ้นเป็นช่วง 4 KB: ceil(9/4) = 3 → 80 × 3 = **240 RCU** · 180 คือใช้ 2.25 ปัดผิด (80 × 2.25) · 360 คือการคูณ 2 เพิ่มโดยไม่จำเป็น (เป็นของ transactional read) · 120 เป็นค่าสำหรับ eventually consistent (ครึ่งหนึ่ง) ซึ่งขัดกับเงื่อนไข strongly consistent"
    },
    {
      "q": "แอป catalog อ่าน item ขนาด 6 KB ด้วย **eventually consistent read** (default) ประมาณ 100 ครั้งต่อวินาที และยอมรับข้อมูลเก่าเล็กน้อยได้ ทีมต้องการ provision RCU ให้ **ประหยัดที่สุดโดยไม่ถูก throttle** ควรตั้งกี่ RCU?",
      "options": [
        "ตั้ง 100 RCU ให้ table นี้",
        "ตั้ง 200 RCU ให้ table นี้",
        "ตั้ง 150 RCU ให้ table นี้",
        "ตั้ง 50 RCU ให้ table นี้"
      ],
      "answerIndex": 0,
      "explanation": "ปัดขึ้นเป็นช่วง 4 KB: ceil(6/4) = 2 หน่วยต่อ read แบบ strongly → 100 × 2 = 200 แล้ว **eventually consistent ใช้ครึ่งเดียว** (1 RCU = 2 reads) = **100 RCU** · 200 คือค่าของ strongly consistent · 150 คือการไม่ปัดขึ้น (1.5) แล้วไม่ลดครึ่ง · 50 คือการลดครึ่งโดยลืมปัดขึ้นเป็น 2 หน่วยต่อ read"
    },
    {
      "q": "ระบบโอนเงินใช้ `TransactWriteItems` อัปเดต item ขนาด 1.5 KB วินาทีละ 20 transactions โดยแต่ละ transaction แก้ 1 item ทีมต้องการ provision write capacity ให้ **พอดีกับ transactional write** ควรตั้งกี่ WCU?",
      "options": [
        "ตั้ง 40 WCU ให้ table นี้",
        "ตั้ง 80 WCU ให้ table นี้",
        "ตั้ง 60 WCU ให้ table นี้",
        "ตั้ง 30 WCU ให้ table นี้"
      ],
      "answerIndex": 1,
      "explanation": "item 1.5 KB ปัดขึ้นเป็น 2 KB → 2 WCU ต่อ write แล้ว **transactional write ใช้ capacity 2 เท่า** (prepare + commit) → 20 × 2 × 2 = **80 WCU** · 40 คือลืมคูณ 2 ของ transaction · 60 คือปัด 1.5 เป็น 1.5 แล้วคูณ 2 (20 × 1.5 × 2) ไม่ปัดขึ้น · 30 คือไม่ปัดและไม่คูณ 2"
    },
    {
      "q": "บริการจองที่นั่งใช้ `TransactGetItems` อ่าน item ขนาด 8 KB วินาทีละ 30 ครั้ง (1 item ต่อ transaction) เพื่อให้ได้ข้อมูลที่สอดคล้องกัน ทีมต้องการตั้ง **read capacity ที่พอดีกับ transactional read** ควรตั้งกี่ RCU?",
      "options": [
        "ตั้ง 60 RCU ให้ table นี้",
        "ตั้ง 30 RCU ให้ table นี้",
        "ตั้ง 120 RCU ให้ table นี้",
        "ตั้ง 240 RCU ให้ table นี้"
      ],
      "answerIndex": 2,
      "explanation": "item 8 KB = 2 ช่วง 4 KB → 2 RCU ต่อ strongly read แล้ว **transactional read ใช้ 2 เท่า** → 30 × 2 × 2 = **120 RCU** · 60 คือ strongly consistent ปกติโดยลืมคูณ 2 · 30 คือไม่ปัดช่วง 4 KB และไม่คูณ 2 · 240 คือคูณ 2 ซ้ำเป็นสองรอบเกินกฎที่กำหนด"
    },
    {
      "q": "สตาร์ตอัปเปิดตัวเกมใหม่ที่ยังไม่รู้ว่าจะมีผู้เล่นเท่าไร traffic อาจพุ่งหลายเท่าในชั่วโมงเดียวและเงียบเป็นวัน ทีมต้องการเก็บ player profile ใน DynamoDB **โดยไม่ต้องพยากรณ์หรือกำหนดค่า min/max capacity ล่วงหน้า** และไม่ต้องการให้ request ถูก throttle ตอน traffic พุ่ง ควรเลือกโหมดใด?",
      "options": [
        "Provisioned mode พร้อม Auto Scaling แบบ target tracking ที่ตั้ง max สูงมาก",
        "Provisioned mode พร้อมซื้อ reserved capacity ตามปริมาณสูงสุดที่คาดไว้",
        "Provisioned mode พร้อม scheduled scaling ที่เพิ่ม RCU/WCU ก่อนวันเปิดตัว",
        "On-demand capacity mode"
      ],
      "answerIndex": 3,
      "explanation": "**On-demand** ปรับรองรับ traffic อัตโนมัติ จ่ายต่อ request (RRU/WRU) เหมาะกับ workload **unpredictable/spiky** หรือยังไม่รู้ pattern ไม่ต้องกำหนด capacity · Auto Scaling ยังต้องตั้ง min/max/target และปรับตามหลัง ถ้า traffic พุ่งเร็วอาจ throttle ก่อน scale ทัน · Reserved capacity เป็นส่วนลดของ provisioned capacity ที่ผูกพันล่วงหน้า ไม่ได้ทำให้ scale เอง · Scheduled scaling ต้องรู้เวลาและขนาดที่จะพุ่งล่วงหน้า ซึ่งขัดกับสถานการณ์นี้"
    },
    {
      "q": "ตาราง orders ใน DynamoDB มีคีย์เป็น partition key `CustomerId` และ sort key `OrderDate` ทีมต้องการหาออเดอร์ทั้งหมดของลูกค้าคนหนึ่งใน 30 วันล่าสุด **โดยอ่านเฉพาะ item ที่เกี่ยวข้องเพื่อประหยัด RCU** ควรใช้ operation ใด?",
      "options": [
        "Query ด้วย CustomerId และใช้ sort key condition BETWEEN บน OrderDate",
        "Scan ทั้ง table ด้วย FilterExpression บน CustomerId และ OrderDate",
        "Query ด้วย CustomerId แล้วใช้ FilterExpression บน OrderDate เพื่อกรองช่วงวันที่",
        "BatchGetItem ด้วยรายการ key ที่เป็นทุกวันที่ในช่วง 30 วันของลูกค้าคนนั้น"
      ],
      "answerIndex": 0,
      "explanation": "**Query** อ่านเฉพาะ partition ของ CustomerId และใส่ **sort key condition** (=, <, >, between, begins_with) ลดการอ่านได้จริง · Scan อ่านทั้ง table แล้วค่อย filter ใช้ RCU เยอะ · FilterExpression กรอง **หลังอ่านแล้ว** จึงไม่ลด RCU และใช้กับ key attribute ไม่ได้ · BatchGetItem ต้องรู้ key ครบทุกตัวล่วงหน้าและไม่ใช่การค้นหาเป็นช่วง"
    },
    {
      "q": "Query บน table ขนาดใหญ่ใช้ FilterExpression กรอง `status = ACTIVE` ทีมพบว่า RCU ที่ใช้ไม่ลดลงเลย แม้ผลลัพธ์ที่ส่งกลับมีน้อยมาก ทีมต้องการ **ลดจำนวน item ที่ต้องอ่าน** จริง ๆ ควรทำอย่างไร?",
      "options": [
        "เปลี่ยน FilterExpression เป็น ProjectionExpression เพื่อลดข้อมูลที่ส่งกลับ",
        "สร้าง GSI ที่ใช้ `status` เป็น key แล้ว Query บน index นั้นแทน",
        "เปลี่ยน table เป็น on-demand mode เพื่อให้ filter ลดจำนวน item ที่อ่าน",
        "ใช้ Parallel Scan แทน Query เพื่อให้อ่านเร็วขึ้นและใช้ RCU น้อยลง"
      ],
      "answerIndex": 1,
      "explanation": "FilterExpression ทำงาน **หลัง** อ่านข้อมูลแล้ว จึง **ไม่ประหยัด RCU** (และข้อจำกัด 1 MB นับก่อน filter) ต้องออกแบบ index ให้ query ถึง item ที่ต้องการโดยตรง เช่น **GSI** · ProjectionExpression ลดแค่ attribute ที่ส่งกลับ ไม่ลดจำนวน item ที่อ่าน · on-demand เปลี่ยนแค่วิธีคิดเงิน แต่ยังคิด RRU ตามจำนวน item ที่อ่านก่อน filter · Parallel Scan เร็วขึ้นแต่ใช้ RCU มากขึ้น"
    },
    {
      "q": "ทีมต้องโหลดข้อมูลสินค้า 1,000 รายการจากไฟล์ลง DynamoDB ให้เร็วที่สุด โดยทุกรายการเป็น item ใหม่ ขนาดไม่เกิน 400 KB ทีมยอมให้บางรายการล้มเหลวแล้วค่อย retry ได้ ควรเรียก API อย่างไร?",
      "options": [
        "BatchWriteItem ครั้งละ 100 requests แล้ว retry UnprocessedItems ด้วย exponential backoff",
        "TransactWriteItems ครั้งละ 100 items เพื่อให้ทุกรายการสำเร็จหรือล้มเหลวพร้อมกัน",
        "BatchWriteItem ครั้งละ 25 requests แล้ว retry UnprocessedItems ด้วย exponential backoff",
        "BatchWriteItem ที่ใช้ UpdateItem request เพื่อเพิ่มรายการใหม่ครั้งละหลายรายการ"
      ],
      "answerIndex": 2,
      "explanation": "**BatchWriteItem** รองรับ **PutRequest/DeleteRequest** สูงสุด **25 requests** และ 16 MB ต่อ call ส่วนที่ไม่สำเร็จอยู่ใน **UnprocessedItems** ต้อง retry ด้วย exponential backoff · 100 เกิน limit 25 (ใช้ 100 กับ BatchGetItem) · TransactWriteItems ช้ากว่า ใช้ capacity 2 เท่า และไม่จำเป็นเมื่อยอมให้บางรายการล้มเหลว · BatchWriteItem **ทำ UpdateItem ไม่ได้**"
    },
    {
      "q": "แอป profile ต้องดึง item 150 รายการ (ระบุ primary key ครบแล้ว) จาก DynamoDB ใน 1 table โดยลดจำนวน network round trip ทีมต้องการ **ใช้ BatchGetItem ให้ถูกต้อง** ควรทำอย่างไร?",
      "options": [
        "ส่ง 150 keys ใน call เดียวเพราะ limit อยู่ที่ 16 MB เท่านั้น",
        "แบ่งเป็น 6 calls ละ 25 keys เพราะ BatchGetItem รับได้สูงสุด 25 items",
        "ส่ง 150 keys ใน call เดียวและให้ DynamoDB คืนผลบางส่วนพร้อม LastEvaluatedKey",
        "แบ่งเป็นอย่างน้อย 2 calls (≤ 100 items ต่อ call) และ retry UnprocessedKeys"
      ],
      "answerIndex": 3,
      "explanation": "**BatchGetItem** อ่านได้สูงสุด **100 items และ 16 MB ต่อ call** ขอเกิน 100 → `ValidationException` ส่วนที่ถูก throttle/เกิน size จะคืนใน **UnprocessedKeys** ให้ retry · เงื่อนไข 16 MB เพียงอย่างเดียวไม่พอ ต้องไม่เกิน 100 items ด้วย · 25 เป็น limit ของ BatchWriteItem · LastEvaluatedKey ใช้กับ Query/Scan pagination ไม่ใช่ BatchGetItem"
    },
    {
      "q": "ทีมต้องการสร้างผู้ใช้ใหม่ใน table Users โดย **ห้ามเขียนทับ** ถ้า `UserId` นั้นมีอยู่แล้ว สอง request ที่ส่งมาพร้อมกันต้องมีแค่หนึ่งตัวสำเร็จ และต้องไม่เกิด race condition ระหว่างการตรวจกับการเขียน ควรทำอย่างไร?",
      "options": [
        "PutItem พร้อม ConditionExpression `attribute_not_exists(UserId)`",
        "GetItem ตรวจว่ามี UserId ก่อน แล้วค่อย PutItem ถ้าไม่พบ",
        "PutItem ปกติแล้วใช้ DynamoDB Streams ตรวจจับ item ที่ถูกเขียนทับเพื่อกู้คืน",
        "UpdateItem พร้อม ConditionExpression `attribute_exists(UserId)` แล้ว SET attribute ของผู้ใช้"
      ],
      "answerIndex": 0,
      "explanation": "**Conditional write** ด้วย `attribute_not_exists(partitionKey)` ทำให้ PutItem เป็น create-only แบบ atomic ถ้าไม่ผ่านจะได้ `ConditionalCheckFailedException` · GetItem ก่อนแล้วเขียนมี race condition ระหว่างสอง request · Streams ตรวจจับได้หลังเขียนทับไปแล้ว · UpdateItem ที่ใช้ `attribute_exists` เป็นเงื่อนไขตรงข้าม คือสำเร็จเฉพาะเมื่อ item มีอยู่แล้ว จึงสร้างผู้ใช้ใหม่ไม่ได้"
    },
    {
      "q": "เว็บไซต์ข่าวมีหลาย web server นับจำนวนการดูหน้า (page views) ใน DynamoDB โดยแต่ละ server เพิ่มค่าพร้อมกันหลายร้อยครั้งต่อวินาที ทีมต้องการให้ตัวเลข **ไม่ผิดพลาดจากการเขียนทับกัน** และไม่ต้องอ่านค่าก่อนเพิ่ม ควรใช้วิธีใด?",
      "options": [
        "GetItem อ่านค่าปัจจุบัน แล้ว PutItem เขียนค่าที่บวกแล้วกลับไปทั้ง item",
        "UpdateItem ด้วย UpdateExpression `SET ViewCount = ViewCount + :inc` (atomic counter)",
        "ใช้ optimistic locking ด้วย version attribute และ retry เมื่อเกิด ConditionalCheckFailed",
        "ใช้ TransactWriteItems อ่านและเขียนค่าใหม่ใน transaction เดียวทุกครั้งที่มีการดูหน้า"
      ],
      "answerIndex": 1,
      "explanation": "**Atomic counter** ด้วย UpdateItem เพิ่ม/ลดค่า number แบบ atomic โดยไม่ต้องอ่านก่อน ทนต่อ concurrent updates · อ่านแล้วเขียนทับ (read-modify-write) ทำให้เกิด lost update · optimistic locking ได้ผลแต่ conflict บ่อยจะ retry มากและ overhead สูง ใช้กับ lost update ของ item ไม่ใช่ counter · transaction ใช้ capacity 2 เท่าและไม่จำเป็น"
    },
    {
      "q": "สองผู้ดูแลระบบเปิดหน้าแก้ไขข้อมูลสินค้าเดียวกันพร้อมกัน แล้วบันทึกทีละคน ทำให้การแก้ของคนแรกถูกเขียนทับโดยไม่รู้ตัว (lost update) ทีมต้องการ **ป้องกันโดยไม่ใช้ lock จริง** ควรทำอย่างไร?",
      "options": [
        "ใช้ Atomic Counter กับ attribute ของสินค้าแต่ละตัวที่ถูกแก้ไข",
        "เปิด strongly consistent read ทุกครั้งที่หน้าแก้ไขโหลดข้อมูลสินค้า",
        "เก็บ version attribute แล้วเขียนด้วย ConditionExpression เทียบ version ก่อน SET version + 1",
        "ใช้ DynamoDB Streams ตรวจจับการแก้ไขซ้อนกันแล้วย้อนกลับด้วย Lambda"
      ],
      "answerIndex": 2,
      "explanation": "**Optimistic locking** ใช้ version attribute + ConditionExpression ถ้ามีคนแก้ไปก่อน จะได้ `ConditionalCheckFailedException` ให้อ่านใหม่แล้ว retry ไม่ต้องมี lock จริง · Atomic counter ใช้นับตัวเลข ไม่ได้ป้องกันการเขียนทับ attribute อื่น · strongly consistent read แก้ stale read แต่ไม่ป้องกันเขียนทับหลังอ่าน · Streams ตรวจหลังเกิดเหตุและซับซ้อนกว่า"
    },
    {
      "q": "table GameScores มี partition key `UserId` และ sort key `GameTimestamp` ทีมต้องการ query **top score ของแต่ละผู้ใช้** โดยเรียงตาม `Score` และต้องการ **strongly consistent read** ทีมกำลังสร้าง table ใหม่และยังไม่ได้สร้าง ควรเลือกอะไร?",
      "options": [
        "สร้าง GSI ที่ใช้ UserId เป็น partition key และ Score เป็น sort key",
        "สร้าง LSI ที่ใช้ Score เป็น partition key และ UserId เป็น sort key",
        "ใช้ Scan ทั้ง table แล้ว sort ตาม Score ฝั่ง application ทุกครั้งที่ query",
        "สร้าง LSI ใช้ UserId เป็น partition key และ Score เป็น sort key ตอนสร้าง table"
      ],
      "answerIndex": 3,
      "explanation": "ต้องการ **partition key เดิมแต่ sort key ใหม่** และ **strongly consistent** → **LSI** (ต้องสร้างตอน create table เท่านั้น สูงสุด 5 ต่อ table) · GSI เป็น eventually consistent เท่านั้น · LSI ต้องใช้ partition key เดียวกับ base table จะเปลี่ยนเป็น Score ไม่ได้ · Scan ใช้ RCU มากและไม่มีประสิทธิภาพ"
    },
    {
      "q": "table ที่ใช้งานจริงมีอยู่แล้วโดยมี partition key `OrderId` ทีมต้องเพิ่มความสามารถ query ออเดอร์ตาม `CustomerId` ซึ่งเป็น partition key คนละตัว และ **ห้ามสร้าง table ใหม่หรือหยุดบริการ** ควรทำอย่างไร?",
      "options": [
        "เพิ่ม GSI ที่ใช้ CustomerId เป็น partition key กับ table ที่มีอยู่",
        "เพิ่ม LSI ที่ใช้ CustomerId เป็น sort key กับ table ที่มีอยู่",
        "เปลี่ยน partition key ของ table เดิมเป็น CustomerId ด้วยคำสั่ง UpdateTable",
        "เปิด DynamoDB Streams แล้วสร้าง table สำเนาที่มี CustomerId เป็น key ด้วย Lambda"
      ],
      "answerIndex": 0,
      "explanation": "**GSI** ใช้ partition key ใหม่ได้ และเพิ่ม/ลบ **หลัง** table สร้างแล้วได้ (มี RCU/WCU ของตัวเอง) · LSI สร้างได้ตอน create table เท่านั้นและต้องใช้ partition key เดิม · primary key ของ table เปลี่ยนไม่ได้ · Streams + Lambda สร้างสำเนาได้แต่เพิ่มงานดูแลโดยไม่จำเป็นเมื่อมี GSI"
    },
    {
      "q": "table orders ที่ provision WCU = 1,000 พบว่า write บางครั้งถูก throttle ทั้งที่ CloudWatch แสดง WCU ของ table หลักใช้เพียง 40% ทีมตรวจพบว่ามี GSI ที่ provision WCU ไว้แค่ 100 ทีมต้องการ **แก้ไขตรงต้นเหตุ** ควรทำอย่างไร?",
      "options": [
        "เพิ่ม WCU ของ table หลักเป็น 2,000 เพราะ throttle ที่ GSI ไม่กระทบ table หลัก",
        "เพิ่ม WCU ของ GSI และตรวจ partition key ของ GSI ว่ากระจายดี",
        "เปลี่ยน GSI เป็น LSI เพราะ LSI ไม่มี throughput แยกจึงไม่ถูก throttle",
        "เปิด DAX หน้า table เพื่อให้ write ถูก buffer ก่อนเขียนลง table หลัก"
      ],
      "answerIndex": 1,
      "explanation": "เมื่อ **write ถูก throttle ที่ GSI** table หลักจะถูก throttle ตามด้วยแม้ WCU เหลือ ต้องเพิ่ม WCU ของ GSI และเลือก partition key ที่กระจายดี · การเพิ่ม WCU table หลักไม่แก้เพราะคอขวดอยู่ที่ GSI · LSI สร้างทีหลังไม่ได้และต้องใช้ partition key เดิมจึงเปลี่ยนไม่ได้ · DAX เป็น cache ฝั่ง read ไม่ช่วย write"
    },
    {
      "q": "แอปอ่านข้อมูลสินค้ายอดนิยมไม่กี่ item ซ้ำ ๆ เป็นแสนครั้งต่อนาที ทำให้ DynamoDB เกิด `ProvisionedThroughputExceededException` ที่ partition เดียว ทีมต้องการลด latency เหลือระดับ microsecond **โดยแก้โค้ดน้อยที่สุด** ควรทำอย่างไร?",
      "options": [
        "วาง ElastiCache for Redis และเขียน logic cache-aside เองในแอปพลิเคชัน",
        "เพิ่ม RCU ของ table ให้สูงกว่าจำนวน read ที่คำนวณได้ของ item ยอดนิยม",
        "วาง DAX cluster หน้า table และเปลี่ยน client ไปใช้ DAX endpoint",
        "เปลี่ยน table เป็น on-demand mode เพื่อให้ partition เดียวรับ read ไม่จำกัด"
      ],
      "answerIndex": 2,
      "explanation": "**DAX** เป็น in-memory cache เฉพาะ DynamoDB ลด latency เป็น microseconds และแก้ปัญหา **hot key** โดยใช้ API ที่ compatible จึงแก้โค้ดน้อย · ElastiCache ต้องเขียน cache logic เอง · เพิ่ม RCU ไม่แก้เพราะ hot partition มีเพดานของตัวเอง · on-demand ไม่ทำให้ partition เดียวรับ read ได้ไม่จำกัด"
    },
    {
      "q": "ทีมต้องการส่งอีเมลต้อนรับทุกครั้งที่มีผู้ใช้ใหม่ถูกเพิ่มลง table Users โดยไม่แก้โค้ดที่เขียน table และ **ต้องใช้ข้อมูลของ item ที่เพิ่งสร้าง** ในอีเมลด้วย ควรทำอย่างไร?",
      "options": [
        "เปิด DynamoDB Streams แบบ KEYS_ONLY แล้วใช้ Lambda event source mapping",
        "ตั้ง Scan ด้วย Lambda ตาม EventBridge schedule ทุกนาทีเพื่อหา item ใหม่",
        "เปิด DynamoDB Streams แบบ OLD_IMAGE แล้วใช้ Lambda event source mapping",
        "เปิด DynamoDB Streams แบบ NEW_IMAGE แล้วใช้ Lambda event source mapping"
      ],
      "answerIndex": 3,
      "explanation": "**DynamoDB Streams** ส่ง item-level changes ไป Lambda ได้ และ **NEW_IMAGE** ให้ item ทั้งตัวหลังเปลี่ยน ใช้ใส่ในอีเมลได้ทันที (stream เก็บ 24 ชั่วโมง เห็นเฉพาะการเปลี่ยนหลังเปิด) · KEYS_ONLY ให้แค่ key ต้อง GetItem เพิ่ม · Scan ตาม schedule สิ้นเปลือง RCU และช้า · OLD_IMAGE คือ item ก่อนเปลี่ยน ซึ่งการเพิ่ม item ใหม่ไม่มีค่าเดิม จึงไม่มีข้อมูลของผู้ใช้ใหม่ให้ใช้ในอีเมล"
    },
    {
      "q": "ระบบ audit ต้องรู้ว่า attribute ใดของ item เปลี่ยนจากค่าเดิมเป็นค่าใหม่ เพื่อเปรียบเทียบก่อน-หลังทุกครั้งที่ item ถูกแก้ไข ทีมต้องการเปิด DynamoDB Streams ให้ **ได้ข้อมูลครบสำหรับเปรียบเทียบ** ควรเลือก StreamViewType ใด?",
      "options": [
        "ตั้ง StreamViewType เป็น NEW_AND_OLD_IMAGES",
        "ตั้ง StreamViewType เป็น NEW_IMAGE",
        "ตั้ง StreamViewType เป็น OLD_IMAGE",
        "ตั้ง StreamViewType เป็น KEYS_ONLY"
      ],
      "answerIndex": 0,
      "explanation": "**NEW_AND_OLD_IMAGES** ส่งทั้ง item ก่อนและหลังการเปลี่ยนแปลง เปรียบเทียบได้ครบ · NEW_IMAGE มีเฉพาะค่าใหม่ ไม่รู้ค่าเดิม · OLD_IMAGE มีเฉพาะค่าก่อนเปลี่ยน ไม่รู้ค่าใหม่ · KEYS_ONLY มีเฉพาะ key attributes ของ item ที่เปลี่ยน"
    },
    {
      "q": "ระบบ session ของเว็บเก็บข้อมูล login ใน DynamoDB โดยแต่ละ session ต้องหมดอายุหลัง 30 นาทีไม่มีการใช้งาน ทีมต้องการให้ DynamoDB **ลบ session อัตโนมัติโดยไม่เสีย WCU** ควรใช้อะไร?",
      "options": [
        "เปิด TTL บน attribute แบบ String ที่เก็บเวลาหมดอายุในรูปแบบ ISO 8601",
        "เปิด TTL บน attribute แบบ Number ที่เก็บ expiry เป็น Unix epoch seconds",
        "ตั้ง Lambda ตาม EventBridge schedule ทุก 5 นาทีเพื่อ Scan แล้ว DeleteItem",
        "ใช้ conditional DeleteItem ที่ตรวจเวลาหมดอายุทุกครั้งที่ผู้ใช้เปิดหน้าเว็บ"
      ],
      "answerIndex": 1,
      "explanation": "**TTL** ลบ item อัตโนมัติ **ไม่ใช้ WCU** โดย attribute ต้องเป็นชนิด **Number** (Unix epoch seconds) · แบบ String/ISO 8601 ไม่ถูกตีความเป็น TTL · Scan + DeleteItem ใช้ทั้ง RCU และ WCU และต้องดูแล Lambda · conditional delete ตอนผู้ใช้เปิดหน้าเว็บไม่ลบ session ที่ไม่มีใครเข้ามาอีกและเสีย WCU"
    },
    {
      "q": "ทีมเปิด TTL บน table sessions และ session หมดอายุตอน 10:00 แต่ผู้ใช้ยังเห็น session นั้นเมื่อ 10:30 ผ่านการ Query ทีมต้องการให้ **หน้าเว็บไม่แสดง session ที่หมดอายุแล้ว** ในทันที ควรทำอย่างไร?",
      "options": [
        "ลดค่า TTL ให้สั้นลงเหลือ 1 นาทีเพื่อให้ DynamoDB ลบทันทีที่หมดอายุ",
        "เพิ่ม WCU ของ table เพื่อให้ TTL ลบ item ได้เร็วขึ้นหลังหมดอายุ",
        "ใช้ FilterExpression เทียบเวลาหมดอายุกับเวลาปัจจุบันตอนอ่าน",
        "เปิด strongly consistent read เพื่อให้ผลการ Query ไม่รวม item ที่หมดอายุ"
      ],
      "answerIndex": 2,
      "explanation": "TTL ไม่ลบทันที เอกสารปัจจุบันระบุว่าลบภายในไม่กี่วันหลังหมดอายุ (เดิมระบุราว 48 ชั่วโมง) และ item ที่หมดอายุแต่ยังไม่ถูกลบ **ยังอ่านได้ปกติ** จึงต้อง **FilterExpression** ฝั่ง app กรองออก · ปรับค่า TTL ไม่เปลี่ยนรอบการลบ · TTL ไม่ใช้ WCU จึงเพิ่ม WCU ไม่เร่งการลบ · strongly consistent read ไม่เกี่ยวกับการหมดอายุของ item"
    },
    {
      "q": "แอปอัปโหลดรูปโปรไฟล์ขนาด 5 MB ของผู้ใช้ แล้วต้องเก็บ metadata และให้ค้นหาตาม userId ได้ ทีมต้องการ **เก็บรูปให้ถูกวิธีและอยู่ใน limit ของ DynamoDB** ควรออกแบบอย่างไร?",
      "options": [
        "แบ่งรูปเป็นหลาย item ขนาด 400 KB ใน table เดียวกันด้วย sort key ลำดับ chunk",
        "เก็บรูปเป็น Binary attribute แล้วเปิด compression ของ DynamoDB ให้ขนาดเล็กลง",
        "เปลี่ยนไปใช้ BatchWriteItem เพื่อให้เขียน item ขนาดใหญ่เกิน 400 KB ได้",
        "เก็บรูปใน S3 และเก็บ S3 object key กับ metadata ไว้ใน item ของ DynamoDB"
      ],
      "answerIndex": 3,
      "explanation": "item สูงสุด **400 KB** (รวมชื่อและค่า attribute) ไฟล์ใหญ่กว่านี้ให้เก็บใน **S3** แล้วเก็บ **reference/metadata** ใน DynamoDB · การแบ่ง chunk ต้องรวมกลับเองและเสี่ยงข้อมูลไม่สอดคล้อง ดูแลยาก · DynamoDB ไม่มีตัวเลือก compression อัตโนมัติ (ต้อง GZIP เอง และ 5 MB ก็ยังเกิน) · BatchWriteItem ก็ติด limit 400 KB ต่อ item เช่นกัน"
    },
    {
      "q": "table ที่เก็บ log ของเกมใช้ partition key เป็นวันที่ (เช่น `2026-12-12`) ทำให้การเขียนทั้งวันกองที่ partition เดียวและเจอ `ProvisionedThroughputExceededException` ทีมต้องการ **กระจายการเขียน** แต่ยังต้องอ่าน item เฉพาะตัวกลับมาได้โดยไม่ต้อง query ไล่ทุก shard ควรทำอย่างไร?",
      "options": [
        "ใช้ write sharding โดยเติม calculated suffix ที่คำนวณจากข้อมูลต่อท้ายวันที่",
        "ใช้ write sharding โดยเติม random suffix ต่อท้ายวันที่เพื่อกระจายสูงสุด",
        "เพิ่ม WCU ของ table เป็นสองเท่าเพื่อให้ partition เดียวรองรับ load ได้",
        "เปลี่ยนวันที่เป็น sort key และใช้ค่าคงที่เป็น partition key เพื่อให้ query ง่าย"
      ],
      "answerIndex": 0,
      "explanation": "**Write sharding** เติม suffix ให้ partition key เพื่อกระจายหลาย partition: **calculated suffix** (คำนวณจากข้อมูลของ item เช่น hash ของ id) ทำให้รู้ว่าต้องอ่าน shard ไหน อ่านกลับได้ง่าย · **random suffix** กระจายดีที่สุดแต่อ่าน item เฉพาะตัวต้องไล่ทุก suffix · การเพิ่ม WCU ไม่แก้ hot partition เพราะแต่ละ partition มีเพดาน throughput ของตัวเอง · ค่าคงที่เป็น partition key ทำให้ทุก item อยู่ partition เดียวยิ่งแย่กว่าเดิม"
    },
    {
      "q": "ทีมต้องการ restore ข้อมูล table orders กลับไปที่เวลา 14:32:10 ของเมื่อวาน หลังมี deployment ที่เขียนข้อมูลผิดพลาด **ระดับวินาที** โดยย้อนหลังได้ถึง 2 สัปดาห์ ควรใช้อะไร และผลของการ restore คืออะไร?",
      "options": [
        "ใช้ PITR restore ซึ่งเขียนทับข้อมูลใน table เดิมกลับไปที่เวลาที่เลือก",
        "ใช้ PITR restore ซึ่งสร้าง table ใหม่ที่เวลาที่เลือก",
        "ใช้ on-demand backup ที่สร้างอัตโนมัติทุกคืนแล้ว restore เป็น table ใหม่",
        "ใช้ DynamoDB Streams replay การเปลี่ยนแปลงย้อนหลังเพื่อกู้ข้อมูลของเมื่อวาน"
      ],
      "answerIndex": 1,
      "explanation": "**PITR** กู้คืนได้ถึง **35 วัน** ระดับวินาที และการ restore **สร้าง table ใหม่เสมอ** ไม่เขียนทับของเดิม · on-demand backup ต้องสั่งสร้างเอง ไม่ได้ให้ความละเอียดระดับวินาที · Streams เก็บแค่ 24 ชั่วโมง และไม่ใช่เครื่องมือ restore · PITR ไม่ได้เขียนทับ table เดิม"
    },
    {
      "q": "ทีม analytics ต้องวิเคราะห์ข้อมูลทั้งหมดใน DynamoDB table ขนาดใหญ่ด้วย Athena ที่ทำงานกับไฟล์ใน S3 ทีมต้องการ **ไม่กระทบ performance ของ table production และไม่ใช้ RCU** ควรทำอย่างไร?",
      "options": [
        "ใช้ Parallel Scan ในช่วงกลางคืนแล้วเขียนผลลง S3 ด้วย Lambda",
        "เปิด DynamoDB Streams แล้ว replay การเปลี่ยนแปลงทั้งหมดลง S3 ด้วย Lambda",
        "เปิด PITR แล้วใช้ Export to S3 ของ DynamoDB",
        "ใช้ PartiQL SELECT * ดึงข้อมูลทั้ง table แล้วส่งไป S3 ด้วย AWS CLI"
      ],
      "answerIndex": 2,
      "explanation": "**Export to S3** (DynamoDB JSON หรือ Ion) ต้องเปิด **PITR** และ **ไม่ใช้ RCU** ของ table จึงไม่กระทบ performance · Parallel Scan ใช้ RCU มากขึ้น · Streams เก็บ 24 ชั่วโมง ไม่ได้ข้อมูลเก่าทั้งหมด · PartiQL SELECT โดยไม่ระบุ partition key เป็น Scan ทั้ง table ใช้ RCU เต็ม"
    },
    {
      "q": "ทีมต้องการล้างข้อมูลทั้งหมดของ table ทดสอบที่มี 50 ล้าน item เพื่อเริ่มรอบทดสอบใหม่ โดย **ค่าใช้จ่ายและเวลาน้อยที่สุด** (schema และ index เหมือนเดิมสร้างซ้ำได้) ควรทำอย่างไร?",
      "options": [
        "Scan ทั้ง table แล้วเรียก DeleteItem ทีละ item ด้วย Parallel Scan",
        "Scan ทั้ง table แล้วเรียก BatchWriteItem แบบ DeleteRequest ครั้งละ 25 รายการ",
        "ตั้ง TTL ให้ทุก item หมดอายุทันทีแล้วรอ DynamoDB ลบให้ครบ",
        "DeleteTable แล้วสร้าง table ใหม่ด้วย schema เดิม"
      ],
      "answerIndex": 3,
      "explanation": "**DeleteTable แล้วสร้างใหม่** เร็วและถูกกว่า Scan + DeleteItem ทีละ item มาก (ใช้ทั้ง RCU และ WCU) · BatchWriteItem ลดจำนวน call แต่ยังต้อง Scan และเสีย WCU ต่อ item · TTL ลบภายในไม่กี่วัน ไม่ทันที แม้จะไม่เสีย WCU ก็ช้ากว่าและต้องเขียน attribute ให้ 50 ล้าน item ก่อน"
    },
    {
      "q": "แอปมือถือให้ผู้ใช้แต่ละคนเข้าถึงเฉพาะ item ใน DynamoDB ที่ partition key ตรงกับ Cognito identity ของตัวเอง ทีมต้องการบังคับกฎนี้ที่ระดับ IAM ตาม **least privilege** ควรตั้งค่าอย่างไร?",
      "options": [
        "ใช้ condition dynamodb:LeadingKeys ใน IAM policy กับ ForAllValues:StringEquals",
        "ใช้ condition `dynamodb:Attributes` เพื่อจำกัดเฉพาะ attribute ที่ผู้ใช้เข้าถึง",
        "ฝัง IAM user access key ของแต่ละผู้ใช้ไว้ในแอปพร้อม policy จำกัดสิทธิ์ต่อคน",
        "เปิด VPC endpoint (gateway) แล้วจำกัดสิทธิ์ด้วย endpoint policy ตาม partition key"
      ],
      "answerIndex": 0,
      "explanation": "**`dynamodb:LeadingKeys`** (พหูพจน์) จำกัดให้เข้าถึงเฉพาะ item ที่ partition key ตรงกับผู้ใช้ ใช้กับ **ForAllValues** และเข้ากับ Cognito/Web Identity Federation ได้ · `dynamodb:Attributes` จำกัดระดับ attribute ไม่ใช่ระดับ item (partition key) · ฝัง access key ในแอปมือถือไม่ปลอดภัย ควรใช้ role/federation · VPC endpoint คุมเส้นทางเครือข่าย ไม่ได้แบ่งสิทธิ์รายผู้ใช้"
    },
    {
      "q": "ทีมต้องการใช้ syntax แบบ SQL (SELECT ... WHERE) ค้นหา item ใน DynamoDB ผ่าน Console และ CLI โดยไม่ต้องเรียนรู้ API เฉพาะของ DynamoDB และข้อมูลอยู่ใน table ไม่ใช่ S3 ทีมต้องการ **ใช้ภาษา query ที่เข้ากับ SQL ได้โดยตรง** ควรใช้อะไร?",
      "options": [
        "Amazon Athena query ไฟล์ที่ export จาก table ไปไว้ใน S3 แล้ว",
        "PartiQL ผ่าน ExecuteStatement",
        "DynamoDB Query API ด้วย KeyConditionExpression",
        "AWS Glue ETL job ที่แปลง table เป็นไฟล์แล้ว query"
      ],
      "answerIndex": 1,
      "explanation": "**PartiQL** เป็น SQL-compatible query language ของ DynamoDB (SELECT/INSERT/UPDATE/DELETE) ใช้ได้ใน console, CLI, API (ExecuteStatement) · Athena ต้อง export ข้อมูลไป S3 ก่อน ไม่ใช่การ query table ผ่าน Console/CLI ของ DynamoDB โดยตรง · Query API ไม่ใช่ syntax แบบ SQL ต้องเรียนรู้ API เฉพาะ · Glue ETL เกินความจำเป็นและไม่ใช่การ query ตรง"
    },
    {
      "q": "ทีมใช้ `aws dynamodb scan` กับ table ขนาดใหญ่ผ่าน CLI แล้วเจอ timeout ทีมต้องการ **ลดขนาดการเรียกต่อ API call** แต่ยังดึงครบทุก item โดยให้ CLI แบ่งหน้าให้เองอัตโนมัติ ควรใช้ option ใด?",
      "options": [
        "`--max-items` เพื่อจำกัดจำนวน item ที่ CLI คืนทั้งหมด",
        "`--starting-token` เพื่อเริ่มอ่านจากตำแหน่งของ NextToken ครั้งก่อน",
        "`--page-size` เพื่อลดจำนวน item ต่อ API call",
        "`--projection-expression` เพื่อเลือกเฉพาะ attribute ที่ต้องการ"
      ],
      "answerIndex": 2,
      "explanation": "**`--page-size`** ลดจำนวน item ต่อ **API call** (default 1000) ช่วยลด timeout และ CLI ยังดึงครบทุกหน้าให้ · `--max-items` จำกัดจำนวนที่ CLI คืนทั้งหมด จึงไม่ได้ครบทุก item (มี NextToken เมื่อยังเหลือ) · `--starting-token` ใช้ต่อจาก NextToken ไม่ลดขนาด call · projection ลดข้อมูลที่ส่งกลับแต่ไม่ลดจำนวน item ต่อ call"
    }
  ],
  "examQuestions": [
    {
      "q": "An IoT company stores factory sensor data in a provisioned DynamoDB table. Several gateways write to the table, averaging 50 items per second, and each item is 2.5 KB. A dashboard reads the table only occasionally. The team wants to set the write capacity to **exactly enough to avoid throttling**. How many WCUs should be provisioned?",
      "options": [
        "Set 125 WCUs",
        "Set 150 WCUs",
        "Set 100 WCUs",
        "Set 250 WCUs"
      ],
      "answerIndex": 1,
      "explanation": "1 WCU writes an item of up to 1 KB once per second, and item sizes are rounded up to the next 1 KB increment. So 2.5 KB = 3 WCUs per item × 50 items/second = **150 WCUs** · 125 WCUs comes from treating 2.5 KB as 2.5 WCUs (no rounding up), which would throttle · 100 WCUs comes from rounding the item up to 2 KB, which is too low · 250 WCUs comes from multiplying 50 items by 5, which is more than needed and wastes money"
    },
    {
      "q": "A financial reporting system reads a 9 KB item from a provisioned DynamoDB table about 80 times per second. Users must always see the latest balance immediately after updates from other systems, so the reads use strongly consistent reads. The team wants to provision read capacity that **matches this access pattern exactly**. How many RCUs should be set?",
      "options": [
        "Set 180 RCUs",
        "Set 360 RCUs",
        "Set 240 RCUs",
        "Set 120 RCUs"
      ],
      "answerIndex": 2,
      "explanation": "1 RCU = one strongly consistent read of up to 4 KB per second, and sizes are rounded up to the next 4 KB multiple. So 9 KB = 3 RCUs per read × 80 = **240 RCUs** · 180 RCUs comes from not rounding up (9/4 = 2.25 × 80), which is wrong because sizes must be rounded up to a 4 KB multiple · 120 RCUs is the eventually consistent figure (1.5 × 80), which is not enough for strongly consistent reads and would throttle · 360 RCUs assumes 4.5 RCUs per read, which is more than needed and does not match the calculation rules"
    },
    {
      "q": "A product catalog app on an online store reads a 6 KB item from DynamoDB about 100 times per second. Product data changes infrequently, and the web pages can show data that is a fraction of a second old. The app uses the default SDK settings. The team wants to provision RCUs for the **lowest cost without throttling**. What should the RCU setting be?",
      "options": [
        "Set 200 RCUs",
        "Set 150 RCUs",
        "Set 50 RCUs",
        "Set 100 RCUs"
      ],
      "answerIndex": 3,
      "explanation": "6 KB rounds up to 8 KB = 2 units of 4 KB. A strongly consistent read uses 2 RCUs, while an eventually consistent read (the default for GetItem and Query) uses half of that, or 1 RCU per read. 1 RCU × 100 = **100 RCUs** · 200 RCUs is the strongly consistent figure, which pays for more than needed · 150 RCUs comes from treating 6 KB as 1.5 units without rounding up · 50 RCUs assumes 0.5 RCUs per read, which is wrong because the size must be rounded up first, and it would throttle"
    },
    {
      "q": "A small bank's money transfer system uses `TransactWriteItems` so that balance updates succeed as all-or-nothing. Each transaction updates a single 1.5 KB item, and the system runs about 20 transactions per second on a provisioned table. The team wants to provision write capacity that **exactly matches the transactional write pattern**. How many WCUs should be set?",
      "options": [
        "Set 80 WCUs",
        "Set 40 WCUs",
        "Set 60 WCUs",
        "Set 30 WCUs"
      ],
      "answerIndex": 0,
      "explanation": "1.5 KB rounds up to 2 KB = 2 WCUs, and a transactional write uses **twice** the capacity (prepare and commit phases) = 4 WCUs per transaction × 20 = **80 WCUs** · 40 WCUs is the standard write figure without doubling, which would throttle · 60 WCUs comes from doubling 1.5 without first rounding the size up to 2 KB, then rounding to 3 · 30 WCUs comes from 1.5 WCUs × 20 with neither rounding nor doubling"
    },
    {
      "q": "An airline seat booking service uses `TransactGetItems` to read 8 KB seat records so it gets a consistent snapshot. It performs 30 transactions per second, with 1 item per transaction, on a provisioned table. The team wants to set **read capacity that exactly matches the transactional read pattern**. How many RCUs should be set for this table?",
      "options": [
        "Set 60 RCUs for this table",
        "Set 120 RCUs for this table",
        "Set 30 RCUs for this table",
        "Set 240 RCUs for this table"
      ],
      "answerIndex": 1,
      "explanation": "8 KB = 2 units of 4 KB. A strongly consistent read uses 2 RCUs, and a transactional read uses **twice** that = 4 RCUs per read × 30 = **120 RCUs** · 60 RCUs is the standard strongly consistent figure without doubling, which is not enough · 30 RCUs assumes 1 RCU per read, which is far too low · 240 RCUs comes from applying the doubling twice, which pays for more than needed"
    },
    {
      "q": "A mobile game studio is about to launch a new game. It has no historical traffic data. It expects traffic to spike several times over within an hour after an ad goes live, and then to stay quiet for days afterward. The team stores player profiles in DynamoDB and has only two engineers. They need the table to absorb the spikes automatically **without having to set or adjust throughput in advance**. Which capacity mode should they choose?",
      "options": [
        "Provisioned mode with Auto Scaling set to a very high maximum",
        "Provisioned mode with reserved capacity sized for the expected peak",
        "On-demand capacity mode",
        "Provisioned mode with scheduled scaling during the launch window"
      ],
      "answerIndex": 2,
      "explanation": "On-demand supports unpredictable traffic without setting RCUs or WCUs, and it bills per request based on actual use · Provisioned Auto Scaling uses CloudWatch target tracking, which reacts more slowly than an instant spike, so it risks throttling, and you still have to set min and target values · Reserved capacity is a 1-3 year commitment for steady workloads, so it does not suit an unknown workload and you pay for it even when unused · Scheduled scaling requires knowing the peak time in advance, which this scenario does not allow"
    },
    {
      "q": "The `orders` table of an e-commerce platform has partition key `CustomerId` and sort key `OrderDate` (in ISO 8601 format). Support staff need to pull all of one customer's orders from the last 30 days to display on screen. The table has hundreds of millions of items and is read by several teams. The team wants to **read only the matching items so that it consumes the fewest RCUs**. Which operation should they use?",
      "options": [
        "Scan the whole table with a FilterExpression on CustomerId and OrderDate",
        "Query with CustomerId, then use a FilterExpression on OrderDate to filter the date range",
        "BatchGetItem with the keys for every date in that customer's 30-day range",
        "Query with CustomerId and a BETWEEN sort key condition on OrderDate"
      ],
      "answerIndex": 3,
      "explanation": "A Query with a key condition on the sort key lets DynamoDB read only the required range within a single partition, so RCUs are charged only for the items read · A Scan reads the whole table and then filters, charging RCUs for every item · A FilterExpression is applied after the items are read, so reading all of the customer's orders and then discarding some does not reduce RCUs · BatchGetItem requires the full primary key for every item (you would need to know each OrderDate), so it does not suit range lookups"
    },
    {
      "q": "A logistics platform's backend team runs a Query against a large table and filters with `status = ACTIVE` in a FilterExpression. The result set is very small, but the team found that RCUs consumed and latency have not decreased at all. The table's partition key is `WarehouseId`, and the table is already in production. The team wants to **reduce the number of items actually read**. What should they do?",
      "options": [
        "Create a GSI that uses `status` as its key and run the Query against that index instead",
        "Replace the FilterExpression with a ProjectionExpression to reduce the data returned",
        "Create an LSI that uses `status` as the sort key on the existing table",
        "Use a parallel Scan with multiple segments and filter on the server side with a FilterExpression"
      ],
      "answerIndex": 0,
      "explanation": "A FilterExpression is applied after items are read, so RCU consumption stays the same. The `status` attribute must be part of an index key so that the Query reads only matching items, which a GSI can do when added to the existing table · A ProjectionExpression reduces only the attributes returned, but RCUs are charged based on the full item size · An LSI can be created only when the table is created and it shares the table's partition key, so it cannot be added to an existing table · A parallel Scan still reads every item, only faster, and does not reduce RCUs"
    },
    {
      "q": "A data team at a retail company must load 1,000 new product records from a file into DynamoDB as quickly as possible. Every record is a new item of no more than 400 KB, and they do not all need to succeed together. Some records can fail and be retried. The team uses the AWS SDK and wants to reduce the number of round trips. How should they call the API?",
      "options": [
        "Call BatchWriteItem with 100 requests per call and retry UnprocessedItems with exponential backoff",
        "Call BatchWriteItem with 25 requests per call and retry UnprocessedItems with exponential backoff",
        "Call TransactWriteItems with 100 items per call and retry the whole transaction when a conflict occurs",
        "Call PutItem one item at a time from multiple threads, sending 1,000 requests from a single application"
      ],
      "answerIndex": 1,
      "explanation": "BatchWriteItem accepts up to 25 PutRequest or DeleteRequest items per call (up to 16 MB in total) and may return UnprocessedItems, which must be retried with exponential backoff · The limit of 100 belongs to BatchGetItem and TransactWriteItems, not BatchWriteItem · TransactWriteItems provides all-or-nothing behavior that the scenario does not need, and it charges twice the WCUs · Multi-threaded PutItem works but needs 1,000 round trips, which does not meet the goal of reducing round trips"
    },
    {
      "q": "A social media profile app must fetch 150 items (with all primary keys known) from a single table to build a feed page. The team wants to reduce the number of network round trips and use the API correctly within DynamoDB's limits. There is no transaction requirement. How should the team design the requests?",
      "options": [
        "Send all 150 keys in a single BatchGetItem call because the limit is 16 MB of data",
        "Split the keys into 6 BatchGetItem calls of 25 keys each because the maximum is 25 items",
        "Split the keys into at least 2 BatchGetItem calls (up to 100 items per call) and retry any UnprocessedKeys",
        "Send all 150 keys in a single TransactGetItems call to get a consistent result"
      ],
      "answerIndex": 2,
      "explanation": "BatchGetItem accepts up to **100 items or 16 MB** per call, so 150 keys must be split across at least 2 calls, and any UnprocessedKeys must be retried · 16 MB is only one of the two limits; the 100-item limit still applies · 25 items is the limit for BatchWriteItem, and using it here creates 6 round trips for no reason · TransactGetItems accepts 100 items per call and charges 2x RCUs even though the scenario does not need a transaction"
    },
    {
      "q": "The sign-up system of a fintech company must create a new user in the `Users` table and **must not overwrite** an existing record if the `UserId` already exists. A user might register twice from two devices at nearly the same moment, so two requests could arrive very close together. The team wants DynamoDB to decide atomically, with no window in which the two requests cannot see each other. What should they do?",
      "options": [
        "GetItem to check whether the UserId exists, then PutItem if it is not found",
        "A regular PutItem with `ReturnValues=ALL_OLD`, then check whether an old value came back",
        "Enable DynamoDB Streams and use Lambda to delete items that were overwritten later",
        "PutItem with the ConditionExpression `attribute_not_exists(UserId)`"
      ],
      "answerIndex": 3,
      "explanation": "DynamoDB evaluates the ConditionExpression atomically, so of two simultaneous requests only one passes the condition and the other receives a ConditionalCheckFailedException · GetItem followed by PutItem has a race window between the two calls, which allows an overwrite · `ALL_OLD` returns the old value after the overwrite has already happened, so it is not a safeguard · Streams with Lambda is an after-the-fact fix, and the original data is already lost (Streams does not keep it unless OLD_IMAGE is enabled and you design the rollback yourself)"
    },
    {
      "q": "A news website has dozens of web servers that count page views in DynamoDB. Each server increments the same item hundreds of times per second. No count can be lost due to overwrites, and the team does not need the count to be exactly once when requests are retried. It only needs to avoid losing counts from concurrent writes. Which approach is the **simplest**?",
      "options": [
        "UpdateItem with the UpdateExpression `SET ViewCount = ViewCount + :inc`",
        "GetItem to read the current value, then PutItem to write the incremented value back as the whole item",
        "Use a version attribute for optimistic locking and retry when a ConditionalCheckFailed error occurs",
        "Use TransactWriteItems with a ConditionCheck and an Update on every page view"
      ],
      "answerIndex": 0,
      "explanation": "An UpdateExpression that adds to a value atomically (an atomic counter) runs on the DynamoDB side without a prior read, so writes never overwrite each other and it uses the lowest WCUs · Reading and then writing back with PutItem causes lost updates when two servers read the same value · Optimistic locking causes many conflicts and retries with hundreds of writers, wasting RCUs, WCUs and latency · TransactWriteItems charges 2x WCUs and is more complex than needed for a simple counter"
    },
    {
      "q": "Two administrators of an online store's back office open the edit page for the same product at the same time, and each saves in turn. The first admin's changes are silently overwritten by the second (a lost update). The product data is stored as a single item in DynamoDB and updated with PutItem. The team wants to **prevent overwrites without managing locks themselves**. What should they do?",
      "options": [
        "Change the writes to atomic counters on each attribute of the product that is edited",
        "Store a version attribute and write with a ConditionExpression that checks the version first, then SET version + 1",
        "Use strongly consistent reads every time the edit page loads the product data",
        "Use TransactGetItems to read the product data before opening the edit page, then write it back with PutItem as before"
      ],
      "answerIndex": 1,
      "explanation": "Optimistic locking: read the version along with the data, then write with a ConditionExpression that checks the version has not changed. If someone else saved first, you get a ConditionalCheckFailedException and must reload · Atomic counters can add to numbers, but they do not prevent overwrites of other attributes on the item · Strongly consistent reads return the latest value at load time, but the first admin can still overwrite if the second admin saves while the page is open · A transactional read before editing is not tied to the later write, so it does not prevent lost updates"
    },
    {
      "q": "A game team is creating a new `GameScores` table (not yet created) with partition key `UserId` and sort key `GameTimestamp`. They need to query each user's top score sorted by `Score`, and they **must be able to use strongly consistent reads**, because the personal leaderboard page must show the latest score immediately. Which option should they choose?",
      "options": [
        "Create a GSI that uses UserId as the partition key and Score as the sort key",
        "Create a GSI, then set ConsistentRead to true when querying the index",
        "Create an LSI that uses UserId as the partition key and Score as the sort key when the table is created",
        "Create an LSI that uses Score as the partition key and UserId as the sort key"
      ],
      "answerIndex": 2,
      "explanation": "An LSI uses the same partition key as the table, can have a different sort key, supports strongly consistent reads, and must be created with the table · A GSI supports only eventually consistent reads no matter what is configured · Sending ConsistentRead=true with a GSI causes an error because GSIs do not support it · An LSI must use the table's existing partition key, so Score cannot be the partition key"
    },
    {
      "q": "A live order management system has an `orders` table with partition key `OrderId` and hundreds of millions of items. The team needs to add the ability to query orders by `CustomerId`, which is a different key from the existing partition key. The system accepts writes 24 hours a day and the team may not create a new table or stop the service. What should they do?",
      "options": [
        "Add an LSI that uses CustomerId as the sort key to the existing table",
        "Change the existing table's partition key to CustomerId with an UpdateTable command",
        "Enable DynamoDB Streams and have Lambda write a copy into a new table keyed by CustomerId",
        "Add a GSI that uses CustomerId as the partition key to the existing table"
      ],
      "answerIndex": 3,
      "explanation": "A GSI can be added to an existing table at any time, can have a different partition key from the table, and DynamoDB backfills it without stopping the service · An LSI can be created only when the table is created and must use the existing partition key · The primary key of a table cannot be changed with UpdateTable · Streams, Lambda and a new table would work, but it creates a second table to maintain, which is redundant and conflicts with the requirements"
    },
    {
      "q": "A provisioned `orders` table has WCUs = 1,000. Writes are sometimes throttled, even though CloudWatch shows that the main table is using only about 40% of its WCUs. The team found that a GSI has only 100 WCUs provisioned, and its partition key is `Status`, which has only a few possible values. The team wants to **fix the root cause of the throttling**. What should they do?",
      "options": [
        "Increase the GSI's WCUs and choose a GSI partition key that distributes items better than `Status`",
        "Increase the main table's WCUs to 2,000 so the writes get through",
        "Replace the GSI with an LSI because LSIs share the main table's capacity",
        "Put DAX in front of the table to accept writes, then write to the main table later"
      ],
      "answerIndex": 0,
      "explanation": "Writes to the main table are propagated to its GSIs. If a GSI does not have enough WCUs (or its partition key spreads items poorly, creating a hot partition), writes to the main table are throttled as well. You must increase the GSI's WCUs and choose a well-distributed key · Increasing the main table's WCUs does not help because the bottleneck is the GSI · An existing GSI cannot be converted into an LSI, and LSIs must be created when the table is created · DAX is a write-through cache that still writes to the actual table immediately; it does not buffer writes to reduce WCUs"
    },
    {
      "q": "An online concert ticket site has a few popular items that are read hundreds of thousands of times per minute during a sale opening. This causes `ProvisionedThroughputExceededException` on a single partition, even though the table has high RCUs. The app calls GetItem and Query directly through the AWS SDK. The team wants to reduce read latency and absorb the hot keys **with the fewest code changes**. What should they do?",
      "options": [
        "Deploy ElastiCache for Redis and write cache-aside logic in the application yourself",
        "Place a DAX cluster in front of the table and switch the client to the DAX endpoint",
        "Increase the table's RCUs above the calculated read demand for the popular items",
        "Switch the table to on-demand mode so partitions can serve more reads"
      ],
      "answerIndex": 1,
      "explanation": "DAX is an in-memory cache that is API-compatible with DynamoDB. It reduces latency to microseconds and absorbs hot reads by changing only the client's endpoint · ElastiCache requires you to write the cache-aside logic and invalidation yourself, so it requires more code changes · Adding RCUs does not bring latency down to microseconds, and each partition still has its own per-partition limit · On-demand still has per-partition limits (3,000 RCUs per second), so it does not fix a hot key or reduce latency"
    },
    {
      "q": "A retail company's sign-up app must send a welcome email every time a new user is added to the `Users` table. The code that writes to the table belongs to another team and cannot be changed. The email must include the name and package of the newly created user, and the team does not want the Lambda function to read back from the table again. What should they do?",
      "options": [
        "Enable DynamoDB Streams with KEYS_ONLY and use a Lambda event source mapping",
        "Set a Lambda function on an EventBridge schedule every minute to Scan for new items",
        "Enable DynamoDB Streams with NEW_IMAGE and use a Lambda event source mapping",
        "Set a TTL on new items and capture REMOVE events from the stream to send the email"
      ],
      "answerIndex": 2,
      "explanation": "NEW_IMAGE includes the entire item as it looks after the change in the stream record, so Lambda can use it immediately without changing the writer's code · KEYS_ONLY contains only the keys, which would force an extra GetItem and violates the requirement · A scheduled Scan consumes RCUs across the whole table and adds delay · TTL deletes items rather than notifying anyone, and REMOVE events happen at an unpredictable time after expiry"
    },
    {
      "q": "An insurance company's audit system must record which attributes of a policy item changed from their old values to new values every time the item is edited, so that auditors can compare them. The team will enable DynamoDB Streams and process them with Lambda, and it needs **all the data required for the comparison from a single stream record**. Which StreamViewType should it choose?",
      "options": [
        "Set StreamViewType to NEW_IMAGE, then have Lambda read the item's old values from the table with GetItem",
        "Set StreamViewType to OLD_IMAGE, then have Lambda read the item's new values from the table with GetItem",
        "Set StreamViewType to KEYS_ONLY, then have Lambda read both the old and new values from the table with GetItem",
        "Set StreamViewType to NEW_AND_OLD_IMAGES"
      ],
      "answerIndex": 3,
      "explanation": "NEW_AND_OLD_IMAGES includes the item both before and after the change, so attributes can be compared from one record · NEW_IMAGE has no old values, and reading the table later returns the value that has already been overwritten · OLD_IMAGE has no new values and requires an extra read from the table, which may have changed again · KEYS_ONLY includes only the keys, so the old value cannot be recovered from the stream, and it does not meet the single-record requirement"
    },
    {
      "q": "An e-learning website stores user session data in a DynamoDB table with tens of millions of items. Each session must expire after 30 minutes of inactivity. The team does not want to run a manual cleanup job, and wants DynamoDB to **delete expired items without consuming WCUs**. How should they configure this?",
      "options": [
        "Enable TTL on a Number attribute that stores the expiry time as Unix epoch seconds",
        "Enable TTL on a Number attribute that stores the expiry time as epoch milliseconds",
        "Enable TTL on a String attribute that stores the expiry time in ISO 8601 format",
        "Set a Lambda function on an EventBridge schedule every 5 minutes to Scan and call DeleteItem"
      ],
      "answerIndex": 0,
      "explanation": "TTL requires a Number attribute that stores the time as epoch **seconds**, and deletions made by TTL do not consume WCUs · Epoch milliseconds do not match the seconds unit that TTL expects, so the expiry time is interpreted incorrectly (it lands far in the future), and items are not deleted as intended · A String in ISO 8601 format does not work because TTL reads only Number attributes · A Scan with DeleteItem works but consumes RCUs and WCUs and requires you to maintain the Lambda function yourself"
    },
    {
      "q": "A team enabled TTL on the `sessions` table of an online banking app. A session expired at 10:00, but at 10:30 a user could still see that session's data through a Query. The team is concerned about security and wants the **web page to stop showing expired sessions immediately**, even though the items have not been physically deleted yet. What should they do?",
      "options": [
        "Have a Lambda function that listens for REMOVE events from the stream delete expired sessions from query results",
        "Use a FilterExpression that compares the expiry time with the current time when reading",
        "Increase the table's WCUs so the TTL process deletes items faster after they expire",
        "Switch reads to strongly consistent reads so the results exclude expired items"
      ],
      "answerIndex": 1,
      "explanation": "TTL deletes items in the background, usually within a few days after expiry (no timing is guaranteed), so expired items can still be read temporarily. You must filter at read time with a FilterExpression that compares the expiry attribute · REMOVE events occur only after the item is actually deleted, so they do not help during the waiting period · TTL does not consume WCUs, and its speed cannot be changed by adding capacity · Strongly consistent reads guarantee freshness of the data, but they do not hide items that have expired"
    },
    {
      "q": "A social app lets users upload profile photos of about 5 MB each. The app must store each photo's metadata and allow fast lookups by userId. The team already uses DynamoDB as its primary database. The team wants to **store the photos correctly and stay within DynamoDB's limits** with the simplest possible design. How should they design it?",
      "options": [
        "Split each photo into multiple 400 KB items in the same table, using a sort key for the chunk order",
        "Compress the photo with gzip in the app and store it as a Binary attribute in a single item",
        "Store the photos in S3 and keep the S3 object key and metadata in a DynamoDB item",
        "Request a higher item size limit for DynamoDB through Service Quotas, set to 10 MB"
      ],
      "answerIndex": 2,
      "explanation": "An item in DynamoDB can be at most 400 KB, including all attributes. A 5 MB photo must be stored in S3, with the key and metadata kept in DynamoDB · Chunking is technically possible, but you must write and reassemble the chunks yourself, it consumes many WCUs, and it is complex · gzip on an image that is already compressed barely shrinks it, and it still exceeds 400 KB · The item size limit is a hard limit, and it cannot be raised through a quota request"
    },
    {
      "q": "A game's log table uses the date (for example `2026-12-12`) as the partition key and a timestamp as the sort key. Every game server writes logs for the same day, so writes pile up on one partition and cause `ProvisionedThroughputExceededException`. The team wants to spread out the writes, but must still be able to retrieve the logs for **one server on a given day** knowing the exact partition key, without querying every shard. What should they do?",
      "options": [
        "Append a random suffix from 1 to N to the date on every write",
        "Switch the table to on-demand mode so one partition can accept more writes",
        "Double the table's WCUs so the partition can handle the load",
        "Append a suffix calculated from serverId (for example, a hash mod N) to the date"
      ],
      "answerIndex": 3,
      "explanation": "Write sharding with a calculated suffix derived from the data (such as serverId) spreads writes across multiple partitions, and you can still compute the key to read a given server's data directly · A random suffix distributes well, but reads must query every suffix and merge the results (scatter-gather) · On-demand does not remove the per-partition limit (1,000 WCUs) · Adding WCUs does not help when the bottleneck is a single partition"
    },
    {
      "q": "After a faulty deployment yesterday afternoon, new code wrote corrupted data to an e-commerce company's `orders` table until 14:35. The team wants to recover the data to the state at 14:32:10, which is **accurate to the second**. The target restore time is within the last 2 weeks, and the team has already enabled PITR. What should they do, and what is the result of the restore?",
      "options": [
        "Use a PITR restore, which creates a new table with data matching the chosen time",
        "Use a PITR restore, which overwrites the data in the existing table with the state at the chosen time",
        "Use an on-demand backup that AWS Backup creates every night, then restore it as a new table",
        "Use DynamoDB Streams to replay the changes backward and apply them to the existing table"
      ],
      "answerIndex": 0,
      "explanation": "PITR restores to any second within the last 1-35 days, and the result is a **new table** (it does not overwrite the existing one). You must then switch endpoints and recreate indexes and settings yourself · A PITR restore that overwrites the existing table does not exist · Nightly backups can recover only to the point of a backup, not to the second · Streams keeps change records for 24 hours and is not a restore tool (you would have to write code to replay them yourself)"
    },
    {
      "q": "The analytics team at an e-commerce company must analyze all the data in a DynamoDB table of several hundred GB with Amazon Athena (which reads files in S3), every month. The table receives production traffic at all times. The team wants to **avoid affecting the table's performance and avoid consuming RCUs**. What should they do?",
      "options": [
        "Run a Parallel Scan at night and write the results to S3 with Lambda",
        "Enable PITR and use DynamoDB's Export to S3",
        "Enable DynamoDB Streams and replay all the changes to S3 with Lambda",
        "Use a PartiQL SELECT to pull all the data from the table and copy it to S3 with the AWS CLI"
      ],
      "answerIndex": 1,
      "explanation": "Export to S3 requires PITR to be enabled and reads from the table's backup, so it consumes no RCUs and does not affect production traffic · A Parallel Scan and a PartiQL SELECT both consume RCUs and compete with production for capacity · Streams keeps changes for only 24 hours and does not contain the existing data"
    },
    {
      "q": "A QA team must delete all of the data in a test table that has 50 million items before starting a new performance test cycle every week. The schema, indexes and capacity settings are already stored as infrastructure code and can be recreated in one minute. The team wants to clear the table **with the least cost and time**. What should they do?",
      "options": [
        "Scan the whole table and call DeleteItem for each item using a Parallel Scan",
        "Scan the whole table and call BatchWriteItem with DeleteRequests, 25 items per call",
        "Call DeleteTable, then create the table again with the same schema",
        "Set a TTL on every item so they all expire immediately, then wait for DynamoDB to delete them all"
      ],
      "answerIndex": 2,
      "explanation": "DeleteTable is not charged per item and completes quickly, and the table can be recreated immediately from IaC · Scan plus DeleteItem requires paying RCUs for the Scan and WCUs for deleting every item (50 million items) · BatchWriteItem reduces the number of calls but still consumes WCUs per item and requires a Scan first · TTL does not guarantee when deletion happens (it can take several days), and every item must first be updated to set the attribute, which consumes WCUs"
    },
    {
      "q": "A health company's mobile app lets users sign in through Cognito and access DynamoDB directly with temporary credentials from an identity pool. Each user must be able to access only the items whose partition key matches their own identity. The team wants to enforce this rule at the IAM level under **least privilege**, without a backend acting as an intermediary. How should they configure it?",
      "options": [
        "Have the role use `dynamodb:Attributes` to limit each user to the attributes they can access in every row",
        "Create a separate DynamoDB table for each user and restrict permissions using that table's resource ARN",
        "Attach a Cognito user pool group to a role that can access the entire table, and let the app filter the results",
        "Have the identity pool's role use `dynamodb:LeadingKeys` compared with the Cognito identity ID using ForAllValues:StringEquals"
      ],
      "answerIndex": 3,
      "explanation": "`dynamodb:LeadingKeys` restricts access at the row level based on the partition key value, and it can be tied to the user's identity policy variable. This is fine-grained access control that follows least privilege · `dynamodb:Attributes` restricts access at the column level, not the row level · A table per user does not scale and is not the pattern DynamoDB recommends · A group role grants access to the whole table, which is more than needed, and relying on client-side filtering is not secure"
    },
    {
      "q": "A business analyst at a retail company is familiar with SQL and wants to look up items in an existing DynamoDB table using `SELECT ... WHERE` syntax from the Console and the AWS CLI, without learning the DynamoDB-specific API. The data is in the table (not in S3), and the team does not want to set up any extra service or connector. What should they use?",
      "options": [
        "PartiQL through ExecuteStatement",
        "Amazon Athena with the DynamoDB connector",
        "The DynamoDB Query API with a KeyConditionExpression",
        "An AWS Glue ETL job that converts the table into files and then queries them"
      ],
      "answerIndex": 0,
      "explanation": "PartiQL is a SQL-compatible language that DynamoDB supports natively (in the Console, with the CLI `execute-statement` command, and in the SDKs) · Athena requires a federated connector (Lambda) to be set up, which is an extra configuration that is not part of the DynamoDB console or CLI · The Query API uses DynamoDB's own expression syntax, not SQL · A Glue ETL job requires creating a job and moves the data out of the table"
    },
    {
      "q": "An administrator runs the `aws dynamodb scan` command against a large table from the CLI to export all of its data, but gets a timeout partway through. The team wants the CLI to keep retrieving every item by paginating automatically, but to **reduce the amount of data requested per API call**. Which option should they use?",
      "options": [
        "`--max-items` to limit the total number of items the CLI returns",
        "`--page-size` to set the number of items per API call",
        "`--starting-token` to start reading from the position of the previous NextToken",
        "`--projection-expression` to select only the attributes needed"
      ],
      "answerIndex": 1,
      "explanation": "`--page-size` reduces the number of items in each request the CLI sends, while the CLI still paginates to retrieve everything, so it can reduce timeouts · `--max-items` limits the total number of items returned, so the data is incomplete · `--starting-token` is used to continue from the previous page when max-items has cut the output. It does not reduce the size of each call · `--projection-expression` reduces the number of attributes but does not change how many items are read per call"
    }
  ]
};

export default topic;
