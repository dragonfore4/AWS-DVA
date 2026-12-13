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
          "text": "**Amazon DynamoDB** เป็น **fully managed**, **serverless**, **NoSQL** database ที่ AWS ดูแลให้ทั้งหมด ไม่ต้องจัดการ server เอง สามารถ scale ได้ในระดับ massive (millions of requests per second, trillions of rows, 100s of TB storage) มี performance ระดับ **single-digit millisecond** latency ที่สม่ำเสมอ"
        },
        {
          "type": "paragraph",
          "text": "DynamoDB เป็นแบบ **key-value** และ **document** model ข้อมูลถูก replicate ข้าม **3 Availability Zones (AZ)** โดยอัตโนมัติ ทำให้มี **high availability** และ durability สูง รวมเข้ากับ IAM สำหรับ security/authorization/administration ได้ดี และมีต้นทุนต่ำพร้อม auto scaling"
        },
        {
          "type": "heading",
          "text": "NoSQL vs SQL Database"
        },
        {
          "type": "bulletList",
          "items": [
            "**NoSQL** databases ไม่รองรับ **query joins** (หรือรองรับจำกัด) และไม่มีการทำ aggregation แบบ SUM, AVG ฝั่ง database",
            "NoSQL databases scale แบบ **horizontally** (เพิ่ม node) ต่างจาก SQL ที่มักจะ scale แบบ vertical",
            "ข้อมูลทุกอย่างที่ query ควรอยู่ใน row/item เดียว (denormalized) เพราะไม่มี join",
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
          "text": "DynamoDB ประกอบด้วย **Tables** แต่ละ table มี **Primary Key** (ต้องกำหนดตอนสร้างและเปลี่ยนไม่ได้) แต่ละ table มี **Items** (เทียบเท่า rows) จำนวนไม่จำกัด และแต่ละ item มี **Attributes** (เทียบเท่า columns) ที่สามารถเพิ่มได้ตลอดเวลา และเป็น **null** ได้"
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
          "type": "subCard",
          "title": "1) Partition Key only (Hash)",
          "desc": "Primary key เป็น attribute เดียว เช่น User_ID ค่า partition key ต้องเป็น **unique** สำหรับทุก item และต้อง **diverse** (กระจายค่าหลากหลาย) เพื่อให้กระจายข้อมูลข้าม partitions ได้ดี"
        },
        {
          "type": "subCard",
          "title": "2) Partition Key + Sort Key (Composite)",
          "desc": "Primary key เป็น 2 attributes รวมกัน เช่น User_ID (partition) + Game_Timestamp (sort) ค่า combination ต้อง **unique** สำหรับแต่ละ item ข้อมูลถูก group ตาม partition key และ sort เรียงตาม sort key. Sort key เดิมเรียกว่า Range key"
        },
        {
          "type": "heading",
          "text": "Data Types ที่รองรับ"
        },
        {
          "type": "bulletList",
          "items": [
            "**Scalar Types**: String, Number, Binary, Boolean, Null",
            "**Document Types**: List, Map (รองรับ nested JSON)",
            "**Set Types**: String Set, Number Set, Binary Set"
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
          "desc": "ระบุ **RCU (Read Capacity Units)** และ **WCU (Write Capacity Units)** ล่วงหน้า จ่ายตาม capacity ที่ provision ไว้ รองรับ **Auto Scaling** เพื่อปรับ throughput ตามโหลด และสามารถใช้ **Burst Capacity** ชั่วคราว ถ้าเกินจะเจอ ProvisionedThroughputExceededException. เหมาะกับ workload ที่คาดการณ์ได้ ราคาถูกกว่าเมื่อ traffic สม่ำเสมอ"
        },
        {
          "type": "subCard",
          "title": "On-Demand Mode",
          "desc": "Read/Write scale ขึ้นลงอัตโนมัติตาม workload ไม่ต้องวางแผน capacity จ่ายตามที่ใช้จริง (per request) หน่วยเป็น **RRU/WRU (Read/Write Request Units)** ไม่มี throttling จาก capacity ราคาแพงกว่า provisioned ราว 2.5 เท่า เหมาะกับ traffic ที่ **unpredictable/spiky** หรือ workload ใหม่ที่ไม่รู้ pattern"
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
          "text": "**Basic Operations (APIs)** ของ DynamoDB แบ่งเป็นกลุ่ม **Write**, **Read** และ **Batch**"
        },
        {
          "type": "heading",
          "text": "Write: PutItem / UpdateItem / DeleteItem"
        },
        {
          "type": "bulletList",
          "items": [
            "**PutItem**: สร้าง item ใหม่ หรือ **แทนที่ทั้ง item** ถ้า primary key เดิมมีอยู่ (ใช้ WCU)",
            "**UpdateItem**: แก้ **เฉพาะ attribute** ของ item ที่มีอยู่ หรือสร้าง item ใหม่ถ้ายังไม่มี (upsert) รองรับ **Atomic Counter**",
            "**DeleteItem**: ลบ item เดียว (เลือกใส่ condition ได้) | **DeleteTable**: ลบทั้ง table เร็วกว่า DeleteItem ทีละตัวมาก"
          ]
        },
        {
          "type": "heading",
          "text": "Read: GetItem / Query / Scan"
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
          "type": "bulletList",
          "items": [
            "**Query** ดึง items ตาม **partition key value** (ต้องระบุ =) และ optional sort key condition (=, <, <=, >, >=, between, begins_with)",
            "**FilterExpression**: กรองผลลัพธ์ **ฝั่ง server หลังจาก Query อ่านข้อมูลเสร็จ แต่ก่อนส่งกลับมาหาเรา** ใช้ได้เฉพาะ **non-key attributes** (ห้ามใส่ partition key / sort key ใน filter) และ **ไม่ลด RCU ที่ใช้** เพราะ filter หลังอ่านแล้ว ส่วนข้อจำกัด 1 MB นับก่อน filter",
            "Query มีประสิทธิภาพดีกว่า Scan มาก เพราะอ่านเฉพาะ partition ที่เกี่ยวข้อง",
            "Query ได้สูงสุด 1 MB ของข้อมูลต่อครั้ง ใช้ **pagination** เพื่ออ่านต่อ"
          ]
        },
        {
          "type": "heading",
          "text": "Scan Operation"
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
          "type": "bulletList",
          "items": [
            "**BatchGetItem**: อ่านได้สูงสุด **100 items** และ **16 MB** ต่อ call (ข้ามหลาย table ได้) ถ้าเกินหรือโดน throttle จะคืนผลบางส่วนพร้อม **UnprocessedKeys** ให้ retry ส่วนที่เหลือ (ขอเกิน 100 items -> `ValidationException`)",
            "**BatchWriteItem**: **PutRequest / DeleteRequest** สูงสุด **25 requests** และ **16 MB** ต่อ call, แต่ละ item ไม่เกิน **400 KB** ทำ **UpdateItem ไม่ได้**, ทำหลาย operation กับ item เดียวกันใน batch เดียวไม่ได้ ส่วนที่ทำไม่สำเร็จจะอยู่ใน **UnprocessedItems** ต้อง retry ด้วย **exponential backoff**",
            "Batch **ไม่ใช่ transaction**: บาง item อาจสำเร็จ บาง item ล้มเหลว (ถ้าต้อง all-or-nothing ใช้ **TransactWriteItems**)"
          ]
        },
        {
          "type": "paragraph",
          "text": "**ProjectionExpression** = ระบุ attribute ที่จะ return กลับมา (เหมือน SELECT columns). **FilterExpression** = กรอง item หลังอ่าน (ใช้ได้กับ non-key attribute, ไม่ช่วยประหยัด RCU). **Pagination** = เมื่อผลลัพธ์เกิน 1 MB จะมี LastEvaluatedKey ให้ส่งต่อใน ExclusiveStartKey ครั้งถัดไป"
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
          "text": "DynamoDB รองรับการเขียนแบบมีเงื่อนไขเพื่อป้องกัน race condition และ data corruption โดยใช้ **ConditionExpression**"
        },
        {
          "type": "heading",
          "text": "Conditional Writes"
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
          "text": "**Atomic Counter** ใช้ UpdateItem กับ **UpdateExpression** แบบ ADD (เช่น SET attr = attr + :val) เพื่อเพิ่ม/ลดค่า number attribute แบบ atomic โดยไม่ต้องอ่านก่อน เหมาะกับ use case เช่น นับจำนวน website visits, view count ทำงานได้แม้มี concurrent updates"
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
          "desc": "เป็น **alternative sort key** สำหรับ table โดยใช้ **partition key เดียวกัน** กับ base table. ต้องสร้างตอน **create table เท่านั้น** (เพิ่ม/ลบ/แก้ภายหลังไม่ได้). มีได้สูงสุด **5 LSI** ต่อ table. ใช้ RCU/WCU **ร่วมกับ base table** (ไม่มี throughput แยก). รองรับ attribute projection: KEYS_ONLY, INCLUDE, ALL"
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
          "body": "ถ้า **writes ถูก throttle บน GSI** -> main table ก็จะถูก throttle ตามไปด้วย แม้ WCU ของ main table จะเหลือก็ตาม! ดังนั้นต้องเลือก GSI partition key ที่ดีและ provision WCU ให้ GSI เพียงพอ. ส่วน LSI ใช้ throughput ร่วมกับ base table จึงไม่มีปัญหานี้",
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
          "text": "**PartiQL** เป็น SQL-compatible query language สำหรับ DynamoDB รองรับ **SELECT, INSERT, UPDATE, DELETE** ใช้ได้ทั้งใน **console, NoSQL Workbench, CLI และ API** (**ExecuteStatement / BatchExecuteStatement / ExecuteTransaction**) ไม่มี JOIN"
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
          "text": "**Optimistic Locking** ใช้ **version number attribute** เพื่อให้แน่ใจว่า item ไม่ถูกแก้โดยคนอื่นก่อนที่เราจะ update/delete. แต่ละ write จะตรวจว่า version ตรงกับที่อ่านมาหรือไม่ (ใช้ ConditionExpression เทียบ version) ถ้าตรงจึงเขียนและเพิ่ม version ขึ้น 1 ถ้าไม่ตรงแสดงว่ามีคนแก้ไปแล้ว -> เขียนล้มเหลว"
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
          "text": "**DAX (DynamoDB Accelerator)** เป็น **fully managed, in-memory cache** สำหรับ DynamoDB โดยเฉพาะ ช่วยลด latency จาก milliseconds เหลือ **microseconds** สำหรับ cached reads แบบ seamless (ไม่ต้องแก้ application logic — ใช้ DAX API ที่ compatible กับ DynamoDB API)"
        },
        {
          "type": "bulletList",
          "items": [
            "แก้ปัญหา **hot key** (อ่าน item เดิมซ้ำ ๆ จำนวนมาก) ได้ดี",
            "**TTL ของ cache** default **5 นาที** (300 วินาที) ปรับได้",
            "DAX มี 2 caches: **Item Cache** (สำหรับ GetItem/BatchGetItem) และ **Query Cache** (สำหรับ Query/Scan)",
            "Cluster มีได้สูงสุด **10 nodes** ต่อ cluster, แนะนำ multi-AZ (อย่างน้อย 3 nodes ใน production)",
            "Secured ด้วย encryption at rest (KMS), VPC, IAM, CloudTrail"
          ]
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
          "text": "**DynamoDB Streams** เป็น ordered stream ของ item-level modifications (create/update/delete) ใน table ใช้สำหรับ react ต่อการเปลี่ยนแปลงแบบ real-time ข้อมูลใน stream เก็บไว้ **24 ชั่วโมง**"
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
          "body": "ถ้าโจทย์ต้องการ **trigger Lambda เมื่อมีข้อมูลใหม่/เปลี่ยน** ใน DynamoDB (เช่น ส่ง welcome email เมื่อมี user ใหม่) -> เปิด **DynamoDB Streams** แล้วต่อ **Lambda trigger** ผ่าน Event Source Mapping. ต้องเปิด Streams ก่อน Lambda ถึงจะอ่าน records ตั้งแต่ตอนนั้นเป็นต้นไป (records ก่อนหน้าจะไม่เห็น)",
          "title": "Tips: Streams + Lambda"
        },
        {
          "type": "bulletList",
          "items": [
            "**Shard**: Streams ถูกแบ่งเป็น shard (จัดการอัตโนมัติ) ต่างจาก Kinesis Data Streams ที่ตั้ง shard เอง",
            "Records ที่ **ไม่ถูกเก็บย้อนหลัง** — จะเห็นเฉพาะการเปลี่ยนแปลงหลังเปิด Streams",
            "Lambda ต้องมี IAM permission อ่าน stream (`dynamodb:GetRecords`, `GetShardIterator`, `DescribeStream`, `ListStreams`) | สำหรับเก็บนานกว่า 24 ชม. หรือ fan-out มากให้ใช้ **Kinesis Data Streams for DynamoDB**"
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
          "type": "bulletList",
          "items": [
            "**TTL** ลบ item โดยอัตโนมัติหลังจากเวลาที่กำหนด (expiry timestamp ใน Unix epoch seconds)",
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
            "**`--page-size`**: จำนวน item ต่อ **API call** (default 1000) — ใช้ลด timeout เมื่อ table ใหญ่ CLI ยังดึงครบทุกหน้าให้",
            "**`--max-items`**: จำนวน item สูงสุดที่ **CLI คืนทั้งหมด** — ถ้ามีเหลือ จะคืน **`NextToken`**",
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
          "type": "bulletList",
          "items": [
            "มี 2 modes: **Read Transactions** (TransactGetItems) และ **Write Transactions** (TransactWriteItems)",
            "เป็น **strongly consistent** reads สำหรับ transactional reads",
            "**ใช้ capacity 2 เท่า**: transactional write ใช้ **2 WCU** ต่อ item (1 KB), transactional read ใช้ **2 RCU** ต่อ item (4 KB) เพราะต้อง prepare + commit",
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
          "type": "bulletList",
          "items": [
            "**Exponential Backoff** เมื่อเจอ exception (SDK ทำ retry แบบ exponential backoff ให้อัตโนมัติ)",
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
          "body": "ProvisionedThroughputExceededException -> ใช้ **exponential backoff** (SDK ทำให้) + แก้ design. ConditionalCheckFailedException -> conditional write ไม่ผ่าน (ปกติในกรณี optimistic locking). ทั้งสองตัวเป็น error ที่ข้อสอบชอบถาม",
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
          "type": "bulletList",
          "items": [
            "**ล้างทั้ง table**: **DeleteTable แล้วสร้างใหม่** (เร็วและถูกกว่า Scan + DeleteItem ทีละ item มาก)",
            "**คัดลอก table**: backup/restore, export/import ผ่าน S3",
            "**DynamoDB Streams -> Kinesis Data Streams** ส่งต่อได้ | **TTL attribute** ต้องเป็น Number"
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
          "type": "bulletList",
          "items": [
            "**IAM fine-grained access**: ใช้ condition **`dynamodb:LeadingKeys`** จำกัดให้ผู้ใช้เข้าถึงเฉพาะ item ที่ partition key ตรงกับตัวเอง (ชื่อ key เป็นพหูพจน์ และต้องใช้ร่วมกับตัวปรับ **`ForAllValues`** เช่น `ForAllValues:StringEquals`)",
            "**Encryption at rest** ด้วย **KMS** (เปิดตลอด) และ **TLS** ระหว่างทาง  |  **VPC endpoint (gateway)** เพื่อเข้าถึงโดยไม่ออก internet"
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "**Encryption at rest** มี 3 แบบ: **AWS owned key** (default, ฟรี), **AWS managed key** (`aws/dynamodb`), **customer managed key** (KMS CMK) — เปิดตลอดเวลา ปิดไม่ได้",
            "**Authentication/authorization**: IAM — ใช้ **IAM role** กับ application (ไม่ฝัง access key) | **Web Identity Federation / Cognito** ให้ mobile app เข้าถึงแบบจำกัดสิทธิ์ผ่าน `dynamodb:LeadingKeys`",
            "**CloudTrail** บันทึก API call ระดับ control plane และ data plane (ถ้าเปิด data events)"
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
      "q": "บริษัท IoT แห่งหนึ่งเก็บข้อมูล sensor จากโรงงานลง DynamoDB table แบบ provisioned โดยมี gateway หลายตัวเขียนรวมกันเฉลี่ย 50 items ต่อวินาที แต่ละ item ขนาด 2.5 KB ตารางนี้ถูกอ่านโดย dashboard เป็นครั้งคราวเท่านั้น ทีมต้องการตั้งค่า write capacity ให้ **เพียงพอพอดีโดยไม่ถูก throttle** ควร provision กี่ WCU?",
      "options": [
        "ตั้ง 125 WCU",
        "ตั้ง 150 WCU",
        "ตั้ง 100 WCU",
        "ตั้ง 250 WCU"
      ],
      "answerIndex": 1,
      "explanation": "1 WCU เขียน item ขนาดไม่เกิน 1 KB ได้ 1 ครั้ง/วินาที และขนาดจะถูกปัดขึ้นเป็นทวีคูณของ 1 KB ดังนั้น 2.5 KB = 3 WCU ต่อ item × 50 items/วินาที = **150 WCU** · 125 WCU ได้จากการคิด 2.5 KB เป็น 2.5 WCU (ไม่ปัดขึ้น) ซึ่งจะ throttle · 100 WCU ได้จากการปัดเป็น 2 KB ซึ่งน้อยเกินไป · 250 WCU คือการคิดตามจำนวน item × 5 ซึ่งเกินจำเป็นและเสียเงินโดยไม่ได้ประโยชน์"
    },
    {
      "q": "ระบบรายงานการเงินของบริษัทอ่าน item ขนาด 9 KB จาก DynamoDB table แบบ provisioned เฉลี่ย 80 ครั้งต่อวินาที ผู้ใช้ต้องเห็นยอดล่าสุดทันทีที่มีการอัปเดตจากระบบอื่นเสมอ จึงอ่านด้วย strongly consistent read ทีมต้องการ provision read capacity ให้ **พอดีกับ pattern นี้** ควรตั้งกี่ RCU?",
      "options": [
        "ตั้ง 180 RCU",
        "ตั้ง 360 RCU",
        "ตั้ง 240 RCU",
        "ตั้ง 120 RCU"
      ],
      "answerIndex": 2,
      "explanation": "1 RCU = strongly consistent read ขนาด 4 KB ได้ 1 ครั้ง/วินาที ปัดขึ้นเป็นทวีคูณของ 4 KB ดังนั้น 9 KB = 3 RCU ต่อครั้ง × 80 = **240 RCU** · 180 RCU มาจากการไม่ปัดขึ้น (9/4 = 2.25 × 80) ซึ่งผิดเพราะต้องปัดขึ้นเป็นทวีคูณของ 4 KB · 120 RCU คือค่าของ eventually consistent read (1.5 × 80) ไม่พอสำหรับ strongly consistent และจะ throttle · 360 RCU คิด 4.5 RCU ต่อครั้งซึ่งเกินจำเป็นและไม่ตรงกับกฎการคำนวณ"
    },
    {
      "q": "แอป product catalog ของร้านค้าออนไลน์อ่าน item ขนาด 6 KB จาก DynamoDB ประมาณ 100 ครั้งต่อวินาที ข้อมูลสินค้าอัปเดตไม่บ่อยและหน้าเว็บยอมให้เห็นข้อมูลเก่ากว่าเสี้ยววินาทีได้ ใช้ SDK ค่า default ทีมต้องการ provision RCU ให้ **ประหยัดที่สุดโดยไม่ถูก throttle** ควรตั้งกี่ RCU?",
      "options": [
        "ตั้งค่า 200 RCU",
        "ตั้งค่า 150 RCU",
        "ตั้งค่า 50 RCU",
        "ตั้งค่า 100 RCU"
      ],
      "answerIndex": 3,
      "explanation": "6 KB ปัดขึ้นเป็น 8 KB = 2 หน่วยของ 4 KB เมื่อเป็น strongly consistent จะใช้ 2 RCU และ eventually consistent (default ของ GetItem/Query) ใช้ครึ่งหนึ่ง = 1 RCU ต่อครั้ง × 100 = **100 RCU** · 200 RCU คือค่าของ strongly consistent ซึ่งจ่ายเกินจำเป็น · 150 RCU เกิดจากการคิด 6 KB เป็น 1.5 หน่วยแบบไม่ปัดขึ้น · 50 RCU คือการคิด 0.5 RCU ต่อครั้งซึ่งไม่ถูกเพราะต้องปัดขนาดก่อน จึงจะ throttle"
    },
    {
      "q": "ระบบโอนเงินของธนาคารเล็ก ๆ ใช้ `TransactWriteItems` เพื่อให้การอัปเดตยอดสำเร็จแบบ all-or-nothing แต่ละ transaction แก้ item เพียง 1 รายการขนาด 1.5 KB ระบบทำประมาณ 20 transactions ต่อวินาที บน table แบบ provisioned ทีมต้องการ provision write capacity ให้ **พอดีกับ transactional write** ควรตั้งกี่ WCU?",
      "options": [
        "ตั้งค่า 80 WCU",
        "ตั้งค่า 40 WCU",
        "ตั้งค่า 60 WCU",
        "ตั้งค่า 30 WCU"
      ],
      "answerIndex": 0,
      "explanation": "1.5 KB ปัดขึ้นเป็น 2 KB = 2 WCU และ transactional write ใช้ capacity เป็น **2 เท่า** (ขั้น prepare + commit) = 4 WCU ต่อ transaction × 20 = **80 WCU** · 40 WCU คือค่าของ write ปกติ (ไม่คูณ 2) ซึ่งจะ throttle · 60 WCU เกิดจากคูณ 2 กับ 1.5 แบบไม่ปัดขนาดเป็น 2 KB ก่อน แล้วปัดเป็น 3 · 30 WCU คือการคิด 1.5 WCU × 20 โดยไม่ปัดและไม่คูณสอง"
    },
    {
      "q": "บริการจองที่นั่งของสายการบินใช้ `TransactGetItems` อ่านข้อมูลที่นั่งขนาด 8 KB เพื่อให้ได้ snapshot ที่สอดคล้องกัน วินาทีละ 30 ครั้ง (1 item ต่อ transaction) บน table แบบ provisioned ทีมต้องการตั้ง **read capacity ให้พอดีกับ transactional read** ควรตั้งกี่ RCU?",
      "options": [
        "ตั้ง 60 RCU ให้ table นี้",
        "ตั้ง 120 RCU ให้ table นี้",
        "ตั้ง 30 RCU ให้ table นี้",
        "ตั้ง 240 RCU ให้ table นี้"
      ],
      "answerIndex": 1,
      "explanation": "8 KB = 2 หน่วยของ 4 KB ซึ่ง strongly consistent ใช้ 2 RCU และ transactional read ใช้ **2 เท่า** = 4 RCU ต่อครั้ง × 30 = **120 RCU** · 60 RCU คือค่าของ strongly consistent ปกติ (ไม่คูณสอง) ซึ่งไม่พอ · 30 RCU คือการคิด 1 RCU ต่อครั้งซึ่งน้อยเกินไปมาก · 240 RCU เกิดจากการคูณซ้ำสองรอบจึงจ่ายเกินจำเป็น"
    },
    {
      "q": "สตาร์ตอัปเกมกำลังจะเปิดตัวเกมมือถือใหม่ ยังไม่มีข้อมูล traffic ย้อนหลังเลย คาดว่าอาจพุ่งหลายเท่าในชั่วโมงเดียวหลังโฆษณาออกและเงียบเป็นวันหลังจากนั้น ทีมจะเก็บ player profile ใน DynamoDB และมีวิศวกรแค่ 2 คน ต้องการให้ table รับ spike ได้เองโดย **ไม่ต้องกำหนดหรือปรับค่า throughput ล่วงหน้า** ควรเลือกโหมดใด?",
      "options": [
        "Provisioned mode พร้อม Auto Scaling ที่ตั้ง max สูงมาก",
        "Provisioned mode พร้อม reserved capacity ตาม peak ที่คาดไว้",
        "On-demand capacity mode",
        "Provisioned mode พร้อม scheduled scaling ช่วงเปิดตัวเกม"
      ],
      "answerIndex": 2,
      "explanation": "On-demand รองรับ traffic ที่คาดเดาไม่ได้โดยไม่ต้องกำหนด RCU/WCU และคิดเงินต่อ request ตามที่ใช้จริง · Auto Scaling ของ provisioned ใช้ CloudWatch target tracking ที่ตอบสนองช้ากว่าการพุ่งแบบทันที จึงเสี่ยง throttle และยังต้องตั้ง min/target · reserved capacity เป็นการผูกสัญญา 1-3 ปีสำหรับ workload คงที่ ไม่เหมาะกับ workload ที่ไม่รู้ปริมาณและจ่ายเต็มแม้ไม่ใช้ · scheduled scaling ต้องรู้เวลา peak ล่วงหน้า ซึ่งสถานการณ์นี้ไม่รู้"
    },
    {
      "q": "table orders ของแพลตฟอร์มอีคอมเมิร์ซมี partition key `CustomerId` และ sort key `OrderDate` (รูปแบบ ISO 8601) ฝ่ายซัพพอร์ตต้องการดึงออเดอร์ทั้งหมดของลูกค้ารายหนึ่งในช่วง 30 วันล่าสุดมาแสดงบนหน้าจอ table มีหลายร้อยล้าน item และถูกอ่านโดยหลายทีม ทีมต้องการ **อ่านเฉพาะ item ที่ตรงเงื่อนไขเพื่อใช้ RCU น้อยที่สุด** ควรใช้ operation ใด?",
      "options": [
        "Scan ทั้ง table ด้วย FilterExpression บน CustomerId และ OrderDate",
        "Query ด้วย CustomerId แล้วใช้ FilterExpression บน OrderDate เพื่อกรองช่วงวันที่",
        "BatchGetItem ด้วยรายการ key ที่เป็นทุกวันที่ในช่วง 30 วันของลูกค้านั้น",
        "Query ด้วย CustomerId และ sort key condition BETWEEN บน OrderDate"
      ],
      "answerIndex": 3,
      "explanation": "Query ที่ใช้ key condition บน sort key ให้ DynamoDB ไปอ่านเฉพาะช่วงที่ต้องการใน partition เดียว จึงคิด RCU เฉพาะ item ที่อ่าน · Scan อ่านทั้ง table แล้วค่อยกรอง คิด RCU ของทุก item · FilterExpression ทำงานหลังอ่านแล้ว จึงอ่านออเดอร์ทั้งหมดของลูกค้าแล้วค่อยทิ้งส่วนที่ไม่ต้องการ RCU ไม่ลด · BatchGetItem ต้องรู้ primary key เต็มทุกตัว (ต้องรู้ OrderDate แต่ละรายการ) ทำให้ไม่เหมาะกับการค้นหาตามช่วง"
    },
    {
      "q": "ทีม backend ของแพลตฟอร์มโลจิสติกส์ใช้ Query กับ table ขนาดใหญ่โดยกรอง `status = ACTIVE` ผ่าน FilterExpression ผลลัพธ์ที่ส่งกลับมีน้อยมาก แต่ทีมพบว่า RCU ที่ใช้และ latency ไม่ลดลงเลย table มี partition key เป็น `WarehouseId` และมีอยู่แล้วในโปรดักชัน ทีมต้องการ **ลดจำนวน item ที่ต้องอ่านจริง ๆ** ควรทำอย่างไร?",
      "options": [
        "สร้าง GSI ที่ใช้ `status` เป็น key แล้ว Query บน index นั้นแทน",
        "เปลี่ยน FilterExpression เป็น ProjectionExpression เพื่อลดข้อมูลที่ส่งกลับ",
        "สร้าง LSI ที่ใช้ `status` เป็น sort key ให้ table ที่มีอยู่แล้ว",
        "ใช้ Parallel Scan หลาย segment แล้วกรองด้วย FilterExpression ฝั่ง server"
      ],
      "answerIndex": 0,
      "explanation": "FilterExpression ถูกใช้หลังอ่าน item แล้ว จึงเสีย RCU เท่าเดิม ต้องให้ status อยู่ใน key ของ index เพื่อให้ Query อ่านเฉพาะ item ที่ตรง ซึ่งทำได้ด้วย GSI ที่เพิ่มกับ table เดิมได้ · ProjectionExpression ลดเฉพาะ attribute ที่ส่งกลับ แต่ RCU คิดจากขนาด item เต็ม · LSI สร้างได้เฉพาะตอนสร้าง table และใช้ partition key เดียวกันกับ table จึงเพิ่มกับ table เดิมไม่ได้ · Parallel Scan ยังอ่านทุก item แค่เร็วขึ้น ไม่ได้ลด RCU"
    },
    {
      "q": "ทีมข้อมูลของบริษัทค้าปลีกต้องโหลดข้อมูลสินค้าใหม่ 1,000 รายการจากไฟล์ลง DynamoDB ให้เร็วที่สุด ทุกรายการเป็น item ใหม่ ขนาดไม่เกิน 400 KB และไม่ต้องสำเร็จพร้อมกันทั้งหมด ยอมให้บางรายการล้มเหลวแล้ว retry ได้ ทีมใช้ AWS SDK และต้องการลดจำนวน round trip ควรเรียก API อย่างไร?",
      "options": [
        "BatchWriteItem ครั้งละ 100 requests แล้ว retry UnprocessedItems ด้วย exponential backoff",
        "BatchWriteItem ครั้งละ 25 requests แล้ว retry UnprocessedItems ด้วย exponential backoff",
        "TransactWriteItems ครั้งละ 100 items แล้ว retry ทั้ง transaction เมื่อเกิด conflict",
        "PutItem ทีละรายการแบบ multi-thread พร้อมกัน 1,000 request จากแอปเดียว"
      ],
      "answerIndex": 1,
      "explanation": "BatchWriteItem รับได้สูงสุด 25 PutRequest/DeleteRequest ต่อ call (รวมไม่เกิน 16 MB) และอาจคืน UnprocessedItems ที่ต้อง retry พร้อม exponential backoff · limit 100 เป็นของ BatchGetItem/TransactWriteItems ไม่ใช่ BatchWriteItem · TransactWriteItems ให้ all-or-nothing ซึ่งไม่จำเป็นและคิด WCU เป็น 2 เท่า · PutItem แบบ multi-thread ทำได้แต่ใช้ 1,000 round trip ซึ่งไม่ตอบข้อกำหนดลด round trip"
    },
    {
      "q": "แอป profile ของโซเชียลมีเดียต้องดึง item 150 รายการ (รู้ primary key ครบทุกตัว) จาก table เดียวเพื่อสร้างหน้า feed ทีมต้องการลดจำนวน network round trip และใช้งาน API ให้ถูกต้องตาม limit ของ DynamoDB โดยไม่มีข้อกำหนดเรื่อง transaction ทีมควรออกแบบ request อย่างไร?",
      "options": [
        "ส่ง 150 keys ใน BatchGetItem call เดียวเพราะ limit อยู่ที่ขนาดข้อมูล 16 MB",
        "แบ่งเป็น 6 calls ของ BatchGetItem ละ 25 keys เพราะรับได้สูงสุด 25 items",
        "แบ่งเป็นอย่างน้อย 2 calls ของ BatchGetItem (≤ 100 items ต่อ call) และ retry UnprocessedKeys",
        "ส่ง 150 keys ใน TransactGetItems call เดียวเพื่อให้ได้ผลสอดคล้องกัน"
      ],
      "answerIndex": 2,
      "explanation": "BatchGetItem รับได้สูงสุด **100 items หรือ 16 MB** ต่อ call ดังนั้น 150 keys ต้องแบ่งอย่างน้อย 2 calls และต้อง retry UnprocessedKeys เมื่อมี · 16 MB เป็นเพียงหนึ่งในสอง limit ยังติดเพดาน 100 items ด้วย · 25 items เป็น limit ของ BatchWriteItem ซึ่งทำให้ได้ 6 round trip โดยไม่จำเป็น · TransactGetItems รับได้ 100 items ต่อ call และคิด RCU 2 เท่า ทั้งที่ไม่ได้ต้องการ transaction"
    },
    {
      "q": "ระบบสมัครสมาชิกของบริษัท fintech ต้องสร้างผู้ใช้ใหม่ใน table Users โดย **ห้ามเขียนทับ** ถ้า `UserId` นั้นมีอยู่แล้ว ผู้ใช้อาจกดสมัครซ้ำจากสองอุปกรณ์พร้อมกัน ทำให้มี request สองตัวเข้ามาใกล้เคียงกันมาก ทีมต้องการให้ DynamoDB ตัดสินเองแบบ atomic โดยไม่มีช่วงเวลาที่สอง request มองไม่เห็นกัน ควรทำอย่างไร?",
      "options": [
        "GetItem ตรวจว่ามี UserId ก่อน แล้วค่อย PutItem ถ้าไม่พบ",
        "PutItem ปกติพร้อม `ReturnValues=ALL_OLD` แล้วตรวจว่ามีค่าเดิมคืนมาหรือไม่",
        "เปิด DynamoDB Streams แล้วใช้ Lambda ลบ item ที่ถูกเขียนทับภายหลัง",
        "PutItem พร้อม ConditionExpression `attribute_not_exists(UserId)`"
      ],
      "answerIndex": 3,
      "explanation": "ConditionExpression ถูกประเมินแบบ atomic ฝั่ง DynamoDB ดังนั้นสอง request พร้อมกันจะมีเพียงหนึ่งตัวผ่านเงื่อนไข อีกตัวได้ ConditionalCheckFailedException · GetItem แล้วค่อย PutItem มีช่วง race ระหว่างสอง call ทำให้เขียนทับได้ · `ALL_OLD` คืนค่าเดิมหลังเขียนทับไปแล้ว ไม่ใช่การป้องกัน · Streams + Lambda เป็นการแก้ไขภายหลัง ข้อมูลเดิมสูญไปแล้ว (Streams ไม่เก็บไว้ให้กู้ถ้าไม่ได้เปิด OLD_IMAGE และออกแบบ rollback เอง)"
    },
    {
      "q": "เว็บไซต์ข่าวมี web server หลายสิบเครื่องที่นับจำนวนการดูหน้า (page views) ลง DynamoDB โดยแต่ละเครื่องเพิ่มค่าหลายร้อยครั้งต่อวินาทีบน item เดียวกัน ตัวเลขห้ามหายเพราะการเขียนทับกัน และทีมไม่ต้องการให้ตัวเลขนี้เป็นค่าที่แม่นยำถึงระดับ exactly-once เมื่อ request ถูก retry แค่ไม่เสียการนับจากการแย่งกันเขียน ควรใช้วิธีใดที่ **เรียบง่ายที่สุด**?",
      "options": [
        "UpdateItem ด้วย UpdateExpression `SET ViewCount = ViewCount + :inc`",
        "GetItem อ่านค่าปัจจุบัน แล้ว PutItem เขียนค่าที่บวกแล้วกลับไปทั้ง item",
        "ใช้ version attribute ทำ optimistic locking และ retry เมื่อเกิด ConditionalCheckFailed",
        "ใช้ TransactWriteItems ทำ ConditionCheck แล้ว Update ในทุกการดูหน้า"
      ],
      "answerIndex": 0,
      "explanation": "UpdateExpression ที่บวกค่าแบบ atomic (atomic counter) ทำงานฝั่ง DynamoDB โดยไม่ต้องอ่านก่อน จึงไม่มีการเขียนทับกัน และใช้ WCU ต่ำสุด · อ่านแล้วเขียนกลับด้วย PutItem เกิด lost update เมื่อสอง server อ่านค่าเดียวกัน · optimistic locking ทำให้เกิดการ conflict และ retry จำนวนมากเมื่อมี writer หลายร้อยตัว เสียทั้ง RCU/WCU และ latency · TransactWriteItems คิด WCU 2 เท่าและซับซ้อนเกินความจำเป็นสำหรับการนับเลขอย่างเดียว"
    },
    {
      "q": "ระบบหลังบ้านของร้านค้าออนไลน์มีผู้ดูแลสองคนเปิดหน้าแก้ไขข้อมูลสินค้าเดียวกันพร้อมกัน แล้วบันทึกทีละคน ทำให้การแก้ไขของคนแรกถูกเขียนทับโดยไม่รู้ตัว (lost update) ข้อมูลสินค้าถูกเก็บเป็น item เดียวใน DynamoDB และอัปเดตด้วย PutItem ทีมต้องการ **ป้องกันการเขียนทับโดยไม่ต้องจัดการ lock เอง** ควรทำอย่างไร?",
      "options": [
        "เปลี่ยนการเขียนเป็น atomic counter กับ attribute ของสินค้าแต่ละตัวที่ถูกแก้ไข",
        "เก็บ version attribute แล้วเขียนด้วย ConditionExpression เทียบ version ก่อน SET version + 1",
        "เปิด strongly consistent read ทุกครั้งที่หน้าแก้ไขโหลดข้อมูลสินค้า",
        "ใช้ TransactGetItems อ่านข้อมูลสินค้าก่อนเปิดหน้าแก้ไข แล้วใช้ PutItem เขียนกลับตามเดิม"
      ],
      "answerIndex": 1,
      "explanation": "Optimistic locking: อ่าน version มาพร้อมข้อมูล แล้วเขียนด้วย ConditionExpression ที่ตรวจว่า version ยังเท่าเดิม ถ้ามีคนแก้ก่อนจะได้ ConditionalCheckFailedException และต้องโหลดใหม่ · atomic counter ใช้บวกตัวเลขได้ แต่ไม่ได้ป้องกันการเขียนทับ attribute อื่นของ item · strongly consistent read ทำให้อ่านค่าล่าสุดตอนโหลด แต่ผู้ดูแลคนแรกยังเขียนทับได้หากคนที่สองบันทึกระหว่างที่หน้าเปิดอยู่ · transactional read ก่อนเขียนไม่ผูกกับการเขียนภายหลังจึงไม่กัน lost update"
    },
    {
      "q": "ทีมเกมกำลังสร้าง table GameScores ใหม่ (ยังไม่ได้สร้าง) โดยมี partition key `UserId` และ sort key `GameTimestamp` ต้องการ query หา top score ของแต่ละผู้ใช้โดยเรียงตาม `Score` และ **ต้องใช้ strongly consistent read ได้** เพราะหน้า leaderboard ส่วนตัวต้องเห็นคะแนนล่าสุดทันที ควรเลือกอะไร?",
      "options": [
        "สร้าง GSI ที่ใช้ UserId เป็น partition key และ Score เป็น sort key",
        "สร้าง GSI แล้วตั้ง ConsistentRead เป็น true ตอน Query index",
        "สร้าง LSI ที่ใช้ UserId เป็น partition key และ Score เป็น sort key ตอนสร้าง table",
        "สร้าง LSI ที่ใช้ Score เป็น partition key และ UserId เป็น sort key"
      ],
      "answerIndex": 2,
      "explanation": "LSI ใช้ partition key เดียวกับ table, มี sort key อื่นได้ และรองรับ strongly consistent read แต่ต้องสร้างตอนสร้าง table · GSI รองรับเฉพาะ eventually consistent read ไม่ว่าจะตั้งค่าอะไร · การส่ง ConsistentRead=true กับ GSI จะเกิด error เพราะ GSI ไม่รองรับ · LSI ต้องใช้ partition key เดิมของ table ไม่สามารถใช้ Score เป็น partition key ได้"
    },
    {
      "q": "ระบบ order management ที่ใช้งานจริงอยู่แล้วมี table orders ที่ partition key `OrderId` ปริมาณหลายร้อยล้าน item ทีมต้องการเพิ่มความสามารถในการ query ออเดอร์ตาม `CustomerId` ซึ่งเป็น key คนละตัวกับ partition key เดิม ระบบรับ write ตลอด 24 ชั่วโมงและห้ามสร้าง table ใหม่หรือหยุดบริการ ควรทำอย่างไร?",
      "options": [
        "เพิ่ม LSI ที่ใช้ CustomerId เป็น sort key กับ table ที่มีอยู่",
        "เปลี่ยน partition key ของ table เดิมเป็น CustomerId ด้วยคำสั่ง UpdateTable",
        "เปิด DynamoDB Streams แล้วให้ Lambda เขียนสำเนาลง table ใหม่ที่มี CustomerId เป็น key",
        "เพิ่ม GSI ที่ใช้ CustomerId เป็น partition key กับ table ที่มีอยู่"
      ],
      "answerIndex": 3,
      "explanation": "GSI เพิ่มกับ table ที่มีอยู่ได้ทุกเมื่อ มี partition key ต่างจาก table ได้ และ DynamoDB จะ backfill ให้เองโดยไม่ต้องหยุดบริการ · LSI สร้างได้เฉพาะตอนสร้าง table และต้องใช้ partition key เดิม · primary key ของ table เปลี่ยนด้วย UpdateTable ไม่ได้ · Streams + Lambda + table ใหม่ใช้งานได้แต่เป็น table ใหม่ที่ต้องดูแล ซ้ำซ้อนและขัดกับข้อกำหนด"
    },
    {
      "q": "table orders แบบ provisioned มี WCU = 1,000 พบว่า write บางครั้งถูก throttle ทั้งที่ CloudWatch แสดงการใช้ WCU ของ table หลักเพียงประมาณ 40% ทีมตรวจพบว่ามี GSI ที่ provision WCU ไว้เพียง 100 และมี partition key เป็น `Status` ซึ่งมีค่าไม่กี่แบบ ทีมต้องการ **แก้ไขที่ต้นเหตุของ throttle** ควรทำอย่างไร?",
      "options": [
        "เพิ่ม WCU ของ GSI และเลือก partition key ของ GSI ให้กระจายตัวดีกว่า `Status`",
        "เพิ่ม WCU ของ table หลักเป็น 2,000 เพื่อให้ write ผ่านได้",
        "เปลี่ยน GSI เป็น LSI เพราะ LSI ใช้ capacity ของ table หลักร่วมกัน",
        "เปิด DAX หน้า table เพื่อรับ write แล้วค่อยเขียนลง table หลัก"
      ],
      "answerIndex": 0,
      "explanation": "การเขียน table หลักจะถูกเขียนต่อไปยัง GSI ด้วย ถ้า GSI มี WCU ไม่พอ (หรือ partition key กระจายไม่ดีจนเป็น hot partition) การ write ที่ table หลักจะถูก throttle ด้วย ต้องเพิ่ม WCU ของ GSI และเลือก key ที่กระจายดี · เพิ่ม WCU ของ table หลักไม่ช่วยเพราะคอขวดอยู่ที่ GSI · แปลง GSI เป็น LSI ทำไม่ได้กับ index ที่มีอยู่ และ LSI ต้องสร้างตอนสร้าง table · DAX เป็น write-through cache ที่ยังเขียนลง table จริงทันที ไม่ได้ buffer เพื่อลด WCU"
    },
    {
      "q": "เว็บขายตั๋วคอนเสิร์ตมีสินค้ายอดนิยมไม่กี่ item ที่ถูกอ่านซ้ำเป็นแสนครั้งต่อนาทีช่วงเปิดขาย ทำให้เกิด `ProvisionedThroughputExceededException` ที่ partition เดียว ทั้งที่ table ตั้ง RCU สูงแล้ว แอปใช้ AWS SDK เรียก GetItem/Query ตรง ๆ ทีมต้องการลด latency ของการอ่านและดูดซับ hot key **โดยแก้โค้ดน้อยที่สุด** ควรทำอย่างไร?",
      "options": [
        "วาง ElastiCache for Redis และเขียน logic cache-aside เองในแอปพลิเคชัน",
        "วาง DAX cluster หน้า table และเปลี่ยน client ไปใช้ DAX endpoint",
        "เพิ่ม RCU ของ table ให้สูงกว่าจำนวน read ที่คำนวณได้ของ item ยอดนิยม",
        "เปลี่ยน table เป็น on-demand mode เพื่อให้ partition รับ read ได้มากขึ้น"
      ],
      "answerIndex": 1,
      "explanation": "DAX เป็น in-memory cache ที่ API-compatible กับ DynamoDB ลด latency ระดับ microsecond และดูดซับ hot read โดยเปลี่ยนแค่ client/endpoint · ElastiCache ต้องเขียน logic cache-aside และ invalidation เองจึงแก้โค้ดมากกว่า · เพิ่ม RCU ไม่ทำให้ latency ระดับ microsecond และแต่ละ partition มี limit ต่อ partition อยู่ดี · on-demand ก็ยังมี limit ต่อ partition (3,000 RCU/วินาที) จึงไม่แก้ hot key และไม่ลด latency"
    },
    {
      "q": "แอปสมัครสมาชิกของบริษัทค้าปลีกต้องส่งอีเมลต้อนรับทุกครั้งที่มีผู้ใช้ใหม่ถูกเพิ่มลง table Users โดยโค้ดที่เขียน table เป็นของทีมอื่นและห้ามแก้ อีเมลต้องแสดงชื่อและแพ็กเกจของผู้ใช้ที่เพิ่งสร้าง และทีมไม่ต้องการให้ Lambda อ่านกลับไปที่ table เพิ่มอีกครั้ง ควรทำอย่างไร?",
      "options": [
        "เปิด DynamoDB Streams แบบ KEYS_ONLY แล้วใช้ Lambda event source mapping",
        "ตั้ง Lambda ตาม EventBridge schedule ทุกนาทีเพื่อ Scan หา item ใหม่",
        "เปิด DynamoDB Streams แบบ NEW_IMAGE แล้วใช้ Lambda event source mapping",
        "ตั้ง TTL ที่ item ใหม่แล้วจับ event REMOVE จาก stream เพื่อส่งอีเมล"
      ],
      "answerIndex": 2,
      "explanation": "NEW_IMAGE ส่ง item ทั้งชุดหลังเปลี่ยนมาใน stream record ให้ Lambda ใช้ได้ทันทีโดยไม่ต้องแก้โค้ดผู้เขียน · KEYS_ONLY มีเฉพาะ key ทำให้ต้อง GetItem เพิ่ม ซึ่งขัดข้อกำหนด · Scheduled Scan เสีย RCU ทั้ง table และมีความหน่วง · TTL ลบ item ทิ้ง ไม่ใช่การแจ้งผู้ใช้ใหม่ และ REMOVE event เกิดภายหลังเวลาที่ไม่แน่นอน"
    },
    {
      "q": "ระบบ audit ของบริษัทประกันต้องบันทึกว่า attribute ใดของ policy item เปลี่ยนจากค่าเดิมเป็นค่าใหม่ทุกครั้งที่มีการแก้ไข เพื่อส่งให้ผู้ตรวจสอบเปรียบเทียบ ทีมจะเปิด DynamoDB Streams และใช้ Lambda ประมวลผล และต้องการ **ได้ข้อมูลครบสำหรับเปรียบเทียบจาก stream record เดียว** ควรเลือก StreamViewType ใด?",
      "options": [
        "ตั้ง StreamViewType เป็น NEW_IMAGE แล้วให้ Lambda อ่านค่าเดิมของ item จาก table ด้วย GetItem",
        "ตั้ง StreamViewType เป็น OLD_IMAGE แล้วให้ Lambda อ่านค่าใหม่ของ item จาก table ด้วย GetItem",
        "ตั้ง StreamViewType เป็น KEYS_ONLY แล้วให้ Lambda อ่านทั้งค่าเดิมและค่าใหม่จาก table ด้วย GetItem",
        "ตั้ง StreamViewType เป็น NEW_AND_OLD_IMAGES"
      ],
      "answerIndex": 3,
      "explanation": "NEW_AND_OLD_IMAGES ส่งทั้ง item ก่อนและหลังเปลี่ยน จึงเปรียบเทียบ attribute ได้จาก record เดียว · NEW_IMAGE ไม่มีค่าเดิม และการอ่านจาก table ภายหลังได้ค่าที่ถูกเขียนทับไปแล้ว · OLD_IMAGE ไม่มีค่าใหม่ และต้องอ่านเพิ่มจาก table ซึ่งอาจเปลี่ยนไปอีกแล้ว · KEYS_ONLY มีเฉพาะ key ค่าเดิมกู้กลับมาจาก table ไม่ได้ และไม่ตรงเงื่อนไข record เดียว"
    },
    {
      "q": "เว็บไซต์ e-learning เก็บข้อมูล session ผู้ใช้ใน DynamoDB table ที่มีหลายสิบล้าน item แต่ละ session ต้องหมดอายุหลัง 30 นาทีไม่มีการใช้งาน ทีมไม่อยากรัน job ลบเอง และต้องการให้ DynamoDB **ลบ item ที่หมดอายุแล้วโดยไม่เสีย WCU** ควรตั้งค่าอย่างไร?",
      "options": [
        "เปิด TTL บน attribute แบบ Number ที่เก็บเวลาหมดอายุเป็น Unix epoch วินาที",
        "เปิด TTL บน attribute แบบ Number ที่เก็บเวลาหมดอายุเป็น epoch มิลลิวินาที",
        "เปิด TTL บน attribute แบบ String ที่เก็บเวลาหมดอายุในรูปแบบ ISO 8601",
        "ตั้ง Lambda ตาม EventBridge schedule ทุก 5 นาทีเพื่อ Scan แล้วเรียก DeleteItem"
      ],
      "answerIndex": 0,
      "explanation": "TTL ต้องเป็น attribute ชนิด Number ที่เก็บเวลาเป็น epoch **วินาที** และการลบด้วย TTL ไม่คิด WCU · ค่า epoch มิลลิวินาทีไม่ตรงหน่วยวินาทีที่ TTL คาดหวัง ทำให้เวลาหมดอายุไม่ตรงตามต้องการ (เป็นเวลาในอนาคตไกลมาก) item จึงไม่ถูกลบตามที่ตั้งใจ · String ISO 8601 ใช้ไม่ได้เพราะ TTL อ่านเฉพาะ Number · Scan + DeleteItem ใช้ได้แต่เสีย RCU/WCU และต้องดูแล Lambda เอง"
    },
    {
      "q": "ทีมเปิด TTL บน table sessions ของแอปธนาคารออนไลน์แล้ว session หนึ่งหมดอายุตอน 10:00 แต่ผู้ใช้ยังเห็นข้อมูล session นั้นผ่านการ Query เมื่อเวลา 10:30 ทีมกังวลเรื่องความปลอดภัยและต้องการให้ **หน้าเว็บไม่แสดง session ที่หมดอายุแล้วทันที** แม้ item ยังไม่ถูกลบจริง ควรทำอย่างไร?",
      "options": [
        "ให้ Lambda ที่ฟัง REMOVE event ของ stream ลบ session ที่หมดอายุแล้วออกจากผลการ Query",
        "ใช้ FilterExpression เทียบเวลาหมดอายุกับเวลาปัจจุบันตอนอ่าน",
        "เพิ่ม WCU ของ table เพื่อให้กระบวนการ TTL ลบ item ได้เร็วขึ้นหลังหมดอายุ",
        "เปลี่ยนการอ่านเป็น strongly consistent read เพื่อให้ผลไม่รวม item ที่หมดอายุ"
      ],
      "answerIndex": 1,
      "explanation": "TTL ลบ item แบบ background โดยปกติภายในไม่กี่วันหลังหมดอายุ (ไม่รับประกันเวลา) item จึงยังอ่านได้ชั่วคราว ต้องกรองตอนอ่านด้วย FilterExpression ที่เทียบ expiry · REMOVE event เกิดหลังลบจริง จึงไม่ช่วยช่วงรอ · TTL ไม่ใช้ WCU และปรับความเร็วด้วย capacity ไม่ได้ · strongly consistent read รับประกันแค่ความใหม่ของข้อมูล ไม่ได้ซ่อน item ที่หมดอายุ"
    },
    {
      "q": "แอปโซเชียลให้ผู้ใช้อัปโหลดรูปโปรไฟล์ขนาดไฟล์ละประมาณ 5 MB แล้วต้องเก็บ metadata ของรูปและให้ค้นหาตาม userId ได้เร็ว ทีมใช้ DynamoDB เป็นฐานข้อมูลหลักอยู่แล้ว และต้องการ **เก็บรูปให้ถูกวิธีและอยู่ใน limit ของ DynamoDB** โดยทำงานเรียบง่ายที่สุด ควรออกแบบอย่างไร?",
      "options": [
        "แบ่งรูปเป็นหลาย item ขนาด 400 KB ใน table เดียวกันด้วย sort key ลำดับ chunk",
        "บีบอัดรูปด้วย gzip ในแอปแล้วเก็บเป็น Binary attribute ใน item เดียว",
        "เก็บรูปใน S3 และเก็บ S3 object key กับ metadata ไว้ใน item ของ DynamoDB",
        "ขอเพิ่ม limit ขนาด item ของ DynamoDB ผ่าน Service Quotas เป็น 10 MB"
      ],
      "answerIndex": 2,
      "explanation": "item ใน DynamoDB มีขนาดสูงสุด 400 KB รวม attribute ทั้งหมด รูป 5 MB ต้องเก็บใน S3 และเก็บ key/metadata ใน DynamoDB · แบ่ง chunk ได้ในทางเทคนิคแต่ต้องเขียน/ประกอบเอง ใช้ WCU มากและซับซ้อน · gzip รูปที่บีบอัดมาแล้วแทบไม่เล็กลง ยังเกิน 400 KB · limit ขนาด item เป็น hard limit ขอเพิ่มไม่ได้"
    },
    {
      "q": "table เก็บ log ของเกมออนไลน์ใช้ partition key เป็นวันที่ (เช่น `2026-12-12`) และ sort key เป็น timestamp ทุกเซิร์ฟเวอร์เกมเขียน log วันเดียวกันจึงกองที่ partition เดียวและเจอ `ProvisionedThroughputExceededException` ทีมต้องการกระจายการเขียน แต่ยังต้องดึง log ของ **เซิร์ฟเวอร์หนึ่งในวันหนึ่ง** ได้โดยรู้ partition key ที่แน่นอนโดยไม่ต้อง query ทุก shard ควรทำอย่างไร?",
      "options": [
        "เติม random suffix 1..N ต่อท้ายวันที่ในทุกการเขียน",
        "เปลี่ยน table เป็น on-demand mode เพื่อให้ partition เดียวรองรับ write ได้มากขึ้น",
        "เพิ่ม WCU ของ table เป็นสองเท่าเพื่อให้ partition รองรับ load ได้",
        "เติม suffix ที่คำนวณจาก serverId (เช่น hash แล้ว mod N) ต่อท้ายวันที่"
      ],
      "answerIndex": 3,
      "explanation": "write sharding ด้วย calculated suffix ที่มาจากข้อมูล (เช่น serverId) กระจายการเขียนข้ามหลาย partition และยังคำนวณ key กลับมาอ่านข้อมูลของ server นั้นได้โดยตรง · random suffix กระจายดีแต่การอ่านต้อง query ทุก suffix แล้วรวมผล (scatter-gather) · on-demand ไม่ยกเลิก limit ต่อ partition (1,000 WCU) · เพิ่ม WCU ไม่ช่วยเมื่อคอขวดอยู่ที่ partition เดียว"
    },
    {
      "q": "หลัง deployment ผิดพลาดเมื่อวานบ่าย โค้ดใหม่เขียนข้อมูลเสียหายลง table orders ของบริษัทอีคอมเมิร์ซจนถึงเวลา 14:35 ทีมต้องการกู้ข้อมูลกลับไปที่เวลา 14:32:10 ซึ่งเป็น **ระดับวินาที** โดยเวลาย้อนหลังที่ต้องการอยู่ภายใน 2 สัปดาห์ (ทีมเปิด PITR ไว้แล้ว) ควรทำอย่างไร และผลของการ restore คืออะไร?",
      "options": [
        "ใช้ PITR restore ซึ่งสร้าง table ใหม่ที่ข้อมูลตรงกับเวลาที่เลือก",
        "ใช้ PITR restore ซึ่งเขียนทับข้อมูลใน table เดิมกลับไปที่เวลาที่เลือก",
        "ใช้ on-demand backup ที่ AWS Backup สร้างทุกคืนแล้ว restore เป็น table ใหม่",
        "ใช้ DynamoDB Streams replay การเปลี่ยนแปลงย้อนหลังกลับมาที่ table เดิม"
      ],
      "answerIndex": 0,
      "explanation": "PITR restore ได้ทุกวินาทีย้อนหลังได้ 1-35 วัน และผลคือ **table ใหม่** (ไม่ทับ table เดิม) ที่ต้องสลับ endpoint/ตั้ง index ตามเอง · restore แบบเขียนทับ table เดิมไม่มี · backup รายคืนกู้ได้เฉพาะจุดของ backup ไม่ใช่ระดับวินาที · Streams เก็บ change ไว้ 24 ชั่วโมงและไม่ใช่เครื่องมือ restore (ต้องเขียนโค้ด replay เอง)"
    },
    {
      "q": "ทีม analytics ของบริษัทอีคอมเมิร์ซต้องวิเคราะห์ข้อมูลทั้งหมดของ DynamoDB table ขนาดหลายร้อย GB ด้วย Amazon Athena (ซึ่งอ่านไฟล์ใน S3) เป็นรอบเดือน table ตัวนี้รับ traffic production ตลอดเวลา ทีมต้องการ **ไม่กระทบ performance ของ table และไม่ใช้ RCU** ควรทำอย่างไร?",
      "options": [
        "ใช้ Parallel Scan ในช่วงกลางคืนแล้วเขียนผลลง S3 ด้วย Lambda",
        "เปิด PITR แล้วใช้ Export to S3 ของ DynamoDB",
        "เปิด DynamoDB Streams แล้ว replay การเปลี่ยนแปลงทั้งหมดลง S3 ด้วย Lambda",
        "ใช้ PartiQL SELECT ดึงข้อมูลทั้ง table แล้ว copy ไป S3 ด้วย AWS CLI"
      ],
      "answerIndex": 1,
      "explanation": "Export to S3 ต้องเปิด PITR และอ่านจาก backup ของ table จึงไม่ใช้ RCU และไม่กระทบ traffic · Parallel Scan และ PartiQL SELECT เสีย RCU และแย่ง capacity กับ production · Streams เก็บ change ไว้เพียง 24 ชั่วโมง ไม่มีข้อมูลที่มีอยู่เดิม"
    },
    {
      "q": "ทีม QA ต้องล้างข้อมูลทั้งหมดของ table ทดสอบที่มี 50 ล้าน item ก่อนเริ่มรอบทดสอบประสิทธิภาพรอบใหม่ทุกสัปดาห์ schema, index และ capacity settings ถูกเก็บเป็น infrastructure code อยู่แล้วและสร้างซ้ำได้ใน 1 นาที ทีมต้องการล้าง **ด้วยค่าใช้จ่ายและเวลาน้อยที่สุด** ควรทำอย่างไร?",
      "options": [
        "Scan ทั้ง table แล้วเรียก DeleteItem ทีละ item ด้วย Parallel Scan",
        "Scan ทั้ง table แล้วเรียก BatchWriteItem แบบ DeleteRequest ครั้งละ 25 รายการ",
        "DeleteTable แล้วสร้าง table ใหม่ด้วย schema เดิม",
        "ตั้ง TTL ให้ทุก item หมดอายุทันทีแล้วรอ DynamoDB ลบให้ครบ"
      ],
      "answerIndex": 2,
      "explanation": "DeleteTable ไม่คิดค่าต่อ item และเสร็จเร็ว สร้างใหม่จาก IaC ได้ทันที · Scan + DeleteItem ต้องจ่าย RCU สำหรับ Scan และ WCU สำหรับการลบทุก item (50 ล้านรายการ) · BatchWriteItem ลดจำนวน call แต่ยังคิด WCU ต่อ item และต้อง Scan · TTL ไม่รับประกันเวลาลบ (อาจนานหลายวัน) และต้อง update attribute ทุก item ก่อน ซึ่งเสีย WCU"
    },
    {
      "q": "แอปมือถือของบริษัทสุขภาพให้ผู้ใช้ login ผ่าน Cognito แล้วเข้าถึง DynamoDB โดยตรงด้วย credentials ชั่วคราวจาก identity pool แต่ละผู้ใช้ต้องเข้าถึงได้เฉพาะ item ที่ partition key ตรงกับ identity ของตัวเองเท่านั้น ทีมต้องการบังคับกฎนี้ที่ระดับ IAM ตาม **least privilege** โดยไม่ต้องมี backend เป็นตัวกลาง ควรตั้งค่าอย่างไร?",
      "options": [
        "ให้ role ใช้ `dynamodb:Attributes` เพื่อจำกัดเฉพาะ attribute ที่ผู้ใช้แต่ละคนเข้าถึงได้ในทุกแถว",
        "สร้าง DynamoDB table แยกต่อผู้ใช้แล้วจำกัดสิทธิ์ด้วย resource ARN ของ table นั้น",
        "ให้ Cognito user pool group ผูกกับ role ที่เข้าถึงทั้ง table แล้วให้แอปกรองผลเอง",
        "ให้ role ของ identity pool ใช้ `dynamodb:LeadingKeys` เทียบกับ Cognito identity ID แบบ ForAllValues:StringEquals"
      ],
      "answerIndex": 3,
      "explanation": "`dynamodb:LeadingKeys` จำกัดระดับแถวตามค่า partition key และผูกกับ policy variable ของ identity ผู้ใช้ได้ จึงเป็น fine-grained access control ที่ least privilege · `dynamodb:Attributes` จำกัดระดับคอลัมน์ ไม่ใช่แถว · table ต่อผู้ใช้ไม่ scalable และไม่ใช่รูปแบบที่ DynamoDB แนะนำ · group role ให้สิทธิ์ทั้ง table เกินจำเป็นและให้ฝั่ง client กรองซึ่งไม่ปลอดภัย"
    },
    {
      "q": "นักวิเคราะห์ธุรกิจของบริษัทค้าปลีกคุ้นเคยกับ SQL และต้องการค้นหา item ใน DynamoDB table ที่มีอยู่ผ่าน Console และ AWS CLI ด้วย syntax แบบ SELECT ... WHERE โดยไม่ต้องเรียนรู้ API เฉพาะของ DynamoDB ข้อมูลอยู่ใน table (ไม่ใช่ S3) และทีมไม่ต้องการตั้งค่าบริการหรือ connector เพิ่ม ควรใช้อะไร?",
      "options": [
        "PartiQL ผ่าน ExecuteStatement",
        "Amazon Athena พร้อม DynamoDB connector",
        "DynamoDB Query API ด้วย KeyConditionExpression",
        "AWS Glue ETL job ที่แปลง table เป็นไฟล์แล้ว query"
      ],
      "answerIndex": 0,
      "explanation": "PartiQL เป็นภาษา SQL-compatible ที่ DynamoDB รองรับในตัว (Console, CLI `execute-statement`, SDK) · Athena ต้องตั้ง federated connector (Lambda) ซึ่งเป็นการตั้งค่าเพิ่มและไม่ได้ใช้ใน DynamoDB console/CLI · Query API ใช้ expression ของ DynamoDB ไม่ใช่ SQL · Glue ETL ต้องสร้าง job และแปลงข้อมูลออกจาก table"
    },
    {
      "q": "ผู้ดูแลระบบรันคำสั่ง `aws dynamodb scan` กับ table ขนาดใหญ่ผ่าน CLI เพื่อ export ข้อมูลทั้งหมด แต่เจอ timeout ระหว่างรัน ทีมต้องการให้ CLI ยังคงดึงข้อมูลครบทุก item ด้วยการแบ่งหน้าให้เองอัตโนมัติ แต่ **ลดปริมาณข้อมูลที่ขอต่อหนึ่ง API call** ลง ควรใช้ option ใด?",
      "options": [
        "`--max-items` เพื่อจำกัดจำนวน item ที่ CLI คืนทั้งหมด",
        "`--page-size` เพื่อกำหนดจำนวน item ต่อ API call",
        "`--starting-token` เพื่อเริ่มอ่านจากตำแหน่งของ NextToken ครั้งก่อน",
        "`--projection-expression` เพื่อเลือกเฉพาะ attribute ที่ต้องการ"
      ],
      "answerIndex": 1,
      "explanation": "`--page-size` ลดจำนวน item ต่อ request ที่ CLI ส่งไป ขณะที่ CLI ยังแบ่งหน้าเพื่อดึงครบเอง จึงลด timeout ได้ · `--max-items` จำกัดจำนวน item รวมที่คืนมา ทำให้ข้อมูลไม่ครบ · `--starting-token` ใช้เริ่มต่อจากหน้าที่แล้วเมื่อ max-items ตัดผล ไม่ลดขนาดต่อ call · `--projection-expression` ลดจำนวน attribute แต่ไม่เปลี่ยนจำนวน item ที่อ่านต่อ call"
    }
  ]
};

export default topic;
