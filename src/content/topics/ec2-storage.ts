import type { Topic } from "../types";

const topic: Topic = {
  "slug": "ec2-storage",
  "no": "03",
  "title": "EC2 Instance Storage",
  "subtitle": "EC2 Instance Storage: EBS, EFS, Instance Store, AMI",
  "category": "compute",
  "icon": "HardDrive",
  "summary": "EBS volume types, snapshots, encryption, Multi-Attach, EFS, Instance Store และ AMI สำหรับ DVA-C03",
  "readMin": 11,
  "sections": [
    {
      "id": "ebs-overview",
      "no": "01",
      "title": "EBS Overview - พื้นฐาน Elastic Block Store",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon EBS (Elastic Block Store)** คือ **network drive** ที่ผูกติดกับ EC2 instance เปรียบเหมือน \"USB stick ที่เสียบผ่านสายเครือข่าย\""
        },
        {
          "type": "heading",
          "text": "จุดเด่นและข้อเสียของ EBS"
        },
        {
          "type": "bulletList",
          "items": [
            "**เก็บแบบ persistent** (ข้อมูลไม่หายเมื่อปิดเครื่อง): ข้อมูลยังอยู่แม้ instance ถูก terminate (ลบ instance ทิ้ง) ถ้าตั้งค่าถูก",
            "**ข้อเสีย:** เพราะเป็น network drive จึงมี latency (ความหน่วง) เล็กน้อย และใช้ network bandwidth ของ instance"
          ]
        },
        {
          "type": "heading",
          "text": "กฎพื้นฐานของ EBS volume"
        },
        {
          "type": "paragraph",
          "text": "กฎด้านล่างเป็นพื้นฐานที่ข้อสอบชอบถาม โดยเฉพาะเรื่อง AZ (Availability Zone = data center กลุ่มหนึ่งใน Region) และจำนวน instance ที่ attach ได้"
        },
        {
          "type": "bulletList",
          "items": [
            "EBS volume **ผูกอยู่กับ 1 Availability Zone (AZ)** เท่านั้น — ต้องการย้ายข้าม AZ ต้องทำผ่าน **snapshot** (ภาพ backup ของ volume ดูหัวข้อถัดไป)",
            "โดย default 1 EBS volume **attach ได้กับ 1 instance** ในเวลาเดียวกัน (ยกเว้น Multi-Attach ของ io1/io2 = ฟีเจอร์ให้หลาย instance ใช้ volume เดียวกัน ดูหัวข้อ 06)",
            "มี free tier: **30 GB** ของ gp2/gp3 หรือ io1/io2 ต่อเดือน",
            "ต้อง provision capacity ล่วงหน้า (size เป็น GB และ IOPS) และจ่ายตามที่ provision ไว้",
            "สามารถ **เพิ่ม size ระหว่างใช้งานได้** (online) แต่ลดไม่ได้"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "EBS volume ใน **us-east-1a** ไม่สามารถ attach กับ instance ที่อยู่ใน **us-east-1b** ได้โดยตรง ต้องสร้าง snapshot แล้ว restore ไป AZ ใหม่ ถ้าข้อสอบถามเรื่องย้าย/แชร์ volume ข้าม AZ คำตอบเกือบเสมอคือ snapshot",
          "title": "กับดักข้อสอบ: EBS ผูกกับ AZ"
        }
      ]
    },
    {
      "id": "ebs-snapshots",
      "no": "02",
      "title": "EBS Snapshots - Incremental, Archive, Recycle Bin",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**EBS Snapshot** คือการ backup volume ไปเก็บที่ S3 (ที่ AWS จัดการให้ ไม่เห็นใน bucket ของเรา)"
        },
        {
          "type": "paragraph",
          "text": "Snapshot ใช้ทั้งเป็น backup และเป็นทางเดียวที่ย้าย volume ข้าม AZ/Region ได้ จึงควรเข้าใจกลไกพื้นฐานก่อน"
        },
        {
          "type": "bulletList",
          "items": [
            "snapshot เป็นแบบ **incremental** คือ backup เฉพาะ block ที่เปลี่ยนไปจาก snapshot ครั้งก่อน จึงประหยัดพื้นที่",
            "ไม่จำเป็นต้อง detach volume ก่อนทำ snapshot",
            "แต่ถ้า detach ได้ ข้อมูลจะสอดคล้องกว่า"
          ]
        },
        {
          "type": "heading",
          "text": "ฟีเจอร์สำคัญของ Snapshot"
        },
        {
          "type": "paragraph",
          "text": "ฟีเจอร์เหล่านี้ช่วยเรื่องการย้ายข้อมูล ประหยัดค่าเก็บ กู้คืนที่ลบพลาด และเร่งความเร็วตอน restore (restore = สร้าง volume ใหม่จาก snapshot)"
        },
        {
          "type": "bulletList",
          "items": [
            "**Snapshot ใช้ย้าย volume ข้าม AZ และข้าม Region ได้** — สร้าง snapshot แล้ว copy ไป Region อื่น จากนั้น restore เป็น volume ใหม่",
            "**EBS Snapshot Archive**: ย้าย snapshot ไป archive tier (ชั้นเก็บแบบถูก ไม่ค่อยได้ใช้) ราคาถูกลงสูงสุด 75% แต่ restore ใช้เวลา **24-72 ชั่วโมง**",
            "**Recycle Bin for EBS Snapshots**: ตั้ง retention rule (กฎว่าเก็บของที่ลบไว้กี่วัน) กู้คืน snapshot ที่ถูกลบโดยไม่ตั้งใจ ระยะเวลา retention ตั้งได้ 1 วัน ถึง 1 ปี",
            "**Fast Snapshot Restore (FSR)**: โดยปกติ volume ที่ restore จาก snapshot จะมี latency สูงตอนเข้าถึง block ครั้งแรก (initialize) แต่ FSR ทำให้ได้ full performance ทันที ไม่ต้องรอ (มีค่าใช้จ่ายเพิ่ม)",
            "FSR ต้อง enable ทีละคู่ snapshot + AZ และ snapshot ที่ copy หรือสร้างใหม่จะไม่ได้ FSR ตามมาโดยอัตโนมัติ"
          ]
        },
        {
          "type": "heading",
          "text": "รายละเอียดเพิ่มเติมของ Archive, Recycle Bin และการลบ snapshot"
        },
        {
          "type": "bulletList",
          "items": [
            "**Snapshot Archive** แปลง incremental snapshot เป็น **full snapshot** ก่อนย้ายไป archive tier",
            "Archive ถูกลงสูงสุด 75% สำหรับ snapshot ที่เก็บ **90 วันขึ้นไป** แต่ restore กลับ standard tier ใช้ **24-72 ชม.**",
            "**Recycle Bin** (ถังขยะที่เก็บของที่ลบไว้ชั่วคราวให้กู้คืนได้) ใช้ได้กับทั้ง snapshot และ AMI (retention 1 วัน - 1 ปี)",
            "ลบ snapshot ตัวกลางได้โดย snapshot ถัดไปไม่เสีย เพราะ EBS เก็บ block ที่ยังถูกอ้างอิงไว้ให้เอง",
            "ถ้ามี snapshot สถานะ `pending` ของ volume เดียวกันหลายตัวพร้อมกัน volume อาจช้าลงจนกว่าจะเสร็จ จึงไม่ควรสั่งซ้ำถี่ๆ"
          ]
        },
        {
          "type": "code",
          "text": "# สร้าง snapshot จาก volume\naws ec2 create-snapshot --volume-id vol-0123456789abcdef0 \\\n  --description \"backup before patch\"\n\n# copy snapshot ข้าม region (มักใช้สำหรับ DR)\naws ec2 copy-snapshot \\\n  --source-region us-east-1 \\\n  --source-snapshot-id snap-0123456789abcdef0 \\\n  --destination-region eu-west-1 \\\n  --encrypted",
          "lang": "bash"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ถ้า scenario ต้องการกู้คืนข้อมูลด่วน อย่าเลือก Snapshot Archive เพราะ restore ใช้เวลา 24-72 ชม. Archive เหมาะกับ snapshot ที่เก็บไว้นานๆ เพื่อ compliance และไม่รีบใช้",
          "title": "กับดัก: Archive restore ช้า"
        },
        {
          "type": "callout",
          "variant": "note",
          "title": "Hands-on สำคัญ",
          "body": "ขั้นตอนมาตรฐาน: สร้าง snapshot -> **Copy snapshot ไป AZ/Region อื่น** (หรือ create volume from snapshot โดยเลือก AZ ใหม่) -> attach กับ instance ในนั้น. ย้าย volume ข้าม AZ **ต้องผ่าน snapshot เสมอ**"
        }
      ]
    },
    {
      "id": "amazon-ami",
      "no": "03",
      "title": "AMI - Amazon Machine Image",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AMI (Amazon Machine Image)** คือ template ที่ใช้ launch EC2 instance"
        },
        {
          "type": "bulletList",
          "items": [
            "**บรรจุอะไร:** OS, software ที่ติดตั้งไว้ล่วงหน้า, configuration และ EBS snapshot ของ root volume",
            "**ข้อดี:** ถ้าติดตั้ง software ลงใน custom AMI ไว้ก่อน instance ใหม่จะ **boot และพร้อมใช้เร็วขึ้นมาก** เพราะไม่ต้องติดตั้งซ้ำ",
            "**จำไว้สอบ:** AMI เป็น **region-scoped** คือผูกกับ Region ที่สร้าง"
          ]
        },
        {
          "type": "heading",
          "text": "AMI สร้างมาจากอะไร และมาจากไหนได้บ้าง"
        },
        {
          "type": "paragraph",
          "text": "ส่วนนี้อธิบายว่า AMI ประกอบด้วยอะไร มีกี่แหล่งที่มา และเรื่องที่ต้องระวังตอนสร้าง AMI จาก instance ที่กำลังรัน"
        },
        {
          "type": "bulletList",
          "items": [
            "AMI สร้างมาจาก **EBS snapshot** ของ root volume (+ block device mapping ของ volume อื่น) และ launch permissions",
            "แหล่งที่มา: **Public AMI** (AWS, เช่น Amazon Linux 2023), **ของเราเอง** (custom — ดูแลเอง), **AWS Marketplace AMI** (vendor ขาย/ติด license)",
            "เมื่อ launch จาก custom AMI instance ได้ software พร้อมใช้ -> boot เร็วขึ้น ไม่ต้องรัน user data (สคริปต์ที่รันตอน boot ครั้งแรก) ยาวๆ",
            "ตอน **Create Image** ถ้าไม่ใส่ `--no-reboot` EC2 จะ **reboot instance** ก่อน เพื่อให้ file system นิ่ง ได้ AMI และ snapshot ที่ consistent (ข้อมูลครบสอดคล้องกัน)",
            "**EC2 Image Builder** ใช้ automate การสร้าง/ทดสอบ/กระจาย AMI (golden image pipeline = สายพานสร้าง AMI มาตรฐานอัตโนมัติ)"
          ]
        },
        {
          "type": "heading",
          "text": "ขั้นตอนการสร้าง Custom AMI"
        },
        {
          "type": "paragraph",
          "text": "Custom AMI คือ AMI ที่เราสร้างเองจาก instance ที่ตั้งค่าไว้แล้ว มี 4 ขั้นตอนดังนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "1. Launch instance และ customize (ลง software, config)",
            "2. Stop instance (เพื่อให้ data integrity)",
            "3. Build AMI — กระบวนการนี้จะสร้าง **EBS snapshots** ให้อัตโนมัติ",
            "4. Launch instance ใหม่จาก AMI นั้นได้เลย"
          ]
        },
        {
          "type": "heading",
          "text": "Copy AMI ข้าม Region / Account"
        },
        {
          "type": "paragraph",
          "text": "AMI ผูกกับ Region เดียว ถ้าต้องใช้ใน Region หรือ account อื่น (เช่นทำ DR = Disaster Recovery แผนกู้ระบบ) ต้อง copy หรือแชร์ ตามกฎด้านล่าง"
        },
        {
          "type": "bulletList",
          "items": [
            "**Cross-Region copy**: copy AMI ไป Region อื่นได้ (ใช้ทำ Disaster Recovery / global deployment) AMI ใหม่จะได้ ID ใหม่ใน Region ปลายทาง",
            "**Cross-Account**: แชร์ AMI ให้ account อื่นผ่าน launch permission หรือ copy ข้าม account ได้",
            "แชร์แล้ว owner ยังเป็น account เดิม",
            "ถ้า AMI หรือ snapshot encrypt ด้วย **customer managed KMS key** (KMS = บริการจัดการ key เข้ารหัส) ต้อง share KMS key ให้ account ปลายทางด้วย ไม่งั้น copy/launch ไม่ได้"
          ]
        },
        {
          "type": "code",
          "text": "# สร้าง AMI จาก instance (no-reboot ถ้าไม่อยาก reboot)\naws ec2 create-image --instance-id i-0123456789abcdef0 \\\n  --name \"my-web-app-v2\" --no-reboot\n\n# copy AMI ข้าม region สำหรับ DR\naws ec2 copy-image \\\n  --source-region us-east-1 \\\n  --source-image-id ami-0123456789abcdef0 \\\n  --region eu-west-1 \\\n  --name \"my-web-app-v2-eu\"",
          "lang": "bash"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "AMI ใน Region หนึ่งใช้ launch instance ใน Region อื่นโดยตรงไม่ได้ ถ้าต้องการใช้ AMI เดียวกันหลาย Region (เช่น Auto Scaling ข้าม Region หรือ DR) ต้อง copy AMI ไปยังแต่ละ Region ก่อน",
          "title": "กับดัก: AMI ผูกกับ Region"
        }
      ]
    },
    {
      "id": "instance-store",
      "no": "04",
      "title": "EC2 Instance Store - Ephemeral Storage",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**EC2 Instance Store** คือ disk ที่อยู่ติดกับ physical host จริง (ไม่ใช่ network drive แบบ EBS)"
        },
        {
          "type": "paragraph",
          "text": "ข้อดีคือเร็วมาก ข้อเสียคือข้อมูลไม่ถาวร (IOPS = จำนวนครั้งอ่าน/เขียนต่อวินาที, throughput = ปริมาณข้อมูลต่อวินาที)"
        },
        {
          "type": "bulletList",
          "items": [
            "**performance สูงมาก** ทั้ง IOPS และ throughput (หลายแสนถึงล้าน IOPS)",
            "เป็น **ephemeral storage** (ที่เก็บชั่วคราว) คือข้อมูล **หายเมื่อ instance ถูก stop หรือ terminate** (รวมถึงเมื่อ hardware fail)"
          ]
        },
        {
          "type": "heading",
          "text": "ควรใช้เมื่อไหร่ และข้อควรระวัง"
        },
        {
          "type": "bulletList",
          "items": [
            "เหมาะกับ **buffer / cache / scratch data / temporary content** ที่ทนการสูญหายได้",
            "ข้อมูล **ไม่ persist** เมื่อ stop/terminate — ไม่เหมาะเก็บข้อมูลถาวร",
            "ความรับผิดชอบเรื่อง backup และ replication เป็นของผู้ใช้",
            "ให้ I/O performance สูงกว่า EBS มาก เพราะเป็น local disk บน host"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "Keyword ที่ชี้ไปที่ Instance Store: 'highest IOPS', 'maximum I/O performance', 'temporary/ephemeral', 'cache/buffer/scratch'. ในทางกลับกัน ถ้าโจทย์เน้นว่าข้อมูลต้อง persist หลัง stop/terminate -> ตัด Instance Store ออกทันที เลือก EBS แทน"
        }
      ]
    },
    {
      "id": "ebs-volume-types",
      "no": "05",
      "title": "EBS Volume Types - gp2/gp3, io1/io2, st1, sc1",
      "blocks": [
        {
          "type": "paragraph",
          "text": "EBS มี 6 ประเภทแบ่งเป็น 2 กลุ่ม (SSD = ดิสก์แฟลช เร็ว, HDD = ดิสก์จานหมุน ช้ากว่าแต่ถูก) เลือกให้ตรงกับลักษณะงานเป็นเรื่องที่ข้อสอบถามบ่อย"
        },
        {
          "type": "bulletList",
          "items": [
            "**SSD-based** (gp2, gp3, io1, io2 Block Express): เหมาะกับ workload ที่เน้น **IOPS** เช่น database และ boot volume",
            "**HDD-based** (st1, sc1): เหมาะกับ workload ที่เน้น **throughput** ราคาถูก ใช้เป็น boot volume (volume ที่เก็บ OS สำหรับ boot เครื่อง) ไม่ได้"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "**gp2, gp3, io1, io2** เท่านั้นที่ใช้เป็น boot volume (root) ได้ ส่วน **st1 และ sc1 (HDD)** ใช้เป็น boot volume ไม่ได้",
          "title": "Boot volume ใช้ได้เฉพาะ SSD"
        },
        {
          "type": "subCard",
          "title": "gp3 (General Purpose SSD - รุ่นใหม่)",
          "desc": "คุ้มค่ากว่า gp2 ประมาณ 20% และปรับ IOPS / throughput ได้อิสระจาก size ของ volume"
        },
        {
          "type": "paragraph",
          "text": "ค่าของ gp3 (baseline = ค่าที่ได้เป็นพื้นฐานโดยไม่ต้องจ่ายเพิ่ม) และเพดานที่ปรับเพิ่มได้ มีดังนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "Baseline 3,000 IOPS และ 125 MiB/s เป็นค่าเริ่มต้น",
            "ปรับ IOPS ได้สูงสุด **80,000** ที่อัตรา 500 IOPS/GiB",
            "ปรับ throughput ได้สูงสุด **2,000 MiB/s**",
            "size 1 GiB - **64 TiB**",
            "ค่าเดิม: AWS เพิ่ม limit เมื่อ ก.ย. 2025 จากเดิม 16,000 IOPS / 1,000 MiB/s / 16 TiB"
          ]
        },
        {
          "type": "subCard",
          "title": "gp2 (General Purpose SSD - รุ่นเก่า)",
          "desc": "IOPS ผูกกับ size: 3 IOPS ต่อ 1 GB สูงสุด 16,000 IOPS (ที่ size 5,334 GB) volume เล็กกว่า 1 TB มี burst (พุ่งชั่วคราวเกินค่าปกติ) ได้ถึง 3,000 IOPS ต่างจาก gp3 ที่ตั้ง IOPS แยกจาก size ได้"
        },
        {
          "type": "subCard",
          "title": "io1 / io2 Block Express (Provisioned IOPS SSD)",
          "desc": "สำหรับ mission-critical / database ที่ต้องการ IOPS สูงและ latency ต่ำ"
        },
        {
          "type": "paragraph",
          "text": "io1/io2 คือ Provisioned IOPS = กำหนด IOPS ที่ต้องการเองได้ (และจ่ายตามนั้น) ข้อจำกัดของแต่ละรุ่นมีดังนี้ (Nitro = ระบบ hardware รุ่นใหม่ของ EC2)"
        },
        {
          "type": "bulletList",
          "items": [
            "io1/io2 สูงสุด 64,000 IOPS (Nitro)",
            "IOPS ที่ provision ได้ขึ้นกับ size: io1 ได้สูงสุด **50 IOPS ต่อ GiB** (ต้อง volume ≥ 1,280 GiB จึงได้ 64,000)",
            "io2 Block Express ได้สูงสุด **1,000 IOPS ต่อ GiB**",
            "io2 Block Express: สูงสุด 256,000 IOPS, latency ต่ำกว่า 1 ms, size ถึง 64 TiB",
            "io2 durability (ความทนทานของข้อมูล ไม่สูญหาย) สูงกว่า io1 และราคาต่อ GB เท่ากัน",
            "รองรับ EBS Multi-Attach (หลาย instance ใช้ volume เดียวกัน ดูหัวข้อ 06)"
          ]
        },
        {
          "type": "subCard",
          "title": "st1 (Throughput Optimized HDD)",
          "desc": "สำหรับ big data, data warehouse, log processing throughput สูงสุด 500 MB/s, size 125 GB - 16 TB เน้น throughput ไม่เน้น IOPS"
        },
        {
          "type": "subCard",
          "title": "sc1 (Cold HDD)",
          "desc": "ราคาถูกที่สุด สำหรับข้อมูลที่เข้าถึงไม่บ่อย (infrequent access) throughput สูงสุด 250 MB/s"
        },
        {
          "type": "comparison",
          "headers": [
            "Type",
            "หมวด",
            "Max IOPS",
            "Max Throughput",
            "Boot volume?"
          ],
          "rows": [
            [
              "gp3",
              "SSD",
              "80,000 (เดิม 16,000)",
              "2,000 MiB/s (เดิม 1,000)",
              "ได้"
            ],
            [
              "gp2",
              "SSD",
              "16,000",
              "250 MB/s",
              "ได้"
            ],
            [
              "io1",
              "SSD",
              "64,000",
              "1,000 MB/s",
              "ได้"
            ],
            [
              "io2 Block Express",
              "SSD",
              "256,000",
              "4,000 MB/s",
              "ได้"
            ],
            [
              "st1",
              "HDD",
              "500",
              "500 MB/s",
              "ไม่ได้"
            ],
            [
              "sc1",
              "HDD",
              "250",
              "250 MB/s",
              "ไม่ได้"
            ]
          ]
        },
        {
          "type": "heading",
          "text": "Tips สำหรับการสอบ: ตัวเลขที่ต้องจำ และวิธีเลือกชนิด volume"
        },
        {
          "type": "paragraph",
          "text": "ข้อสอบมักให้ scenario ที่บอกความต้องการ (IOPS, latency, ราคา) แล้วให้เลือกชนิด volume จึงต้องจำเพดานของแต่ละชนิดและ keyword ดังนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "**ตัวเลขที่ต้องจำ:** gp2 max 16,000 IOPS, gp3 max **80,000 IOPS / 2,000 MiB/s** (ตั้งแต่ ก.ย. 2025), io1 ถึง 64,000, io2 Block Express ถึง 256,000 IOPS",
            "**ข้อสอบรุ่นเก่าอาจยังอ้าง gp3 = 16,000 IOPS / 1,000 MB/s** ถ้าโจทย์ใช้ตัวเลขเก่าและต้องการเกิน 16,000 IOPS ให้ตอบ io1/io2",
            "ต้องการ IOPS สูงมาก + latency ต่ำกว่า 1 ms (mission-critical database) -> io2 Block Express",
            "ต้องการ throughput สูงราคาประหยัด (big data/log) -> st1",
            "gp3 ปรับ IOPS/throughput แยกจาก size ได้ ส่วน gp2 IOPS ผูกกับ size"
          ]
        }
      ]
    },
    {
      "id": "ebs-multiattach-dot",
      "no": "06",
      "title": "EBS Multi-Attach และ Delete on Termination",
      "blocks": [
        {
          "type": "heading",
          "text": "EBS Multi-Attach"
        },
        {
          "type": "paragraph",
          "text": "**EBS Multi-Attach** ให้ volume เดียว attach กับ **EC2 instance ได้สูงสุด 16 ตัว** พร้อมกัน เหมาะกับ application ที่ต้องการ high availability และเขียนข้อมูลพร้อมกันหลายตัว"
        },
        {
          "type": "paragraph",
          "text": "Multi-Attach มีเงื่อนไขที่ต้องครบ ไม่เช่นนั้นข้อมูลอาจเสียหาย"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ได้เฉพาะ **io1/io2**",
            "ทุก instance ต้องอยู่ใน **AZ เดียวกัน** กับ volume",
            "ต้องใช้ **cluster-aware file system** (เช่น GFS2) ไม่ใช่ XFS/EXT4 ทั่วไป ไม่เช่นนั้นข้อมูลอาจเสียหาย"
          ]
        },
        {
          "type": "heading",
          "text": "Delete on Termination"
        },
        {
          "type": "paragraph",
          "text": "เป็น attribute ของแต่ละ volume ที่ผูกกับ EC2 instance ควบคุมว่าเมื่อ terminate instance แล้ว volume จะถูกลบหรือไม่ ค่า **default**: **root EBS volume = ลบ (true)**, ส่วน **EBS volume อื่นที่ attach เพิ่ม = ไม่ลบ (false)**"
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดัก: root volume หายตอน terminate",
          "body": "ถ้า scenario ต้องการเก็บข้อมูลใน root volume ไว้หลัง terminate ต้องไป**ปิด (uncheck) Delete on Termination** ของ root volume เพราะ default คือ true (ลบทิ้ง) ในทางกลับกัน ถ้าอยากให้ data volume เพิ่มเติมถูกลบตามไปด้วย ต้องเปิด true เอง"
        }
      ]
    },
    {
      "id": "ebs-encryption",
      "no": "07",
      "title": "EBS Encryption - การเข้ารหัส",
      "blocks": [
        {
          "type": "paragraph",
          "text": "EBS Encryption ใช้ **AWS KMS** (Key Management Service = บริการจัดการ key เข้ารหัส) แบบ **AES-256** เข้ารหัสข้อมูลต่อไปนี้ (at rest = ข้อมูลที่เก็บอยู่, in transit = ข้อมูลที่กำลังส่งผ่านเครือข่าย)"
        },
        {
          "type": "bulletList",
          "items": [
            "**at rest** (ใน volume)",
            "**in transit** (ระหว่าง instance กับ volume)",
            "snapshots ทั้งหมด และ volume ที่สร้างจาก snapshot",
            "ผลกระทบต่อ latency น้อยมาก และ AWS จัดการ key ให้แบบโปร่งใส"
          ]
        },
        {
          "type": "heading",
          "text": "กฎการเข้ารหัสของ snapshot และ volume"
        },
        {
          "type": "paragraph",
          "text": "สถานะ encrypted จะส่งต่อจาก volume ไป snapshot และกลับมาเป็น volume ใหม่ตามกฎเหล่านี้"
        },
        {
          "type": "bulletList",
          "items": [
            "Copy ของ **unencrypted snapshot สามารถ encrypt ได้** ตอน copy",
            "Snapshot ของ **encrypted volume จะ encrypted** เสมอ",
            "Volume ที่สร้างจาก **encrypted snapshot จะ encrypted** เสมอ",
            "เปิด **Account-level encryption by default** ได้ ทำให้ volume ใหม่ทุกตัว encrypted อัตโนมัติ"
          ]
        },
        {
          "type": "heading",
          "text": "วิธี encrypt volume ที่ยัง unencrypted"
        },
        {
          "type": "paragraph",
          "text": "EBS ไม่มีปุ่มเข้ารหัส volume ที่มีอยู่แล้วโดยตรง ต้องอ้อมผ่าน snapshot 4 ขั้นตอน"
        },
        {
          "type": "bulletList",
          "items": [
            "1. สร้าง snapshot ของ unencrypted volume",
            "2. Copy snapshot โดยเลือก option encrypt",
            "3. สร้าง volume ใหม่จาก encrypted snapshot (จะ encrypted)",
            "4. Attach volume ใหม่กลับไปที่ instance"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "วิธีเดียวที่จะ encrypt volume ที่มีอยู่แล้ว (unencrypted) คือผ่าน snapshot -> copy with encryption -> create volume. ไม่มีปุ่ม 'encrypt this volume' โดยตรง จำ flow นี้ให้ขึ้นใจ เพราะเป็นคำถามยอดฮิต",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "amazon-efs",
      "no": "08",
      "title": "Amazon EFS - Elastic File System",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon EFS** คือ **managed NFS (network file system)** ที่ **mount พร้อมกันได้จากหลาย EC2 instance ข้ามหลาย AZ** (multi-AZ)"
        },
        {
          "type": "paragraph",
          "text": "ต่างจาก EBS ที่ผูกกับ 1 AZ และปกติต่อได้ทีละ instance EFS เป็นไดรฟ์ไฟล์กลางที่หลายเครื่องใช้ร่วมกัน"
        },
        {
          "type": "bulletList",
          "items": [
            "**ใช้เมื่อ:** shared storage เช่น content management, web serving, data sharing, WordPress",
            "ใช้ได้เฉพาะ **Linux** (NFSv4.1)",
            "ราคาแพงกว่า EBS ประมาณ 3 เท่า แต่จ่ายตามที่ใช้จริง (pay-per-use) ไม่ต้อง provision capacity ล่วงหน้า",
            "scale อัตโนมัติถึงระดับ petabyte"
          ]
        },
        {
          "type": "heading",
          "text": "การเชื่อมต่อและการใช้งานร่วมกับบริการอื่น"
        },
        {
          "type": "paragraph",
          "text": "EC2 ไม่ได้ต่อ EFS ตรงๆ แต่ mount (ต่อเป็นโฟลเดอร์) ผ่านจุดเชื่อมต่อที่เรียกว่า mount target"
        },
        {
          "type": "bulletList",
          "items": [
            "เข้าถึงผ่าน **mount target** — สร้างได้ **1 ต่อ AZ** (ใน subnet เดียวของ AZ นั้น) ผูกกับ security group (firewall ของ instance) ที่ต้องเปิด **NFS port 2049** (mount ด้วย DNS name ของ file system, ใช้ `amazon-efs-utils` mount helper)",
            "**Regional** file system มี mount target หลาย AZ; **One Zone** มี mount target เดียว",
            "mount จาก on-premises (เซิร์ฟเวอร์ในองค์กร) ได้ผ่าน **Direct Connect / VPN** (สายเชื่อมต่อเฉพาะ / อุโมงค์เข้ารหัสไปยัง AWS)",
            "**EFS Access Points** — จุดเข้าถึงเฉพาะแอป บังคับ POSIX user/group และ root directory (ใช้กับ Lambda/ECS ได้)",
            "ผูกกับ **Lambda** (mount EFS) และ **ECS/Fargate** ให้ shared storage ได้",
            "backup ด้วย **AWS Backup** และ replicate ข้าม region ด้วย **EFS Replication**"
          ]
        },
        {
          "type": "heading",
          "text": "Performance Modes (เลือกตอนสร้าง EFS)"
        },
        {
          "type": "paragraph",
          "text": "Performance mode กำหนดว่า EFS จะเน้น latency ต่ำหรือ throughput/parallelism สูง มี 2 แบบ"
        },
        {
          "type": "subCard",
          "title": "General Purpose (default)",
          "desc": "latency ต่ำ เหมาะกับ web server, CMS และ workload ที่ latency-sensitive ส่วนใหญ่"
        },
        {
          "type": "subCard",
          "title": "Max I/O",
          "desc": "latency สูงขึ้นเล็กน้อยแต่ throughput และ parallelism สูงมาก เหมาะกับ big data, media processing ที่มีหลายพัน instance พร้อมกัน"
        },
        {
          "type": "heading",
          "text": "Throughput Modes"
        },
        {
          "type": "paragraph",
          "text": "Throughput mode กำหนดว่า EFS ให้ปริมาณข้อมูลต่อวินาทีเท่าไร มี 3 แบบ ต่างกันที่ว่าค่านี้ผูกกับขนาดข้อมูล กำหนดเอง หรือปรับอัตโนมัติ"
        },
        {
          "type": "bulletList",
          "items": [
            "**Bursting**: throughput ขึ้นกับขนาด file system ยิ่งข้อมูลเยอะ baseline ยิ่งสูง (**50 MiB/s ต่อ TiB** ของ Standard storage)",
            "Bursting สะสม burst credits ตอนใช้ต่ำกว่า baseline แล้วตอนมี credits burst ได้ถึง **100 MiB/s ต่อ TiB** (ขั้นต่ำ 100 MiB/s)",
            "**Provisioned**: กำหนด throughput คงที่เองโดยไม่ขึ้นกับ size เหมาะเมื่อข้อมูลน้อยแต่ต้องการ throughput สูง",
            "**Elastic**: scale throughput อัตโนมัติขึ้น/ลงตาม workload เหมาะกับ workload ที่คาดเดาไม่ได้ (unpredictable)"
          ]
        },
        {
          "type": "heading",
          "text": "Storage Classes (EFS-IA)"
        },
        {
          "type": "paragraph",
          "text": "Storage class คือชั้นเก็บข้อมูลที่ราคาต่างกันตามความถี่ที่เข้าถึงไฟล์ ช่วยลดค่าใช้จ่ายโดยไม่ต้องแก้แอป"
        },
        {
          "type": "bulletList",
          "items": [
            "**Standard**: สำหรับข้อมูลที่เข้าถึงบ่อย",
            "**EFS-IA (Infrequent Access)**: ราคาถูกลงสูงสุด ~92% สำหรับไฟล์ที่ไม่ค่อยถูกเข้าถึง",
            "**Archive**: ราคาถูกที่สุด (~50% ถูกกว่า IA) สำหรับข้อมูลที่เข้าถึงไม่กี่ครั้งต่อปี",
            "ใช้ **Lifecycle Policy** ย้ายไฟล์ระหว่าง class อัตโนมัติตามจำนวนวันที่ไม่มีใครเข้าถึง",
            "ค่า default: ไม่เข้าถึง **30 วัน** → IA, **90 วัน** → Archive",
            "policy ใช้กับทั้ง file system และตั้งให้ย้ายกลับ Standard เมื่อมีการเข้าถึงได้"
          ]
        },
        {
          "type": "heading",
          "text": "Encryption, Access Control & Availability"
        },
        {
          "type": "paragraph",
          "text": "ส่วนนี้ครอบคลุมการเข้ารหัส (ขณะเก็บและขณะส่ง) การควบคุมสิทธิ์ และตัวเลือกความพร้อมใช้งานของ EFS"
        },
        {
          "type": "bulletList",
          "items": [
            "**Encryption at rest** ด้วย **AWS KMS (AES-256)**: default ใช้ key `aws/elasticfilesystem` หรือเลือก customer managed key ได้",
            "ต้องเปิด encryption at rest **ตอนสร้างเท่านั้น** เปลี่ยนภายหลังไม่ได้ (ต้อง replicate ไป file system ใหม่ที่เข้ารหัส)",
            "**Encryption in transit** (เข้ารหัสระหว่าง client กับ EFS ด้วย TLS) เปิดเป็น mount option: ใช้ EFS mount helper (`amazon-efs-utils`) กับ option `tls` แล้ว NFS traffic ทั้งหมดจะผ่าน TLS connection",
            "บังคับทุก client ให้ใช้ TLS ได้ด้วย **file system policy** ที่ deny เมื่อ `aws:SecureTransport` เป็น false (client ที่ mount แบบไม่ใช้ TLS จะเข้าไม่ได้)",
            "**เข้าถึงผ่าน NFS (พอร์ต 2049)** ควบคุมด้วย **Security Group** ของ mount target และ IAM policy",
            "**Regional** (แนะนำ): ข้อมูลกระจายหลาย AZ ทนต่อการล่มของ AZ  |  **One Zone**: เก็บใน AZ เดียว ราคาถูกกว่า เหมาะกับ dev/backup"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "EFS ใช้กับ Windows ไม่ได้ (เป็น NFS). ถ้า scenario เป็น Windows file sharing ต้องตอบ **Amazon FSx for Windows File Server** ไม่ใช่ EFS",
          "title": "กับดัก: EFS = Linux เท่านั้น"
        }
      ]
    },
    {
      "id": "storage-comparison",
      "no": "09",
      "title": "EFS vs EBS vs Instance Store - เปรียบเทียบ",
      "blocks": [
        {
          "type": "paragraph",
          "text": "นี่คือหัวข้อที่ออกสอบบ่อยที่สุดของบทนี้ ต้องแยกให้ออกว่าแต่ละแบบเหมาะกับ scenario ใด โดยดูที่ keyword"
        },
        {
          "type": "paragraph",
          "text": "จับคู่ keyword ในโจทย์กับ storage ที่ถูกต้องดังนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "**shared/multi-AZ -> EFS**",
            "**single instance persistent block storage -> EBS**",
            "**highest performance temporary -> Instance Store**"
          ]
        },
        {
          "type": "comparison",
          "headers": [
            "คุณสมบัติ",
            "EBS",
            "EFS",
            "Instance Store"
          ],
          "rows": [
            [
              "ประเภท",
              "Block storage (network)",
              "File storage (NFS)",
              "Block storage (local)"
            ],
            [
              "ขอบเขต",
              "1 AZ",
              "Multi-AZ (Region)",
              "ติด host เดียว"
            ],
            [
              "Attach หลาย instance",
              "ได้เฉพาะ Multi-Attach (io1/io2, AZ เดียว, ≤16)",
              "ได้ หลายร้อย/พัน (ข้าม AZ)",
              "ไม่ได้"
            ],
            [
              "OS",
              "Linux & Windows",
              "Linux เท่านั้น",
              "Linux & Windows"
            ],
            [
              "Persistence",
              "Persistent",
              "Persistent",
              "Ephemeral (หายตอน stop/terminate)"
            ],
            [
              "Performance",
              "สูง (กำหนด IOPS ได้)",
              "scale อัตโนมัติ",
              "สูงสุด (local disk)"
            ],
            [
              "Use case",
              "Database, boot volume",
              "Shared content, CMS, web farm",
              "Cache, buffer, scratch"
            ]
          ]
        },
        {
          "type": "heading",
          "text": "Tips สำหรับการสอบ: Decision shortcut"
        },
        {
          "type": "paragraph",
          "text": "สรุปทางลัดเลือก storage เมื่ออ่านโจทย์"
        },
        {
          "type": "bulletList",
          "items": [
            "ต้องให้หลาย instance/หลาย AZ เขียนอ่านไฟล์ร่วมกัน -> EFS",
            "ต้องการ block storage ถาวรต่อ 1 instance หรือ database -> EBS",
            "ต้องการ performance สูงสุดและข้อมูล temporary -> Instance Store",
            "EBS = 1 AZ, EFS = multi-AZ จำคู่นี้ไว้"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Section Cleanup",
          "body": "ลบ resource ที่สร้างตอนเรียน เพื่อกันค่าใช้จ่าย ตามรายการนี้: terminate instance, ลบ volume ที่ไม่ได้ใช้, deregister AMI พร้อมลบ snapshot, ลบ EFS"
        },
        {
          "type": "bulletList",
          "items": [
            "**terminate EC2 instance**",
            "**delete EBS volume** ที่ไม่ได้ผูกกับ instance (volume ที่ detach แล้วยังคิดเงิน)",
            "**deregister AMI และลบ snapshot ที่เกี่ยวข้อง** (deregister AMI ไม่ลบ snapshot ให้อัตโนมัติ)",
            "**ลบ EFS file system**"
          ]
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "ทีมต้องการ database volume เดียวบน EC2 ที่ให้ IOPS 100,000 และต้องการ sub-millisecond latency ควรเลือก EBS volume type ใด?",
      "options": [
        "gp3",
        "st1",
        "io2 Block Express",
        "sc1"
      ],
      "answerIndex": 2,
      "explanation": "gp3 รองรับสูงสุด 80,000 IOPS (ตั้งแต่ ก.ย. 2025; ข้อสอบเก่าอาจอ้าง 16,000) และ latency ระดับ single-digit ms จึงไม่พอสำหรับ 100,000 IOPS, io1 สูงสุดแค่ 64,000 ส่วน io2 Block Express รองรับถึง 256,000 IOPS พร้อม sub-millisecond latency. st1/sc1 เป็น HDD เน้น throughput ไม่ใช่ IOPS"
    },
    {
      "q": "ต้องการย้าย EBS volume จาก AZ us-east-1a ไปใช้กับ instance ใน us-east-1b วิธีที่ถูกต้องคือ?",
      "options": [
        "Detach แล้ว attach ข้าม AZ ได้เลย",
        "สร้าง snapshot แล้ว restore เป็น volume ใหม่ใน us-east-1b",
        "ใช้ EBS Multi-Attach",
        "เปิด cross-AZ replication บน volume"
      ],
      "answerIndex": 1,
      "explanation": "EBS volume ผูกกับ AZ เดียว ย้ายข้าม AZ ไม่ได้ตรงๆ ต้องสร้าง snapshot (เก็บที่ S3 ระดับ Region) แล้ว create volume จาก snapshot ใน AZ ปลายทาง. Multi-Attach ต้องอยู่ AZ เดียวกันจึงไม่ช่วย"
    },
    {
      "q": "application ต้องการ shared file storage ที่หลาย EC2 instance ใน Linux ข้าม 3 AZ เขียนอ่านพร้อมกันได้ ควรใช้อะไร?",
      "options": [
        "Amazon EFS",
        "EBS gp3 พร้อม Multi-Attach",
        "EC2 Instance Store",
        "EBS io2 Block Express"
      ],
      "answerIndex": 0,
      "explanation": "EFS เป็น managed NFS ที่ mount ข้ามหลาย AZ จากหลาย instance พร้อมกันได้ เหมาะกับ shared storage. EBS Multi-Attach จำกัดที่ io1/io2, AZ เดียว, ≤16 instance ไม่ตอบโจทย์ multi-AZ"
    },
    {
      "q": "ต้องการ storage ที่ให้ I/O performance สูงสุดสำหรับ cache ชั่วคราว โดยยอมรับได้ว่าข้อมูลหายเมื่อ instance หยุด ควรใช้?",
      "options": [
        "EBS gp3",
        "EFS Max I/O",
        "EBS io2 Block Express",
        "EC2 Instance Store"
      ],
      "answerIndex": 3,
      "explanation": "Instance Store เป็น local disk ติด host ให้ performance สูงสุดและเหมาะกับ cache/buffer/scratch ที่เป็น ephemeral. เมื่อโจทย์ระบุว่ายอมรับข้อมูลหายได้ + performance สูงสุด ชี้ตรงไป Instance Store"
    },
    {
      "q": "Default ของ Delete on Termination สำหรับ root EBS volume และ non-root EBS volume คืออะไร?",
      "options": [
        "root = false, non-root = false",
        "root = false, non-root = true",
        "root = true, non-root = false",
        "root = true, non-root = true"
      ],
      "answerIndex": 2,
      "explanation": "ค่า default คือ root volume = true (ลบเมื่อ terminate) ส่วน volume เพิ่มเติม (non-root) = false (ไม่ลบ). ถ้าอยากเก็บ root volume ไว้ต้องไป uncheck เอง"
    },
    {
      "q": "ต้องการ encrypt EBS volume ที่ปัจจุบัน unencrypted อยู่ ขั้นตอนที่ถูกต้องคือ?",
      "options": [
        "กดปุ่ม Encrypt Volume บน volume ที่มีอยู่โดยตรง",
        "เปลี่ยน volume type เป็น io2",
        "เปิด EFS encryption",
        "สร้าง snapshot -> copy snapshot โดยเลือก encrypt -> create volume จาก encrypted snapshot"
      ],
      "answerIndex": 3,
      "explanation": "ไม่มีวิธี encrypt volume ที่มีอยู่โดยตรง ต้องผ่าน flow: snapshot -> copy with encryption -> create new volume (encrypted) -> attach. นี่คือคำถามยอดฮิตของข้อสอบ"
    },
    {
      "q": "EBS Multi-Attach มีข้อจำกัดข้อใดถูกต้อง?",
      "options": [
        "ใช้ได้เฉพาะ io1/io2 และ instance ทั้งหมดต้องอยู่ AZ เดียวกัน สูงสุด 16 instance",
        "ใช้ได้กับทุก volume type",
        "instance ต้องอยู่คนละ AZ",
        "ไม่ต้องใช้ cluster-aware file system"
      ],
      "answerIndex": 0,
      "explanation": "Multi-Attach รองรับเฉพาะ io1/io2, instance ทั้งหมดต้องอยู่ AZ เดียวกันกับ volume, attach ได้สูงสุด 16 instance และต้องใช้ cluster-aware file system (เช่น GFS2) ไม่งั้นข้อมูลเสียหาย"
    },
    {
      "q": "ลักษณะของ EBS snapshot ในแง่การจัดเก็บคืออะไร?",
      "options": [
        "เป็น full backup ทุกครั้ง",
        "เก็บใน Instance Store",
        "ต้อง detach volume ก่อนเสมอ ไม่งั้นทำไม่ได้",
        "เป็น incremental backup เก็บเฉพาะ block ที่เปลี่ยน"
      ],
      "answerIndex": 3,
      "explanation": "Snapshot เป็น incremental backup เก็บเฉพาะ block ที่เปลี่ยนแปลงหลัง snapshot ก่อนหน้า ประหยัดพื้นที่. ไม่จำเป็นต้อง detach แต่แนะนำให้ทำเพื่อ consistency"
    },
    {
      "q": "ต้องการเก็บ EBS snapshot ระยะยาวเพื่อ compliance โดยลดต้นทุนสูงสุดและยอมรับได้ว่า restore ใช้เวลานาน ควรใช้อะไร?",
      "options": [
        "Fast Snapshot Restore",
        "Recycle Bin",
        "EBS Snapshot Archive",
        "Standard snapshot tier"
      ],
      "answerIndex": 2,
      "explanation": "EBS Snapshot Archive ลดต้นทุนได้ถึง 75% สำหรับ snapshot ที่เก็บนานๆ แต่ restore ใช้เวลา 24-72 ชม. เหมาะกับ compliance ที่ไม่รีบใช้. FSR ตรงข้าม (เร่ง performance ตอน restore)"
    },
    {
      "q": "Scenario: เผลอลบ EBS snapshot ที่สำคัญไป ต้องการกลไกกู้คืน snapshot ที่ถูกลบโดยไม่ตั้งใจ ควรใช้อะไร?",
      "options": [
        "EBS Snapshot Archive",
        "S3 Versioning",
        "EBS Multi-Attach",
        "Recycle Bin for EBS Snapshots"
      ],
      "answerIndex": 3,
      "explanation": "Recycle Bin for EBS Snapshots ให้ตั้ง retention rule เพื่อกู้คืน snapshot (และ AMI) ที่ถูกลบโดยไม่ตั้งใจภายในระยะเวลาที่กำหนด (1 วัน - 1 ปี)"
    },
    {
      "q": "ความแตกต่างหลักของ gp3 เทียบกับ gp2 คือข้อใด?",
      "options": [
        "gp3 ปรับ IOPS และ throughput ได้อิสระจาก size ขณะที่ gp2 ผูก IOPS กับ size",
        "gp3 เป็น HDD ส่วน gp2 เป็น SSD",
        "gp2 รองรับ Multi-Attach แต่ gp3 ไม่รองรับ",
        "gp3 ใช้เป็น boot volume ไม่ได้"
      ],
      "answerIndex": 0,
      "explanation": "gp3 baseline 3,000 IOPS/125 MiB/s และปรับ IOPS (ถึง 80,000; เดิม 16,000) กับ throughput (ถึง 2,000 MiB/s; เดิม 1,000) แยกจาก size ได้. gp2 ผูก IOPS กับ size ที่ 3 IOPS/GB. ทั้งคู่เป็น SSD ใช้ boot ได้ และไม่รองรับ Multi-Attach (เฉพาะ io1/io2)"
    },
    {
      "q": "Workload เป็น big data และ log processing ที่เน้น sequential throughput สูงในราคาประหยัด ไม่ต้องการ IOPS สูง ควรเลือก EBS type ใด?",
      "options": [
        "io2 Block Express",
        "gp3",
        "st1 (Throughput Optimized HDD)",
        "sc1 (Cold HDD)"
      ],
      "answerIndex": 2,
      "explanation": "st1 เป็น HDD เน้น throughput (สูงสุด 500 MB/s) เหมาะกับ big data, data warehouse, log processing. sc1 ถูกกว่าแต่เป็น cold storage สำหรับข้อมูลเข้าถึงไม่บ่อยและ throughput ต่ำกว่า"
    },
    {
      "q": "AMI ถูกสร้างใน us-east-1 และต้องการ launch instance จาก AMI นี้ใน eu-west-1 ต้องทำอย่างไร?",
      "options": [
        "ใช้ AMI ID เดิม launch ใน eu-west-1 ได้เลย",
        "AMI ใช้ได้ทุก Region อัตโนมัติ",
        "เปลี่ยน AMI เป็น public ก่อน",
        "Copy AMI ไปยัง eu-west-1 ก่อนแล้วจึง launch"
      ],
      "answerIndex": 3,
      "explanation": "AMI เป็น region-scoped จะมี ID เฉพาะใน Region ที่สร้าง. ต้อง copy AMI ไป Region ปลายทาง (ได้ ID ใหม่) ก่อนจึงจะ launch instance ใน Region นั้นได้"
    },
    {
      "q": "Scenario: ต้องการให้ EFS ลดต้นทุนสำหรับไฟล์ที่ไม่ถูกเข้าถึงมาหลายวันโดยอัตโนมัติ ควรใช้อะไร?",
      "options": [
        "EFS Provisioned Throughput",
        "EFS Max I/O mode",
        "EFS Lifecycle Policy ย้ายไป EFS-IA/Archive",
        "เปลี่ยนไปใช้ Instance Store"
      ],
      "answerIndex": 2,
      "explanation": "EFS Lifecycle Policy ย้ายไฟล์ที่ไม่ถูกเข้าถึงตามจำนวนวันที่กำหนดไปยัง EFS-IA (ถูกลง ~92%) หรือ Archive อัตโนมัติเพื่อประหยัดต้นทุน. Throughput mode/performance mode ไม่เกี่ยวกับการลดต้นทุน storage class"
    },
    {
      "q": "บริษัทต้องการ shared file storage สำหรับ Windows-based application ที่หลาย instance เข้าถึงร่วมกัน ควรใช้อะไร?",
      "options": [
        "Amazon EFS",
        "Amazon FSx for Windows File Server",
        "EBS Multi-Attach",
        "EC2 Instance Store"
      ],
      "answerIndex": 1,
      "explanation": "EFS เป็น NFS ใช้ได้เฉพาะ Linux. สำหรับ Windows file sharing ต้องใช้ Amazon FSx for Windows File Server. นี่คือกับดักที่พบบ่อยในข้อสอบ"
    },
    {
      "q": "EFS throughput mode ใดเหมาะที่สุดกับ workload ที่ปริมาณไม่แน่นอน (unpredictable) และต้องการให้ scale อัตโนมัติ?",
      "options": [
        "Bursting",
        "Elastic",
        "Provisioned",
        "Max I/O"
      ],
      "answerIndex": 1,
      "explanation": "Elastic Throughput scale throughput ขึ้น/ลงอัตโนมัติตาม workload เหมาะกับงานที่คาดเดาไม่ได้. Bursting ขึ้นกับ size, Provisioned กำหนดคงที่เอง, ส่วน Max I/O เป็น performance mode ไม่ใช่ throughput mode"
    },
    {
      "q": "ข้อใดถูกต้องเกี่ยวกับ EBS encryption?",
      "options": [
        "Volume ที่สร้างจาก encrypted snapshot จะ encrypted เสมอ",
        "Snapshot ของ encrypted volume อาจไม่ถูก encrypt",
        "ไม่สามารถ encrypt unencrypted snapshot ได้เลย",
        "EBS encryption ทำให้ latency เพิ่มขึ้นอย่างมาก"
      ],
      "answerIndex": 0,
      "explanation": "Volume ที่สร้างจาก encrypted snapshot จะ encrypted เสมอ และ snapshot ของ encrypted volume ก็ encrypted เสมอ. สามารถ encrypt unencrypted snapshot ตอน copy ได้ และผลต่อ latency น้อยมาก"
    },
    {
      "q": "ต้องการ root volume ของ EC2 instance ให้คงอยู่หลังจาก terminate instance ควรทำอย่างไร?",
      "options": [
        "ตั้งค่า Delete on Termination ของ root volume เป็น false (uncheck)",
        "ไม่ต้องทำอะไร root volume คงอยู่โดย default",
        "เปลี่ยน root volume เป็น Instance Store",
        "เปิด EBS Multi-Attach"
      ],
      "answerIndex": 0,
      "explanation": "Default ของ root volume คือ Delete on Termination = true จึงถูกลบเมื่อ terminate. ต้อง uncheck/ตั้งเป็น false เพื่อให้ root volume คงอยู่"
    },
    {
      "q": "io2 Block Express มีจุดเด่นเหนือ io1 ในด้านใด?",
      "options": [
        "เป็น HDD ราคาถูก",
        "ใช้เป็น boot volume ไม่ได้",
        "ไม่รองรับ Multi-Attach",
        "รองรับ IOPS สูงสุดถึง 256,000 และ latency ต่ำกว่า 1 ms"
      ],
      "answerIndex": 3,
      "explanation": "io2 Block Express รองรับ IOPS สูงสุด 256,000, throughput สูงกว่า, sub-millisecond latency และ size ถึง 64 TiB ขณะที่ io1 สูงสุด 64,000 IOPS. ทั้งคู่เป็น SSD, ใช้ boot ได้ และรองรับ Multi-Attach"
    },
    {
      "q": "Scenario: ต้องการ encrypt และ copy AMI ที่ใช้ customer managed KMS key ไปยัง AWS account อื่น ต้องคำนึงถึงอะไร?",
      "options": [
        "ไม่ต้องทำอะไรเพิ่ม",
        "ต้อง share customer managed KMS key ให้ target account ด้วย",
        "ต้องเปลี่ยน AMI เป็น unencrypted ก่อน",
        "AMI encrypted แชร์ข้าม account ไม่ได้เลย"
      ],
      "answerIndex": 1,
      "explanation": "เมื่อ AMI/snapshot encrypt ด้วย customer managed KMS key ต้อง grant สิทธิ์ KMS key ให้ target account ด้วย มิฉะนั้น account ปลายทางจะ copy/launch ไม่ได้ เพราะถอดรหัสไม่ได้"
    },
    {
      "q": "ข้อใดอธิบาย EC2 Instance Store ได้ถูกต้องที่สุด?",
      "options": [
        "เป็น network drive ที่ persist ข้อมูลข้าม AZ",
        "เป็น managed NFS แบบ multi-AZ",
        "เป็น local disk บน host ที่ข้อมูลหายเมื่อ stop/terminate",
        "ใช้ Multi-Attach กับหลาย instance ได้"
      ],
      "answerIndex": 2,
      "explanation": "Instance Store เป็น physical disk ติดกับ host จริง ให้ performance สูงสุดแต่เป็น ephemeral — ข้อมูลหายเมื่อ stop/terminate หรือ hardware fail. ไม่ใช่ network drive และไม่ persist"
    },
    {
      "q": "ต้องการให้ volume ที่ restore จาก snapshot มี full performance ทันทีโดยไม่ต้องรอ initialize ควรใช้อะไร?",
      "options": [
        "EBS Snapshot Archive",
        "Recycle Bin",
        "Fast Snapshot Restore (FSR)",
        "Provisioned IOPS"
      ],
      "answerIndex": 2,
      "explanation": "Fast Snapshot Restore (FSR) ทำให้ volume ที่ create จาก snapshot มี full performance ทันที ไม่มี latency hit ตอน initialize (มีค่าใช้จ่ายเพิ่ม). Archive ตรงกันข้าม (restore ช้า)"
    },
    {
      "q": "gp2 volume ขนาด 100 GB จะมี baseline IOPS เท่าใด (ที่อัตรา 3 IOPS ต่อ GB)?",
      "options": [
        "100 IOPS",
        "3,000 IOPS",
        "16,000 IOPS",
        "300 IOPS"
      ],
      "answerIndex": 3,
      "explanation": "gp2 ให้ 3 IOPS ต่อ 1 GB ดังนั้น 100 GB = 300 baseline IOPS. volume ที่เล็กกว่า 1 TB สามารถ burst ได้ถึง 3,000 IOPS ชั่วคราว"
    },
    {
      "q": "ทีมต้องการให้ไฟล์ใน EFS เข้ารหัสและเปลี่ยนการเข้ารหัสได้ภายหลัง ต้องทำอย่างไร?",
      "options": [
        "เปิดได้ทุกเวลาใน console",
        "เปิด encryption ตอนสร้าง file system เพราะเปลี่ยนภายหลังไม่ได้",
        "ใช้ EBS encryption แทน",
        "ใช้ Security Group เข้ารหัสแทน"
      ],
      "answerIndex": 1,
      "explanation": "EFS **ต้องเปิด encryption at rest ตอนสร้าง** file system และ **เปลี่ยนภายหลังไม่ได้** (ต้อง replicate ไปยัง file system ที่เข้ารหัส) ส่วน Security Group ควบคุมการเข้าถึง NFS ไม่ได้เข้ารหัสข้อมูล"
    },
    {
      "q": "การ deregister AMI ส่งผลต่อ EBS snapshot ที่ AMI อ้างอิงอย่างไร?",
      "options": [
        "snapshot ถูกลบอัตโนมัติ",
        "snapshot ยังอยู่และยังคิดค่าใช้จ่ายจนกว่าจะลบเอง",
        "snapshot ถูกย้ายไป archive tier",
        "snapshot ถูกเข้ารหัสใหม่"
      ],
      "answerIndex": 1,
      "explanation": "Deregister AMI ไม่ลบ snapshot ที่อยู่เบื้องหลัง ต้องลบ snapshot เองเพื่อหยุดค่าใช้จ่าย"
    },
    {
      "q": "Security Group ของ EFS mount target ต้องอนุญาต port ใดจาก EC2 instances?",
      "options": [
        "22",
        "3306",
        "2049 (NFS)",
        "443"
      ],
      "answerIndex": 2,
      "explanation": "EFS ใช้ NFS ผ่าน port 2049 (ใช้ได้กับ Linux เท่านั้น)"
    },
    {
      "q": "EFS mount target สร้างได้กี่ตัวต่อ Availability Zone สำหรับ Regional file system?",
      "options": [
        "1 ตัวต่อ AZ",
        "ไม่จำกัด",
        "1 ตัวต่อ region",
        "1 ตัวต่อ instance"
      ],
      "answerIndex": 0,
      "explanation": "สร้าง mount target ได้ 1 ตัวต่อ AZ (ใน subnet ใด subnet หนึ่ง) แล้ว instance ใน AZ นั้นใช้ร่วมกัน"
    },
    {
      "q": "เมื่อ archive EBS snapshot ไปยัง Snapshot Archive tier สิ่งใดถูกต้อง?",
      "options": [
        "ยังเป็น incremental และ restore ทันที",
        "แปลงเป็น full snapshot และ restore ใช้เวลาราว 24-72 ชั่วโมง",
        "ย้ายไป S3 Glacier ที่เห็นใน bucket ของเรา",
        "ใช้ได้เฉพาะ snapshot ที่ไม่เข้ารหัส"
      ],
      "answerIndex": 1,
      "explanation": "Archive แปลง incremental เป็น full snapshot, ประหยัดสูงสุด ~75% (เหมาะกับเก็บ 90 วัน+) และ restore 24-72 ชั่วโมง"
    }
  ],
  "midQuestions": [
    {
      "q": "แอปบน EC2 ใน `us-east-1a` ใช้ EBS volume 200 GB ที่เก็บข้อมูลสำคัญ ทีมต้องการย้ายข้อมูลไปให้ instance ใหม่ใน `us-east-1b` ใช้งานต่อ ข้อใดคือวิธีที่ **ถูกต้องและทำได้จริง**?",
      "options": [
        "detach volume จาก instance เดิมแล้ว attach เข้ากับ instance ใหม่ใน us-east-1b โดยตรง",
        "เปิด EBS Multi-Attach บน volume เดิมแล้ว attach เข้ากับ instance ใน us-east-1b",
        "สร้าง snapshot ของ volume แล้ว create volume จาก snapshot โดยเลือก AZ us-east-1b",
        "ใช้ Elastic Volumes (modify-volume) เปลี่ยน AZ ของ volume เป็น us-east-1b แล้ว attach ใหม่"
      ],
      "answerIndex": 2,
      "explanation": "EBS volume **ผูกกับ 1 AZ** ย้ายข้าม AZ ต้องผ่าน **snapshot** แล้ว restore ใน AZ ใหม่ · attach ข้าม AZ ตรง ๆ ไม่ได้ · Multi-Attach ใช้ได้เฉพาะ io1/io2 และ instance ต้องอยู่ **AZ เดียวกับ volume** · Elastic Volumes เปลี่ยนขนาด/ชนิด/IOPS ได้ แต่เปลี่ยน AZ ไม่ได้"
    },
    {
      "q": "ทีมต้องการ backup EBS volume ของ database ทุกคืน โดยเปลี่ยนแปลงข้อมูลเพียงไม่กี่ % ต่อวัน และต้องการ **ประหยัดพื้นที่เก็บ snapshot** ทีมกังวลว่าถ้าลบ snapshot ตัวกลางในลำดับ snapshot รายวัน snapshot ตัวถัดไปจะเสียหาย ข้อใดถูกต้อง?",
      "options": [
        "snapshot เป็น full copy ทุกครั้ง การลบตัวกลางจึงไม่กระทบตัวอื่นแต่เปลืองพื้นที่มาก",
        "snapshot เป็น incremental และต้องลบทีละตัวตามลำดับเก่าสุดก่อนเท่านั้นจึงจะลบได้",
        "snapshot เป็น incremental และการลบตัวกลางทำให้ snapshot ถัดไปทั้งหมดใช้งานไม่ได้",
        "snapshot เป็น incremental และการลบ snapshot ตัวกลางไม่ทำให้ตัวถัดไปเสีย EBS จัดการ block ที่ยังอ้างอิงให้เอง"
      ],
      "answerIndex": 3,
      "explanation": "**EBS Snapshot เป็น incremental** เก็บเฉพาะ block ที่เปลี่ยนจากครั้งก่อน และ **การลบ snapshot ตัวกลางไม่ทำให้ตัวถัดไปเสีย** · ไม่ใช่ full copy จึงประหยัดพื้นที่ · ไม่ต้องลบตามลำดับ · การลบตัวกลางไม่ทำให้ chain พังเพราะ block ที่ยังถูกอ้างอิงจะถูกเก็บไว้"
    },
    {
      "q": "ทีม compliance ต้องเก็บ snapshot ของ volume เก่าไว้นานกว่า 1 ปี เข้าถึงปีละไม่กี่ครั้ง และไม่ต้องกู้คืนเร็ว ต้องการ **ลดค่าจัดเก็บ snapshot ให้มากที่สุด** ควรทำอย่างไร?",
      "options": [
        "ย้าย snapshot ไป EBS Snapshot Archive tier ที่ถูกลงสูงสุด 75%",
        "เปิด Fast Snapshot Restore กับ snapshot เหล่านั้นเพื่อลดค่าเก็บรักษาในระยะยาว",
        "ตั้ง Recycle Bin retention rule 1 ปีเพื่อให้ snapshot ถูกเก็บในราคาที่ถูกกว่า",
        "copy snapshot ไป Region อื่นที่ราคา EBS ต่อ GB ถูกกว่า แล้วลบต้นฉบับ"
      ],
      "answerIndex": 0,
      "explanation": "**Snapshot Archive** ถูกลงสูงสุด **75%** (เหมาะกับ snapshot ที่เก็บ 90 วันขึ้นไป) restore ใช้ 24–72 ชม. ซึ่งรับได้ตามโจทย์ · FSR **มีค่าใช้จ่ายเพิ่ม** และใช้เร่ง restore · Recycle Bin ใช้กู้ snapshot ที่ลบพลาด ไม่ลดราคา · copy ข้าม Region เสียค่า transfer และไม่ใช่การประหยัดที่รับประกัน"
    },
    {
      "q": "แอปล่มและทีมต้องกู้ database จาก EBS snapshot **ภายในไม่กี่นาที** เพื่อให้ระบบกลับมาให้บริการ แต่ snapshot ล่าสุดถูกย้ายไป Snapshot Archive ตั้งแต่เดือนก่อน ข้อใดอธิบายผลที่จะเกิดขึ้นได้ถูกต้อง?",
      "options": [
        "สร้าง volume จาก archived snapshot ได้ทันทีเหมือน snapshot ปกติแต่ I/O ช้ากว่าเดิม",
        "ต้อง restore snapshot กลับ standard tier ก่อนซึ่งใช้เวลา 24–72 ชั่วโมง",
        "ต้องรอ 90 วันของ minimum archive period ก่อนจึงจะ restore ได้",
        "ต้องเปิด Fast Snapshot Restore ก่อน จึงจะ restore archived snapshot ได้ภายในไม่กี่นาที"
      ],
      "answerIndex": 1,
      "explanation": "Archive tier ต้อง **restore กลับ standard tier ใช้ 24–72 ชม.** จึงไม่เหมาะกับการกู้ระบบเร่งด่วน · สร้าง volume จาก archived snapshot ตรง ๆ ไม่ได้ · ไม่มีการรอ 90 วันก่อน restore (90 วันเป็นคำแนะนำเรื่องความคุ้มค่าของการเก็บ) · FSR เร่งการ initialize volume ไม่ได้ย่นเวลา restore จาก archive"
    },
    {
      "q": "ผู้ดูแลระบบลบ EBS snapshot ของ production database โดยไม่ตั้งใจ และพบหลังจากนั้น 3 วัน ทีมต้องการกลไกที่ **กู้ snapshot ที่ลบพลาดได้** ในอนาคตโดยไม่ต้อง backup ซ้ำ ควรตั้งค่าอะไร?",
      "options": [
        "เปิด EBS Snapshot Archive เพื่อให้ snapshot ที่ถูกลบย้ายไป archive tier อัตโนมัติ",
        "เปิด Fast Snapshot Restore เพื่อให้ snapshot ที่ถูกลบยังกู้คืนได้ภายใน 24 ชั่วโมง",
        "ตั้ง Recycle Bin retention rule สำหรับ EBS snapshots ให้เก็บไว้ตามจำนวนวันที่ต้องการ",
        "ตั้ง Data Lifecycle Manager policy สร้าง snapshot ใหม่ทุกวัน เพื่อให้มีสำเนาเสมอ"
      ],
      "answerIndex": 2,
      "explanation": "**Recycle Bin for EBS Snapshots** กู้ snapshot ที่ลบโดยไม่ตั้งใจได้ ตั้ง retention **1 วัน ถึง 1 ปี** (ใช้กับ AMI ได้ด้วย) · Archive เป็น tier ราคาถูก ไม่ใช่ที่กู้ของที่ลบ · FSR เร่งการใช้ volume ที่ restore · DLM สร้างสำเนาใหม่เพิ่ม (เท่ากับ backup ซ้ำที่โจทย์ไม่ต้องการ) ไม่ได้กู้ตัวที่ถูกลบแล้ว"
    },
    {
      "q": "ทีมสร้าง volume จาก snapshot ขนาด 1 TB เพื่อกู้ database แล้วพบว่า I/O ช้ามากในช่วงแรกจนกว่า block จะถูกโหลดจาก S3 ครบ ต้องการให้ volume ที่ restore **ได้ full performance ทันที** แม้ต้องจ่ายเพิ่ม ควรเปิดอะไร?",
      "options": [
        "EBS Snapshot Archive เพื่อให้ block ถูกโหลดไว้ใกล้ volume มากขึ้น",
        "EBS Multi-Attach เพื่อกระจาย I/O ไปหลาย instance ที่ attach พร้อมกัน",
        "Initialize volume ด้วย dd หรือ fio อ่านทุก block ก่อนเปิดใช้งาน",
        "Fast Snapshot Restore (FSR) บน snapshot ใน AZ ที่จะ restore"
      ],
      "answerIndex": 3,
      "explanation": "**Fast Snapshot Restore** ทำให้ volume ที่ restore **มี full performance ทันที** ไม่ต้องรอ initialize (มีค่าใช้จ่ายเพิ่ม) · Archive ทำให้ restore ช้าลงและเป็นการลดราคา · Multi-Attach ใช้แชร์ volume ไม่ได้เร่ง initialization · initialize ด้วย dd/fio ต้องอ่านทุก block ก่อน ใช้เวลานานและไม่ได้ full performance ทันที"
    },
    {
      "q": "บริษัทมี Auto Scaling ที่ launch instance ใหม่ ซึ่งต้องรัน User Data ติดตั้ง software หลายตัวนาน 8 นาทีก่อนพร้อมให้บริการ ทีมต้องการให้ instance ใหม่ **พร้อมใช้งานเร็วที่สุด** โดยยังใช้ OS และ config เหมือนเดิม ควรทำอย่างไร?",
      "options": [
        "สร้าง custom AMI ที่ติดตั้ง software ไว้แล้ว และให้ launch template ใช้ AMI นั้น",
        "ใช้ Systems Manager Run Command ติดตั้ง software ให้ทุก instance หลัง launch เสร็จ",
        "ใช้ Instance Store เป็น root volume เพื่อให้ติดตั้งและ boot เร็วกว่า EBS",
        "เปิด Fast Snapshot Restore บน root volume ของ AMI เพื่อข้ามขั้นตอนการติดตั้ง software"
      ],
      "answerIndex": 0,
      "explanation": "**Custom AMI** บรรจุ software ที่ติดตั้งไว้ล่วงหน้า ทำให้ **boot และ config เร็วขึ้นมาก** ไม่ต้องรัน User Data ยาว · Run Command ยังต้องติดตั้งหลัง launch จึงใช้เวลาเท่าเดิม · Instance Store ไม่ได้ลดงานติดตั้ง และข้อมูลหายเมื่อ stop · FSR ช่วยโหลด block ของ volume ไม่ได้ข้ามการติดตั้ง"
    },
    {
      "q": "ทีมสร้าง AMI ของ production web server ที่กำลังรันอยู่และ **ต้องการ file system ที่ consistent** ของ AMI และ snapshot ที่ได้ โดยยอมรับ reboot ช่วงสั้น ๆ ได้ ควรสร้าง AMI อย่างไร?",
      "options": [
        "ใช้ `aws ec2 create-image --no-reboot` เพื่อให้ได้ snapshot ที่ consistent ทุกครั้ง",
        "ใช้ Create Image โดยไม่ใส่ --no-reboot เพื่อให้ EC2 reboot instance ก่อนทำ snapshot",
        "สร้าง snapshot ของ root volume ขณะรันแล้ว register เป็น AMI ด้วยตัวเองโดยตรง",
        "ใช้ EC2 Image Builder สร้าง AMI จาก instance ที่กำลังรันอยู่โดยไม่ต้อง reboot"
      ],
      "answerIndex": 1,
      "explanation": "ตอน Create Image **ถ้าไม่ใช้ `--no-reboot` EC2 จะ reboot instance** เพื่อให้ file system สอดคล้อง ได้ AMI และ snapshot ที่ consistent · `--no-reboot` ไม่ reboot จึงไม่รับประกัน consistency · snapshot ขณะรันแล้ว register เองก็ไม่การันตีเช่นกัน · Image Builder สร้าง AMI จาก base image + pipeline ไม่ได้ capture instance ที่รันอยู่"
    },
    {
      "q": "บริษัทมี AMI ใน `us-east-1` และต้องการใช้ AMI เดียวกัน launch instance ใน `eu-west-1` เพื่อทำ disaster recovery ทีมพบว่าไม่เห็น AMI นี้ในรายการของ eu-west-1 ควรทำอย่างไร?",
      "options": [
        "เปลี่ยน region ใน launch template ให้เป็น eu-west-1 แล้วใช้ AMI ID เดิม",
        "แชร์ AMI ให้ account เดิมของตัวเองอีกครั้งผ่าน launch permission ใน eu-west-1",
        "copy AMI ไป eu-west-1 แล้วใช้ AMI ID ใหม่ที่ได้ในการ launch",
        "เปิด AMI replication ข้าม Region ที่หน้า AMI settings แล้วรอให้ sync อัตโนมัติ"
      ],
      "answerIndex": 2,
      "explanation": "**AMI เป็น region-scoped** ใช้ข้าม Region ตรง ๆ ไม่ได้ ต้อง **copy AMI** ไป Region ปลายทางและได้ **AMI ID ใหม่** · AMI ID เดิมไม่ resolve ใน Region อื่น · launch permission ใช้แชร์ระหว่าง account ไม่ใช่ข้าม Region · AMI ไม่มีการ replicate ข้าม Region อัตโนมัติ ต้อง copy เอง"
    },
    {
      "q": "ทีมแชร์ AMI ที่เข้ารหัสด้วย **customer managed KMS key** ให้ account อื่นผ่าน launch permission แต่ account ปลายทางลอง copy/launch แล้ว fail ต้องการให้ใช้งานได้ ควรทำอย่างไรเพิ่ม?",
      "options": [
        "เปลี่ยน AMI ให้เป็น public เพื่อให้ account ใดก็ copy ได้โดยไม่ต้องใช้ key",
        "ให้ account ปลายทางเปิด account-level EBS encryption by default ก่อน copy",
        "ย้าย AMI ไป Region เดียวกับ account ปลายทางก่อนแล้วจึงแชร์ผ่าน launch permission",
        "แชร์ KMS key ให้ account ปลายทางใช้งานด้วย"
      ],
      "answerIndex": 3,
      "explanation": "ถ้า AMI/snapshot encrypt ด้วย **customer managed KMS key** ต้อง **share KMS key ให้ target account** จึง copy/launch ได้ · เปิด public ไม่แก้ปัญหา key และเสี่ยงข้อมูลรั่ว · encryption by default ฝั่งปลายทางไม่ให้สิทธิ์ใช้ key ต้นทาง · Region ไม่ใช่สาเหตุของ fail ตามที่ระบุ"
    },
    {
      "q": "เจ้าของ AMI ต้องการลบ AMI เก่าและ **หยุดค่าใช้จ่าย** ที่เกี่ยวข้องทั้งหมด หลัง deregister AMI แล้ว ปลายเดือนยังพบค่า EBS snapshot อยู่ ควรทำอะไรเพิ่ม?",
      "options": [
        "ลบ EBS snapshots ที่ AMI นั้นสร้างไว้ เพราะ deregister AMI ไม่ลบ snapshot อัตโนมัติ",
        "ลบ instance ที่เคย launch จาก AMI เพราะ snapshot จะถูกลบตาม instance ตัวสุดท้าย",
        "รอ 24 ชั่วโมงหลัง deregister เพราะ snapshot จะถูกลบอัตโนมัติจาก AWS",
        "ย้าย snapshot เข้า Recycle Bin เพื่อให้หยุดคิดค่าใช้จ่ายระหว่าง retention"
      ],
      "answerIndex": 0,
      "explanation": "**deregister AMI ไม่ลบ snapshot** ที่เกี่ยวข้องให้อัตโนมัติ ต้องลบ snapshot เองจึงหยุดค่าเก็บ · snapshot ไม่ผูกกับ lifecycle ของ instance ที่ launch จาก AMI · ไม่มีการลบอัตโนมัติหลัง 24 ชม. · snapshot ใน Recycle Bin ยังคิดค่าจัดเก็บตลอด retention"
    },
    {
      "q": "ทีม analytics ใช้ EC2 ที่ต้องการ scratch space สำหรับ sort ข้อมูลชั่วคราวด้วย IOPS สูงที่สุดเท่าที่เป็นไปได้ ข้อมูลผลลัพธ์สุดท้ายถูกเขียนลง S3 อยู่แล้ว ต้องการ **I/O performance สูงสุด** ควรเลือก storage ใด?",
      "options": [
        "EBS io2 Block Express ที่ provision IOPS สูงสุดและ latency ต่ำกว่า 1 ms",
        "Instance Store ที่เป็น local disk ติดกับ physical host",
        "Amazon EFS ใน Max I/O performance mode ที่ scale throughput อัตโนมัติ",
        "EBS gp3 ที่ปรับ IOPS เป็น 80,000 และ throughput เป็น 2,000 MiB/s"
      ],
      "answerIndex": 1,
      "explanation": "**Instance Store** เป็น local disk ให้ **performance สูงสุด** (หลายแสนถึงล้าน IOPS) เหมาะกับ **buffer/cache/scratch** ที่ทนการสูญหายได้ · io2 Block Express สูงสุด 256,000 IOPS ซึ่งต่ำกว่า และยังเป็น network drive · EFS เป็น network file system latency สูงกว่า · gp3 สูงสุด 80,000 IOPS"
    },
    {
      "q": "แอปเก็บ session และ cache ไว้ใน Instance Store ของ EC2 ต่อมาทีมต้อง stop instance เพื่อเปลี่ยน instance type แล้ว start ใหม่ พบว่าข้อมูลใน Instance Store หายหมด ข้อใดอธิบายได้ถูกต้อง?",
      "options": [
        "Instance Store หายเฉพาะตอน terminate เท่านั้น การ stop ควรเก็บข้อมูลไว้ได้",
        "ข้อมูลหายเพราะไม่ได้เปิด Delete on Termination เป็น false ให้ Instance Store",
        "Instance Store เป็น ephemeral ข้อมูลหายเมื่อ instance stop/terminate หรือ hardware fail",
        "ข้อมูลหายเพราะ Instance Store ต้อง snapshot ก่อน stop ทุกครั้งโดยอัตโนมัติ"
      ],
      "answerIndex": 2,
      "explanation": "**Instance Store ไม่ persist** — ข้อมูลหายเมื่อ **stop หรือ terminate** (รวมถึง hardware fail) และ backup/replication เป็นความรับผิดชอบของผู้ใช้ · stop ก็ทำให้หาย ไม่ใช่เฉพาะ terminate · Delete on Termination เป็น attribute ของ EBS ไม่ใช่ Instance Store · ไม่มีการ snapshot อัตโนมัติ"
    },
    {
      "q": "ทีม ML ต้องวิเคราะห์ log ปริมาณหลายร้อย GB แบบ sequential บน EC2 และต้องการ volume ที่ **throughput สูงด้วยราคาประหยัด** โดย IOPS ไม่ใช่ข้อกังวลและ volume นี้เป็น data volume (ไม่ใช่ boot) ควรเลือก volume type ใด?",
      "options": [
        "sc1 (Cold HDD) เพราะราคาถูกที่สุดสำหรับข้อมูลที่เข้าถึงไม่บ่อย",
        "io2 Block Express เพราะให้ IOPS และ throughput สูงสุดในตระกูล EBS",
        "gp2 เพราะ IOPS ผูกกับขนาด volume และ burst ได้สูงสุด 3,000 IOPS",
        "st1 (Throughput Optimized HDD)"
      ],
      "answerIndex": 3,
      "explanation": "**st1** เหมาะกับ **big data, data warehouse, log processing** ที่เน้น throughput (สูงสุด 500 MB/s) ราคาประหยัด · sc1 สำหรับ **infrequent access** และ throughput ต่ำกว่า (250 MB/s) · io2 Block Express แพงและเกินความจำเป็นเมื่อไม่ต้องการ IOPS · gp2 ไม่ได้ออกแบบมาเพื่อ throughput-heavy sequential"
    },
    {
      "q": "database บน EC2 ต้องการ **90,000 IOPS** sub-millisecond latency และเป็น mission-critical ต้องเลือก volume type ที่ **ตอบข้อกำหนด latency และ IOPS** ได้ ควรใช้อะไร?",
      "options": [
        "io2 Block Express ที่รองรับสูงสุด 256,000 IOPS และ latency ต่ำกว่า 1 ms",
        "gp3 ที่ provision IOPS ที่ค่าสูงสุดของ volume type นี้ร่วมกับ throughput 2,000 MiB/s",
        "io1 ที่รองรับสูงสุด 64,000 IOPS บน Nitro instances ทุกขนาด",
        "gp2 ที่ volume ขนาดใหญ่ถึง 5,334 GB ให้ 16,000 IOPS และ burst ต่อเนื่องได้"
      ],
      "answerIndex": 0,
      "explanation": "ความต้องการ **90,000 IOPS** เกินเพดานของ gp3 (**80,000 IOPS** ปัจจุบัน เดิม 16,000), io1 (64,000) และ gp2 (16,000) → ต้องใช้ **io2 Block Express** (สูงสุด 256,000 IOPS, latency < 1 ms) · gp3 ถึง 80,000 ไม่พอ · io1 ถึง 64,000 ไม่พอ · gp2 สูงสุด 16,000"
    },
    {
      "q": "ทีมต้องการ volume สำหรับ **root (boot) volume** ของ EC2 ที่เก็บข้อมูลน้อยและต้องการ cost ต่ำที่สุดโดยเลือกจาก HDD ซึ่งถูกกว่า SSD ทีมจึงสงสัยว่า st1 หรือ sc1 ใช้เป็น boot volume ได้หรือไม่ ข้อใดถูกต้อง?",
      "options": [
        "ใช้ st1 ได้เพราะรองรับ throughput สูง แต่ sc1 ใช้เป็น boot volume ไม่ได้",
        "ใช้ไม่ได้ boot volume ต้องเป็น SSD (gp2, gp3, io1, io2) เท่านั้น",
        "ใช้ได้ทั้ง st1 และ sc1 ถ้า volume มีขนาดเล็กกว่า 125 GB เท่านั้น",
        "ใช้ได้ทั้งสองแบบถ้าเปิด Multi-Attach ไว้บน volume และตั้ง Delete on Termination"
      ],
      "answerIndex": 1,
      "explanation": "**gp2, gp3, io1, io2 เท่านั้นที่เป็น boot volume ได้** ส่วน **st1 และ sc1 (HDD) ใช้ไม่ได้** ทั้งคู่ · st1 ก็เป็น boot ไม่ได้ · ขนาดไม่ช่วย (และ st1 ขั้นต่ำก็ 125 GB) · Multi-Attach ใช้ได้กับ io1/io2 เท่านั้นและไม่เกี่ยวกับการเป็น boot volume"
    },
    {
      "q": "cluster database ต้องการให้ EC2 หลาย instance ใน AZ เดียวกันเขียน EBS volume เดียวพร้อมกันเพื่อ high availability โดย application จัดการ concurrent write เอง ทีมวางแผนใช้ gp3 volume พร้อม XFS แล้วเปิด Multi-Attach ข้อใดคือการตั้งค่าที่ **ถูกต้อง**?",
      "options": [
        "ใช้ gp3 ต่อไป แต่เปลี่ยนเป็น EXT4 เพราะรองรับ concurrent write ได้ดีกว่า XFS",
        "ใช้ io2 volume กับ XFS เพราะ Multi-Attach จัดการ consistency ของ file system ให้",
        "ใช้ io2 volume และ cluster-aware file system เช่น GFS2 โดย instance อยู่ AZ เดียวกัน",
        "ใช้ io1 volume แล้วให้ instance อยู่คนละ AZ เพื่อกระจายความเสี่ยงของ AZ"
      ],
      "answerIndex": 2,
      "explanation": "**Multi-Attach** ใช้ได้เฉพาะ **io1/io2** attach ได้สูงสุด **16 instances** ใน **AZ เดียวกัน** และต้องใช้ **cluster-aware file system (เช่น GFS2)** ไม่ใช่ XFS/EXT4 มิฉะนั้นข้อมูลเสียหาย · gp3 ใช้ Multi-Attach ไม่ได้ · XFS ไม่ cluster-aware · volume ต้องอยู่ AZ เดียวกับ instance ทุกตัว"
    },
    {
      "q": "ทีมทดสอบ launch EC2 พร้อมเพิ่ม data volume อีกหนึ่งตัวด้วยค่า default แล้ว terminate instance เพื่อหยุดค่าใช้จ่าย แต่ต้องการให้ **root volume ถูกเก็บไว้** เพื่อตรวจสอบ log ทีหลัง ส่วน data volume ต้องการให้ลบทิ้ง ควรตั้งค่า Delete on Termination ตอน launch อย่างไร?",
      "options": [
        "คงค่า default ไว้ทั้งสอง volume เพราะ root volume ไม่ถูกลบเมื่อ terminate",
        "ปิดทั้งสอง volume แล้ว data volume จะถูกลบเมื่อ detach ออกจาก instance",
        "เปิดทั้งสอง volume เพราะ root volume ที่เปิดไว้จะถูกเก็บเป็น snapshot ให้อัตโนมัติ",
        "ปิด Delete on Termination ของ root volume และเปิดของ data volume"
      ],
      "answerIndex": 3,
      "explanation": "ค่า default: **root EBS volume = ลบ (true)**, **data volume ที่ attach เพิ่ม = ไม่ลบ (false)** จึงต้อง **ปิดของ root** และ **เปิดของ data volume** ให้ตรงกับที่ต้องการ · default ของ root คือลบ ไม่ใช่เก็บ · การปิดทั้งสองทำให้ data volume ค้างและคิดเงิน · เปิดทั้งสองจะลบ root ทิ้ง ไม่มี snapshot อัตโนมัติ"
    },
    {
      "q": "บริษัทมี EBS volume ที่ยังไม่เข้ารหัสซึ่งมีข้อมูลลูกค้า ต้องการให้ volume ถูก encrypt ด้วย KMS ตามนโยบายใหม่ โดย **ไม่เสียข้อมูลเดิม** และไม่มีตัวเลือก encrypt volume นี้โดยตรงใน console ควรทำอย่างไร?",
      "options": [
        "สร้าง snapshot, copy แบบเลือก encrypt, สร้าง volume ใหม่จาก encrypted snapshot แล้ว attach แทน",
        "เปิด account-level encryption by default แล้วรอให้ volume เดิมถูก encrypt อัตโนมัติ",
        "แก้ attribute ของ volume เดิมเป็น encrypted ผ่าน modify-volume แล้ว stop/start",
        "สร้าง volume ใหม่ที่ encrypted เปล่า ๆ แล้วใช้ Multi-Attach ย้ายข้อมูลจาก volume เดิม"
      ],
      "answerIndex": 0,
      "explanation": "วิธี encrypt volume ที่มีอยู่แล้วคือ **snapshot → copy พร้อม encrypt → create volume → attach** (copy ของ unencrypted snapshot encrypt ได้ตอน copy) · encryption by default มีผลกับ **volume ใหม่** ไม่แปลง volume เดิม · ไม่มี modify-volume ที่เปลี่ยนเป็น encrypted · Multi-Attach ใช้ย้ายข้อมูลไม่ได้และต้อง io1/io2"
    },
    {
      "q": "ทีมมี EBS volume ที่ encrypted และสร้าง snapshot จากมัน จากนั้นสร้าง volume ใหม่จาก snapshot นั้นโดยไม่เลือกตัวเลือกใด ๆ เรื่อง encryption ทีมต้องการทราบสถานะของ snapshot และ volume ใหม่ ข้อใดถูกต้อง?",
      "options": [
        "snapshot encrypted แต่ volume ใหม่ unencrypted เว้นแต่จะเลือก encrypt ตอน create",
        "ทั้ง snapshot และ volume ใหม่เป็น encrypted เสมอ",
        "snapshot unencrypted เพราะ snapshot เก็บใน S3 ที่ AWS จัดการ และ volume ใหม่ encrypted",
        "ทั้งสองเป็น unencrypted เว้นแต่ account เปิด encryption by default ไว้ล่วงหน้า"
      ],
      "answerIndex": 1,
      "explanation": "snapshot ของ **encrypted volume จะ encrypted เสมอ** และ volume ที่สร้างจาก **encrypted snapshot จะ encrypted เสมอ** · ไม่ต้องเลือกตอน create volume · snapshot สืบทอด encryption จาก volume ไม่เกี่ยวกับที่เก็บ S3 · encryption by default เป็นเพียงทางเลือกสำหรับ volume ใหม่ ไม่ใช่เงื่อนไขของกรณีนี้"
    },
    {
      "q": "เว็บไซต์ WordPress รันบน EC2 หลาย instance ใน 3 AZ ผ่าน Auto Scaling ต้องการให้ทุก instance เห็นไฟล์ที่ผู้ใช้ upload ร่วมกันแบบ **POSIX file system โดยไม่ต้อง provision capacity ล่วงหน้า** ควรเลือก storage ใด?",
      "options": [
        "EBS io2 พร้อม Multi-Attach ที่ attach กับ instance ทุกตัวใน 3 AZ",
        "Instance Store บนแต่ละ instance ที่ sync ไฟล์ถึงกันด้วย script ที่เขียนเอง",
        "Amazon EFS แบบ Regional ที่ mount ผ่าน mount target ในแต่ละ AZ",
        "Amazon FSx for Lustre ที่ provision ขนาดล่วงหน้าแล้ว mount จากทุก instance"
      ],
      "answerIndex": 2,
      "explanation": "**EFS** เป็น managed NFS ที่ mount ได้จากหลาย instance **ข้ามหลาย AZ** จ่ายตามที่ใช้จริงและ scale อัตโนมัติ ไม่ต้อง provision · Multi-Attach ใช้ได้ใน **AZ เดียว** (≤16 instance) · Instance Store เป็น ephemeral และไม่แชร์ · FSx for Lustre ต้องกำหนดขนาดล่วงหน้าและวางใน AZ เดียว ส่วน EFS ไม่ต้อง provision และ mount ข้าม AZ"
    },
    {
      "q": "แอปบน EC2 หลาย instance เข้าถึง EFS แต่ mount ไม่สำเร็จ (timeout) โดย DNS name ถูกต้อง และ mount target อยู่ใน AZ เดียวกับ instance ทีมต้องการแก้ปัญหานี้ ควรตรวจและแก้อะไรเป็นอันดับแรก?",
      "options": [
        "security group ของ instance ต้องเปิด inbound port 111 จาก mount target",
        "ติดตั้ง amazon-efs-utils เพิ่มบน instance เพราะ timeout เกิดจากไม่มี mount helper",
        "security group ของ instance ต้องเปิด inbound port 443 เพื่อรับข้อมูลจาก EFS",
        "security group ของ mount target ต้องอนุญาต inbound NFS port 2049 จาก instances"
      ],
      "answerIndex": 3,
      "explanation": "EFS เข้าถึงผ่าน **mount target** ที่ผูกกับ security group ซึ่งต้องเปิด **NFS port 2049** จาก instances · EFS ใช้ NFS 4.x จึงไม่ต้องเปิด port 111 · mount helper ช่วยเรื่อง TLS/options แต่ถ้า SG บล็อก 2049 ก็ยัง timeout · 443 เป็น HTTPS ไม่ใช่ port ของ NFS"
    },
    {
      "q": "ทีมสร้าง EFS file system โดยไม่ได้เปิด encryption at rest และต่อมานโยบายบริษัทกำหนดให้ทุก file system ต้องเข้ารหัส ทีมต้องการเปลี่ยนให้เข้ารหัสโดย **ข้อมูลไม่หาย** ควรทำอย่างไร?",
      "options": [
        "สร้าง file system ใหม่ที่เปิด encryption แล้ว replicate ข้อมูลไปยังตัวใหม่",
        "เปิด encryption at rest บน file system เดิมผ่านหน้า Edit ของ EFS console",
        "สร้าง snapshot ของ EFS แล้ว copy แบบเลือก encrypt เหมือน EBS snapshot",
        "เปลี่ยน storage class เป็น EFS-IA ซึ่งเข้ารหัสไฟล์ที่ย้ายมาอัตโนมัติ"
      ],
      "answerIndex": 0,
      "explanation": "EFS encryption at rest **ต้องเปิดตอนสร้างเท่านั้น เปลี่ยนภายหลังไม่ได้** ต้อง **replicate ไป file system ใหม่ที่เข้ารหัส** · ไม่มีหน้าตั้งค่าเปิด encryption หลังสร้าง · EFS ไม่ใช้ flow snapshot→copy encrypt แบบ EBS · storage class ไม่เกี่ยวกับ encryption"
    },
    {
      "q": "ทีมมีไฟล์ใน EFS จำนวนมากที่เข้าถึงน้อยมากหลัง 30 วัน และต้องการ **ลดค่า storage โดยอัตโนมัติ** โดยไฟล์ยังต้องเปิดผ่าน mount point เดิม ไม่ต้องย้ายข้อมูลเอง ควรตั้งค่าอย่างไร?",
      "options": [
        "เปลี่ยน throughput mode เป็น Provisioned เพื่อลดค่า storage ของไฟล์ที่ไม่ได้ใช้",
        "ตั้ง Lifecycle Policy ให้ย้ายไฟล์ที่ไม่ถูกเข้าถึงเกิน 30 วันไป EFS-IA",
        "ย้ายไฟล์เหล่านั้นไป EBS sc1 แล้ว mount เพิ่มเป็น volume อีกตัวบน instance",
        "เปิด EFS Replication ไปยัง file system One Zone เพื่อลดค่า storage ของไฟล์เก่า"
      ],
      "answerIndex": 1,
      "explanation": "**Lifecycle Policy** ย้ายไฟล์ระหว่าง storage class อัตโนมัติตามจำนวนวันที่ไม่ถูกเข้าถึง — **EFS-IA** ถูกลงสูงสุด ~92% และยังเข้าผ่าน mount เดิม · throughput mode กำหนดวิธีคิด throughput ไม่ลดค่า storage · ย้ายไป EBS เองเป็นงานเพิ่มและไม่ share · Replication เพิ่มสำเนาและค่าใช้จ่าย ไม่ได้ลดค่า storage ของต้นฉบับ"
    },
    {
      "q": "บริษัทต้องการ shared file storage สำหรับ Windows servers หลายเครื่องบน EC2 ที่ใช้ SMB และ NTFS ถูกเสนอให้ใช้ EFS เพราะ mount ข้ามหลาย AZ ได้ ทีมต้องการเลือกบริการที่ **รองรับ Windows ได้จริง** ควรเลือกอะไร?",
      "options": [
        "Amazon EFS แบบ Regional ที่เปิด NFS port 2049 ใน security group",
        "EBS io2 Multi-Attach ที่ attach กับ Windows instances พร้อมกัน",
        "Amazon FSx for Windows File Server",
        "Amazon EFS แบบ One Zone ที่ mount ผ่าน amazon-efs-utils mount helper"
      ],
      "answerIndex": 2,
      "explanation": "**EFS ใช้กับ Windows ไม่ได้** (เป็น NFS สำหรับ Linux) — scenario Windows file sharing ต้องตอบ **FSx for Windows File Server** · EFS Regional/One Zone เป็น NFS ทั้งคู่ · Multi-Attach ต้องใช้ cluster-aware file system, อยู่ AZ เดียว และไม่ใช่ file share สำหรับ SMB"
    }
  ],
  "examQuestions": [
    {
      "q": "A retail company runs a self-managed database on an EC2 instance in `us-east-1a`. The data is stored on a 200 GB EBS gp3 volume. The infrastructure team must move this data to a new instance in `us-east-1b` because capacity in 1a is running low. The existing data must not be lost. Which approach is feasible and **uses the standard EBS procedure**?",
      "options": [
        "Detach the volume from the original instance and attach it directly to the new instance in us-east-1b by using the console.",
        "Create a snapshot of the volume, and then create a new volume from the snapshot in us-east-1b.",
        "Enable EBS Multi-Attach on the existing volume (after changing it to io2) and attach it to the instance in us-east-1b.",
        "Change the `AvailabilityZone` attribute of the volume to us-east-1b by using `modify-volume`, and then reattach the volume."
      ],
      "answerIndex": 1,
      "explanation": "An EBS volume is tied to a single AZ. To move it across AZs, create a **snapshot** and then create a volume from the snapshot in the destination AZ · Detaching and attaching across AZs is not possible because the instance and the volume must be in the same AZ · Multi-Attach (io1/io2 only) also requires all instances to be in the same AZ as the volume · `modify-volume` can change the size, type, and IOPS, but it has no parameter to change the AZ"
    },
    {
      "q": "The DBA team at an insurance company backs up an EBS volume of a database with nightly snapshots that are retained for 30 days. Only a few percent of the data changes each day. A new administrator is concerned about storage costs and wonders whether deleting the snapshot from night 10, in the middle of the chain, would make snapshots 11 through 30 unrecoverable. Which statement correctly describes the behavior of EBS snapshots?",
      "options": [
        "Snapshots are incremental, and they can be deleted only in order from the oldest to the newest before the system allows a deletion.",
        "Snapshots are incremental, so deleting a middle snapshot means all newer snapshots can be recovered only through AWS Support.",
        "Snapshots are incremental, and EBS automatically retains the blocks that later snapshots still reference, so the middle snapshot can be deleted safely.",
        "Each snapshot is a full copy of the volume, so a middle snapshot can be deleted without impact, but storage cost grows with the number of snapshots."
      ],
      "answerIndex": 2,
      "explanation": "EBS snapshots are **incremental** (only blocks changed since the previous snapshot are stored), and when a middle snapshot is deleted, EBS keeps the blocks that the next snapshot still references, so every remaining snapshot stays fully restorable · There is no requirement to delete snapshots from oldest to newest · No AWS Support recovery is needed because no damage occurs · Saying that each snapshot is a full copy is wrong: only the first snapshot stores everything, and later ones store only the differences, so the cost is lower than stated"
    },
    {
      "q": "The compliance department of a hospital must retain EBS snapshots of a legacy medical records system for more than 7 years. The snapshots total 40 TB, are stored in the standard tier of a single Region, are accessed only a few times a year, and can wait several days for a restore. Management wants to **reduce snapshot storage costs as much as possible** without deleting any data. What should the company do?",
      "options": [
        "Enable Fast Snapshot Restore on all snapshots so that they are stored in a more economical format.",
        "Configure a 7-year Recycle Bin retention rule so that the snapshots are kept at a lower price tier.",
        "Copy the snapshots to a Region with a lower EBS price per GB, and then delete the original snapshots in the original Region.",
        "Move the rarely accessed snapshots to the EBS Snapshot Archive tier."
      ],
      "answerIndex": 3,
      "explanation": "**EBS Snapshot Archive** is a tier that costs up to about 75% less and suits snapshots that are kept for the long term and do not need fast restores (restore takes 24-72 hours) · Fast Snapshot Restore adds cost so that volumes can be restored at full performance and does not reduce storage cost · Recycle Bin keeps deleted snapshots so they can be recovered later and is billed at the normal storage rate, so it is not a cheaper tier · Copying across Regions incurs data transfer charges and duplicate storage during the copy, and the per-GB price difference between Regions does not match the savings from Archive"
    },
    {
      "q": "A manufacturing company's ERP system fails in the middle of the week. The team must restore the database from the latest EBS snapshot to bring the service back as quickly as possible. However, a lifecycle policy moved that snapshot to the Snapshot Archive tier last month. The manager asks how many minutes the recovery will take. Which statement correctly describes this situation?",
      "options": [
        "The snapshot must first be restored to the standard tier, which takes 24-72 hours, before a volume can be created.",
        "A volume can be created from the archived snapshot immediately, but I/O is slower than with a snapshot in the standard tier until initialization completes.",
        "Enable Fast Snapshot Restore on the archived snapshot so that a volume can be created within a few minutes.",
        "Use the EBS direct APIs to read blocks directly from the archived snapshot so that a volume can be created within a few minutes."
      ],
      "answerIndex": 0,
      "explanation": "A snapshot in the **Archive tier** cannot be used to create a volume directly. It must first be **restored to the standard tier**, which takes about 24-72 hours, so it is unsuitable for DR that needs a fast recovery · It is not the case that the volume can be created immediately but is slow: it cannot be created at all until the snapshot is restored · FSR works only with snapshots in the standard tier and does not speed up a restore from the archive · The EBS direct APIs read blocks only from snapshots in the standard tier and cannot be used with archived snapshots (the 90-day period is the minimum billed duration if a snapshot is moved out earlier, not a restriction that prevents restoring)"
    },
    {
      "q": "An administrator at a fintech company accidentally deleted the EBS snapshot of a production database during a resource cleanup and noticed only 3 days later. The team has no other backup that contains the data from that period. Management wants a mechanism that **allows deleted snapshots to be recovered** in the future without manually keeping duplicate copies. What should the company configure?",
      "options": [
        "Enable EBS Snapshot Archive so that deleted snapshots are moved to the archive tier before they are actually deleted.",
        "Create a Recycle Bin retention rule for EBS snapshots that specifies the number of days to retain deleted snapshots before they are permanently deleted.",
        "Enable Fast Snapshot Restore on the important snapshots so that deleted snapshots can be recovered within 24 hours.",
        "Enable account-level EBS encryption by default to prevent snapshots from being deleted accidentally."
      ],
      "answerIndex": 1,
      "explanation": "**Recycle Bin** for EBS snapshots (and AMIs) keeps deleted resources according to a retention rule (1 day to 1 year) so that they can be recovered later · Snapshot Archive is a storage tier that users move snapshots to deliberately and is unrelated to deletion · FSR speeds up restoring volumes from existing snapshots and is not a way to recover deleted snapshots · Encryption by default encrypts data and does not prevent deletion (preventing deletion requires IAM or Recycle Bin)"
    },
    {
      "q": "A gaming company's team must restore a 1 TB database from an EBS snapshot to a new volume in the primary AZ for a failover. They observed that the volume created from the snapshot had very high latency at first because blocks are lazily loaded from S3. The team wants the restored volume to **deliver full performance as soon as it is created**, even if it costs extra. What should the team enable?",
      "options": [
        "EBS Snapshot Archive on the snapshot so that the blocks are staged closer to the volume.",
        "The maximum Provisioned IOPS and throughput on the new volume at creation time so that blocks load from S3 faster.",
        "Fast Snapshot Restore (FSR) on the snapshot in the AZ where the volume will be created.",
        "Create the new volume in the same AZ as the snapshot so that blocks are read from the nearest storage without going through S3."
      ],
      "answerIndex": 2,
      "explanation": "A volume created from a snapshot lazy-loads blocks from S3, so the first I/O is slow. **Fast Snapshot Restore** prepares the snapshot so that volumes created in the enabled AZs get full performance immediately (billed extra per hour per AZ) · Snapshot Archive lowers storage cost but makes restores slower · Higher IOPS/throughput does not make blocks that have not yet been loaded from S3 arrive faster · Snapshots are stored in S3 and are not tied to an AZ, so creating the volume in the same AZ does not avoid the lazy load"
    },
    {
      "q": "An e-commerce company uses an Auto Scaling group that launches new instances when traffic spikes. Each new instance runs a User Data script that installs Java, a monitoring agent, and several dependencies, which takes about 8 minutes before the instance passes its health check. As a result, the group cannot scale out fast enough during promotions. The team wants new instances to be **ready to serve as quickly as possible** while keeping the same OS and configuration. What should the team do?",
      "options": [
        "Increase the instance type in the launch template by one size so that the User Data installation steps finish faster.",
        "Enable Fast Snapshot Restore on the AMI's snapshot so that the instance boots and installs the software faster.",
        "Move all installation steps into an EC2 Image Builder pipeline that runs every time an instance starts.",
        "Create a custom AMI with the software preinstalled, and reference that AMI in the launch template."
      ],
      "answerIndex": 3,
      "explanation": "Baking the software into a **custom AMI** means a new instance is ready right after it boots without reinstalling, which reduces bootstrap time from several minutes to a few seconds · A larger instance speeds up CPU and networking, but the download and install steps in User Data still run every time and do not go away · FSR helps with the latency of reading blocks from a snapshot but does not skip the installation steps · Image Builder can create AMIs ahead of time, but running it at instance start does not reduce the time"
    },
    {
      "q": "A SaaS company's team must create an AMI from a running production web server to launch new instances in an Auto Scaling group. The server continuously writes log and cache files. The team wants the resulting AMI and snapshots to have a **consistent file system** and can tolerate a brief downtime during a maintenance window. How should the AMI be created?",
      "options": [
        "Use Create Image without selecting the no-reboot option, so that EC2 reboots the instance before taking the snapshots.",
        "Use `aws ec2 create-image --no-reboot` so that the snapshots are taken while the file system is still running.",
        "Take a snapshot of the root volume while the instance is running, and then register it as an AMI by using `register-image`.",
        "Enable Recycle Bin first, and then create the AMI from a copy of the instance that is retained there."
      ],
      "answerIndex": 0,
      "explanation": "By default, Create Image **reboots the instance** before taking snapshots so that the file system is consistent · `--no-reboot` skips the reboot and therefore does not guarantee consistency (data in buffers may not be flushed) · Taking a snapshot of a running instance without pausing I/O carries the same risk, and register-image by itself does not solve that problem · Recycle Bin retains only deleted AMIs and snapshots and is not a tool for creating an AMI from an instance"
    },
    {
      "q": "A company has a web system AMI in `us-east-1`, and its DR plan is to launch instances from the same AMI in `eu-west-1` if the primary Region fails. An engineer opens the launch instance page in eu-west-1 and cannot find the AMI, even though the AMI belongs to the company's own account. The existing launch template references the AMI ID from us-east-1. What should the engineer do?",
      "options": [
        "Change the Region in the launch template to eu-west-1 and continue using the original AMI ID from us-east-1.",
        "Copy the AMI to eu-west-1, and use the new AMI ID in the launch template for that Region.",
        "Share the AMI again with the company's own account through launch permissions so that it becomes visible in eu-west-1.",
        "Enable cross-Region replication of the EBS snapshots that the AMI uses, and wait for the AMI to appear in eu-west-1 on its own."
      ],
      "answerIndex": 1,
      "explanation": "An AMI is a **Regional resource** and cannot be used across Regions. The AMI must be **copied** to the destination Region, which produces a new AMI ID that is used to launch in that Region · AMI IDs differ in each Region, so the original ID cannot be reused across Regions · Launch permissions are for sharing across accounts, not across Regions · EBS has no automatic cross-Region snapshot replication feature that creates an AMI for you; you must run the copy yourself"
    },
    {
      "q": "Company A shares an AMI encrypted with a customer managed KMS key with Company B's account through launch permissions in the same Region. When Company B's team tries to launch an instance from the AMI, they get a KMS permission error. Company A's team has confirmed that the launch permission is set correctly and that the snapshot is also shared. What additional step is required so that Company B can use the AMI?",
      "options": [
        "Make the AMI public so that any account can copy it without needing the key.",
        "Change the AMI's key to an AWS managed key (`aws/ebs`), and then share the AMI with Account B as before.",
        "Share the KMS key with Company B's account through the key policy, and grant Company B an IAM permission to use that key.",
        "Have Account B enable account-level EBS encryption by default before copying the AMI."
      ],
      "answerIndex": 2,
      "explanation": "An AMI encrypted with a **customer managed key** requires that the destination account also be allowed to use that KMS key (the key policy allows Account B, and B's IAM grants permission), or the copy/launch fails · An encrypted AMI cannot be made public · An AMI encrypted with an AWS managed key (`aws/ebs`) cannot be shared across accounts because its key policy cannot be edited · B's encryption by default is a setting on B's side and does not grant permission to use A's key"
    },
    {
      "q": "A company's platform team wants to delete 50 old AMIs to eliminate all related costs. The engineers deregistered every AMI through the console, but EBS snapshot charges still appear on the invoice at the end of the month. The team wants the **costs associated with these AMIs to go away**. What else should the team do?",
      "options": [
        "Delete all instances that were launched from those AMIs, because the snapshots are deleted when no instances reference them.",
        "Wait another 24 hours after deregistering, because AWS automatically deletes snapshots that no AMI references.",
        "Move the snapshots to Recycle Bin so that storage is not charged during the retention period.",
        "Delete the EBS snapshots that the AMIs created, because deregistering an AMI does not automatically delete its snapshots."
      ],
      "answerIndex": 3,
      "explanation": "**Deregistering an AMI** only removes its registration and does not delete the underlying **EBS snapshots**, which continue to incur storage charges until you delete them (you can now deregister with `--delete-associated-snapshots`, but by default snapshots are not deleted) · Deleting instances has no effect on an AMI's snapshots · AWS does not automatically delete orphaned snapshots · Snapshots in Recycle Bin are still billed at the normal storage rate throughout the retention period, so this does not reduce cost"
    },
    {
      "q": "The analytics team at an advertising company runs a large data sort job on EC2 that needs temporary scratch space for intermediate results, with the best possible IOPS and latency. The final output is already written to S3, and the intermediate data can be regenerated. The manager wants the **highest I/O performance** per instance. Which storage should the team choose?",
      "options": [
        "An Instance Store, which is a local NVMe disk attached to the physical host.",
        "An EBS io2 Block Express volume with the maximum provisioned IOPS and latency below 1 ms.",
        "An EBS gp3 volume tuned to 80,000 IOPS and 2,000 MiB/s of throughput to match the workload.",
        "Amazon EFS in Max I/O performance mode, which scales throughput automatically."
      ],
      "answerIndex": 0,
      "explanation": "An **Instance Store** is a local disk attached to the physical server, so it delivers better IOPS and latency than network storage (EBS/EFS) and suits temporary or regenerable data (scratch, cache, buffer) · io2 Block Express is very fast but network-attached, still has higher latency than local NVMe, and costs extra · gp3 at 80,000 IOPS is still lower and carries network overhead · EFS is a shared file system over NFS and has higher latency than both EBS and Instance Store"
    },
    {
      "q": "A retail company's session cache application stores data on the Instance Store of an EC2 instance (i3.large). The ops team later had to stop the instance to change the instance type and then started it again, and found that all data on the Instance Store was gone, even though the instance was not terminated and nobody deleted the data. Which statement correctly explains the cause?",
      "options": [
        "The data was lost because Delete on Termination was not set to false for the Instance Store at launch.",
        "An Instance Store is ephemeral storage, and its data is lost when the instance is stopped or terminated or when the hardware fails.",
        "The data is lost only on termination; stop/start preserves it, but changing the instance type causes the data to be lost.",
        "The data was lost because the Instance Store must be snapshotted before every stop, which AWS automates only for Nitro instances."
      ],
      "answerIndex": 1,
      "explanation": "An **Instance Store is ephemeral**. Data persists only while the instance keeps running on the same host and is lost on stop, on terminate, or when the hardware has a problem (a reboot does not cause loss) · Delete on Termination is an attribute of an EBS volume, not of an Instance Store · A stop alone already causes data loss, so there is no need to wait for the type change · An Instance Store cannot be snapshotted, and AWS does not automate this for any instance"
    },
    {
      "q": "A telecommunications company's ML team must process hundreds of GB of logs with sequential reads on EC2 every night for big data analytics. The job does not involve random I/O, so IOPS is not a concern, but it needs high sustained throughput. The team also wants to keep the cost of the data volume (not the boot volume) as low as possible while meeting the requirement. Which volume type should the team choose?",
      "options": [
        "sc1 (Cold HDD), which has the lowest price per GB and is designed for infrequently accessed data.",
        "gp3 with throughput tuned to 1,000 MiB/s and IOPS to 16,000 to match the workload.",
        "st1 (Throughput Optimized HDD)",
        "io2 Block Express, which offers the highest throughput in the EBS family with latency below 1 ms."
      ],
      "answerIndex": 2,
      "explanation": "For big data and log processing workloads with high, sequential throughput, **st1** delivers good throughput at a lower price per GB than SSD · sc1 is cheaper but is designed for cold, infrequently accessed data, has lower throughput than st1, and is not suited to a nightly job · gp3 can reach the throughput, but SSD costs more per GB than st1, and the requirement emphasizes cost savings while IOPS is unimportant · io2 Block Express is overkill and the most expensive"
    },
    {
      "q": "A securities trading company runs a database on EC2 that requires 90,000 IOPS with sub-millisecond latency and high durability because it is mission-critical. The team knows that io1 supports 64,000 IOPS and gp3 supports 80,000 IOPS. The architect must choose a volume type that **meets both the IOPS and latency requirements**. Which volume type should the architect use?",
      "options": [
        "gp3 tuned to the maximum of 80,000 IOPS and 2,000 MiB/s of throughput, which is the fastest general-purpose SSD.",
        "io1 provisioned up to 64,000 IOPS on Nitro instances of any size.",
        "gp2 with a 5,334 GB volume, which provides 16,000 IOPS and can burst continuously.",
        "io2 Block Express, which supports up to 256,000 IOPS with latency below 1 ms."
      ],
      "answerIndex": 3,
      "explanation": "For 90,000 IOPS with sub-millisecond latency in a mission-critical workload, **io2 Block Express** (up to 256,000 IOPS, latency below 1 ms, high durability) is the answer · gp3 tops out at 80,000 IOPS, which does not reach 90,000 · io1 tops out at 64,000 IOPS, below the requirement · gp2 maxes out at 16,000 IOPS at 5,334 GB, and bursting applies only to small volumes"
    },
    {
      "q": "A startup wants to reduce the cost of a small EC2 instance that stores only 20 GB on its root volume. The team sees that HDD volumes such as st1 or sc1 cost much less per GB than SSD and wants to change the root (boot) volume of the existing AMI to HDD to save money. Which statement is correct about using HDD as a boot volume?",
      "options": [
        "It is not possible. A boot volume must be SSD (gp2, gp3, io1, or io2).",
        "st1 can be used as a boot volume if it is at least 125 GiB, but sc1 cannot be used.",
        "Both st1 and sc1 can be used if Delete on Termination is selected and an Instance Store is used as a backup device.",
        "Both can be used if Multi-Attach is enabled on the volume and the instance is a Nitro type."
      ],
      "answerIndex": 0,
      "explanation": "An EBS **root/boot volume** must be SSD (gp2, gp3, io1, or io2). HDD (**st1, sc1**) can be used only as data volumes, regardless of size · The 125 GiB minimum is a limit of st1/sc1 as data volumes and is not a condition for being a boot volume · Delete on Termination and Instance Store have nothing to do with choosing a boot volume type · Multi-Attach is supported only on io1/io2 and does not make an HDD bootable"
    },
    {
      "q": "A manufacturing company has a database cluster in which multiple EC2 instances in the same AZ must write to a single EBS volume at the same time for high availability, and the application handles concurrent writes itself. The team plans to use a gp3 volume formatted as XFS with Multi-Attach enabled. Which configuration is **correct and supports concurrent writes**?",
      "options": [
        "Keep using gp3 but change the file system to EXT4, because it handles concurrent writes better than XFS.",
        "Use an io2 volume with a cluster-aware file system such as GFS2, with all instances in the same AZ.",
        "Use io2 with standard XFS, because Multi-Attach manages file system consistency for all instances.",
        "Use io1 with each instance in a different AZ within the same Region to spread AZ risk."
      ],
      "answerIndex": 1,
      "explanation": "Multi-Attach is supported only on **io1/io2** (not gp3), and all instances must be in the **same AZ as the volume**. The file system must be **cluster-aware** (for example, GFS2) because XFS/EXT4 do not support simultaneous writes from multiple hosts · XFS/EXT4 are standard file systems and are not cluster-aware in any version · Multi-Attach does not manage file system consistency · Placing instances in different AZs is not possible because a volume is tied to a single AZ"
    },
    {
      "q": "A developer at a gaming company launches an EC2 instance through the console for testing and adds one more data volume, using all default settings. When the test is finished, the instance will be terminated, but the **root volume must be kept** so that logs can be inspected later. The added data volume should be deleted on termination to avoid lingering charges. How should Delete on Termination be set at launch?",
      "options": [
        "Use the default settings for both volumes, because the root volume is not deleted on termination by default.",
        "Turn on Delete on Termination for both volumes, and create a snapshot of the root volume before terminating.",
        "Turn off Delete on Termination for the root volume, and turn on Delete on Termination for the data volume.",
        "Turn off Delete on Termination for both volumes, and delete the data volume manually after termination."
      ],
      "answerIndex": 2,
      "explanation": "Defaults: the **root volume has Delete on Termination on** (it is deleted on termination), while a data volume added at launch through the console has it off (it is not deleted; through the CLI/RunInstances the default is to delete). Both settings must therefore be reversed to match the goal: turn off for the root and turn on for the data volume · Using the defaults would delete the root and keep the data volume, which is the opposite of what is wanted · Turning both on and taking a snapshot first is possible, but it adds steps and snapshot cost and does not match 'keep the root volume' as stated · Turning both off means the data volume must be deleted manually, which may be forgotten and leave lingering charges"
    },
    {
      "q": "The security team at an insurance company issues a new policy that every EBS volume storing customer data must be encrypted with KMS. There is currently an unencrypted volume that holds live data. The team cannot enable encryption directly on the existing volume, and the existing data must not be lost. What should the team do?",
      "options": [
        "Enable account-level EBS encryption by default, and wait for the existing volumes to be encrypted automatically.",
        "Use `aws ec2 modify-volume` to change the attribute to encrypted, and then stop and start the instance.",
        "Create an AMI from the instance with default settings, and launch a new instance from that AMI, whose volumes are encrypted automatically.",
        "Create a snapshot, copy the snapshot with KMS encryption, create a new volume from the encrypted snapshot, and attach it in place of the old volume."
      ],
      "answerIndex": 3,
      "explanation": "An EBS volume created unencrypted cannot be changed directly to encrypted. The standard method is snapshot → **copy the snapshot with encryption selected** → create a volume from the encrypted snapshot → attach it in place of the old one · Encryption by default applies only to **new** volumes and snapshots and does not retroactively encrypt existing ones · `modify-volume` can change size, type, and IOPS but not the encryption state · An AMI created with default settings keeps the unencrypted snapshots, so volumes launched from it remain unencrypted (you must choose encryption when copying the AMI or snapshot)"
    },
    {
      "q": "A DevOps team has an EBS volume that is already encrypted with KMS. The team creates a snapshot from that volume and then creates a new volume from the snapshot without selecting any encryption options, and the account has not enabled encryption by default. An auditor asks whether the snapshot and the new volume are encrypted. Which statement is correct?",
      "options": [
        "Both the snapshot and the new volume created from it are always encrypted.",
        "The snapshot is always encrypted, but the new volume is unencrypted unless encryption is selected when the volume is created.",
        "The snapshot is unencrypted because it is stored in an AWS-managed S3 bucket, but the new volume will be encrypted.",
        "Both are unencrypted unless the account enabled encryption by default in advance."
      ],
      "answerIndex": 0,
      "explanation": "A snapshot created from an **encrypted volume is always encrypted**, and a volume created from an encrypted snapshot is also always encrypted (nothing extra needs to be selected, and the account does not need encryption by default) · A new volume cannot be unencrypted when it comes from an encrypted snapshot · A snapshot is not unencrypted just because it is stored in AWS-managed S3, because encryption is inherited from the source volume · The account setting is not a condition in this case"
    },
    {
      "q": "A media company's WordPress site runs on multiple EC2 instances across 3 AZs in an Auto Scaling group behind an ALB. Images uploaded by users must be visible to all instances immediately. The team needs shared POSIX file system storage that can be mounted simultaneously from all AZs, **without provisioning capacity in advance**, and that grows automatically with the data. Which storage should the team choose?",
      "options": [
        "EBS io2 Multi-Attach attached to all instances across the 3 AZs with a cluster-aware file system.",
        "A Regional Amazon EFS file system mounted through a mount target in each AZ.",
        "A large, pre-provisioned EBS gp3 volume exported over NFS from one instance for the other instances to mount.",
        "Amazon S3 mounted with s3fs-fuse as a file system shared by each instance."
      ],
      "answerIndex": 1,
      "explanation": "**EFS** is managed NFS that is elastic (grows with the data without provisioning), can be mounted simultaneously from multiple AZs through mount targets, and is a POSIX file system, which matches the requirement · EBS Multi-Attach works only with instances in the same AZ as the volume, so it cannot span 3 AZs · A gp3 volume with a self-run NFS server requires provisioned capacity, self-management, and is a single point of failure · S3 through FUSE is not fully POSIX-compliant, has higher latency, and its semantics differ from a real file system"
    },
    {
      "q": "Multiple EC2 applications at an e-commerce company mount an EFS file system for shared files. After the instances were moved to a new subnet, the `mount -t efs` command times out every time. The team has verified that the file system's DNS name resolves correctly, that a mount target exists in the same AZ as the instances, and that SSH connections to the instances work normally. What should the team check and fix **first**?",
      "options": [
        "The instances' security group must open inbound port 2049 so that EFS can send data back to the instances.",
        "The mount target's security group must open inbound port 22 from the instances so that the mount helper works.",
        "The security group of the mount target must allow inbound NFS (TCP 2049) from the instances' security group.",
        "The subnet's network ACL must allow port 443 so that amazon-efs-utils can contact EFS over TLS."
      ],
      "answerIndex": 2,
      "explanation": "Mounting EFS uses NFS on **TCP 2049** to the mount target, so the **mount target's** security group must allow inbound 2049 from the instances (typically by referencing the instances' security group as the source). A timeout means packets are being dropped by the security group · An instance's security group is stateful, so no inbound rule is needed for responses to connections the instance initiates · Port 22 is SSH and is unrelated to NFS · Port 443 is not an NFS port, and efs-utils TLS traffic still goes over port 2049 through stunnel"
    },
    {
      "q": "A team created an EFS file system for a content management system without enabling encryption at rest. The company's security policy has since changed to require every file system to be encrypted, and the file system now holds several hundred GB of data in active use. The team wants the file system to be encrypted **without losing data**. What should the team do?",
      "options": [
        "Enable encryption at rest on the existing file system from the Edit page in the EFS console.",
        "Create an EFS backup with AWS Backup, and restore it over the existing file system with encryption selected.",
        "Change the storage class of the files to EFS Standard-IA, which automatically encrypts the files that are moved.",
        "Create a new EFS file system with encryption enabled, and replicate or copy the data from the original (for example, by using DataSync)."
      ],
      "answerIndex": 3,
      "explanation": "EFS encryption at rest can be chosen only when the **file system is created** and cannot be changed afterward. Create a new file system with encryption enabled and migrate the data by using a tool such as AWS DataSync or rsync · From December 2026, new EFS file systems are always encrypted, but an existing unencrypted file system cannot be changed and must be replicated to a new one (for example, with EFS Replication or DataSync) · The Edit page has no option to change the encryption of an existing file system · An AWS Backup restore creates a new file system (you can restore into a new file system and choose encryption) and does not change the existing one in place · The IA storage class is unrelated to encryption, which is set at the file system level"
    },
    {
      "q": "A media company has an EFS file system that stores several TB of video and documents. Most files are accessed only during the first 30 days after creation and are almost never opened afterward. The team wants to **reduce storage cost automatically**, while the files remain accessible through the same mount point and users do not have to move files themselves. How should the team configure this?",
      "options": [
        "Configure Lifecycle Management to move files that have not been accessed for 30 days to EFS Infrequent Access (IA).",
        "Change the throughput mode to Provisioned to reduce the storage cost of rarely accessed files.",
        "Configure AWS DataSync to move old files to S3 Glacier, and mount S3 through s3fs at the same location.",
        "Change the performance mode to Max I/O so that unused files are compressed and save space."
      ],
      "answerIndex": 0,
      "explanation": "**EFS Lifecycle Management** automatically moves files that have not been accessed for the configured number of days (for example, 30) to **EFS-IA**, which has a lower price per GB, and the files remain transparently accessible through the same mount point · Throughput mode (Provisioned) relates to throughput, does not reduce storage cost, and usually increases cost · DataSync + Glacier + s3fs requires manual management and the files would no longer be at the original mount point · Performance mode (Max I/O) does not compress files and can be selected only at creation time"
    },
    {
      "q": "An accounting firm needs shared file storage for multiple Windows Server instances on EC2 that use the SMB protocol and must support NTFS permissions and Active Directory integration. The administrator proposes EFS because it is easy to mount across multiple AZs, but the team wants a service that **actually supports Windows workloads under these requirements**. Which service should the team choose?",
      "options": [
        "Regional Amazon EFS with NFS port 2049 opened in the security group and mounted on Windows with an NFS client.",
        "Amazon FSx for Windows File Server",
        "One Zone Amazon EFS mounted on Windows Server with the `amazon-efs-utils` mount helper.",
        "Amazon FSx for Lustre linked to S3, which supports a POSIX file system for high-performance computing."
      ],
      "answerIndex": 1,
      "explanation": "**FSx for Windows File Server** is a managed file system that supports **SMB**, NTFS, and ACLs and integrates with Active Directory, so it suits Windows workloads · EFS uses NFS and **does not support Windows**, whether Regional or One Zone · `amazon-efs-utils` is a mount helper for Linux, not Windows · FSx for Lustre is a file system for HPC/ML on Linux that uses POSIX and does not support Windows SMB/NTFS"
    }
  ]
};

export default topic;
