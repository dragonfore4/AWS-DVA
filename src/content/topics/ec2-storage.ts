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
  "examQuestions": [
    {
      "q": "แอปบน EC2 ใน `us-east-1a` ใช้ EBS volume 200 GB ที่เก็บข้อมูลสำคัญ ทีมต้องการย้ายข้อมูลไปให้ instance ใหม่ใน `us-east-1b` ใช้งานต่อ ข้อใดคือวิธีที่ **ถูกต้องและทำได้จริง**?",
      "options": [
        "detach volume จาก instance เดิมแล้ว attach เข้ากับ instance ใหม่ใน us-east-1b โดยตรง",
        "สร้าง snapshot ของ volume แล้ว create volume จาก snapshot โดยเลือก AZ us-east-1b",
        "เปิด EBS Multi-Attach บน volume เดิมแล้ว attach เข้ากับ instance ใน us-east-1b",
        "แก้ attribute AZ ของ volume ผ่าน console เป็น us-east-1b แล้ว attach ใหม่"
      ],
      "answerIndex": 1,
      "explanation": "EBS volume **ผูกกับ 1 AZ** ย้ายข้าม AZ ต้องผ่าน **snapshot** แล้ว restore ใน AZ ใหม่ · attach ข้าม AZ ตรง ๆ ไม่ได้ · Multi-Attach ใช้ได้เฉพาะ io1/io2 และ instance ต้องอยู่ **AZ เดียวกับ volume** · volume ไม่มี attribute AZ ที่แก้ได้"
    },
    {
      "q": "ทีมต้องการ backup EBS volume ของ database ทุกคืน โดยเปลี่ยนแปลงข้อมูลเพียงไม่กี่ % ต่อวัน และต้องการ **ประหยัดพื้นที่เก็บ snapshot** ทีมกังวลว่าถ้าลบ snapshot ตัวกลางในลำดับ snapshot รายวัน snapshot ตัวถัดไปจะเสียหาย ข้อใดถูกต้อง?",
      "options": [
        "snapshot เป็น full copy ทุกครั้ง การลบตัวกลางจึงไม่กระทบตัวอื่นแต่เปลืองพื้นที่มาก",
        "snapshot เป็น incremental และต้องลบทีละตัวตามลำดับเก่าสุดก่อนเท่านั้นจึงจะลบได้",
        "snapshot เป็น incremental และการลบ snapshot ตัวกลางไม่ทำให้ตัวถัดไปเสีย EBS จัดการ block ที่ยังอ้างอิงให้เอง",
        "snapshot เป็น incremental และการลบตัวกลางทำให้ snapshot ถัดไปทั้งหมดใช้งานไม่ได้"
      ],
      "answerIndex": 2,
      "explanation": "**EBS Snapshot เป็น incremental** เก็บเฉพาะ block ที่เปลี่ยนจากครั้งก่อน และ **การลบ snapshot ตัวกลางไม่ทำให้ตัวถัดไปเสีย** · ไม่ใช่ full copy จึงประหยัดพื้นที่ · ไม่ต้องลบตามลำดับ · การลบตัวกลางไม่ทำให้ chain พังเพราะ block ที่ยังถูกอ้างอิงจะถูกเก็บไว้"
    },
    {
      "q": "ทีม compliance ต้องเก็บ snapshot ของ volume เก่าไว้นานกว่า 1 ปี เข้าถึงปีละไม่กี่ครั้ง และไม่ต้องกู้คืนเร็ว ต้องการ **ลดค่าจัดเก็บ snapshot ให้มากที่สุด** ควรทำอย่างไร?",
      "options": [
        "เปิด Fast Snapshot Restore กับ snapshot เหล่านั้นเพื่อลดค่าเก็บรักษาในระยะยาว",
        "ตั้ง Recycle Bin retention rule 1 ปีเพื่อให้ snapshot ถูกเก็บในราคาที่ถูกกว่า",
        "copy snapshot ไป Region อื่นที่ราคา EBS ต่อ GB ถูกกว่า แล้วลบต้นฉบับ",
        "ย้าย snapshot ไป EBS Snapshot Archive tier ที่ถูกลงสูงสุด 75%"
      ],
      "answerIndex": 3,
      "explanation": "**Snapshot Archive** ถูกลงสูงสุด **75%** (เหมาะกับ snapshot ที่เก็บ 90 วันขึ้นไป) restore ใช้ 24–72 ชม. ซึ่งรับได้ตามโจทย์ · FSR **มีค่าใช้จ่ายเพิ่ม** และใช้เร่ง restore · Recycle Bin ใช้กู้ snapshot ที่ลบพลาด ไม่ลดราคา · copy ข้าม Region เสียค่า transfer และไม่ใช่การประหยัดที่รับประกัน"
    },
    {
      "q": "แอปล่มและทีมต้องกู้ database จาก EBS snapshot **ภายในไม่กี่นาที** เพื่อให้ระบบกลับมาให้บริการ แต่ snapshot ล่าสุดถูกย้ายไป Snapshot Archive ตั้งแต่เดือนก่อน ข้อใดอธิบายผลที่จะเกิดขึ้นได้ถูกต้อง?",
      "options": [
        "ต้อง restore snapshot กลับ standard tier ก่อนซึ่งใช้เวลา 24–72 ชั่วโมง",
        "สร้าง volume จาก archived snapshot ได้ทันทีเหมือน snapshot ปกติแต่ I/O ช้ากว่าเดิม",
        "ต้องรอ 90 วันของ minimum archive period ก่อนจึงจะ restore ได้",
        "ต้องเปิด Fast Snapshot Restore ก่อน จึงจะ restore archived snapshot ได้ภายในไม่กี่นาที"
      ],
      "answerIndex": 0,
      "explanation": "Archive tier ต้อง **restore กลับ standard tier ใช้ 24–72 ชม.** จึงไม่เหมาะกับการกู้ระบบเร่งด่วน · สร้าง volume จาก archived snapshot ตรง ๆ ไม่ได้ · ไม่มีการรอ 90 วันก่อน restore (90 วันเป็นคำแนะนำเรื่องความคุ้มค่าของการเก็บ) · FSR เร่งการ initialize volume ไม่ได้ย่นเวลา restore จาก archive"
    },
    {
      "q": "ผู้ดูแลระบบลบ EBS snapshot ของ production database โดยไม่ตั้งใจ และพบหลังจากนั้น 3 วัน ทีมต้องการกลไกที่ **กู้ snapshot ที่ลบพลาดได้** ในอนาคตโดยไม่ต้อง backup ซ้ำ ควรตั้งค่าอะไร?",
      "options": [
        "เปิด EBS Snapshot Archive เพื่อให้ snapshot ที่ถูกลบย้ายไป archive tier อัตโนมัติ",
        "ตั้ง Recycle Bin retention rule สำหรับ EBS snapshots ให้เก็บไว้ตามจำนวนวันที่ต้องการ",
        "เปิด Fast Snapshot Restore เพื่อให้ snapshot ที่ถูกลบยังกู้คืนได้ภายใน 24 ชั่วโมง",
        "เปิด account-level EBS encryption by default เพื่อป้องกันการลบ snapshot โดยไม่ตั้งใจ"
      ],
      "answerIndex": 1,
      "explanation": "**Recycle Bin for EBS Snapshots** กู้ snapshot ที่ลบโดยไม่ตั้งใจได้ ตั้ง retention **1 วัน ถึง 1 ปี** (ใช้กับ AMI ได้ด้วย) · Archive เป็น tier ราคาถูก ไม่ใช่ที่กู้ของที่ลบ · FSR เร่งการใช้ volume ที่ restore · encryption by default เข้ารหัส volume ใหม่ ไม่ป้องกันการลบ"
    },
    {
      "q": "ทีมสร้าง volume จาก snapshot ขนาด 1 TB เพื่อกู้ database แล้วพบว่า I/O ช้ามากในช่วงแรกจนกว่า block จะถูกโหลดจาก S3 ครบ ต้องการให้ volume ที่ restore **ได้ full performance ทันที** แม้ต้องจ่ายเพิ่ม ควรเปิดอะไร?",
      "options": [
        "EBS Snapshot Archive เพื่อให้ block ถูกโหลดไว้ใกล้ volume มากขึ้น",
        "EBS Multi-Attach เพื่อกระจาย I/O ไปหลาย instance ที่ attach พร้อมกัน",
        "Fast Snapshot Restore (FSR) บน snapshot ใน AZ ที่จะ restore",
        "Recycle Bin retention rule เพื่อเก็บ block ที่ใช้บ่อยไว้ใน cache"
      ],
      "answerIndex": 2,
      "explanation": "**Fast Snapshot Restore** ทำให้ volume ที่ restore **มี full performance ทันที** ไม่ต้องรอ initialize (มีค่าใช้จ่ายเพิ่ม) · Archive ทำให้ restore ช้าลงและเป็นการลดราคา · Multi-Attach ใช้แชร์ volume ไม่ได้เร่ง initialization · Recycle Bin ใช้กู้ของที่ถูกลบ ไม่เกี่ยวกับ performance"
    },
    {
      "q": "บริษัทมี Auto Scaling ที่ launch instance ใหม่ ซึ่งต้องรัน User Data ติดตั้ง software หลายตัวนาน 8 นาทีก่อนพร้อมให้บริการ ทีมต้องการให้ instance ใหม่ **พร้อมใช้งานเร็วที่สุด** โดยยังใช้ OS และ config เหมือนเดิม ควรทำอย่างไร?",
      "options": [
        "เพิ่มขนาด User Data เป็นสองเท่าเพื่อให้ติดตั้งแบบขนานได้เร็วขึ้นกว่าเดิม",
        "ใช้ Instance Store เป็น root volume เพื่อให้ติดตั้งและ boot เร็วกว่า EBS",
        "เปิด Fast Snapshot Restore บน root volume ของ AMI เพื่อข้ามขั้นตอนการติดตั้ง software",
        "สร้าง custom AMI ที่ติดตั้ง software ไว้แล้ว และให้ launch template ใช้ AMI นั้น"
      ],
      "answerIndex": 3,
      "explanation": "**Custom AMI** บรรจุ software ที่ติดตั้งไว้ล่วงหน้า ทำให้ **boot และ config เร็วขึ้นมาก** ไม่ต้องรัน User Data ยาว · User Data จำกัด 16 KB และรันเร็วขึ้นไม่ได้เพราะขนาด · Instance Store ไม่ได้ลดงานติดตั้ง และข้อมูลหายเมื่อ stop · FSR ช่วยโหลด block ของ volume ไม่ได้ข้ามการติดตั้ง"
    },
    {
      "q": "ทีมสร้าง AMI ของ production web server ที่กำลังรันอยู่และ **ต้องการ file system ที่ consistent** ของ AMI และ snapshot ที่ได้ โดยยอมรับ reboot ช่วงสั้น ๆ ได้ ควรสร้าง AMI อย่างไร?",
      "options": [
        "ใช้ Create Image โดยไม่ใส่ --no-reboot เพื่อให้ EC2 reboot instance ก่อนทำ snapshot",
        "ใช้ `aws ec2 create-image --no-reboot` เพื่อให้ได้ snapshot ที่ consistent ทุกครั้ง",
        "สร้าง snapshot ของ root volume ขณะรันแล้ว register เป็น AMI ด้วยตัวเองโดยตรง",
        "ใช้ Recycle Bin สร้าง AMI จากสำเนาที่ถูกลบล่าสุดของ instance นั้น"
      ],
      "answerIndex": 0,
      "explanation": "ตอน Create Image **ถ้าไม่ใช้ `--no-reboot` EC2 จะ reboot instance** เพื่อให้ file system สอดคล้อง ได้ AMI และ snapshot ที่ consistent · `--no-reboot` ไม่ reboot จึงไม่รับประกัน consistency · snapshot ขณะรันแล้ว register เองก็ไม่การันตีเช่นกัน · Recycle Bin ใช้กู้ของที่ลบ ไม่ใช่เครื่องมือสร้าง AMI"
    },
    {
      "q": "บริษัทมี AMI ใน `us-east-1` และต้องการใช้ AMI เดียวกัน launch instance ใน `eu-west-1` เพื่อทำ disaster recovery ทีมพบว่าไม่เห็น AMI นี้ในรายการของ eu-west-1 ควรทำอย่างไร?",
      "options": [
        "เปลี่ยน region ใน launch template ให้เป็น eu-west-1 แล้วใช้ AMI ID เดิม",
        "copy AMI ไป eu-west-1 แล้วใช้ AMI ID ใหม่ที่ได้ในการ launch",
        "แชร์ AMI ให้ account เดิมของตัวเองอีกครั้งผ่าน launch permission ใน eu-west-1",
        "ตั้ง Recycle Bin rule ที่ eu-west-1 เพื่อให้ AMI ถูกคืนมาในรายการอัตโนมัติ"
      ],
      "answerIndex": 1,
      "explanation": "**AMI เป็น region-scoped** ใช้ข้าม Region ตรง ๆ ไม่ได้ ต้อง **copy AMI** ไป Region ปลายทางและได้ **AMI ID ใหม่** · AMI ID เดิมไม่ resolve ใน Region อื่น · launch permission ใช้แชร์ระหว่าง account ไม่ใช่ข้าม Region · Recycle Bin ไม่ได้ replicate AMI ข้าม Region"
    },
    {
      "q": "ทีมแชร์ AMI ที่เข้ารหัสด้วย **customer managed KMS key** ให้ account อื่นผ่าน launch permission แต่ account ปลายทางลอง copy/launch แล้ว fail ต้องการให้ใช้งานได้ ควรทำอย่างไรเพิ่ม?",
      "options": [
        "เปลี่ยน AMI ให้เป็น public เพื่อให้ account ใดก็ copy ได้โดยไม่ต้องใช้ key",
        "ให้ account ปลายทางเปิด account-level EBS encryption by default ก่อน copy",
        "แชร์ KMS key ให้ account ปลายทางใช้งานด้วย",
        "ย้าย AMI ไป Region เดียวกับ account ปลายทางก่อนแล้วจึงแชร์ผ่าน launch permission"
      ],
      "answerIndex": 2,
      "explanation": "ถ้า AMI/snapshot encrypt ด้วย **customer managed KMS key** ต้อง **share KMS key ให้ target account** จึง copy/launch ได้ · เปิด public ไม่แก้ปัญหา key และเสี่ยงข้อมูลรั่ว · encryption by default ฝั่งปลายทางไม่ให้สิทธิ์ใช้ key ต้นทาง · Region ไม่ใช่สาเหตุของ fail ตามที่ระบุ"
    },
    {
      "q": "เจ้าของ AMI ต้องการลบ AMI เก่าและ **หยุดค่าใช้จ่าย** ที่เกี่ยวข้องทั้งหมด หลัง deregister AMI แล้ว ปลายเดือนยังพบค่า EBS snapshot อยู่ ควรทำอะไรเพิ่ม?",
      "options": [
        "ลบ instance ที่เคย launch จาก AMI เพราะ snapshot จะถูกลบตาม instance ตัวสุดท้าย",
        "รอ 24 ชั่วโมงหลัง deregister เพราะ snapshot จะถูกลบอัตโนมัติจาก AWS",
        "ย้าย snapshot เข้า Recycle Bin เพื่อให้หยุดคิดค่าใช้จ่ายระหว่าง retention",
        "ลบ EBS snapshots ที่ AMI นั้นสร้างไว้ เพราะ deregister AMI ไม่ลบ snapshot อัตโนมัติ"
      ],
      "answerIndex": 3,
      "explanation": "**deregister AMI ไม่ลบ snapshot** ที่เกี่ยวข้องให้อัตโนมัติ ต้องลบ snapshot เองจึงหยุดค่าเก็บ · snapshot ไม่ผูกกับ lifecycle ของ instance ที่ launch จาก AMI · ไม่มีการลบอัตโนมัติหลัง 24 ชม. · snapshot ใน Recycle Bin ยังคิดค่าจัดเก็บตลอด retention"
    },
    {
      "q": "ทีม analytics ใช้ EC2 ที่ต้องการ scratch space สำหรับ sort ข้อมูลชั่วคราวด้วย IOPS สูงที่สุดเท่าที่เป็นไปได้ ข้อมูลผลลัพธ์สุดท้ายถูกเขียนลง S3 อยู่แล้ว ต้องการ **I/O performance สูงสุด** ควรเลือก storage ใด?",
      "options": [
        "Instance Store ที่เป็น local disk ติดกับ physical host",
        "EBS io2 Block Express ที่ provision IOPS สูงสุดและ latency ต่ำกว่า 1 ms",
        "Amazon EFS ใน Max I/O performance mode ที่ scale throughput อัตโนมัติ",
        "EBS gp3 ที่ปรับ IOPS เป็น 80,000 และ throughput เป็น 2,000 MiB/s"
      ],
      "answerIndex": 0,
      "explanation": "**Instance Store** เป็น local disk ให้ **performance สูงสุด** (หลายแสนถึงล้าน IOPS) เหมาะกับ **buffer/cache/scratch** ที่ทนการสูญหายได้ · io2 Block Express สูงสุด 256,000 IOPS ซึ่งต่ำกว่า และยังเป็น network drive · EFS เป็น network file system latency สูงกว่า · gp3 สูงสุด 80,000 IOPS"
    },
    {
      "q": "แอปเก็บ session และ cache ไว้ใน Instance Store ของ EC2 ต่อมาทีมต้อง stop instance เพื่อเปลี่ยน instance type แล้ว start ใหม่ พบว่าข้อมูลใน Instance Store หายหมด ข้อใดอธิบายได้ถูกต้อง?",
      "options": [
        "Instance Store หายเฉพาะตอน terminate เท่านั้น การ stop ควรเก็บข้อมูลไว้ได้",
        "Instance Store เป็น ephemeral ข้อมูลหายเมื่อ instance stop/terminate หรือ hardware fail",
        "ข้อมูลหายเพราะไม่ได้เปิด Delete on Termination เป็น false ให้ Instance Store",
        "ข้อมูลหายเพราะ Instance Store ต้อง snapshot ก่อน stop ทุกครั้งโดยอัตโนมัติ"
      ],
      "answerIndex": 1,
      "explanation": "**Instance Store ไม่ persist** — ข้อมูลหายเมื่อ **stop หรือ terminate** (รวมถึง hardware fail) และ backup/replication เป็นความรับผิดชอบของผู้ใช้ · stop ก็ทำให้หาย ไม่ใช่เฉพาะ terminate · Delete on Termination เป็น attribute ของ EBS ไม่ใช่ Instance Store · ไม่มีการ snapshot อัตโนมัติ"
    },
    {
      "q": "ทีม ML ต้องวิเคราะห์ log ปริมาณหลายร้อย GB แบบ sequential บน EC2 และต้องการ volume ที่ **throughput สูงด้วยราคาประหยัด** โดย IOPS ไม่ใช่ข้อกังวลและ volume นี้เป็น data volume (ไม่ใช่ boot) ควรเลือก volume type ใด?",
      "options": [
        "sc1 (Cold HDD) เพราะราคาถูกที่สุดสำหรับข้อมูลที่เข้าถึงไม่บ่อย",
        "io2 Block Express เพราะให้ IOPS และ throughput สูงสุดในตระกูล EBS",
        "st1 (Throughput Optimized HDD)",
        "gp2 เพราะ IOPS ผูกกับขนาด volume และ burst ได้สูงสุด 3,000 IOPS"
      ],
      "answerIndex": 2,
      "explanation": "**st1** เหมาะกับ **big data, data warehouse, log processing** ที่เน้น throughput (สูงสุด 500 MB/s) ราคาประหยัด · sc1 สำหรับ **infrequent access** และ throughput ต่ำกว่า (250 MB/s) · io2 Block Express แพงและเกินความจำเป็นเมื่อไม่ต้องการ IOPS · gp2 ไม่ได้ออกแบบมาเพื่อ throughput-heavy sequential"
    },
    {
      "q": "database บน EC2 ต้องการ **90,000 IOPS** sub-millisecond latency และเป็น mission-critical ทีมเคยเข้าใจว่า gp3 รองรับสูงสุด 16,000 IOPS ตอนนี้ต้องเลือก volume type ที่ **ตอบข้อกำหนด latency และ IOPS** ได้ ควรใช้อะไร?",
      "options": [
        "gp3 ที่ปรับ IOPS สูงสุด 80,000 ซึ่งพอสำหรับโจทย์นี้ที่ต้องการ 90,000 IOPS",
        "io1 ที่รองรับสูงสุด 64,000 IOPS บน Nitro instances ทุกขนาด",
        "gp2 ที่ volume ขนาดใหญ่ถึง 5,334 GB ให้ 16,000 IOPS และ burst ต่อเนื่องได้",
        "io2 Block Express ที่รองรับสูงสุด 256,000 IOPS และ latency ต่ำกว่า 1 ms"
      ],
      "answerIndex": 3,
      "explanation": "ความต้องการ **90,000 IOPS** เกินเพดานของ gp3 (**80,000 IOPS** ปัจจุบัน เดิม 16,000), io1 (64,000) และ gp2 (16,000) → ต้องใช้ **io2 Block Express** (สูงสุด 256,000 IOPS, latency < 1 ms) · gp3 ถึง 80,000 ไม่พอ · io1 ถึง 64,000 ไม่พอ · gp2 สูงสุด 16,000"
    },
    {
      "q": "ทีมต้องการ volume สำหรับ **root (boot) volume** ของ EC2 ที่เก็บข้อมูลน้อยและต้องการ cost ต่ำที่สุดโดยเลือกจาก HDD ซึ่งถูกกว่า SSD ทีมจึงสงสัยว่า st1 หรือ sc1 ใช้เป็น boot volume ได้หรือไม่ ข้อใดถูกต้อง?",
      "options": [
        "ใช้ไม่ได้ boot volume ต้องเป็น SSD (gp2, gp3, io1, io2) เท่านั้น",
        "ใช้ st1 ได้เพราะรองรับ throughput สูง แต่ sc1 ใช้เป็น boot volume ไม่ได้",
        "ใช้ได้ทั้ง st1 และ sc1 ถ้า volume มีขนาดเล็กกว่า 125 GB เท่านั้น",
        "ใช้ได้ทั้งสองแบบถ้าเปิด Multi-Attach ไว้บน volume และตั้ง Delete on Termination"
      ],
      "answerIndex": 0,
      "explanation": "**gp2, gp3, io1, io2 เท่านั้นที่เป็น boot volume ได้** ส่วน **st1 และ sc1 (HDD) ใช้ไม่ได้** ทั้งคู่ · st1 ก็เป็น boot ไม่ได้ · ขนาดไม่ช่วย (และ st1 ขั้นต่ำก็ 125 GB) · Multi-Attach ใช้ได้กับ io1/io2 เท่านั้นและไม่เกี่ยวกับการเป็น boot volume"
    },
    {
      "q": "cluster database ต้องการให้ EC2 หลาย instance ใน AZ เดียวกันเขียน EBS volume เดียวพร้อมกันเพื่อ high availability โดย application จัดการ concurrent write เอง ทีมวางแผนใช้ gp3 volume พร้อม XFS แล้วเปิด Multi-Attach ข้อใดคือการตั้งค่าที่ **ถูกต้อง**?",
      "options": [
        "ใช้ gp3 ต่อไป แต่เปลี่ยนเป็น EXT4 เพราะรองรับ concurrent write ได้ดีกว่า XFS",
        "ใช้ io2 volume และ cluster-aware file system เช่น GFS2 โดย instance อยู่ AZ เดียวกัน",
        "ใช้ io2 volume กับ XFS เพราะ Multi-Attach จัดการ consistency ของ file system ให้",
        "ใช้ io1 volume แล้วให้ instance อยู่คนละ AZ เพื่อกระจายความเสี่ยงของ AZ"
      ],
      "answerIndex": 1,
      "explanation": "**Multi-Attach** ใช้ได้เฉพาะ **io1/io2** attach ได้สูงสุด **16 instances** ใน **AZ เดียวกัน** และต้องใช้ **cluster-aware file system (เช่น GFS2)** ไม่ใช่ XFS/EXT4 มิฉะนั้นข้อมูลเสียหาย · gp3 ใช้ Multi-Attach ไม่ได้ · XFS ไม่ cluster-aware · volume ต้องอยู่ AZ เดียวกับ instance ทุกตัว"
    },
    {
      "q": "ทีมทดสอบ launch EC2 พร้อมเพิ่ม data volume อีกหนึ่งตัวด้วยค่า default แล้ว terminate instance เพื่อหยุดค่าใช้จ่าย แต่ต้องการให้ **root volume ถูกเก็บไว้** เพื่อตรวจสอบ log ทีหลัง ส่วน data volume ต้องการให้ลบทิ้ง ควรตั้งค่า Delete on Termination ตอน launch อย่างไร?",
      "options": [
        "คงค่า default ไว้ทั้งสอง volume เพราะ root volume ไม่ถูกลบเมื่อ terminate",
        "ปิดทั้งสอง volume แล้ว data volume จะถูกลบเมื่อ detach ออกจาก instance",
        "ปิด Delete on Termination ของ root volume และเปิดของ data volume",
        "เปิดทั้งสอง volume เพราะ root volume ที่เปิดไว้จะถูกเก็บเป็น snapshot ให้อัตโนมัติ"
      ],
      "answerIndex": 2,
      "explanation": "ค่า default: **root EBS volume = ลบ (true)**, **data volume ที่ attach เพิ่ม = ไม่ลบ (false)** จึงต้อง **ปิดของ root** และ **เปิดของ data volume** ให้ตรงกับที่ต้องการ · default ของ root คือลบ ไม่ใช่เก็บ · การปิดทั้งสองทำให้ data volume ค้างและคิดเงิน · เปิดทั้งสองจะลบ root ทิ้ง ไม่มี snapshot อัตโนมัติ"
    },
    {
      "q": "บริษัทมี EBS volume ที่ยังไม่เข้ารหัสซึ่งมีข้อมูลลูกค้า ต้องการให้ volume ถูก encrypt ด้วย KMS ตามนโยบายใหม่ โดย **ไม่เสียข้อมูลเดิม** และไม่มีตัวเลือก encrypt volume นี้โดยตรงใน console ควรทำอย่างไร?",
      "options": [
        "เปิด account-level encryption by default แล้วรอให้ volume เดิมถูก encrypt อัตโนมัติ",
        "แก้ attribute ของ volume เดิมเป็น encrypted ผ่าน modify-volume แล้ว stop/start",
        "สร้าง volume ใหม่ที่ encrypted เปล่า ๆ แล้วใช้ Multi-Attach ย้ายข้อมูลจาก volume เดิม",
        "สร้าง snapshot, copy แบบเลือก encrypt, สร้าง volume ใหม่จาก encrypted snapshot แล้ว attach แทน"
      ],
      "answerIndex": 3,
      "explanation": "วิธี encrypt volume ที่มีอยู่แล้วคือ **snapshot → copy พร้อม encrypt → create volume → attach** (copy ของ unencrypted snapshot encrypt ได้ตอน copy) · encryption by default มีผลกับ **volume ใหม่** ไม่แปลง volume เดิม · ไม่มี modify-volume ที่เปลี่ยนเป็น encrypted · Multi-Attach ใช้ย้ายข้อมูลไม่ได้และต้อง io1/io2"
    },
    {
      "q": "ทีมมี EBS volume ที่ encrypted และสร้าง snapshot จากมัน จากนั้นสร้าง volume ใหม่จาก snapshot นั้นโดยไม่เลือกตัวเลือกใด ๆ เรื่อง encryption ทีมต้องการทราบสถานะของ snapshot และ volume ใหม่ ข้อใดถูกต้อง?",
      "options": [
        "ทั้ง snapshot และ volume ใหม่เป็น encrypted เสมอ",
        "snapshot encrypted แต่ volume ใหม่ unencrypted เว้นแต่จะเลือก encrypt ตอน create",
        "snapshot unencrypted เพราะ snapshot เก็บใน S3 ที่ AWS จัดการ และ volume ใหม่ encrypted",
        "ทั้งสองเป็น unencrypted เว้นแต่ account เปิด encryption by default ไว้ล่วงหน้า"
      ],
      "answerIndex": 0,
      "explanation": "snapshot ของ **encrypted volume จะ encrypted เสมอ** และ volume ที่สร้างจาก **encrypted snapshot จะ encrypted เสมอ** · ไม่ต้องเลือกตอน create volume · snapshot สืบทอด encryption จาก volume ไม่เกี่ยวกับที่เก็บ S3 · encryption by default เป็นเพียงทางเลือกสำหรับ volume ใหม่ ไม่ใช่เงื่อนไขของกรณีนี้"
    },
    {
      "q": "เว็บไซต์ WordPress รันบน EC2 หลาย instance ใน 3 AZ ผ่าน Auto Scaling ต้องการให้ทุก instance เห็นไฟล์ที่ผู้ใช้ upload ร่วมกันแบบ **POSIX file system โดยไม่ต้อง provision capacity ล่วงหน้า** ควรเลือก storage ใด?",
      "options": [
        "EBS io2 พร้อม Multi-Attach ที่ attach กับ instance ทุกตัวใน 3 AZ",
        "Amazon EFS แบบ Regional ที่ mount ผ่าน mount target ในแต่ละ AZ",
        "Instance Store บนแต่ละ instance ที่ sync ไฟล์ถึงกันด้วย script ที่เขียนเอง",
        "EBS gp3 ขนาดใหญ่ที่ provision ไว้ล่วงหน้าและ mount ผ่าน NFS ร่วมกัน"
      ],
      "answerIndex": 1,
      "explanation": "**EFS** เป็น managed NFS ที่ mount ได้จากหลาย instance **ข้ามหลาย AZ** จ่ายตามที่ใช้จริงและ scale อัตโนมัติ ไม่ต้อง provision · Multi-Attach ใช้ได้ใน **AZ เดียว** (≤16 instance) · Instance Store เป็น ephemeral และไม่แชร์ · EBS เป็น block storage ผูก 1 AZ และต้อง provision ล่วงหน้า"
    },
    {
      "q": "แอปบน EC2 หลาย instance เข้าถึง EFS แต่ mount ไม่สำเร็จ (timeout) โดย DNS name ถูกต้อง และ mount target อยู่ใน AZ เดียวกับ instance ทีมต้องการแก้ปัญหานี้ ควรตรวจและแก้อะไรเป็นอันดับแรก?",
      "options": [
        "security group ของ instance ต้องเปิด inbound port 22 จาก mount target",
        "NACL ของ subnet ต้องอนุญาต outbound port 3389 ไปยัง mount target",
        "security group ของ mount target ต้องอนุญาต inbound NFS port 2049 จาก instances",
        "security group ของ instance ต้องเปิด inbound port 443 เพื่อรับข้อมูลจาก EFS"
      ],
      "answerIndex": 2,
      "explanation": "EFS เข้าถึงผ่าน **mount target** ที่ผูกกับ security group ซึ่งต้องเปิด **NFS port 2049** · port 22 เป็น SSH ไม่เกี่ยวกับ NFS · 3389 เป็น RDP ของ Windows (และ EFS ใช้กับ Windows ไม่ได้) · 443 เป็น HTTPS ไม่ใช่ port ของ NFS"
    },
    {
      "q": "ทีมสร้าง EFS file system โดยไม่ได้เปิด encryption at rest และต่อมานโยบายบริษัทกำหนดให้ทุก file system ต้องเข้ารหัส ทีมต้องการเปลี่ยนให้เข้ารหัสโดย **ข้อมูลไม่หาย** ควรทำอย่างไร?",
      "options": [
        "เปิด encryption at rest บน file system เดิมผ่านหน้า Edit ของ EFS console",
        "สร้าง snapshot ของ EFS แล้ว copy แบบเลือก encrypt เหมือน EBS snapshot",
        "เปลี่ยน storage class เป็น EFS-IA ซึ่งเข้ารหัสไฟล์ที่ย้ายมาอัตโนมัติ",
        "สร้าง file system ใหม่ที่เปิด encryption แล้ว replicate ข้อมูลไปยังตัวใหม่"
      ],
      "answerIndex": 3,
      "explanation": "EFS encryption at rest **ต้องเปิดตอนสร้างเท่านั้น เปลี่ยนภายหลังไม่ได้** ต้อง **replicate ไป file system ใหม่ที่เข้ารหัส** · ไม่มีหน้าตั้งค่าเปิด encryption หลังสร้าง · EFS ไม่ใช้ flow snapshot→copy encrypt แบบ EBS · storage class ไม่เกี่ยวกับ encryption"
    },
    {
      "q": "ทีมมีไฟล์ใน EFS จำนวนมากที่เข้าถึงน้อยมากหลัง 30 วัน และต้องการ **ลดค่า storage โดยอัตโนมัติ** โดยไฟล์ยังต้องเปิดผ่าน mount point เดิม ไม่ต้องย้ายข้อมูลเอง ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง Lifecycle Policy ให้ย้ายไฟล์ที่ไม่ถูกเข้าถึงเกิน 30 วันไป EFS-IA",
        "เปลี่ยน throughput mode เป็น Provisioned เพื่อลดค่า storage ของไฟล์ที่ไม่ได้ใช้",
        "ย้ายไฟล์เหล่านั้นไป EBS sc1 แล้ว mount เพิ่มเป็น volume อีกตัวบน instance",
        "เปลี่ยน performance mode เป็น Max I/O เพื่อให้ไฟล์ที่ไม่ใช้ถูกบีบอัด"
      ],
      "answerIndex": 0,
      "explanation": "**Lifecycle Policy** ย้ายไฟล์ระหว่าง storage class อัตโนมัติตามจำนวนวันที่ไม่ถูกเข้าถึง — **EFS-IA** ถูกลงสูงสุด ~92% และยังเข้าผ่าน mount เดิม · throughput mode กำหนดวิธีคิด throughput ไม่ลดค่า storage · ย้ายไป EBS เองเป็นงานเพิ่มและไม่ share · performance mode ไม่บีบอัดข้อมูล"
    },
    {
      "q": "บริษัทต้องการ shared file storage สำหรับ Windows servers หลายเครื่องบน EC2 ที่ใช้ SMB และ NTFS ถูกเสนอให้ใช้ EFS เพราะ mount ข้ามหลาย AZ ได้ ทีมต้องการเลือกบริการที่ **รองรับ Windows ได้จริง** ควรเลือกอะไร?",
      "options": [
        "Amazon EFS แบบ Regional ที่เปิด NFS port 2049 ใน security group",
        "Amazon FSx for Windows File Server",
        "EBS io2 Multi-Attach ที่ attach กับ Windows instances พร้อมกัน",
        "Amazon EFS แบบ One Zone ที่ mount ผ่าน amazon-efs-utils mount helper"
      ],
      "answerIndex": 1,
      "explanation": "**EFS ใช้กับ Windows ไม่ได้** (เป็น NFS สำหรับ Linux) — scenario Windows file sharing ต้องตอบ **FSx for Windows File Server** · EFS Regional/One Zone เป็น NFS ทั้งคู่ · Multi-Attach ต้องใช้ cluster-aware file system, อยู่ AZ เดียว และไม่ใช่ file share สำหรับ SMB"
    }
  ]
};

export default topic;
