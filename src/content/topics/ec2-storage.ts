import type { Topic } from "../types";

const topic: Topic = {
  "slug": "ec2-storage",
  "no": "03",
  "title": "EC2 Instance Storage",
  "subtitle": "EC2 Instance Storage: EBS, EFS, Instance Store, AMI",
  "category": "compute",
  "icon": "HardDrive",
  "summary": "EBS volume types, snapshots, encryption, Multi-Attach, EFS, Instance Store และ AMI สำหรับ DVA-C02",
  "readMin": 11,
  "sections": [
    {
      "id": "ebs-overview",
      "no": "01",
      "title": "EBS Overview - พื้นฐาน Elastic Block Store",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon EBS (Elastic Block Store)** คือ **network drive** ที่ผูกติดกับ EC2 instance ทำให้ instance สามารถเก็บข้อมูลแบบ persistent (ข้อมูลยังอยู่แม้ instance ถูก terminate ถ้าตั้งค่าถูก) เพราะเป็น network drive จึงมี latency เล็กน้อยและใช้ network bandwidth ของ instance"
        },
        {
          "type": "bulletList",
          "items": [
            "EBS volume **ผูกอยู่กับ 1 Availability Zone (AZ)** เท่านั้น — ต้องการย้ายข้าม AZ ต้องทำผ่าน **snapshot**",
            "โดย default 1 EBS volume **attach ได้กับ 1 instance** ในเวลาเดียวกัน (ยกเว้น Multi-Attach ของ io1/io2)",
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
          "text": "**EBS Snapshot** คือการ backup volume ไปเก็บที่ S3 (ที่ AWS จัดการให้ ไม่เห็นใน bucket ของเรา) snapshot เป็นแบบ **incremental** คือ backup เฉพาะ block ที่เปลี่ยนแปลงหลัง snapshot ครั้งก่อน ทำให้ประหยัดพื้นที่ ไม่จำเป็นต้อง detach volume ก่อน snapshot แต่แนะนำให้ทำเพื่อความสอดคล้องของข้อมูล"
        },
        {
          "type": "heading",
          "text": "ฟีเจอร์สำคัญของ Snapshot"
        },
        {
          "type": "bulletList",
          "items": [
            "**Snapshot ใช้ย้าย volume ข้าม AZ และข้าม Region ได้** — สร้าง snapshot แล้ว copy ไป Region อื่น จากนั้น restore เป็น volume ใหม่",
            "**EBS Snapshot Archive**: ย้าย snapshot ไป archive tier ราคาถูกลงสูงสุด 75% แต่ restore ใช้เวลา **24-72 ชั่วโมง**",
            "**Recycle Bin for EBS Snapshots**: ตั้ง retention rule กู้คืน snapshot ที่ถูกลบโดยไม่ตั้งใจ ระยะเวลา retention ตั้งได้ 1 วัน ถึง 1 ปี",
            "**Fast Snapshot Restore (FSR)**: ทำให้ volume ที่ restore จาก snapshot มี full performance ทันที ไม่ต้องรอ initialize (มีค่าใช้จ่ายเพิ่ม)"
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "**Snapshot Archive** แปลง incremental snapshot เป็น **full snapshot** ก่อนย้ายไป archive tier (ถูกลงสูงสุด 75% สำหรับ snapshot ที่เก็บ **90 วันขึ้นไป**) — restore กลับ standard tier ใช้ **24-72 ชม.**",
            "**Recycle Bin** ใช้ได้กับทั้ง snapshot และ AMI (retention 1 วัน - 1 ปี)",
            "การลบ snapshot ตัวกลางไม่ทำให้ snapshot ถัดไปเสีย — EBS จัดการ block ที่ยังถูกอ้างอิงให้เอง"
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
          "text": "**AMI (Amazon Machine Image)** คือ template ที่ใช้ launch EC2 instance บรรจุ OS, software ที่ติดตั้งไว้ล่วงหน้า, configuration และ EBS snapshot ของ root volume การ pre-package software ลงใน custom AMI ทำให้ **boot และ config เร็วขึ้นมาก** เพราะ software ถูกติดตั้งไว้แล้ว AMI เป็น **region-scoped** (ผูกกับ Region ที่สร้าง)"
        },
        {
          "type": "bulletList",
          "items": [
            "AMI สร้างมาจาก **EBS snapshot** ของ root volume (+ block device mapping ของ volume อื่น) และ launch permissions",
            "แหล่งที่มา: **Public AMI** (AWS, เช่น Amazon Linux 2023), **ของเราเอง** (custom — ดูแลเอง), **AWS Marketplace AMI** (vendor ขาย/ติด license)",
            "เมื่อ launch จาก custom AMI instance ได้ software พร้อมใช้ -> boot เร็วขึ้น ไม่ต้องรัน user data ยาวๆ",
            "ตอน **Create Image** ถ้าไม่ใช้ `--no-reboot` EC2 จะ **reboot instance** เพื่อให้ file system สอดคล้อง (ได้ AMI + snapshot ที่ consistent)",
            "**EC2 Image Builder** ใช้ automate การสร้าง/ทดสอบ/กระจาย AMI (golden image pipeline)"
          ]
        },
        {
          "type": "heading",
          "text": "ขั้นตอนการสร้าง Custom AMI"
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
          "type": "bulletList",
          "items": [
            "**Cross-Region copy**: copy AMI ไป Region อื่นได้ (ใช้ทำ Disaster Recovery / global deployment) AMI ใหม่จะได้ ID ใหม่ใน Region ปลายทาง",
            "**Cross-Account**: แชร์ AMI ให้ account อื่นผ่าน launch permission หรือ copy ข้าม account ได้ การ share ไม่ได้ลดความเป็นเจ้าของ (owner ยังเป็น account เดิม)",
            "ถ้า AMI หรือ snapshot ถูก encrypt ด้วย **customer managed KMS key** ต้อง share KMS key ให้ target account ด้วยจึงจะ copy/launch ได้"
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
          "text": "**EC2 Instance Store** คือ disk ที่อยู่ติดกับ physical host จริง (ไม่ใช่ network drive แบบ EBS) จึงให้ **performance สูงมาก** ทั้ง IOPS และ throughput (หลายแสนถึงล้าน IOPS) แต่เป็น **ephemeral storage** คือข้อมูล **หายเมื่อ instance ถูก stop หรือ terminate** (รวมถึงเมื่อ hardware fail)"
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
          "body": "Keyword ที่ชี้ไปที่ Instance Store: 'highest IOPS', 'maximum I/O performance', 'temporary/ephemeral', 'cache/buffer/scratch'. แต่ถ้าโจทย์เน้นว่าข้อมูลต้อง persist หลัง stop/terminate -> ตัด Instance Store ออกทันที เลือก EBS แทน",
          "title": "Tips สำหรับการสอบ"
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
          "text": "EBS มี 6 ประเภทแบ่งเป็น 2 กลุ่ม: **SSD-based** (gp2, gp3, io1, io2 Block Express) เหมาะกับ workload ที่เน้น **IOPS** เช่น database และ boot volume; และ **HDD-based** (st1, sc1) เหมาะกับ workload ที่เน้น **throughput** ราคาถูก ใช้เป็น boot volume ไม่ได้"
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
          "desc": "Baseline 3,000 IOPS และ 125 MiB/s เป็นค่าเริ่มต้น ปรับ IOPS (สูงสุด **80,000** ที่อัตรา 500 IOPS/GiB) และ throughput (สูงสุด **2,000 MiB/s**) ได้อิสระจาก size ของ volume, size 1 GiB - **64 TiB** คุ้มค่ากว่า gp2 ประมาณ 20% (AWS เพิ่ม limit เมื่อ ก.ย. 2025 จากเดิม 16,000 IOPS / 1,000 MiB/s / 16 TiB)"
        },
        {
          "type": "subCard",
          "title": "gp2 (General Purpose SSD - รุ่นเก่า)",
          "desc": "IOPS ผูกกับ size: 3 IOPS ต่อ 1 GB สูงสุด 16,000 IOPS (ที่ size 5,334 GB) volume เล็กกว่า 1 TB มี burst ได้ถึง 3,000 IOPS"
        },
        {
          "type": "subCard",
          "title": "io1 / io2 Block Express (Provisioned IOPS SSD)",
          "desc": "สำหรับ mission-critical / database ที่ต้องการ IOPS สูงและ latency ต่ำ io1/io2 สูงสุด 64,000 IOPS (Nitro). io2 Block Express สูงสุด 256,000 IOPS, latency ต่ำกว่า 1 ms และ size ถึง 64 TiB. io2 มี durability สูงกว่าและราคาต่อ GB เท่า io1. รองรับ EBS Multi-Attach"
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
          "type": "callout",
          "variant": "tip",
          "body": "จำตัวเลขสำคัญ: gp2 max 16,000 IOPS, gp3 max **80,000 IOPS / 2,000 MiB/s** (ตั้งแต่ ก.ย. 2025), io1 ถึง 64,000, io2 Block Express ถึง 256,000 IOPS. **ข้อสอบ/แบบฝึกหัดรุ่นเก่าอาจยังอ้าง gp3 = 16,000 IOPS / 1,000 MB/s** ถ้าโจทย์ยึดตัวเลขเก่าและต้องการ IOPS เกิน 16,000 ให้ตอบ io1/io2. ถ้าต้องการ IOPS สูงมาก + sub-millisecond latency (mission-critical database) io2 Block Express ยังเป็นคำตอบที่ดีที่สุด. ถ้าต้องการ throughput-heavy ราคาประหยัด (big data/log) ให้ตอบ st1. gp3 แยก IOPS/throughput ออกจาก size ได้ ขณะที่ gp2 ผูกกับ size",
          "title": "Tips สำหรับการสอบ"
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
          "text": "**EBS Multi-Attach** ให้ volume เดียว attach กับ **EC2 instance ได้สูงสุด 16 ตัว** พร้อมกัน แต่มีเงื่อนไข: ใช้ได้เฉพาะ **io1/io2** เท่านั้น, ทุก instance ต้องอยู่ใน **AZ เดียวกัน** กับ volume, และต้องใช้ **cluster-aware file system** (เช่น GFS2) ไม่ใช่ XFS/EXT4 ทั่วไป มิฉะนั้นข้อมูลจะเสียหาย เหมาะกับ application ที่ต้องการ high availability และ concurrent write"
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
          "body": "ถ้า scenario ต้องการเก็บข้อมูลใน root volume ไว้หลัง terminate ต้องไป**ปิด (uncheck) Delete on Termination** ของ root volume เพราะ default คือ true (ลบทิ้ง). ในทางกลับกัน ถ้าอยากให้ data volume เพิ่มเติมถูกลบตามไปด้วยต้องเปิด true เอง",
          "title": "กับดัก: root volume หายตอน terminate"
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
          "text": "EBS Encryption ใช้ **AWS KMS (AES-256)** เข้ารหัสข้อมูลทั้ง **at rest** (ใน volume), **in transit** (ระหว่าง instance กับ volume), snapshots ทั้งหมด และ volume ที่สร้างจาก snapshot การ encryption มีผลกระทบต่อ latency น้อยมากและ AWS จัดการ key ให้แบบโปร่งใส"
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
          "text": "**Amazon EFS** คือ **managed NFS (network file system)** ที่ **mount พร้อมกันได้จากหลาย EC2 instance ข้ามหลาย AZ** (multi-AZ) เหมาะกับ shared storage เช่น content management, web serving, data sharing, WordPress. ใช้ได้เฉพาะ **Linux** (NFSv4.1) ค่าใช้จ่ายแพงกว่า EBS ประมาณ 3 เท่า แต่จ่ายตามที่ใช้จริง (pay-per-use) ไม่ต้อง provision capacity ล่วงหน้า scale อัตโนมัติถึงระดับ petabyte"
        },
        {
          "type": "bulletList",
          "items": [
            "เข้าถึงผ่าน **mount target** — สร้างได้ **1 ต่อ AZ** (ใน subnet เดียวของ AZ นั้น) ผูกกับ security group ที่ต้องเปิด **NFS port 2049** (mount ด้วย DNS name ของ file system, ใช้ `amazon-efs-utils` mount helper)",
            "**Regional** file system มี mount target หลาย AZ; **One Zone** มี mount target เดียว",
            "mount จาก on-premises ได้ผ่าน **Direct Connect / VPN**",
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
          "type": "bulletList",
          "items": [
            "**Bursting**: throughput ขึ้นกับขนาด file system (ยิ่งข้อมูลเยอะ throughput baseline ยิ่งสูง)",
            "**Provisioned**: กำหนด throughput คงที่เองโดยไม่ขึ้นกับ size เหมาะเมื่อข้อมูลน้อยแต่ต้องการ throughput สูง",
            "**Elastic**: scale throughput อัตโนมัติขึ้น/ลงตาม workload เหมาะกับ workload ที่คาดเดาไม่ได้ (unpredictable)"
          ]
        },
        {
          "type": "heading",
          "text": "Storage Classes (EFS-IA)"
        },
        {
          "type": "bulletList",
          "items": [
            "**Standard**: สำหรับข้อมูลที่เข้าถึงบ่อย",
            "**EFS-IA (Infrequent Access)**: ราคาถูกลงสูงสุด ~92% สำหรับไฟล์ที่ไม่ค่อยถูกเข้าถึง",
            "**Archive**: ราคาถูกที่สุด (~50% ถูกกว่า IA) สำหรับข้อมูลที่เข้าถึงไม่กี่ครั้งต่อปี",
            "ใช้ **Lifecycle Policy** ย้ายไฟล์ระหว่าง class อัตโนมัติตามจำนวนวันที่ไม่ถูกเข้าถึง"
          ]
        },
        {
          "type": "heading",
          "text": "Encryption, Access Control & Availability"
        },
        {
          "type": "bulletList",
          "items": [
            "**Encryption at rest** ด้วย **AWS KMS (AES-256)**: default ใช้ key `aws/elasticfilesystem` หรือเลือก customer managed key ได้. **ต้องเปิดตอนสร้างเท่านั้น** ไม่สามารถเปลี่ยนภายหลังได้ (ต้อง replicate ไป file system ใหม่ที่เข้ารหัส)",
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
          "text": "นี่คือหัวข้อที่ออกสอบบ่อยที่สุดของบทนี้ ต้องแยกให้ออกว่าแต่ละแบบเหมาะกับ scenario ใด โดยดูที่ keyword: **shared/multi-AZ -> EFS**, **single instance persistent block storage -> EBS**, **highest performance temporary -> Instance Store**"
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
          "type": "callout",
          "variant": "tip",
          "body": "Decision shortcut: ต้องให้หลาย instance/หลาย AZ เขียนอ่านไฟล์ร่วมกัน -> EFS. ต้องการ block storage ถาวรต่อ 1 instance หรือ database -> EBS. ต้องการ performance สูงสุดและข้อมูล temporary -> Instance Store. EBS = 1 AZ, EFS = multi-AZ จำคู่นี้ไว้",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Section Cleanup",
          "body": "ลบ resource ที่สร้างตอนเรียน เพื่อกันค่าใช้จ่าย: **terminate EC2 instance**, **delete EBS volume** ที่ไม่ได้ผูกกับ instance (volume ที่ detach แล้วยังคิดเงิน), **deregister AMI และลบ snapshot ที่เกี่ยวข้อง** (deregister AMI ไม่ลบ snapshot ให้อัตโนมัติ), **ลบ EFS file system**"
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
      "q": "บริษัทค้าปลีกรันฐานข้อมูล self-managed บน EC2 ใน `us-east-1a` โดยเก็บข้อมูลบน EBS gp3 volume ขนาด 200 GB ทีม infra ต้องการย้ายข้อมูลนี้ไปให้ instance ตัวใหม่ใน `us-east-1b` ใช้งานต่อ เพราะ capacity ใน 1a เริ่มไม่พอ และต้องไม่เสียข้อมูลเดิม ข้อใดเป็นวิธีที่ทำได้จริงและ **ใช้ขั้นตอนมาตรฐานของ EBS**?",
      "options": [
        "Detach volume จาก instance เดิมแล้ว attach เข้ากับ instance ใหม่ใน us-east-1b โดยตรงผ่าน console",
        "สร้าง snapshot ของ volume แล้วสร้าง volume ใหม่จาก snapshot นั้นโดยเลือก AZ เป็น us-east-1b",
        "เปิด EBS Multi-Attach บน volume เดิม (เปลี่ยนเป็น io2) แล้ว attach เข้ากับ instance ใน us-east-1b",
        "แก้ attribute `AvailabilityZone` ของ volume ผ่าน `modify-volume` เป็น us-east-1b แล้ว attach ใหม่"
      ],
      "answerIndex": 1,
      "explanation": "EBS volume ผูกกับ AZ เดียว ย้ายข้าม AZ ได้ด้วยการสร้าง **snapshot** แล้ว create volume จาก snapshot โดยเลือก AZ ปลายทาง · detach/attach ข้าม AZ ทำไม่ได้เพราะ instance กับ volume ต้องอยู่ AZ เดียวกัน · Multi-Attach (เฉพาะ io1/io2) ก็ต้องให้ instance ทั้งหมดอยู่ AZ เดียวกับ volume เช่นกัน · `modify-volume` เปลี่ยนขนาด/ประเภท/IOPS ได้ แต่ไม่มี parameter ให้เปลี่ยน AZ"
    },
    {
      "q": "ทีม DBA ของบริษัทประกันสำรอง EBS volume ของฐานข้อมูลด้วย snapshot รายคืนเป็นเวลา 30 วัน ข้อมูลเปลี่ยนเพียงไม่กี่เปอร์เซ็นต์ต่อวัน ผู้ดูแลใหม่เป็นห่วงเรื่องค่า storage และสงสัยว่าถ้าลบ snapshot ของคืนที่ 10 ที่อยู่ตรงกลางสาย จะทำให้ snapshot คืนที่ 11-30 กู้คืนไม่ได้หรือไม่ ข้อใดอธิบายพฤติกรรมของ EBS snapshot ได้ถูกต้อง?",
      "options": [
        "snapshot เป็น incremental และต้องลบตามลำดับจากเก่าสุดไปใหม่สุดเท่านั้น ระบบจึงจะปล่อยให้ลบ snapshot ได้",
        "snapshot เป็น incremental ดังนั้นการลบตัวกลางจะทำให้ snapshot ที่ใหม่กว่าทั้งหมดต้องกู้ผ่าน support ของ AWS",
        "snapshot เป็น incremental และ EBS ย้าย block ที่ยังอ้างอิงอยู่ไปให้ snapshot ถัดไปเอง จึงลบตัวกลางได้อย่างปลอดภัย",
        "snapshot แต่ละตัวเป็น full copy ของ volume จึงลบตัวกลางได้โดยไม่กระทบ แต่ทำให้ค่า storage สูงตามจำนวน snapshot"
      ],
      "answerIndex": 2,
      "explanation": "EBS snapshot เป็น **incremental** (เก็บเฉพาะ block ที่เปลี่ยนจากครั้งก่อน) และเมื่อลบ snapshot ตัวกลาง EBS จะรักษา block ที่ snapshot ตัวถัดไปยังอ้างอิงไว้ให้เอง ทุก snapshot ที่เหลือยังกู้ได้ครบ · ไม่มีข้อบังคับให้ลบตามลำดับเก่าไปใหม่ · ไม่ต้องกู้ผ่าน support เพราะไม่มีความเสียหายเกิดขึ้น · การบอกว่าเป็น full copy ผิด ตัวแรกเท่านั้นที่เก็บเต็ม ตัวถัดไปเก็บเฉพาะส่วนต่าง จึงประหยัดกว่าที่กล่าว"
    },
    {
      "q": "ฝ่าย compliance ของโรงพยาบาลต้องเก็บ EBS snapshot ของระบบเวชระเบียนเดิมไว้นานกว่า 7 ปี ปัจจุบัน snapshot รวมกัน 40 TB ถูกเก็บใน standard tier ของ region เดียว มีโอกาสเข้าถึงปีละไม่กี่ครั้ง และการกู้คืนรอได้หลายวัน ผู้บริหารต้องการ **ลดค่าจัดเก็บ snapshot ให้มากที่สุด** โดยไม่ลบข้อมูล ควรทำอย่างไร?",
      "options": [
        "เปิด Fast Snapshot Restore กับ snapshot ทั้งหมดเพื่อให้ถูกจัดเก็บในรูปแบบที่ประหยัดกว่า",
        "ตั้ง Recycle Bin retention rule 7 ปีให้ snapshot ถูกเก็บไว้ในระดับราคาที่ถูกกว่า",
        "Copy snapshot ไป Region ที่ราคา EBS ต่อ GB ถูกกว่า แล้วลบ snapshot ต้นฉบับใน Region เดิม",
        "ย้าย snapshot ที่ไม่ค่อยเข้าถึงไปยัง EBS Snapshot Archive tier"
      ],
      "answerIndex": 3,
      "explanation": "**EBS Snapshot Archive** เป็น tier ที่ราคาถูกลงสูงสุดราว 75% เหมาะกับ snapshot ที่เก็บระยะยาวและไม่ต้องกู้เร็ว (กู้ได้โดยใช้เวลา 24-72 ชั่วโมง) · Fast Snapshot Restore เพิ่มค่าใช้จ่ายเพื่อให้กู้ volume ได้เร็วเต็มประสิทธิภาพ ไม่ลดค่า storage · Recycle Bin เก็บ snapshot ที่ถูกลบเพื่อกู้ภายหลังและมีค่า storage ตามปกติ ไม่ใช่ tier ราคาถูก · การ copy ข้าม Region มีค่า data transfer และค่าเก็บซ้ำระหว่างทำ อีกทั้งส่วนต่างราคาต่อ GB ระหว่าง Region ไม่ได้ให้ผลเท่ากับ Archive"
    },
    {
      "q": "ระบบ ERP ของบริษัทผลิตล่มกลางสัปดาห์ ทีมต้องกู้ฐานข้อมูลจาก EBS snapshot ล่าสุดเพื่อให้บริการกลับมาโดยเร็วที่สุด แต่พบว่าเมื่อเดือนก่อน lifecycle policy ได้ย้าย snapshot ดังกล่าวไปอยู่ที่ Snapshot Archive tier แล้ว ผู้จัดการถามว่าจะกู้ได้ภายในกี่นาที ข้อใดอธิบายสถานการณ์นี้ได้ถูกต้อง?",
      "options": [
        "ต้อง restore snapshot กลับมาที่ standard tier ก่อน ซึ่งใช้เวลา 24-72 ชั่วโมง จึงจะสร้าง volume ได้",
        "สร้าง volume จาก archived snapshot ได้ทันที แต่ I/O จะช้ากว่า snapshot ใน standard tier จนกว่าจะ initialize เสร็จ",
        "เปิด Fast Snapshot Restore บน archived snapshot เพื่อให้สร้าง volume ได้ภายในไม่กี่นาที",
        "ใช้ EBS direct APIs อ่าน block จาก archived snapshot โดยตรงเพื่อสร้าง volume ภายในไม่กี่นาที"
      ],
      "answerIndex": 0,
      "explanation": "snapshot ใน **Archive tier** ใช้สร้าง volume โดยตรงไม่ได้ ต้อง **restore กลับ standard tier** ก่อน ซึ่งใช้เวลาประมาณ 24-72 ชั่วโมง จึงไม่เหมาะกับ DR ที่ต้องการกู้เร็ว · ไม่ใช่ว่าสร้างได้ทันทีแล้วช้า แต่สร้างไม่ได้เลยจนกว่าจะ restore · FSR ใช้ได้เฉพาะ snapshot ใน standard tier ไม่ช่วยให้ restore จาก archive เร็วขึ้น · EBS direct APIs อ่าน block ของ snapshot ใน standard tier เท่านั้น ใช้กับ archived snapshot ไม่ได้ (ระยะ 90 วันเป็นช่วงขั้นต่ำที่ถูกคิดเงินหากย้ายออกก่อน ไม่ใช่ข้อห้ามไม่ให้ restore)"
    },
    {
      "q": "ผู้ดูแลระบบของบริษัท fintech ลบ EBS snapshot ของ production database โดยไม่ตั้งใจระหว่างทำความสะอาด resource และเพิ่งรู้ตัวหลังจากนั้น 3 วัน ทีมไม่มี backup อื่นที่มีข้อมูลช่วงนั้น ผู้บริหารต้องการกลไกที่ **กู้ snapshot ที่ถูกลบไปแล้วได้** ในอนาคต โดยไม่ต้องทำสำเนาซ้ำซ้อนด้วยตัวเอง ควรตั้งค่าอะไร?",
      "options": [
        "เปิดใช้ EBS Snapshot Archive เพื่อให้ snapshot ที่ถูกลบถูกย้ายไป archive tier ก่อนลบจริง",
        "ตั้ง Recycle Bin retention rule สำหรับ EBS snapshots โดยกำหนดจำนวนวันที่เก็บไว้ก่อนลบถาวร",
        "เปิด Fast Snapshot Restore ให้ snapshot ที่สำคัญเพื่อให้กู้คืนจาก snapshot ที่ลบได้ภายใน 24 ชั่วโมง",
        "เปิด account-level EBS encryption by default เพื่อป้องกันไม่ให้ snapshot ถูกลบโดยไม่ตั้งใจ"
      ],
      "answerIndex": 1,
      "explanation": "**Recycle Bin** สำหรับ EBS snapshots (และ AMIs) เก็บ resource ที่ถูกลบไว้ตาม retention rule (1 วันถึง 1 ปี) ให้กู้คืนได้ภายหลัง · Snapshot Archive เป็น storage tier ที่ผู้ใช้เลือกย้ายเอง ไม่เกี่ยวกับการลบ · FSR เร่งความเร็วการ restore volume จาก snapshot ที่มีอยู่ ไม่ใช่กลไกกู้ snapshot ที่ถูกลบ · encryption by default เข้ารหัสข้อมูล ไม่ได้ป้องกันการลบ (การป้องกันการลบต้องใช้ IAM/Recycle Bin)"
    },
    {
      "q": "ทีมของบริษัท gaming ต้องกู้ฐานข้อมูลขนาด 1 TB จาก EBS snapshot ลงบน volume ใหม่ใน AZ หลักเพื่อ failover ครั้งนี้พบว่า volume ที่สร้างจาก snapshot มี latency สูงมากในช่วงแรก เพราะ block ถูกโหลดจาก S3 แบบ lazy ทีมต้องการให้ volume ที่ restore **ได้ performance เต็มที่ทันทีที่สร้างเสร็จ** แม้ต้องจ่ายเพิ่ม ควรเปิดอะไร?",
      "options": [
        "EBS Snapshot Archive บน snapshot นั้นเพื่อให้ block ถูกเตรียมไว้ใกล้ volume มากขึ้น",
        "ตั้ง Provisioned IOPS และ throughput ของ volume ใหม่ให้สูงสุดตอนสร้าง เพื่อให้โหลด block จาก S3 เร็วขึ้น",
        "Fast Snapshot Restore (FSR) บน snapshot นั้นใน AZ ที่จะสร้าง volume",
        "สร้าง volume ใหม่ใน AZ เดียวกับ snapshot เพื่อให้ block ถูกอ่านจาก storage ใกล้ที่สุดโดยไม่ผ่าน S3"
      ],
      "answerIndex": 2,
      "explanation": "volume ที่สร้างจาก snapshot จะดึง block จาก S3 แบบ lazy-load ทำให้ I/O ครั้งแรกช้า **Fast Snapshot Restore** เตรียม snapshot ให้ volume ที่สร้างใน AZ ที่เปิดไว้ได้ full performance ทันที (คิดค่าใช้จ่ายเพิ่มต่อชั่วโมงต่อ AZ) · Snapshot Archive ลดค่า storage แต่ทำให้ restore ช้ากว่า · IOPS/throughput ที่สูงขึ้นไม่ได้ทำให้ block ที่ยังไม่ถูกโหลดจาก S3 มาเร็วขึ้น · snapshot เก็บใน S3 ไม่ผูกกับ AZ การสร้างใน AZ เดียวกันไม่ข้ามการ lazy-load"
    },
    {
      "q": "บริษัทอีคอมเมิร์ซใช้ Auto Scaling group ที่ launch instance ใหม่ตอน traffic พุ่ง instance ต้องรัน User Data ติดตั้ง Java, agent monitoring และ dependency หลายตัวซึ่งใช้เวลาราว 8 นาทีก่อนผ่าน health check ทำให้ scale out ไม่ทันช่วงโปรโมชัน ทีมต้องการให้ instance ใหม่ **พร้อมให้บริการเร็วที่สุด** โดยยังคง OS และ configuration เดิมทุกอย่าง ควรทำอย่างไร?",
      "options": [
        "เพิ่มขนาด instance type ใน launch template ให้ใหญ่ขึ้นหนึ่งขั้นเพื่อให้ขั้นตอนติดตั้งใน User Data เสร็จเร็วขึ้น",
        "เปิด Fast Snapshot Restore ให้ snapshot ของ AMI เพื่อให้ boot และติดตั้ง software เร็วขึ้น",
        "ย้ายขั้นตอนติดตั้งทั้งหมดไปรันเป็น EC2 Image Builder pipeline ทุกครั้งที่ instance start",
        "สร้าง custom AMI ที่ติดตั้ง software ไว้ล่วงหน้า และให้ launch template อ้าง AMI นั้น"
      ],
      "answerIndex": 3,
      "explanation": "การ bake software ลงใน **custom AMI** ทำให้ instance ใหม่ boot แล้วพร้อมทันทีโดยไม่ต้องติดตั้งซ้ำ ลดเวลา bootstrap จากหลายนาทีเหลือไม่กี่วินาที · instance ใหญ่ขึ้นเร่ง CPU/เครือข่าย แต่ขั้นตอนดาวน์โหลด/ติดตั้งแพ็กเกจใน User Data ยังต้องทำทุกครั้ง ไม่ได้หายไป · FSR ช่วยเรื่อง latency ของการอ่าน block จาก snapshot แต่ไม่ข้ามขั้นตอนติดตั้ง · Image Builder ใช้สร้าง AMI ล่วงหน้าได้ แต่ถ้ารันตอน instance start จะไม่ลดเวลา"
    },
    {
      "q": "ทีมของบริษัท SaaS ต้องสร้าง AMI จาก production web server ที่กำลังรันอยู่ เพื่อใช้ launch instance ใหม่ใน Auto Scaling group เซิร์ฟเวอร์มีการเขียนไฟล์ log และ cache อยู่ตลอด ทีมต้องการให้ AMI และ snapshot ที่ได้มี **file system ที่ consistent** และยอมให้เกิด downtime สั้น ๆ ได้ในช่วง maintenance ควรสร้าง AMI อย่างไร?",
      "options": [
        "ใช้ Create Image โดยไม่เลือก no-reboot เพื่อให้ EC2 reboot instance ก่อนถ่าย snapshot",
        "ใช้ `aws ec2 create-image --no-reboot` เพื่อให้ snapshot ถูกถ่ายขณะที่ file system ยังทำงานอยู่",
        "ถ่าย snapshot ของ root volume ขณะ instance รันอยู่ แล้ว register เป็น AMI ด้วย `register-image`",
        "เปิด Recycle Bin ไว้ก่อนแล้วสร้าง AMI จากสำเนา instance ที่ถูกเก็บไว้ในนั้น"
      ],
      "answerIndex": 0,
      "explanation": "โดยค่าเริ่มต้น Create Image จะ **reboot instance** ก่อนถ่าย snapshot เพื่อให้ file system consistent · `--no-reboot` ข้ามการ reboot จึงไม่รับประกัน consistency (ข้อมูลที่ค้างใน buffer อาจไม่ถูกเขียน) · snapshot ขณะรันโดยไม่หยุด I/O ก็มีความเสี่ยงเดียวกัน และ register-image เองก็ไม่ได้แก้ปัญหานั้น · Recycle Bin เก็บ AMI/snapshot ที่ถูกลบเท่านั้น ไม่ใช่เครื่องมือสร้าง AMI จาก instance"
    },
    {
      "q": "บริษัทมี AMI ของระบบ web ใน `us-east-1` และกำหนดแผน DR ให้ launch instance จาก AMI เดียวกันใน `eu-west-1` เมื่อ region หลักล่ม วิศวกรเปิดหน้า launch instance ใน eu-west-1 แล้วหา AMI ไม่พบ ทั้งที่ account เป็นของบริษัทเอง และ launch template เดิมอ้าง AMI ID จาก us-east-1 ควรทำอย่างไร?",
      "options": [
        "แก้ region ใน launch template เป็น eu-west-1 แล้วใช้ AMI ID เดิมจาก us-east-1 ต่อไป",
        "copy AMI ไปยัง eu-west-1 แล้วใช้ AMI ID ใหม่ที่ได้ใน launch template ของ region นั้น",
        "แชร์ AMI ให้ account ของตัวเองอีกครั้งผ่าน launch permission เพื่อให้มองเห็นใน eu-west-1",
        "เปิด cross-region replication ของ EBS snapshot ที่ AMI ใช้ แล้วรอให้ AMI ปรากฏใน eu-west-1 เอง"
      ],
      "answerIndex": 1,
      "explanation": "AMI เป็น **regional resource** ใช้ข้าม region ไม่ได้ ต้อง **copy AMI** ไป region ปลายทาง ซึ่งจะได้ AMI ID ใหม่ที่ใช้ launch ใน region นั้น · AMI ID ของแต่ละ region ไม่เหมือนกัน ใช้ ID เดิมข้าม region ไม่ได้ · launch permission ใช้แชร์ข้าม account ไม่ใช่ข้าม region · EBS ไม่มีฟีเจอร์ replication snapshot ข้าม region อัตโนมัติที่สร้าง AMI ให้เอง ต้องสั่ง copy เอง"
    },
    {
      "q": "บริษัท A แชร์ AMI ที่เข้ารหัสด้วย customer managed KMS key ให้ account ของบริษัท B ผ่าน launch permission ใน region เดียวกัน เมื่อทีมของ B พยายาม launch instance จาก AMI นั้นกลับได้ข้อผิดพลาดเรื่อง KMS permission ทีมของ A ยืนยันแล้วว่า launch permission ถูกตั้งถูกต้อง และ snapshot ก็ถูกแชร์ด้วย ต้องทำอะไรเพิ่มเพื่อให้ B ใช้ AMI ได้?",
      "options": [
        "ตั้ง AMI ให้เป็น public เพื่อให้ account ใดก็ copy ได้โดยไม่ต้องใช้ key",
        "เปลี่ยน key ของ AMI เป็น AWS managed key (`aws/ebs`) แล้วแชร์ AMI ต่อให้ account B ตามเดิม",
        "แชร์ KMS key ให้ account ของ B ใช้งานได้ผ่าน key policy และให้ B มี IAM permission ใช้ key นั้น",
        "ให้ account B เปิด account-level EBS encryption by default ก่อน copy AMI"
      ],
      "answerIndex": 2,
      "explanation": "AMI ที่เข้ารหัสด้วย **customer managed key** ต้องให้ account ปลายทางมีสิทธิ์ใช้ KMS key นั้นด้วย (key policy อนุญาต account B และ IAM ของ B ได้สิทธิ์) ไม่เช่นนั้น copy/launch จะ fail · AMI ที่เข้ารหัสไม่สามารถตั้ง public ได้ · การเข้ารหัสด้วย AWS managed key (`aws/ebs`) ทำให้แชร์ข้าม account ไม่ได้เพราะ key policy แก้ไขไม่ได้ · encryption by default ของ B เป็นการตั้งค่าฝั่ง B ไม่ได้ให้สิทธิ์ใช้ key ของ A"
    },
    {
      "q": "ทีม platform ของบริษัทต้องการลบ AMI รุ่นเก่า 50 รุ่นเพื่อลดค่าใช้จ่ายที่เกี่ยวข้องทั้งหมด วิศวกรทำ deregister AMI ทุกตัวผ่าน console แล้ว แต่ปลายเดือนยังพบค่า EBS snapshot ในใบแจ้งหนี้อยู่ ทีมต้องการให้ **ค่าใช้จ่ายที่เกี่ยวกับ AMI เหล่านี้หมดไป** ควรทำอะไรเพิ่ม?",
      "options": [
        "ลบ instance ทั้งหมดที่เคย launch จาก AMI เหล่านั้น เพราะ snapshot จะถูกลบเมื่อไม่มี instance อ้างอิง",
        "รออีก 24 ชั่วโมงหลัง deregister เพราะ AWS จะลบ snapshot ที่ไม่มี AMI อ้างอิงให้เอง",
        "ย้าย snapshot เข้า Recycle Bin เพื่อให้ค่า storage ระหว่างช่วง retention ไม่ถูกคิดเงิน",
        "ลบ EBS snapshots ที่ AMI เหล่านั้นสร้างไว้ เพราะ deregister AMI ไม่ลบ snapshot ให้อัตโนมัติ"
      ],
      "answerIndex": 3,
      "explanation": "การ **deregister AMI** แค่ยกเลิกการลงทะเบียน AMI ไม่ลบ **EBS snapshot** ที่อยู่เบื้องหลัง ซึ่งยังคิดค่า storage จนกว่าจะลบเอง (ปัจจุบัน deregister ด้วย `--delete-associated-snapshots` ได้ แต่ค่าเริ่มต้นไม่ลบ snapshot) · การลบ instance ไม่เกี่ยวกับ snapshot ของ AMI · AWS ไม่ลบ snapshot ที่ถูกทิ้งไว้ให้อัตโนมัติ · snapshot ใน Recycle Bin ยังคิดค่า storage ตามปกติตลอดช่วง retention จึงไม่ช่วยลดค่าใช้จ่าย"
    },
    {
      "q": "ทีม analytics ของบริษัทโฆษณารันงาน sort ข้อมูลขนาดใหญ่บน EC2 ที่ต้องมี scratch space ชั่วคราวเพื่อเก็บผลระหว่างทางด้วย IOPS และ latency ที่ดีที่สุดเท่าที่เป็นไปได้ ผลลัพธ์สุดท้ายถูกเขียนลง S3 อยู่แล้ว และข้อมูลระหว่างทางสร้างใหม่ได้ ผู้จัดการต้องการ **I/O performance สูงสุด** ต่อ instance ควรเลือก storage ใด?",
      "options": [
        "Instance Store ที่เป็น local NVMe disk ติดกับ physical host",
        "EBS io2 Block Express ที่ provision IOPS สูงสุดและ latency ต่ำกว่า 1 ms",
        "EBS gp3 ที่ปรับ IOPS 80,000 และ throughput 2,000 MiB/s ให้ตรงกับงาน",
        "Amazon EFS แบบ Max I/O performance mode ที่ scale throughput อัตโนมัติ"
      ],
      "answerIndex": 0,
      "explanation": "**Instance Store** เป็น local disk ที่ติดกับ physical server จึงให้ IOPS และ latency ดีกว่า network storage (EBS/EFS) และเหมาะกับข้อมูลชั่วคราวหรือสร้างใหม่ได้ (scratch, cache, buffer) · io2 Block Express เร็วมากแต่เป็น network-attached ยังมี latency สูงกว่า local NVMe และมีค่าใช้จ่ายเพิ่ม · gp3 80,000 IOPS ยังต่ำกว่าและมี overhead ของเครือข่าย · EFS เป็น shared file system ผ่าน NFS มี latency สูงกว่าทั้ง EBS และ Instance Store"
    },
    {
      "q": "แอป session cache ของบริษัทค้าปลีกเก็บข้อมูลบน Instance Store ของ EC2 (i3.large) ต่อมาทีม ops ต้อง stop instance เพื่อเปลี่ยน instance type แล้ว start ใหม่ พบว่าข้อมูลทั้งหมดบน Instance Store หายไป ทั้งที่ instance ไม่ได้ถูก terminate และไม่มีใครลบข้อมูลเอง ข้อใดอธิบายสาเหตุได้ถูกต้อง?",
      "options": [
        "ข้อมูลหายเพราะไม่ได้ตั้ง Delete on Termination เป็น false ให้ Instance Store ตอน launch",
        "Instance Store เป็น ephemeral storage ข้อมูลหายเมื่อ instance stop, terminate หรือ hardware ล้มเหลว",
        "ข้อมูลหายเฉพาะตอน terminate ส่วน stop/start เก็บข้อมูลไว้ได้ แต่การเปลี่ยน instance type ทำให้ข้อมูลหาย",
        "ข้อมูลหายเพราะต้อง snapshot Instance Store ก่อน stop ทุกครั้ง ซึ่ง AWS ทำให้อัตโนมัติเฉพาะ Nitro instances"
      ],
      "answerIndex": 1,
      "explanation": "**Instance Store เป็น ephemeral** ข้อมูลอยู่ได้เฉพาะช่วงที่ instance ยังรันบน host เดิม และหายเมื่อ stop, terminate หรือเมื่อ hardware มีปัญหา (reboot ไม่ทำให้หาย) · Delete on Termination เป็น attribute ของ EBS volume ไม่ใช่ Instance Store · stop เพียงอย่างเดียวก็ทำให้ข้อมูลหายแล้ว ไม่ต้องรอเปลี่ยน type · Instance Store snapshot ไม่ได้ และ AWS ไม่ทำให้อัตโนมัติสำหรับ instance ใด"
    },
    {
      "q": "ทีม ML ของบริษัทโทรคมนาคมต้องประมวลผล log ปริมาณหลายร้อย GB แบบอ่านต่อเนื่อง (sequential) บน EC2 ทุกคืนเพื่อทำ big data analytics งานนี้ไม่ใช่ random I/O IOPS จึงไม่ใช่ปัญหา แต่ต้องการ throughput ต่อเนื่องสูง และต้องการลดค่าใช้จ่ายของ data volume (ไม่ใช่ boot volume) ให้ต่ำที่สุดเท่าที่ตอบโจทย์ ควรเลือก volume type ใด?",
      "options": [
        "sc1 (Cold HDD) ซึ่งราคาต่อ GB ต่ำที่สุดและออกแบบมาสำหรับข้อมูลที่เข้าถึงไม่บ่อย",
        "gp3 โดยปรับ throughput เป็น 1,000 MiB/s และ IOPS 16,000 ให้ตรงกับงาน",
        "st1 (Throughput Optimized HDD)",
        "io2 Block Express ที่ให้ throughput สูงสุดในตระกูล EBS พร้อม latency ต่ำกว่า 1 ms"
      ],
      "answerIndex": 2,
      "explanation": "สำหรับ workload แบบ big data / log processing ที่ throughput สูงและอ่านต่อเนื่อง **st1** ให้ throughput ดีด้วยราคาต่อ GB ต่ำกว่า SSD · sc1 ถูกกว่าแต่ออกแบบสำหรับข้อมูลเย็นที่เข้าถึงน้อย throughput ต่ำกว่า st1 ไม่เหมาะกับงานทุกคืน · gp3 ทำ throughput ได้ แต่ SSD ราคาต่อ GB สูงกว่า st1 และโจทย์เน้นประหยัดและ IOPS ไม่สำคัญ · io2 Block Express เกินความจำเป็นและแพงที่สุด"
    },
    {
      "q": "บริษัทตลาดซื้อขายหลักทรัพย์รัน database บน EC2 ที่ต้องการ 90,000 IOPS แบบ sub-millisecond latency และ durability สูงเพราะเป็น mission-critical ทีมรู้ว่า io1 รองรับ 64,000 IOPS และ gp3 รองรับ 80,000 IOPS ผู้ออกแบบต้องเลือก volume type ที่ **ตอบทั้งตัวเลข IOPS และ latency ที่กำหนด** ควรใช้อะไร?",
      "options": [
        "gp3 ที่ปรับ IOPS สูงสุด 80,000 และ throughput 2,000 MiB/s ซึ่งเป็น SSD ทั่วไปที่เร็วที่สุด",
        "io1 ที่ provision IOPS ได้สูงสุด 64,000 บน Nitro instances ทุกขนาด",
        "gp2 ที่ volume ขนาด 5,334 GB ให้ 16,000 IOPS และ burst ได้ต่อเนื่อง",
        "io2 Block Express ที่รองรับสูงสุด 256,000 IOPS และ latency ต่ำกว่า 1 ms"
      ],
      "answerIndex": 3,
      "explanation": "เมื่อต้องการ 90,000 IOPS พร้อม sub-ms latency สำหรับงาน mission-critical **io2 Block Express** (สูงสุด 256,000 IOPS, latency ต่ำกว่า 1 ms, durability สูง) คือคำตอบ · gp3 สูงสุด 80,000 IOPS จึงไม่ถึง 90,000 · io1 สูงสุด 64,000 IOPS ต่ำกว่าที่ต้องการ · gp2 สูงสุด 16,000 IOPS ที่ขนาด 5,334 GB และ burst เป็นของ volume เล็กเท่านั้น"
    },
    {
      "q": "ทีมของสตาร์ทอัพต้องการลดค่าใช้จ่ายของ EC2 instance ขนาดเล็กที่เก็บข้อมูลเพียง 20 GB บน root volume และเห็นว่า HDD อย่าง st1 หรือ sc1 ราคาต่อ GB ถูกกว่า SSD มาก จึงอยากเปลี่ยน root (boot) volume ของ AMI เดิมเป็น HDD เพื่อประหยัด ข้อใดถูกต้องเกี่ยวกับการใช้ HDD เป็น boot volume?",
      "options": [
        "ใช้ไม่ได้ boot volume ต้องเป็น SSD (gp2, gp3, io1, io2) เท่านั้น",
        "ใช้ st1 เป็น boot volume ได้เมื่อมีขนาดอย่างน้อย 125 GiB ส่วน sc1 ใช้ไม่ได้",
        "ใช้ได้ทั้ง st1 และ sc1 หากเลือก Delete on Termination และ Instance Store เป็นอุปกรณ์สำรอง",
        "ใช้ได้ทั้งสองชนิดหากเปิด Multi-Attach บน volume และ instance เป็นรุ่น Nitro"
      ],
      "answerIndex": 0,
      "explanation": "EBS volume ที่เป็น **root/boot volume** ต้องเป็น SSD (gp2, gp3, io1, io2) เท่านั้น ส่วน HDD (**st1, sc1**) ใช้เป็น data volume ได้เท่านั้น ไม่ว่าขนาดจะเท่าใด · ขนาดขั้นต่ำ 125 GiB เป็นข้อจำกัดของ st1/sc1 ในฐานะ data volume ไม่ใช่เงื่อนไขการเป็น boot volume · Delete on Termination และ Instance Store ไม่เกี่ยวข้องกับการเลือก volume type สำหรับ boot · Multi-Attach รองรับเฉพาะ io1/io2 และไม่ทำให้ HDD เป็น boot ได้"
    },
    {
      "q": "บริษัทผลิตสินค้ามี cluster database ที่ต้องการให้ EC2 หลายตัวใน AZ เดียวกัน เขียนไปยัง EBS volume เดียวพร้อมกันเพื่อ high availability โดย application จัดการ concurrent write เองได้ ทีมวางแผนใช้ gp3 volume ฟอร์แมตเป็น XFS แล้วเปิด Multi-Attach ข้อใดคือการตั้งค่าที่ **ถูกต้องและรองรับการเขียนพร้อมกัน**?",
      "options": [
        "ใช้ gp3 ต่อไปแต่เปลี่ยน file system เป็น EXT4 เพราะรองรับ concurrent write ได้ดีกว่า XFS",
        "ใช้ io2 volume กับ cluster-aware file system เช่น GFS2 โดยให้ instance ทั้งหมดอยู่ AZ เดียวกัน",
        "ใช้ io2 กับ XFS ปกติ เพราะ Multi-Attach จัดการ consistency ของ file system ให้ instance ทุกตัวเอง",
        "ใช้ io1 โดยให้ instance แต่ละตัวอยู่คนละ AZ ภายใน Region เดียวกันเพื่อกระจายความเสี่ยงของ AZ"
      ],
      "answerIndex": 1,
      "explanation": "Multi-Attach รองรับเฉพาะ **io1/io2** (ไม่ใช่ gp3) และ instance ทั้งหมดต้องอยู่ **AZ เดียวกับ volume** ส่วน file system ต้องเป็น **cluster-aware** (เช่น GFS2) เพราะ XFS/EXT4 ไม่รองรับการเขียนจากหลาย host พร้อมกัน · XFS/EXT4 เป็น file system ปกติ ไม่ใช่ cluster-aware ไม่ว่ารุ่นไหน · Multi-Attach ไม่จัดการ consistency ให้ file system · การให้ instance อยู่คนละ AZ ทำไม่ได้ เพราะ volume ผูกกับ AZ เดียว"
    },
    {
      "q": "นักพัฒนาของบริษัทเกมทดสอบ launch EC2 พร้อมเพิ่ม data volume อีกหนึ่งตัวผ่าน console โดยใช้ค่า default ทั้งหมด เมื่อทดสอบเสร็จจะ terminate instance แต่ต้องการให้ **root volume ถูกเก็บไว้** เพื่อตรวจ log ภายหลัง ส่วน data volume ที่เพิ่มเข้ามาต้องการให้ถูกลบเมื่อ terminate เพื่อไม่ให้มีค่าใช้จ่ายค้าง ควรตั้ง Delete on Termination ตอน launch อย่างไร?",
      "options": [
        "ใช้ค่า default ของทั้งสอง volume เพราะ root volume ไม่ถูกลบเมื่อ terminate อยู่แล้ว",
        "เปิด Delete on Termination ทั้งสอง volume แล้วสร้าง snapshot ของ root volume ไว้ก่อน terminate",
        "ปิด Delete on Termination ของ root volume และเปิด Delete on Termination ของ data volume",
        "ปิด Delete on Termination ทั้งสอง volume แล้วลบ data volume ด้วยตนเองหลัง terminate"
      ],
      "answerIndex": 2,
      "explanation": "ค่า default: **root volume = Delete on Termination เปิด** (ถูกลบเมื่อ terminate) ส่วน data volume ที่เพิ่มตอน launch ผ่าน console = ปิด (ไม่ถูกลบ ส่วนผ่าน CLI/RunInstances ค่า default คือลบ) ดังนั้นต้องกลับค่าทั้งสองตัวให้ตรงกับเป้าหมาย: ปิดของ root และเปิดของ data · การใช้ค่า default จะลบ root ทิ้งและเก็บ data volume ไว้ ตรงข้ามกับต้องการ · การเปิดทั้งคู่แล้ว snapshot ก่อน terminate ทำได้แต่เพิ่มขั้นตอนและค่า snapshot ไม่ตรงกับ 'เก็บ root volume' ตามโจทย์ · การปิดทั้งคู่ทำให้ต้องลบ data volume เองซึ่งอาจลืมและมีค่าใช้จ่ายค้าง"
    },
    {
      "q": "ทีม security ของบริษัทประกันออกนโยบายใหม่ว่า EBS volume ทุกตัวที่เก็บข้อมูลลูกค้าต้องเข้ารหัสด้วย KMS ตอนนี้มี volume ที่ยังไม่เข้ารหัสซึ่งเก็บข้อมูลจริงอยู่ ทีมไม่สามารถเปิด encryption บน volume เดิมได้โดยตรง และต้องไม่เสียข้อมูลเดิม ควรทำอย่างไร?",
      "options": [
        "เปิด account-level EBS encryption by default แล้วรอให้ volume เดิมถูกเข้ารหัสอัตโนมัติ",
        "ใช้ `aws ec2 modify-volume` เปลี่ยน attribute เป็น encrypted แล้ว stop/start instance",
        "สร้าง AMI จาก instance ด้วยค่า default แล้ว launch instance ใหม่จาก AMI นั้นซึ่ง volume จะถูกเข้ารหัสอัตโนมัติ",
        "สร้าง snapshot, copy snapshot แบบเข้ารหัสด้วย KMS, สร้าง volume ใหม่จาก encrypted snapshot แล้ว attach แทน"
      ],
      "answerIndex": 3,
      "explanation": "EBS volume ที่สร้างแบบไม่เข้ารหัสแล้วเปลี่ยนเป็นเข้ารหัสโดยตรงไม่ได้ วิธีมาตรฐานคือ snapshot → **copy snapshot พร้อมเลือก encrypt** → สร้าง volume จาก encrypted snapshot → attach แทน · encryption by default ใช้กับ volume/snapshot **ใหม่** เท่านั้น ไม่เข้ารหัสของเดิมย้อนหลัง · `modify-volume` ปรับขนาด/ชนิด/IOPS ได้ แต่ไม่เปลี่ยนสถานะการเข้ารหัส · AMI ที่สร้างด้วยค่า default คง snapshot แบบไม่เข้ารหัสไว้ จึง launch แล้ว volume ยังไม่เข้ารหัส (ต้องเลือก encrypt ตอน copy AMI/snapshot)"
    },
    {
      "q": "ทีม DevOps มี EBS volume ที่เข้ารหัสด้วย KMS อยู่แล้ว จึงสร้าง snapshot จาก volume นั้น แล้วสร้าง volume ใหม่จาก snapshot โดยไม่ได้เลือกตัวเลือกด้านการเข้ารหัสใด ๆ เลย และ account ยังไม่ได้เปิด encryption by default ผู้ตรวจสอบถามว่า snapshot และ volume ใหม่นี้ถูกเข้ารหัสหรือไม่ ข้อใดถูกต้อง?",
      "options": [
        "ทั้ง snapshot และ volume ใหม่ที่สร้างจาก snapshot นั้นเป็น encrypted เสมอ",
        "snapshot เป็น encrypted เสมอ แต่ volume ใหม่เป็น unencrypted เว้นแต่จะเลือก encrypt ตอนสร้าง volume",
        "snapshot เป็น unencrypted เพราะเก็บใน S3 ที่ AWS จัดการ ส่วน volume ใหม่จะเป็น encrypted",
        "ทั้งคู่เป็น unencrypted เว้นแต่ account เปิด encryption by default ไว้ล่วงหน้า"
      ],
      "answerIndex": 0,
      "explanation": "snapshot ที่สร้างจาก **encrypted volume จะ encrypted เสมอ** และ volume ที่สร้างจาก encrypted snapshot ก็ encrypted เสมอ (ไม่ต้องเลือกอะไรเพิ่ม และ account ไม่จำเป็นต้องเปิด encryption by default) · volume ใหม่กลับเป็น unencrypted ไม่ได้เมื่อมาจาก encrypted snapshot · snapshot ไม่ใช่ unencrypted เพียงเพราะเก็บใน S3 ที่ AWS จัดการ การเข้ารหัสถูกถ่ายทอดจาก volume ต้นทาง · account setting ไม่ใช่เงื่อนไขของกรณีนี้"
    },
    {
      "q": "เว็บไซต์ WordPress ของบริษัทสื่อรันบน EC2 หลายเครื่องใน 3 AZ ผ่าน Auto Scaling group หลัง ALB ผู้ใช้อัปโหลดรูปภาพซึ่งต้องปรากฏให้ทุก instance เห็นทันที ทีมต้องการ shared storage แบบ POSIX file system ที่ mount พร้อมกันได้จากทุก AZ **โดยไม่ต้อง provision ขนาดล่วงหน้า** และให้ขนาดโตตามข้อมูลเอง ควรเลือก storage ใด?",
      "options": [
        "EBS io2 Multi-Attach ที่ attach กับ instance ทุกตัวใน 3 AZ พร้อม cluster-aware file system",
        "Amazon EFS แบบ Regional ที่ mount ผ่าน mount target ในแต่ละ AZ",
        "EBS gp3 ขนาดใหญ่ที่ provision ล่วงหน้าแล้ว export เป็น NFS จาก instance ตัวหนึ่งให้ตัวอื่น mount",
        "Amazon S3 ที่ mount ด้วย s3fs-fuse เป็น file system ให้แต่ละ instance ใช้ร่วมกัน"
      ],
      "answerIndex": 1,
      "explanation": "**EFS** เป็น managed NFS ที่ elastic (โตตามข้อมูลโดยไม่ provision) mount พร้อมกันได้จากหลาย AZ ผ่าน mount target เป็น POSIX file system ตรงโจทย์ · EBS Multi-Attach ทำงานได้เฉพาะ instance ใน AZ เดียวกับ volume จึงใช้ข้าม 3 AZ ไม่ได้ · gp3 + NFS server เอง ต้อง provision ขนาด ดูแลเอง และเป็น single point of failure · S3 ผ่าน FUSE ไม่ใช่ POSIX เต็มรูปแบบ มี latency สูงและ semantics ต่างจาก file system จริง"
    },
    {
      "q": "แอปบน EC2 หลายตัวของบริษัท e-commerce mount EFS สำหรับไฟล์ร่วมกัน หลังย้ายไป subnet ใหม่ คำสั่ง `mount -t efs` timeout ทุกครั้ง ทีมตรวจแล้วว่า DNS name ของ file system resolve ได้ถูกต้อง และมี mount target อยู่ใน AZ เดียวกับ instance การเชื่อมต่อ SSH เข้า instance ทำงานปกติ ทีมควรตรวจและแก้อะไร **เป็นอันดับแรก**?",
      "options": [
        "Security Group ของ instance ต้องเปิด inbound port 2049 เพื่อให้ EFS ส่งข้อมูลกลับมาที่ instance",
        "Security Group ของ mount target ต้องเปิด inbound port 22 จาก instances เพื่อให้ mount helper ทำงาน",
        "Security Group ของ mount target ต้องอนุญาต inbound NFS (TCP 2049) จาก Security Group ของ instances",
        "NACL ของ subnet ต้องอนุญาต port 443 เพื่อให้ amazon-efs-utils ใช้ TLS ติดต่อ EFS ได้"
      ],
      "answerIndex": 2,
      "explanation": "การ mount EFS ใช้ NFS ที่ **TCP 2049** ไปยัง mount target ดังนั้น Security Group ของ **mount target** ต้องอนุญาต inbound 2049 จาก instances (มักอ้างอิง SG ของ instance เป็น source) timeout คือ packet ถูก drop จาก SG · SG ของ instance เป็น stateful ไม่ต้องเปิด inbound สำหรับ response ของ connection ที่ instance เริ่มเอง · port 22 เป็น SSH ไม่เกี่ยวกับ NFS · port 443 ไม่ใช่ port NFS และ TLS ของ efs-utils ก็ยังวิ่งผ่าน port 2049 ผ่าน stunnel"
    },
    {
      "q": "ทีมสร้าง EFS file system ให้ระบบ content management โดยไม่ได้เปิด encryption at rest ตอนสร้าง หลังจากนั้นนโยบายความปลอดภัยของบริษัทเปลี่ยนให้ทุก file system ต้องเข้ารหัสและข้อมูลปัจจุบันมีหลายร้อย GB ที่ใช้งานอยู่ ทีมต้องการให้ file system เป็น encrypted โดย **ข้อมูลไม่หาย** ควรทำอย่างไร?",
      "options": [
        "เปิด encryption at rest บน file system เดิมผ่านหน้า Edit ใน EFS console",
        "สร้าง EFS backup ผ่าน AWS Backup แล้ว restore ทับ **บน file system เดิม** โดยเลือกให้เข้ารหัสไว้",
        "เปลี่ยน storage class ของไฟล์ไป EFS Standard-IA ซึ่งเข้ารหัสไฟล์ที่ย้ายมาโดยอัตโนมัติ",
        "สร้าง EFS file system ใหม่ที่เปิด encryption แล้ว replicate/copy ข้อมูลจากตัวเดิม (เช่น DataSync)"
      ],
      "answerIndex": 3,
      "explanation": "EFS encryption at rest ต้องเลือกตอน **สร้าง file system** เท่านั้น เปลี่ยนภายหลังไม่ได้ ต้องสร้างใหม่ที่เปิด encryption แล้วย้ายข้อมูลด้วยเครื่องมืออย่าง AWS DataSync หรือ rsync · ตั้งแต่ธันวาคม 2026 EFS file system ใหม่ถูกเข้ารหัสเสมอ แต่ file system เดิมที่ไม่เข้ารหัสเปลี่ยนไม่ได้ ต้อง replicate ไปตัวใหม่ (เช่น EFS Replication หรือ DataSync) · หน้า Edit ไม่มีตัวเลือกเปลี่ยนการเข้ารหัสของ file system เดิม · AWS Backup restore สร้าง file system ใหม่ (restore ลง file system ใหม่ได้โดยเลือก encryption) ไม่ใช่การเปลี่ยน file system เดิมในที่เดิม · storage class IA ไม่เกี่ยวกับ encryption ซึ่งเป็นระดับ file system"
    },
    {
      "q": "บริษัทสื่อมี EFS ที่เก็บไฟล์วิดีโอและเอกสารปริมาณหลาย TB ซึ่งไฟล์ส่วนใหญ่ถูกเข้าถึงเพียงช่วง 30 วันแรกหลังสร้าง หลังจากนั้นเกือบไม่ถูกเปิดอีกเลย ทีมต้องการ **ลดค่า storage โดยอัตโนมัติ** โดยไฟล์ยังต้องเปิดผ่าน mount point เดิมและไม่ต้องให้ผู้ใช้ย้ายไฟล์เอง ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง Lifecycle Management ให้ย้ายไฟล์ที่ไม่ถูกเข้าถึง 30 วันไปยัง EFS Infrequent Access (IA)",
        "เปลี่ยน throughput mode เป็น Provisioned เพื่อลดค่า storage ของไฟล์ที่ถูกเข้าถึงน้อย",
        "ตั้ง AWS DataSync ให้ย้ายไฟล์เก่าไป S3 Glacier แล้ว mount S3 ผ่าน s3fs ในตำแหน่งเดิม",
        "เปลี่ยน performance mode เป็น Max I/O เพื่อให้ไฟล์ที่ไม่ใช้ถูกบีบอัดและประหยัดพื้นที่"
      ],
      "answerIndex": 0,
      "explanation": "**EFS Lifecycle Management** ย้ายไฟล์ที่ไม่ถูกเข้าถึงตามจำนวนวันที่กำหนด (เช่น 30 วัน) ไป **EFS-IA** อัตโนมัติ ราคาต่อ GB ถูกกว่า และไฟล์ยังเข้าถึงผ่าน mount point เดิมโดยโปร่งใส · throughput mode (Provisioned) เกี่ยวกับ throughput ไม่ลดค่า storage และมักเพิ่มค่าใช้จ่าย · DataSync + Glacier + s3fs ต้องจัดการเองและไฟล์ไม่ได้อยู่ใน mount point เดิม · performance mode (Max I/O) ไม่บีบอัดไฟล์ และเลือกได้เฉพาะตอนสร้าง"
    },
    {
      "q": "บริษัทบัญชีต้องการ shared file storage สำหรับ Windows Server หลายเครื่องบน EC2 ที่ใช้โปรโตคอล SMB และต้องรองรับ NTFS permissions กับการเชื่อม Active Directory ผู้ดูแลระบบเสนอให้ใช้ EFS เพราะ mount ข้ามหลาย AZ ได้ง่าย แต่ทีมต้องการเลือกบริการที่ **รองรับ Windows workload ตามข้อกำหนดนี้ได้จริง** ควรเลือกอะไร?",
      "options": [
        "Amazon EFS แบบ Regional ที่เปิด NFS port 2049 ใน security group และ mount บน Windows ด้วย NFS client",
        "Amazon FSx for Windows File Server",
        "Amazon EFS แบบ One Zone ที่ mount ด้วย `amazon-efs-utils` mount helper บน Windows Server",
        "Amazon FSx for Lustre ที่เชื่อม S3 และรองรับ POSIX file system สำหรับ high-performance computing"
      ],
      "answerIndex": 1,
      "explanation": "**FSx for Windows File Server** เป็น managed file system ที่รองรับ **SMB**, NTFS, ACL และ integrate กับ Active Directory จึงเหมาะกับ Windows workload · EFS ใช้ NFS และ **ไม่รองรับ Windows** ไม่ว่าจะเป็น Regional หรือ One Zone · `amazon-efs-utils` เป็น mount helper สำหรับ Linux ไม่ใช่ Windows · FSx for Lustre เป็น file system สำหรับ HPC/ML บน Linux ใช้ POSIX ไม่รองรับ SMB/NTFS ของ Windows"
    }
  ]
};

export default topic;
