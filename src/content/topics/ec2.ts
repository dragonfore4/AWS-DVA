import type { Topic } from "../types";

const topic: Topic = {
  "slug": "ec2",
  "no": "02",
  "title": "EC2 Fundamentals",
  "subtitle": "EC2 compute basics for developers",
  "category": "compute",
  "icon": "Cpu",
  "summary": "EC2 instance types, User Data, Security Groups, SSH, Instance Connect, instance roles, purchasing options",
  "readMin": 11,
  "sections": [
    {
      "id": "aws-budgets",
      "title": "AWS Budgets & Billing Alerts",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ก่อนเริ่มใช้งาน EC2 ควรตั้ง **AWS Budgets** เพื่อกันค่าใช้จ่ายบานปลาย ขั้นตอนมี 2 อย่าง 1) root user เปิดสิทธิ์ให้ IAM user ดู Billing (ติ๊ก **IAM User and Role Access to Billing Information** ใน Account settings) 2) ตั้ง budget จาก Billing console"
        },
        {
          "type": "bulletList",
          "items": [
            "**Budget types**: Cost budget, Usage budget, Reservation (RI) utilization/coverage, Savings Plans utilization/coverage",
            "แจ้งเตือนได้ทั้ง **Actual** (ใช้จริงเกิน threshold) และ **Forecasted** (คาดการณ์ว่าจะเกิน) ส่งไป **email และ/หรือ SNS topic**",
            "**Budget Actions** — ทำงานอัตโนมัติเมื่อถึง threshold เช่น แนบ IAM policy ที่ deny การสร้าง resource ใหม่ หรือสั่ง stop EC2/RDS instances",
            "ข้อมูล budget อัปเดต **วันละไม่เกิน 3 ครั้ง** (ห่างกันราว 8-12 ชม.)",
            "ผลที่ตามมา: การแจ้งเตือนจะช้ากว่าการใช้งานจริงเล็กน้อย"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "Budgets = **ตั้งเป้า + แจ้งเตือน/สั่ง action ตามเกณฑ์** ส่วน **Cost Explorer** = วิเคราะห์/ดูย้อนหลัง และ **Billing alarm ใน CloudWatch** = alarm บน metric `EstimatedCharges` (us-east-1)"
        }
      ],
      "no": "01"
    },
    {
      "id": "ec2-overview",
      "no": "02",
      "title": "ภาพรวม EC2 (Elastic Compute Cloud)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**EC2 (Elastic Compute Cloud)** คือบริการเช่า virtual servers (เรียกว่า **instances**) บน cloud ของ AWS เป็นแบบ **IaaS** คือ AWS ดูแลเครื่องจริง เราดูแล OS และแอปเอง สำคัญมากในข้อสอบ เพราะบริการอื่นจำนวนมากต่อยอดจาก EC2"
        },
        {
          "type": "bulletList",
          "items": [
            "**Rent virtual machines** — เช่า EC2 instances",
            "**Store data on virtual drives** — เก็บข้อมูลบน **EBS (Elastic Block Store)** volumes",
            "**Distribute load** — กระจาย load ด้วย **ELB (Elastic Load Balancer)**",
            "**Scaling** — ปรับขนาดอัตโนมัติด้วย **ASG (Auto Scaling Group)**"
          ]
        },
        {
          "type": "paragraph",
          "text": "การ config EC2 instance ประกอบด้วย: **OS (AMI)**, **CPU/RAM (instance type)**, **storage (EBS/Instance Store)**, **network (Security Group + IP)**, และ **bootstrap script (User Data)**"
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "EC2 เป็นบริการระดับ **region** และ instance จริงๆ จะรันใน **Availability Zone (AZ)** ใดอันหนึ่งเสมอ resource หลายอย่างของ EC2 (เช่น ENI = Elastic Network Interface การ์ดเครือข่ายเสมือนของ instance, EBS volume = ดิสก์เสมือน) ผูกกับ AZ",
          "title": "หมายเหตุ"
        }
      ]
    },
    {
      "id": "instance-types",
      "no": "03",
      "title": "Instance Types & Families",
      "blocks": [
        {
          "type": "paragraph",
          "text": "AWS มี EC2 instance หลากหลายแบบ optimize ตามการใช้งาน การตั้งชื่อมีรูปแบบ เช่น **m5.2xlarge** โดย **m** = family, **5** = generation, **2xlarge** = size"
        },
        {
          "type": "subCard",
          "title": "General Purpose (T, M)",
          "desc": "สมดุลระหว่าง compute, memory, networking เหมาะกับ web servers, code repositories. **T family** เป็น **burstable** (สะสม CPU credits ได้). **M family** เป็น balanced ทั่วไป"
        },
        {
          "type": "subCard",
          "title": "Compute Optimized (C)",
          "desc": "**C family** เน้น CPU สูง เหมาะกับ batch processing, media transcoding, HPC, dedicated gaming servers, scientific modeling"
        },
        {
          "type": "subCard",
          "title": "Memory Optimized (R, X, z)",
          "desc": "**R family** เน้น RAM สูง เหมาะกับ in-memory databases, real-time big data analytics. **X / z** สำหรับ extreme memory เช่น SAP HANA"
        },
        {
          "type": "subCard",
          "title": "Storage Optimized (I, D, H)",
          "desc": "เน้น high sequential read/write บน local storage เหมาะกับ OLTP databases, data warehousing, distributed file systems"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำตัวย่อง่ายๆ: **C** = Compute, **R** = RAM (memory), **I** = IOPS/storage, **M** = Main/balanced, **T** = Tiny burstable โจทย์มักถามว่า workload แบบ X ควรใช้ family ใด",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "user-data",
      "no": "04",
      "title": "EC2 User Data (Bootstrap Script)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**EC2 User Data** คือ script ที่รัน **ครั้งเดียวตอน boot ครั้งแรก (first boot only)** ด้วยสิทธิ์ **root** ใช้ทำ **bootstrapping** เช่น ติดตั้ง package, update software, download files, ตั้งค่าเริ่มต้น"
        },
        {
          "type": "code",
          "text": "#!/bin/bash\n# รันด้วยสิทธิ์ root ตอน first boot\nyum update -y\nyum install -y httpd\nsystemctl start httpd\nsystemctl enable httpd\necho \"Hello from $(hostname -f)\" > /var/www/html/index.html",
          "lang": "bash"
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "User Data จำกัดขนาดไม่เกิน **16 KB** หากต้องการ script ใหญ่กว่านี้ ให้ใช้ User Data ดาวน์โหลด script จริงจาก **S3** มารันแทน",
          "title": "หมายเหตุ"
        },
        {
          "type": "paragraph",
          "text": "รายละเอียดอื่นของ User Data ที่ควรรู้ (ข้อสอบชอบถามเรื่องสิทธิ์ การรันซ้ำ และการติดไปกับ AMI):"
        },
        {
          "type": "bulletList",
          "items": [
            "ขนาด 16 KB นับก่อน encode เป็น base64 (Console หรือ `run-instances` ของ CLI จะ encode ให้เอง)",
            "script ต้องขึ้นต้นด้วย `#!` ตามด้วย interpreter เช่น `#!/bin/bash` และรันด้วย root อยู่แล้ว **จึงไม่ต้องใส่ `sudo`**",
            "script ไม่ interactive จึงใส่คำสั่งที่รอให้คนกดตอบไม่ได้ เช่น `yum update` ต้องใส่ `-y`",
            "ถ้า script เรียก AWS API/CLI ต้อง launch instance พร้อม **instance profile** เพื่อให้มี credentials",
            "ดู log ของ script ได้ที่ `/var/log/cloud-init-output.log` บน instance",
            "User data เป็น attribute ของ instance **ไม่ติดไปกับ AMI** ที่สร้างจาก instance นั้น",
            "แก้ user data ได้ตอน instance **stopped** เท่านั้น และการแก้ไม่ทำให้ script รันใหม่ เว้นแต่ตั้งค่าให้รันทุกครั้งที่ boot"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์บอกว่า script รันเฉพาะ **boot ครั้งแรก** หรือพูดถึง **install software อัตโนมัติตอน launch** คำตอบคือ **User Data** เกือบทุกครั้ง ดู User Data ที่ encode เป็น base64 ผ่าน metadata ได้ที่ /latest/user-data/",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "security-groups",
      "no": "05",
      "title": "Security Groups (Firewall)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Security Groups** ทำหน้าที่เป็น **virtual firewall** ระดับ instance/ENI ควบคุม traffic ขาเข้า (**inbound**) และขาออก (**outbound**) คุณสมบัติสำคัญคือเป็น **stateful**"
        },
        {
          "type": "bulletList",
          "items": [
            "**Stateful** — จำการเชื่อมต่อที่อนุญาตไว้ เช่น เปิดรับ inbound port 80 แล้ว response ที่ส่งกลับออกไปจะผ่านเอง ไม่ต้องเพิ่ม outbound rule",
            "มีได้แค่ **allow rules** เท่านั้น (ไม่มี deny rule)",
            "Default: **block inbound ทั้งหมด**, **allow outbound ทั้งหมด**",
            "Reference Security Group อื่นได้ (อนุญาต traffic จาก instance ที่มี SG นั้น)",
            "หนึ่ง instance ผูกได้หลาย SG และหนึ่ง SG ผูกได้หลาย instance"
          ]
        },
        {
          "type": "comparison",
          "headers": [
            "ลักษณะ",
            "Security Group",
            "NACL"
          ],
          "rows": [
            [
              "ระดับ",
              "Instance / ENI",
              "Subnet"
            ],
            [
              "State",
              "Stateful",
              "Stateless"
            ],
            [
              "Rules",
              "Allow เท่านั้น",
              "Allow และ Deny"
            ],
            [
              "การประเมิน",
              "รวมทุก rule (all)",
              "เรียงตามลำดับ rule number"
            ]
          ]
        },
        {
          "type": "heading",
          "text": "Connection Timeout vs Connection Refused"
        },
        {
          "type": "comparison",
          "headers": [
            "อาการ",
            "สาเหตุ",
            "ระดับปัญหา"
          ],
          "rows": [
            [
              "Connection timeout",
              "Security Group / NACL / firewall บล็อก หรือ route ไม่ถึง",
              "Network"
            ],
            [
              "Connection refused",
              "ไปถึง host แล้วแต่ไม่มี service ฟังที่ port / แอปไม่ run",
              "Application"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ถ้าโจทย์บอก **connection timeout** มักเป็นปัญหา **Security Group**. ถ้า **connection refused** มักเป็น **แอปไม่ทำงาน/ไม่ได้ฟัง port นั้น** — อย่าสับสนสองคำนี้ ข้อสอบชอบมาก!",
          "title": "กับดักข้อสอบ"
        }
      ]
    },
    {
      "id": "common-ports",
      "title": "พอร์ตที่ต้องรู้",
      "blocks": [
        {
          "type": "bulletList",
          "items": [
            "**22** = SSH (และ SFTP) เข้า Linux instance",
            "**21** = FTP",
            "**80** = HTTP  |  **443** = HTTPS",
            "**3389** = RDP เข้า Windows instance",
            "**2049** = NFS (EFS)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "\"SSH เข้า instance ไม่ได้ (timeout)\" -> ตรวจ **Security Group** ว่าเปิดพอร์ต 22 หรือยัง  |  \"Permission denied\" -> ปัญหา **key pair / สิทธิ์ไฟล์ key** (chmod 400)"
        }
      ],
      "no": "06"
    },
    {
      "id": "key-pairs",
      "no": "07",
      "title": "Key Pairs & SSH เข้า EC2",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**SSH (Secure Shell)** ใช้สั่งงาน Linux/Mac instance จากระยะไกลผ่าน **TCP port 22** (Windows ใช้ **RDP port 3389**) Key pair มี 2 ส่วนเหมือนแม่กุญแจกับกุญแจ: **public key** (แม่กุญแจ) อยู่บน instance ส่วน **private key (.pem)** (กุญแจ) อยู่กับคุณ"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "**Private key (.pem) download ได้ครั้งเดียวเท่านั้น** ตอนสร้าง key pair — AWS ไม่เก็บไว้ ถ้าทำหายต้องใช้ทางอื่น (EC2 Instance Connect, SSM Session Manager, หรือ recover ผ่าน detach volume)",
          "title": "กับดักข้อสอบ"
        },
        {
          "type": "code",
          "text": "# ตั้ง permission ของ private key (จำเป็นบน Linux/Mac)\nchmod 0400 my-key.pem\n# SSH เข้า instance ด้วย private key\nssh -i my-key.pem ec2-user@<public-ip>",
          "lang": "bash"
        },
        {
          "type": "heading",
          "text": "เลือก client ตาม OS"
        },
        {
          "type": "bulletList",
          "items": [
            "**Linux / macOS**: `ssh` ใน terminal; ต้อง `chmod 0400 key.pem` มิฉะนั้นจะเจอ **\"UNPROTECTED PRIVATE KEY FILE! ... bad permissions\"** และ key ถูก ignore",
            "**Windows 10 / 11**: ใช้ **OpenSSH client ที่มีใน PowerShell/Command Prompt** (`ssh -i key.pem ec2-user@IP`) หรือ **WSL2** ได้เหมือน Linux",
            "**Windows รุ่นเก่า**: ใช้ **PuTTY** ต้องแปลง `.pem` เป็น **`.ppk`** ด้วย **PuTTYgen**",
            "หรือเลี่ยง SSH client ไปใช้ **EC2 Instance Connect** / **Session Manager**"
          ]
        },
        {
          "type": "code",
          "lang": "bash",
          "text": "ssh -i my-key.pem ec2-user@ec2-203-0-113-25.compute-1.amazonaws.com\n# default user: Amazon Linux = ec2-user, Ubuntu = ubuntu, Debian = admin, RHEL/SUSE = ec2-user หรือ root"
        },
        {
          "type": "heading",
          "text": "SSH Troubleshooting (ออกสอบบ่อย)"
        },
        {
          "type": "comparison",
          "headers": [
            "อาการ",
            "สาเหตุที่เป็นไปได้",
            "วิธีแก้"
          ],
          "rows": [
            [
              "**Connection timed out**",
              "สาเหตุอันดับ 1 คือ **Security Group ไม่เปิด port 22** จาก IP ของเรา สาเหตุอื่น: NACL บล็อก / route table ไม่มี route ไป IGW / instance ไม่มี public IPv4 / firewall ของบริษัทบล็อก 22",
              "เพิ่ม inbound rule SSH (22) จาก IP ของเรา แล้วตรวจ route และ NACL ต่อ ถ้า IP เปลี่ยนบ่อยให้เปิดเป็นช่วง CIDR"
            ],
            [
              "**Connection refused**",
              "instance เข้าถึงได้แต่ **sshd ไม่ทำงาน/ไม่ได้ listen** ที่ port นั้น",
              "ตรวจ service บน instance (ไม่ใช่ปัญหา SG)"
            ],
            [
              "**Permission denied (publickey)**",
              "ใช้ **username ผิด** (เช่นใช้ ec2-user กับ Ubuntu), ใช้ key ผิดไฟล์, สิทธิ์โฟลเดอร์ `.ssh` ผิด",
              "ใช้ default username ของ AMI และ key pair ที่ตรงกับตอน launch"
            ],
            [
              "**Unprotected private key file**",
              "permission ของ .pem กว้างเกินไป",
              "`chmod 0400 key.pem`"
            ],
            [
              "**Host key verification failed**",
              "IP เปลี่ยน (เช่นเปลี่ยน Elastic IP) ทำให้ `known_hosts` ไม่ตรง",
              "ลบ entry เก่าใน `known_hosts`"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ",
          "body": "จำ 3 คู่: **Timeout = network (SG/NACL/route)** · **Refused = application** · **Permission denied = key/username** | ถ้า private key หาย (เฉพาะ **EBS-backed**): stop instance → detach root volume → แนบกับ instance ชั่วคราว → แก้ `authorized_keys` (instance-store กู้วิธีนี้ไม่ได้)"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "ถ้าต้องการเข้า instance โดย **ไม่ต้องจัดการ key pair หรือเปิด port 22** ให้ใช้ **SSM Session Manager** (ไม่ต้องมี SSH key / inbound port, คุมสิทธิ์ด้วย IAM, log ลง CloudTrail/CloudWatch ได้)"
        }
      ]
    },
    {
      "id": "ec2-instance-connect",
      "title": "EC2 Instance Connect",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**EC2 Instance Connect** ให้เชื่อมต่อ Linux instance ผ่าน SSH โดย **ไม่ต้องจัดการ SSH key เอง** — ใช้ **IAM policy/principal** ควบคุมว่าใครเข้าได้ และทุก connection request ถูก log ลง **CloudTrail** ไม่มีค่าใช้จ่ายเพิ่ม"
        },
        {
          "type": "bulletList",
          "items": [
            "เมื่อกด Connect (บน console หรือ CLI `aws ec2-instance-connect ssh`) AWS จะ **ส่ง public key ชั่วคราวไปให้ instance** key นี้อยู่ใน instance metadata ได้ **60 วินาที**",
            "ในช่วง 60 วินาทีนั้น sshd อ่าน key เพื่อ authenticate (ผ่าน `AuthorizedKeysCommand`) หมดเวลาแล้ว key ใช้ไม่ได้",
            "ต้องมี package `ec2-instance-connect` บน instance — **ติดตั้งมาให้แล้วใน Amazon Linux 2 / 2023 และ Ubuntu** AMI รุ่นใหม่ (Windows ไม่รองรับ)",
            "IAM user ต้องมีสิทธิ์ **`ec2-instance-connect:SendSSHPublicKey`**",
            "**ยังต้องเปิด Security Group port 22** (inbound) สำหรับ browser-based client ต้องอนุญาต IP range ของ EC2 Instance Connect service ใน region นั้น",
            "สำหรับ instance ใน **private subnet ที่ไม่มี public IP** ใช้ **EC2 Instance Connect Endpoint** (เชื่อมต่อผ่าน VPC endpoint โดยไม่ต้องมี IGW/public IP)"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ",
          "body": "EC2 Instance Connect **ไม่ได้ทำให้ไม่ต้องเปิด port 22** — ถ้า SG ไม่เปิด 22 จะ timeout เหมือนเดิม (ต่างจาก **Session Manager** ที่ไม่ต้องเปิด inbound port เลย)"
        }
      ],
      "no": "08"
    },
    {
      "id": "instance-roles",
      "title": "EC2 Instance Roles (IAM Role บน EC2)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "แอปบน EC2 ที่ต้องเรียก AWS API **ห้ามใช้ `aws configure` ใส่ access key ไว้บน instance** เพราะ key หลุดง่าย ให้ **attach IAM Role** แทน role ส่งถึง EC2 ผ่าน **Instance Profile** (ตัวห่อ role ที่ Console สร้างให้เอง)"
        },
        {
          "type": "bulletList",
          "items": [
            "สร้าง role ที่ trust `ec2.amazonaws.com` + แนบ permission policy (เช่น `IAMReadOnlyAccess`) -> เลือก **Actions > Security > Modify IAM role** บน instance (เปลี่ยน/ถอด role ได้ขณะ instance รัน)",
            "CLI/SDK บน instance ดึง **temporary credentials** จาก **IMDS** (`/latest/meta-data/iam/security-credentials/<role>`) และ **หมุนให้อัตโนมัติ** (ดูหัวข้อ IMDS ด้านล่าง)",
            "แก้ permission ของ role แล้ว **มีผลทันที** ไม่ต้อง restart",
            "ตรวจ identity ที่ใช้อยู่ด้วย `aws sts get-caller-identity`"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "โจทย์ \"แอปบน EC2 ต้องเข้าถึง S3/DynamoDB อย่างปลอดภัย\" -> **IAM Role (instance profile)** ไม่ใช่ access key ใน code/user data/AMI"
        }
      ],
      "no": "09"
    },
    {
      "id": "purchasing-options",
      "no": "10",
      "title": "Purchasing Options",
      "blocks": [
        {
          "type": "paragraph",
          "text": "EC2 มีหลายรูปแบบการจ่ายเงิน แต่ละแบบเหมาะกับ workload ต่างกัน เป็นหัวข้อที่ออกสอบบ่อยมาก"
        },
        {
          "type": "subCard",
          "title": "On-Demand",
          "desc": "จ่ายตามที่ใช้ (per-second สำหรับ Linux/Windows) ไม่ผูกมัด ราคาสูงสุด เหมาะกับ workload สั้นๆ คาดเดาไม่ได้ ทดสอบ"
        },
        {
          "type": "subCard",
          "title": "Reserved Instances (RI)",
          "desc": "สัญญาจอง **1 หรือ 3 ปี** ได้ส่วนลดสูงสุด ~72% เหมาะกับ workload ที่รันนิ่งยาว ๆ เช่น database"
        },
        {
          "type": "paragraph",
          "text": "Reserved Instances (RI) มีหลายชนิดย่อย ต่างกันที่ความยืดหยุ่น วิธีจ่าย และขอบเขต (Region หรือ AZ):"
        },
        {
          "type": "bulletList",
          "items": [
            "**Standard RI** ส่วนลดมาก แต่ยืดหยุ่นน้อย",
            "**Convertible RI** เปลี่ยน instance attributes ได้ แต่ส่วนลดน้อยกว่า",
            "**Payment options**: All Upfront / Partial Upfront / No Upfront (จ่ายล่วงหน้ามากกว่า = ส่วนลดมากกว่า)",
            "**Regional RI** ใช้ส่วนลดกับ instance ใน AZ ไหนก็ได้ของ Region แต่ **ไม่จอง capacity**",
            "**Zonal RI** ผูก AZ เดียวและ **จอง capacity** ใน AZ นั้น (ราคาเท่ากัน)",
            "ส่วนลดใช้กับ On-Demand instance ที่ attribute ตรง (instance type, Region ฯลฯ)",
            "RI ไม่ต่ออายุเอง หมดอายุแล้วคิดราคา On-Demand",
            "ขาย Standard RI ที่ไม่ใช้ต่อได้ใน **Reserved Instance Marketplace**"
          ]
        },
        {
          "type": "subCard",
          "title": "Savings Plans",
          "desc": "Commit เป็น **$/hour** เป็นเวลา 1 หรือ 3 ปี (สูงสุด ~66%). **Compute Savings Plans** ยืดหยุ่นสุด (เปลี่ยน family/region/OS/tenancy/Fargate/Lambda ได้). **EC2 Instance Savings Plans** ล็อก family แต่ยังเปลี่ยน size/OS/AZ ได้"
        },
        {
          "type": "subCard",
          "title": "Capacity Reservations",
          "desc": "**จอง capacity ของ On-Demand** ใน **AZ ที่ระบุ** เพื่อให้แน่ใจว่ามี instance รันเมื่อต้องการ **ไม่ผูกระยะเวลา และไม่ลดราคา** (คิดราคา On-Demand ทั้งที่ใช้หรือไม่) จะลดราคาได้ถ้าใช้ร่วมกับ Savings Plans หรือ Regional RI ต่างจาก Zonal RI ที่ผูก 1–3 ปีและได้ส่วนลด"
        },
        {
          "type": "subCard",
          "title": "Spot Instances",
          "desc": "ถูกที่สุด (ลดได้ถึง ~90%) แต่ AWS **เรียกคืนได้** เมื่อ Spot price เกินที่ตั้ง โดยแจ้งล่วงหน้า **2 นาที** เหมาะกับงานที่ถูกหยุดได้ เช่น batch, data analysis, CI/CD ใช้ **Spot Fleet** รวม Spot + On-Demand ได้"
        },
        {
          "type": "subCard",
          "title": "Dedicated Instances",
          "desc": "รันบน hardware เฉพาะ tenant (ไม่แชร์กับ account อื่น) แต่ไม่ control/เห็น hardware ระดับ host"
        },
        {
          "type": "subCard",
          "title": "Dedicated Hosts",
          "desc": "จองทั้ง physical server เห็น **sockets/cores** เหมาะกับ **BYOL (Bring Your Own License)** ที่คิดตาม physical และ compliance ที่ต้องเห็น hardware แพงที่สุด"
        },
        {
          "type": "comparison",
          "headers": [
            "Option",
            "Commitment",
            "ส่วนลด",
            "Use case"
          ],
          "rows": [
            [
              "On-Demand",
              "ไม่มี",
              "0%",
              "Spiky/short-term",
              "unpredictable"
            ],
            [
              "Reserved (Standard)",
              "1-3 ปี",
              "สูงสุด ~72%",
              "Steady 24/7"
            ],
            [
              "Compute Savings Plan",
              "1-3 ปี ($/hr)",
              "สูงสุด ~66%",
              "ยืดหยุ่น family/region"
            ],
            [
              "Spot",
              "ไม่มี",
              "สูงสุด ~90%",
              "ทน interruption ได้"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "คำสำคัญในโจทย์: **'tolerant to interruption / batch / lowest cost'** = **Spot**. **'steady / 24-7 / predictable / long-term'** = **Reserved**. **'flexible across family/region'** = **Compute Savings Plans**. **'BYOL per-socket / compliance see hardware'** = **Dedicated Hosts**",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "billing-burstable",
      "title": "การคิดเงิน & Burstable (T) Instances",
      "blocks": [
        {
          "type": "paragraph",
          "text": "EC2 คิดเงินตามเวลาที่ instance รัน และ instance ตระกูล T มีระบบ \"เครดิต CPU\" ที่ต้องเข้าใจก่อนเลือกใช้:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Billing**: คิดเป็น **ต่อวินาที** (ขั้นต่ำ **1 นาที** ต่อการ start) นับตั้งแต่ instance เป็น `running`",
            "ตอน stopped/terminated จะ **หยุดคิดค่า instance** แต่ **EBS volume ยังคิดเงินอยู่**",
            "**T-family (T3, T3a, T4g)** = **burstable**: มี baseline CPU และสะสม **CPU credits** ตอนใช้ต่ำ แล้วใช้ credits ตอน burst",
            "**Unlimited mode**: ใช้ CPU เกิน baseline ได้ต่อเนื่อง แต่ต้องจ่ายค่า **surplus credits** เพิ่ม (T3/T3a/T4g เริ่มต้นเป็น unlimited)",
            "**Standard mode**: ถ้า credits หมด CPU จะถูกจำกัดให้ช้าลง",
            "workload ที่ใช้ CPU สูงต่อเนื่อง ควรเปลี่ยนไป instance family ที่ไม่ burstable"
          ]
        }
      ],
      "no": "11"
    },
    {
      "id": "imds",
      "no": "12",
      "title": "Instance Metadata Service (IMDS) & IMDSv2",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**IMDS** คือบริการที่ให้โปรแกรมบน instance ถามข้อมูลของ instance ตัวเอง เช่น instance ID, AMI ID, private IP, IAM role credentials โดยเรียกผ่าน HTTP ไปที่ address `169.254.169.254` (เข้าถึงได้จากในเครื่องเท่านั้น)"
        },
        {
          "type": "comparison",
          "headers": [
            "เวอร์ชัน",
            "วิธีเรียก",
            "ปลอดภัยกว่า?"
          ],
          "rows": [
            [
              "IMDSv1",
              "GET ธรรมดา ไม่ต้องมี token",
              "น้อยกว่า"
            ],
            [
              "IMDSv2",
              "ขอ token ด้วย PUT ก่อน แล้วแนบ token ใน header ทุก GET",
              "มากกว่า (session-oriented)"
            ]
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "ขอ token: `PUT /latest/api/token` พร้อม header `X-aws-ec2-metadata-token-ttl-seconds` (อายุ token ตั้งได้ 1 วินาที ถึง 6 ชั่วโมง = 21,600 วินาที)",
            "ใช้ token: ส่ง header `X-aws-ec2-metadata-token` ในทุก GET ไป `/latest/meta-data/...`",
            "token ใช้ได้เฉพาะ instance ที่ออก token และ response ของ PUT มี hop limit เริ่มต้น **1**",
            "ค่าเริ่มต้นรองรับทั้ง IMDSv1 และ IMDSv2 แต่ตั้งให้รับเฉพาะ IMDSv2 ได้ (ใช้ `aws ec2 modify-instance-metadata-options`) แล้ว request ที่ไม่มี token จะได้ `401 Unauthorized`",
            "AWS SDK/CLI รุ่นใหม่รองรับ IMDSv2 อยู่แล้ว"
          ]
        },
        {
          "type": "code",
          "lang": "bash",
          "text": "TOKEN=$(curl -X PUT \"http://169.254.169.254/latest/api/token\" \\\n  -H \"X-aws-ec2-metadata-token-ttl-seconds: 21600\")\ncurl -H \"X-aws-ec2-metadata-token: $TOKEN\" \\\n  http://169.254.169.254/latest/meta-data/instance-id"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "โจทย์ที่ถามว่า \"ป้องกันไม่ให้ช่องโหว่ในแอป (เช่น SSRF) ขโมย credentials จาก metadata\" -> ตั้งให้ instance ใช้ **IMDSv2 เท่านั้น** เพราะต้องมี token จาก PUT ก่อน"
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "คุณเขียน bootstrap script ที่ติดตั้ง Apache อัตโนมัติตอน launch EC2 instance ครั้งแรก ควรใส่ script นี้ไว้ที่ใด?",
      "options": [
        "IAM Instance Role",
        "EC2 User Data",
        "Security Group inbound rules",
        "Instance Metadata tags"
      ],
      "answerIndex": 1,
      "explanation": "EC2 User Data คือ script ที่รันครั้งเดียวตอน boot ครั้งแรก (first boot) ด้วยสิทธิ์ root ใช้ทำ bootstrapping เช่น install package, update software. IAM Role ใช้ให้สิทธิ์ AWS API ไม่ใช่รัน script. Security Group คุม network. Metadata tags เก็บข้อมูลเฉยๆ"
    },
    {
      "q": "แอป EC2 พยายามต่อ database ที่ port 3306 แล้วได้ \"connection timeout\" สาเหตุที่เป็นไปได้มากที่สุดคือ?",
      "options": [
        "Security Group ไม่อนุญาต traffic เข้ามาที่ port 3306",
        "แอปบน DB ไม่ได้ run",
        "Key pair ไม่ถูกต้อง",
        "IMDSv2 ถูก disable"
      ],
      "answerIndex": 0,
      "explanation": "Connection timeout มักเกิดจาก Security Group หรือ firewall บล็อก traffic (packet หายไปเงียบๆ ไม่มีการตอบกลับ). ส่วน connection refused หมายถึงไปถึง host แล้วแต่ไม่มี service ฟังที่ port นั้น (แอปไม่ run). โจทย์ DVA-C03 ชอบแยกสองคำนี้"
    },
    {
      "q": "Security Group มีคุณสมบัติเป็น stateful หมายความว่าอย่างไร?",
      "options": [
        "ต้อง config inbound และ outbound แยกกันเสมอสำหรับ response",
        "ถ้าอนุญาต inbound traffic เข้ามา response ขาออกจะถูกอนุญาตอัตโนมัติ",
        "Block ทุก traffic โดย default ทั้งขาเข้าและขาออก",
        "เก็บ log การเชื่อมต่อทั้งหมดไว้ใน state table"
      ],
      "answerIndex": 1,
      "explanation": "Security Group เป็น stateful: ถ้าอนุญาต inbound request เข้ามา return traffic จะถูกปล่อยออกอัตโนมัติโดยไม่ต้องเพิ่ม outbound rule (และในทางกลับกัน). ต่างจาก NACL ที่เป็น stateless ต้องกำหนดทั้งสองทาง. โดย default SG block inbound ทั้งหมด แต่ allow outbound ทั้งหมด"
    },
    {
      "q": "workload เป็น batch processing ที่ทนต่อการ interrupt ได้และต้องการต้นทุนต่ำสุด ควรเลือก purchasing option ใด?",
      "options": [
        "On-Demand Instances",
        "Spot Instances",
        "Reserved Instances (Standard)",
        "Dedicated Hosts"
      ],
      "answerIndex": 1,
      "explanation": "Spot Instances ให้ส่วนลดสูงสุด (สูงสุด ~90% เทียบ On-Demand) เหมาะกับงานที่ทน interruption ได้ เช่น batch jobs, big data, CI/CD workloads. AWS สามารถ reclaim instance ได้เมื่อ Spot price เกินราคาที่กำหนด จึงไม่เหมาะกับงานที่ต้อง available เสมอ"
    },
    {
      "q": "แอปบน EC2 ต้องการดึง IAM role credentials เพื่อเรียก AWS API ควร query endpoint ใด?",
      "options": [
        "http://localhost/iam/credentials",
        "http://169.254.169.254/latest/meta-data/iam/security-credentials/",
        "https://sts.amazonaws.com/credentials",
        "http://169.254.169.254/latest/user-data/"
      ],
      "answerIndex": 1,
      "explanation": "Instance Metadata Service (IMDS) อยู่ที่ link-local address 169.254.169.254 เสมอ. Path /latest/meta-data/iam/security-credentials/<role-name> ใช้ดึง temporary credentials ของ IAM role ที่ attach กับ instance. Path /latest/user-data/ ใช้ดึง user data ไม่ใช่ credentials"
    },
    {
      "q": "องค์กรต้องการ commit การใช้งานเป็นเวลา 1 หรือ 3 ปี เพื่อรับส่วนลด แต่ต้องการความยืดหยุ่นในการเปลี่ยน instance family, size, OS, region ได้ ควรเลือกอะไร?",
      "options": [
        "Standard Reserved Instances",
        "Spot Instances",
        "Compute Savings Plans",
        "Dedicated Hosts"
      ],
      "answerIndex": 2,
      "explanation": "Compute Savings Plans ให้ส่วนลดสูง (สูงสุด ~66%) โดย commit เป็น $/hour เป็นเวลา 1 หรือ 3 ปี และยืดหยุ่นเปลี่ยน instance family, size, region, OS, tenancy, แม้แต่ย้ายไป Fargate/Lambda ได้. Standard RI ส่วนลดสูงสุดแต่ยืดหยุ่นน้อย (ล็อก family/region). EC2 Instance Savings Plans ล็อก family แต่ยืดหยุ่นน้อยกว่า Compute"
    },
    {
      "q": "กรณีใดต้องใช้ Dedicated Hosts แทน Dedicated Instances?",
      "options": [
        "ต้องการ Bring Your Own License (BYOL) แบบ per-socket/per-core และมองเห็น physical sockets/cores",
        "ต้องการ instance ราคาถูกที่สุด",
        "ต้องการ auto scaling",
        "ต้องการ static IP"
      ],
      "answerIndex": 0,
      "explanation": "Dedicated Hosts ให้คุณจองทั้ง physical server และมองเห็น sockets/cores ของ host จึงเหมาะกับ software license ที่คิดตาม physical (BYOL) และความต้องการ compliance ที่ต้องเห็น hardware. Dedicated Instances ก็รันบน hardware เฉพาะ tenant แต่ไม่ให้ control/visibility ระดับ host และไม่รองรับ BYOL แบบ per-socket"
    },
    {
      "q": "AMI (Amazon Machine Image) มีลักษณะข้อใดถูกต้องที่สุด?",
      "options": [
        "AMI ใช้ได้ทุก region โดยไม่ต้องทำอะไร",
        "AMI เป็น region-specific แต่สามารถ copy ข้าม region ได้",
        "AMI เก็บ Security Group ไว้ภายในและ apply อัตโนมัติ",
        "AMI ไม่สามารถสร้างเองได้ ต้องใช้ของ AWS เท่านั้น"
      ],
      "answerIndex": 1,
      "explanation": "AMI ถูก build ไว้สำหรับ region หนึ่งๆ (region-specific) แต่สามารถ copy ข้าม region ได้. การใช้ custom AMI ที่ติดตั้ง software ไว้แล้วช่วยให้ boot เร็วกว่าและไม่ต้องรัน user data ทุกครั้ง (faster configuration/pre-baking). คุณสร้าง custom AMI เองได้"
    },
    {
      "q": "เมื่อ Spot Instance กำลังจะถูก reclaim โดย AWS instance จะได้รับการแจ้งล่วงหน้าเท่าใด?",
      "options": [
        "ไม่มีการแจ้งเตือนล่วงหน้า",
        "5 นาที",
        "30 วินาที",
        "2 นาที (Spot interruption notice)"
      ],
      "answerIndex": 3,
      "explanation": "AWS ส่ง Spot instance interruption notice ผ่าน instance metadata ล่วงหน้า 2 นาที ก่อนจะ reclaim instance ทำให้แอปมีเวลา checkpoint งานหรือ drain connection. การออกแบบแอปที่ทน interruption ได้จึงสำคัญสำหรับการใช้ Spot"
    },
    {
      "q": "คุณ launch EC2 instance แล้วลืม download private key (.pem) ตอนสร้าง key pair จะเกิดอะไรขึ้น?",
      "options": [
        "AWS เก็บ private key ไว้ download ได้ภายหลัง",
        "ใช้ public key login แทนได้",
        "AWS ไม่เก็บ private key สามารถ download ได้แค่ครั้งเดียวตอนสร้าง",
        "ต้อง terminate instance เท่านั้น"
      ],
      "answerIndex": 2,
      "explanation": "AWS เก็บเฉพาะ public key ไว้บน instance ส่วน private key (.pem) จะ download ได้ครั้งเดียวตอนสร้าง key pair เท่านั้น AWS ไม่เก็บไว้. ถ้าทำหาย ต้องใช้วิธีอื่น เช่น EC2 Instance Connect, SSM Session Manager หรือสร้าง key ใหม่แล้ว recover ผ่าน volume. SSH ใช้ private key ของผู้ใช้คู่กับ public key บน server"
    },
    {
      "q": "EC2 instance families: instance family ใดเหมาะกับงาน in-memory database หรือ workload ที่ต้องการ RAM สูง?",
      "options": [
        "C (Compute Optimized)",
        "M (General Purpose)",
        "T (Burstable)",
        "R (Memory Optimized)"
      ],
      "answerIndex": 3,
      "explanation": "R family (เช่น R5, R6g) เป็น Memory Optimized เหมาะกับ workload ที่ต้องการ RAM สูง เช่น in-memory databases (Redis), real-time big data analytics. C family เน้น CPU (compute-intensive, batch, HPC). M family สมดุล. X family ก็ memory optimized สำหรับ extreme RAM (เช่น SAP HANA)"
    },
    {
      "q": "ความแตกต่างระหว่าง \"connection refused\" และ \"connection timeout\" ในบริบท EC2 troubleshooting คือ?",
      "options": [
        "ทั้งสองหมายถึง Security Group บล็อกเหมือนกัน",
        "Refused = ไปถึง host แต่ไม่มี service ฟังที่ port; Timeout = traffic ถูกบล็อก/ไปไม่ถึง",
        "Timeout = แอป crash; Refused = network ช้า",
        "Refused = key pair ผิด; Timeout = AMI ผิด"
      ],
      "answerIndex": 1,
      "explanation": "Connection refused = packet ไปถึง host ได้ (network/SG ผ่าน) แต่ไม่มี application ฟังที่ port นั้น หรือ service ปฏิเสธ — เป็นปัญหาระดับแอป. Connection timeout = ไม่มีการตอบกลับเลย มักเกิดจาก Security Group/NACL/firewall บล็อก หรือ routing ผิด — เป็นปัญหาระดับ network. นี่เป็นจุดที่ DVA-C03 ชอบถาม"
    },
    {
      "q": "งาน steady-state ที่รัน 24/7 ตลอดทั้งปีด้วย instance type เดิมใน region เดิม ต้องการประหยัดสูงสุด ควรเลือก?",
      "options": [
        "Standard Reserved Instances (3-year, all upfront)",
        "On-Demand",
        "Spot Instances",
        "Dedicated Hosts on-demand"
      ],
      "answerIndex": 0,
      "explanation": "Standard Reserved Instances ให้ส่วนลดสูงสุด (สูงสุด ~72%) สำหรับ commitment 1 หรือ 3 ปี เหมาะกับ workload ที่ steady และคาดการณ์ได้ การจ่าย all upfront 3 ปีให้ส่วนลดมากสุด. Spot ถูกกว่าแต่ถูก reclaim ได้ ไม่เหมาะ 24/7 ที่ต้อง stable. On-Demand แพงสุดสำหรับ usage คงที่"
    },
    {
      "q": "ต้องการรับประกันว่ามี EC2 capacity ใน us-east-1a ให้รัน instance ได้ทันทีเมื่อมี traffic พุ่ง โดยไม่ต้องผูกพันระยะเวลา ควรใช้อะไร?",
      "options": [
        "On-Demand Capacity Reservation",
        "Reserved Instance 3 ปี",
        "Spot Instance",
        "Savings Plans"
      ],
      "answerIndex": 0,
      "explanation": "**Capacity Reservation** จองความจุใน AZ ที่กำหนดได้โดยไม่มี commitment แต่ **ไม่ได้ส่วนลด** ส่วน RI และ Savings Plans ให้ส่วนลดแต่ **ไม่ได้รับประกันความจุ** (Zonal RI เป็นข้อยกเว้นที่รับประกันความจุด้วย แต่ต้องผูก 1–3 ปี)"
    },
    {
      "q": "แอปบน t3.medium (unlimited mode) ใช้ CPU เกิน baseline ต่อเนื่องหลาย ชม. จะเกิดอะไรขึ้น?",
      "options": [
        "ถูกจำกัด CPU ทันที",
        "instance ถูก terminate",
        "ไม่มีค่าใช้จ่ายเพิ่ม",
        "ยังทำงานเต็มประสิทธิภาพ แต่จ่ายค่า surplus credits เพิ่ม"
      ],
      "answerIndex": 3,
      "explanation": "**Unlimited mode** ให้ burst ต่อเนื่องได้โดยคิดค่า **surplus credits** ส่ง **standard mode** จะถูกจำกัด CPU เมื่อ credits หมด"
    },
    {
      "q": "นักพัฒนา SSH เข้า EC2 แล้วได้ \"WARNING: UNPROTECTED PRIVATE KEY FILE! Permissions 0644 are too open\" แก้อย่างไร?",
      "options": [
        "เปิด port 22 ใน Security Group",
        "chmod 0400 บนไฟล์ .pem",
        "สร้าง key pair ใหม่เสมอ",
        "เปลี่ยนไปใช้ HTTPS"
      ],
      "answerIndex": 1,
      "explanation": "SSH จะ ignore private key ที่ผู้อื่นอ่านได้ ต้องตั้ง permission เป็น `0400` (หรือ 0600)"
    },
    {
      "q": "SSH ไปยัง Ubuntu instance แล้วได้ \"Permission denied (publickey)\" ทั้งที่ใช้ key ถูกต้องและ SG เปิด port 22 สาเหตุที่เป็นไปได้มากที่สุดคือ?",
      "options": [
        "ใช้ username ec2-user แทนที่จะเป็น ubuntu",
        "Route table ไม่มี IGW",
        "NACL บล็อก port 22",
        "Instance ไม่มี public IP"
      ],
      "answerIndex": 0,
      "explanation": "ถ้า network ผ่านแล้ว (ไม่ timeout) แต่ได้ Permission denied (publickey) มักเป็น username ผิด (Amazon Linux = ec2-user, Ubuntu = ubuntu) หรือ key ผิดไฟล์"
    },
    {
      "q": "ข้อใดอธิบาย EC2 Instance Connect ได้ถูกต้อง?",
      "options": [
        "ใช้ IAM ควบคุมสิทธิ์ และ push public key ชั่วคราว (60 วินาที) ไปยัง instance แต่ SG ยังต้องเปิด port 22",
        "ไม่ต้องเปิด port ใดๆ ใน Security Group เลย",
        "ใช้ได้กับ Windows instance ผ่าน RDP",
        "ต้องดาวน์โหลด .pem ใหม่ทุกครั้ง"
      ],
      "answerIndex": 0,
      "explanation": "EC2 Instance Connect ส่ง one-time public key ไปที่ instance metadata (อยู่ 60 วินาที) ต้องมี `ec2-instance-connect:SendSSHPublicKey` และ SG ยังต้องอนุญาต port 22 — ส่วน Session Manager คือตัวที่ไม่ต้องเปิด inbound port"
    },
    {
      "q": "แอปบน EC2 ต้องเรียก S3 API วิธีที่ถูกต้องในการให้ credentials คือ?",
      "options": [
        "รัน aws configure บน instance ด้วย access key ของ admin",
        "แนบ IAM Role ผ่าน instance profile กับ instance",
        "เก็บ access key ใน user data",
        "ฝัง access key ใน AMI"
      ],
      "answerIndex": 1,
      "explanation": "IAM Role ผ่าน instance profile ให้ temporary credentials ที่หมุนอัตโนมัติผ่าน IMDS ไม่มี long-term secret บนเครื่อง"
    },
    {
      "q": "ต้องการให้ระบบแจ้งเตือนเมื่อ \"คาดการณ์ว่า\" ค่าใช้จ่ายรายเดือนจะเกินงบ และ (ถ้าต้องการ) สั่ง action อัตโนมัติ ควรใช้อะไร?",
      "options": [
        "AWS Budgets ที่ตั้ง Forecasted alert และ Budget Actions",
        "CloudTrail",
        "AWS Config",
        "Cost Explorer เท่านั้น"
      ],
      "answerIndex": 0,
      "explanation": "AWS Budgets รองรับ alert ทั้ง Actual และ Forecasted ส่งไป email/SNS และมี Budget Actions (เช่น แนบ IAM/SCP policy หรือ stop instance)"
    }
  ],
  "midQuestions": [
    {
      "q": "ทีม developer ทดลองใช้ EC2 ใน sandbox account และกลัวค่าใช้จ่ายบานปลาย ต้องการให้ระบบ **หยุด EC2 instances อัตโนมัติ** เมื่อค่าใช้จ่ายรายเดือนถึง 90% ของงบที่ตั้งไว้ โดยไม่ต้องเขียนโค้ดเอง ควรใช้อะไร?",
      "options": [
        "AWS Cost Explorer ตั้ง report รายวันและส่งผลไปยัง SNS topic ของทีม",
        "CloudWatch billing alarm บน EstimatedCharges ที่ส่ง email แจ้งทีมเมื่อถึงเกณฑ์",
        "AWS Budgets ตั้ง cost budget พร้อม Budget Action ที่สั่ง stop EC2 instances",
        "AWS Budgets แบบ usage budget ที่ส่งแค่ email แจ้งเตือนเมื่อถึง 90% ของงบ"
      ],
      "answerIndex": 2,
      "explanation": "**Budget Actions** ทำงานอัตโนมัติเมื่อถึง threshold เช่น แนบ IAM policy deny หรือ **สั่ง stop EC2/RDS** · Cost Explorer ใช้วิเคราะห์/ดูย้อนหลัง ไม่ได้สั่ง action · billing alarm บน `EstimatedCharges` แจ้งเตือนได้แต่ไม่ stop instance เองหากไม่เพิ่มบริการ · budget ที่ส่งแค่ email ไม่ได้หยุด instance"
    },
    {
      "q": "Finance ตั้ง AWS Budget แจ้งเตือนเมื่อค่าใช้จ่ายจริงเกิน $500 แต่พบว่าบางครั้ง alert มาช้ากว่าเวลาที่ใช้เกินจริงหลายชั่วโมง ทีมต้องการ **ได้รับคำเตือนก่อนที่จะใช้เกินจริง** โดยใช้ Budgets ตัวเดิม ควรทำอย่างไร?",
      "options": [
        "ตั้งให้ Budgets อัปเดตข้อมูลทุก 5 นาทีเพื่อลด delay ของ alert",
        "เปลี่ยน alert ไปส่งเข้า SNS topic แทน email เพื่อให้ได้แบบ real-time",
        "เปลี่ยนเป็น Reservation utilization budget ที่อัปเดตข้อมูลบ่อยกว่า",
        "เพิ่ม alert แบบ Forecasted ที่แจ้งเมื่อคาดการณ์ว่าจะเกินงบ"
      ],
      "answerIndex": 3,
      "explanation": "Budgets แจ้งได้ทั้ง **Actual** และ **Forecasted** — forecasted เตือนก่อนเกินจริง · ข้อมูล budget อัปเดต **วันละไม่เกิน 3 ครั้ง** ตั้งเป็นทุก 5 นาทีไม่ได้ · เปลี่ยนช่องทางเป็น SNS ไม่ลด delay ของข้อมูล · RI utilization budget ใช้วัดการใช้ RI ไม่ใช่ค่าใช้จ่ายรวม และไม่ได้อัปเดตเร็วกว่า"
    },
    {
      "q": "IAM user ของทีม FinOps มี policy ที่อนุญาต Billing และ Budgets ครบแล้ว แต่เปิดหน้า Billing console ยังเห็น access denied ทั้งที่ policy ถูกต้อง ต้องการให้ user นี้เข้าดูได้โดย **ยังไม่ใช้ root ในงานประจำวัน** ข้อใดคือสาเหตุและวิธีแก้?",
      "options": [
        "root ต้องเปิด IAM User and Role Access to Billing Information ใน Account settings ครั้งเดียว",
        "ต้องแนบ AdministratorAccess ให้ user เพราะ Billing ต้องใช้สิทธิ์ระดับ admin เท่านั้น ของ account นี้",
        "ต้องสลับ region ของ console ไปที่ us-east-1 เพราะ Billing ใช้งานได้เฉพาะ region นั้น",
        "ต้องเปิด MFA ให้ user ก่อน เพราะ Billing console บังคับ MFA สำหรับ IAM users ทุกคน"
      ],
      "answerIndex": 0,
      "explanation": "ก่อนที่ IAM user จะดู Billing ได้ **root user ต้องเปิด IAM User and Role Access to Billing Information** ใน Account settings ก่อน (ทำครั้งเดียว จากนั้นไม่ต้องใช้ root อีก) · AdministratorAccess ก็ยังเข้าไม่ได้ถ้ายังไม่เปิดและให้สิทธิ์เกิน · region ไม่ใช่สาเหตุ (us-east-1 เกี่ยวกับ metric EstimatedCharges) · MFA ไม่ใช่เงื่อนไขของ Billing"
    },
    {
      "q": "บริษัทรัน in-memory cache ขนาดใหญ่และ real-time analytics ที่ต้องใช้ RAM สูงมากเมื่อเทียบกับ CPU ปัจจุบันใช้ c5.4xlarge แต่ memory ไม่พอและเกิด swap บ่อย ทีมต้องการเปลี่ยนเป็น instance family ที่ **ตรงกับ workload ที่สุด** ควรเลือกแบบใด?",
      "options": [
        "Compute optimized ขนาดใหญ่ขึ้น เช่น c5.9xlarge เพื่อให้ได้ RAM เพิ่ม",
        "Memory optimized family เช่น R5 ที่ให้ RAM ต่อ vCPU สูง",
        "Storage optimized family เช่น I3 ที่มี local storage IOPS สูงไว้ทำ swap",
        "Burstable family เช่น T3 แบบ unlimited mode เพื่อให้ burst ได้ต่อเนื่อง"
      ],
      "answerIndex": 1,
      "explanation": "**R family** (Memory optimized) เหมาะกับ **in-memory databases และ real-time big data analytics** · C family เน้น CPU จะได้ RAM เพิ่มแต่จ่ายค่า CPU เกินจำเป็น · I family เหมาะกับ OLTP/data warehouse ที่ใช้ local storage ไม่ใช่การแก้ RAM ไม่พอด้วย swap · T family burst ได้แค่ CPU ไม่ได้เพิ่ม memory"
    },
    {
      "q": "ทีม media ต้องรัน batch transcoding วิดีโอที่ใช้ CPU 100% ตลอดหลายชั่วโมง ปัจจุบันใช้ t3.xlarge แล้วพบว่าค่าใช้จ่ายสูงกว่าที่คาดเพราะมีค่า surplus credits ทุกเดือน ต้องการ **ประสิทธิภาพสม่ำเสมอและค่าใช้จ่ายคาดเดาได้** ควรทำอย่างไร?",
      "options": [
        "เปลี่ยน t3.xlarge เป็น Standard mode เพื่อหยุดค่า surplus credits ทั้งหมด",
        "ใช้ t3.2xlarge ใน Unlimited mode เพื่อให้ baseline CPU สูงขึ้นพอใช้งาน",
        "เปลี่ยนไปใช้ compute optimized family เช่น C5 ที่ไม่ใช่ burstable",
        "เปลี่ยนเป็น memory optimized family เช่น R5 ที่มี credit สะสมมากกว่า"
      ],
      "answerIndex": 2,
      "explanation": "workload ที่ใช้ CPU สูง **ต่อเนื่อง** ควรย้ายไป family ที่ **ไม่ burstable** — **C family** เหมาะกับ media transcoding/batch · Standard mode หยุดค่า surplus แต่ **CPU ถูก throttle** เมื่อ credits หมด · T ใหญ่ขึ้นใน Unlimited ยังเสียค่า surplus · R family ไม่ใช้ระบบ CPU credits และเน้น RAM ไม่ใช่ CPU"
    },
    {
      "q": "ทีมใช้ EC2 User Data ติดตั้ง Apache ตอน launch และต่อมาแก้ script ให้ติดตั้ง package เพิ่ม จากนั้น stop/start instance เดิม แต่ package ใหม่ไม่ถูกติดตั้ง ต้องการให้ instance **ใหม่** ที่ launch ต่อจากนี้ได้ package ครบ ข้อใดอธิบายและแก้ได้ถูกต้อง?",
      "options": [
        "User Data รันทุกครั้งที่ boot แต่ต้องใส่ `sudo` นำหน้าคำสั่งเพราะไม่ได้รันด้วย root",
        "ต้อง reboot แทน stop/start เพราะ User Data รันเฉพาะตอน reboot ของ instance",
        "User Data จำกัด 16 KB จึงต้องแยก package ใหม่ไปไว้ใน Security Group description",
        "User Data รันเฉพาะ first boot จึงต้อง launch instance ใหม่ด้วย script ที่แก้แล้ว"
      ],
      "answerIndex": 3,
      "explanation": "User Data รัน **ครั้งเดียวตอน first boot** ด้วยสิทธิ์ **root** การ stop/start จึงไม่รัน script ใหม่ instance ที่ launch ใหม่จะได้ script ที่แก้แล้ว · ไม่ต้องใส่ sudo เพราะรันเป็น root อยู่แล้ว · reboot ก็ไม่รัน User Data ซ้ำ · 16 KB เป็นข้อจำกัดขนาดจริงแต่ไม่ใช่สาเหตุ และ SG description ไม่ใช่ที่เก็บ script"
    },
    {
      "q": "Developer เขียน bootstrap script สำหรับ EC2 ที่ติดตั้ง agent, ตั้งค่า config และ deploy แอปเริ่มต้น รวมแล้ว script มีขนาดประมาณ 60 KB ทำให้ใส่ใน User Data ไม่ได้ ต้องการให้ยัง **bootstrap อัตโนมัติตอน launch** ควรทำอย่างไร?",
      "options": [
        "ให้ User Data สั้น ๆ ดาวน์โหลด script จริงจาก S3 มารัน",
        "บีบอัด script ด้วย base64 เพื่อให้ขนาดเล็กลงกว่า 16 KB ก่อนใส่ User Data",
        "ใส่ส่วนที่เกิน 16 KB ไว้ใน tag ของ instance แล้วให้ cloud-init อ่านต่อจาก tag ตอน boot",
        "ขอเพิ่ม quota ขนาด User Data เป็น 64 KB ผ่าน Service Quotas console"
      ],
      "answerIndex": 0,
      "explanation": "User Data จำกัด **ไม่เกิน 16 KB** — ถ้า script ใหญ่ให้ User Data **ดาวน์โหลด script จริงจาก S3** มารัน · base64 เป็น encoding ทำให้ขนาดใหญ่ขึ้น ไม่ใช่บีบอัด · tag ของ instance เก็บค่าได้ไม่เกิน 256 ตัวอักษรต่อค่า ไม่ใช่ที่เก็บ script · 16 KB เป็นขีดจำกัดของ User Data ตามเอกสาร ไม่ใช่ quota ที่ปรับผ่าน Service Quotas"
    },
    {
      "q": "Web server บน EC2 เปิด inbound HTTP (80) จาก 0.0.0.0/0 ใน Security Group และ outbound rules ถูก admin ลบออกทั้งหมด ผู้ใช้ยังโหลดหน้าเว็บได้ปกติ แต่แอปเรียก API ภายนอกไม่ได้ ข้อใดอธิบายพฤติกรรมนี้ได้ถูกต้อง?",
      "options": [
        "SG เป็น stateless จึงต้องเพิ่ม outbound rule port 80 ไปยัง 0.0.0.0/0 เพื่อให้ response ออกได้",
        "SG เป็น stateful response ของ inbound ออกได้เอง แต่ connection ที่ instance เริ่มเองต้องมี outbound rule",
        "SG บล็อก outbound ด้วย explicit deny rule ที่ admin ใส่ไว้ จึงต้องลบ deny rule นั้นก่อน instance ถึงจะเรียก API ได้",
        "SG ประเมิน rule ตาม rule number ทำให้ outbound ถูก block ก่อนจะถึง rule ที่ allow"
      ],
      "answerIndex": 1,
      "explanation": "Security Group เป็น **stateful** — อนุญาต inbound แล้ว response ขาออก **ถูกอนุญาตอัตโนมัติ** แต่ traffic ที่ instance เริ่มเองต้องมี outbound rule · stateless คือคุณสมบัติของ **NACL** · SG มีแค่ **allow rules** ไม่มีลำดับ priority · การเรียงตาม rule number เป็นของ NACL ส่วน SG รวมทุก rule"
    },
    {
      "q": "แอปมี tier เว็บและ tier database บน EC2 ทีมต้องการให้ database รับ connection port 3306 **เฉพาะจาก web instances** ซึ่ง scale เข้าออกและเปลี่ยน IP ตลอด โดย **ไม่ต้องคอยแก้ rule เมื่อ IP เปลี่ยน** ควรตั้ง inbound rule ของ database SG อย่างไร?",
      "options": [
        "อนุญาต port 3306 จาก CIDR ของ subnet ที่ web tier อยู่ทั้งช่วง",
        "อนุญาต port 3306 จาก 0.0.0.0/0 แล้วใช้ NACL deny IP ที่ไม่ใช่ web tier",
        "อนุญาต port 3306 โดยระบุ source เป็น Security Group ของ web tier",
        "เพิ่ม private IP ของ web instance ทุกตัวผ่าน script ที่รันตอน scale out"
      ],
      "answerIndex": 2,
      "explanation": "SG **reference Security Group อื่น** ได้ — อนุญาต traffic จาก instance ใดก็ตามที่มี SG นั้น ไม่ขึ้นกับ IP · CIDR ของ subnet กว้างเกิน ครอบ instance อื่นในช่วงเดียวกัน · 0.0.0.0/0 + NACL ซับซ้อนและ NACL ต้องจัดการด้วย IP เหมือนเดิม · script อัปเดต IP เพิ่ม operational overhead และพลาดได้"
    },
    {
      "q": "Developer เพิ่งเปลี่ยนแอปบน EC2 ไปฟังที่ port 8080 จาก laptop ลอง `curl http://<public-ip>:8080` แล้วได้ **Connection timed out** ทั้งที่ `curl localhost:8080` บน instance ทำงานปกติ ควรตรวจสิ่งใดก่อน?",
      "options": [
        "process ของแอปว่ายังทำงานและ listen อยู่ที่ port 8080 บน instance หรือไม่",
        "สิทธิ์ของไฟล์ private key ว่าตั้ง `chmod 0400` ไว้ถูกต้องหรือไม่",
        "outbound rule ของ SG ว่าอนุญาต response ขาออกที่ port 8080 หรือไม่ ของ instance",
        "inbound rule ของ Security Group ว่าเปิด TCP 8080 จาก IP ของ laptop หรือยัง"
      ],
      "answerIndex": 3,
      "explanation": "**Connection timeout** = ปัญหา **network** มักเป็น **Security Group** ไม่เปิด port · process ไม่ listen จะได้ **connection refused** และ localhost ทำงานอยู่แล้ว · chmod 0400 เกี่ยวกับ SSH key ไม่ใช่ HTTP · SG เป็น stateful response ออกได้เองโดยไม่ต้องมี outbound rule"
    },
    {
      "q": "Developer SSH เข้า EC2 ได้ปกติเมื่อวาน วันนี้ได้ข้อความ **Connection refused** ที่ port 22 โดยไม่มีใครแก้ Security Group หรือ NACL ต้องการแก้ปัญหาให้ตรงจุดที่สุด ควรตรวจสอบสิ่งใด?",
      "options": [
        "ตรวจ sshd บน instance ว่ายังทำงานและ listen ที่ port 22 อยู่หรือไม่",
        "ตรวจ inbound rule ของ Security Group ว่ายังเปิด port 22 จาก IP ของเราหรือไม่",
        "ตรวจ route table ของ subnet ว่ายังมี route ไปยัง Internet Gateway อยู่หรือไม่",
        "ตรวจ username ที่ใช้ว่าตรงกับ default user ของ AMI นั้นหรือไม่"
      ],
      "answerIndex": 0,
      "explanation": "**Connection refused** = เข้าถึง host ได้แล้ว แต่ **sshd ไม่ทำงาน/ไม่ listen** → ปัญหาระดับ **application** · SG, NACL และ route ที่ผิดจะทำให้ได้ **timeout** ไม่ใช่ refused · username ผิดจะได้ **Permission denied (publickey)** หลังเชื่อมต่อสำเร็จแล้ว"
    },
    {
      "q": "Developer launch Ubuntu instance แล้วรัน `ssh -i key.pem ec2-user@<ip>` ได้ข้อความ **Permission denied (publickey)** ไฟล์ key ตั้ง chmod 0400 แล้ว และเป็น key pair เดียวกับตอน launch ต้องการแก้ให้เข้าได้ **โดยไม่เปลี่ยน key pair** ควรทำอย่างไร?",
      "options": [
        "เพิ่ม inbound rule port 22 จาก 0.0.0.0/0 ใน Security Group ของ instance",
        "เปลี่ยน username เป็น `ubuntu` ซึ่งเป็น default user ของ Ubuntu AMI",
        "แปลงไฟล์ .pem เป็น .ppk ด้วย PuTTYgen แล้วใช้ไฟล์ใหม่กับคำสั่ง ssh",
        "ลบ entry ของ IP นี้ออกจากไฟล์ `known_hosts` บนเครื่องของ developer"
      ],
      "answerIndex": 1,
      "explanation": "**Permission denied (publickey)** = ปัญหา **key/username** — default user ของ Ubuntu คือ `ubuntu` (Amazon Linux คือ `ec2-user`) · SG ไม่เปิดจะได้ timeout และการเปิดจาก 0.0.0.0/0 ก็ไม่ปลอดภัย · .ppk ใช้กับ PuTTY ไม่ใช่ ssh · known_hosts ผิดจะได้ **Host key verification failed**"
    },
    {
      "q": "Developer บน macOS ดาวน์โหลด key pair แล้วรัน ssh ได้ข้อความ **UNPROTECTED PRIVATE KEY FILE! ... bad permissions** และ key ถูก ignore Security Group เปิด port 22 จาก IP ของเขาแล้ว ต้องการเข้า instance ด้วย key นี้ **ให้ได้เร็วที่สุด** ควรทำอย่างไร?",
      "options": [
        "สร้าง key pair ใหม่แล้วแนบกับ instance ที่กำลังรันผ่าน console ทันที",
        "แปลงไฟล์ .pem เป็น .ppk ด้วย PuTTYgen เพราะ macOS ใช้ .pem ไม่ได้",
        "รัน `chmod 0400` กับไฟล์ .pem แล้ว ssh ใหม่ด้วยคำสั่งเดิม",
        "เปลี่ยน username เป็น root เพราะสิทธิ์ของไฟล์ key ใช้ได้เฉพาะ root"
      ],
      "answerIndex": 2,
      "explanation": "ข้อความ **bad permissions** แปลว่า permission ของ .pem กว้างเกินไป แก้ด้วย **`chmod 0400 key.pem`** · key pair ใหม่แนบกับ instance ที่รันอยู่ผ่าน console แบบนั้นไม่ได้และไม่จำเป็น · .ppk ใช้กับ PuTTY บน Windows รุ่นเก่า ส่วน macOS ใช้ ssh กับ .pem ได้ · username ไม่เกี่ยวกับ permission ของไฟล์"
    },
    {
      "q": "Developer ทำไฟล์ private key (.pem) ของ Amazon Linux instance แบบ **EBS-backed** หาย และ instance ไม่ได้ติดตั้ง SSM Agent ต้องการกลับเข้าเครื่องได้ด้วย key ใหม่ **โดยรักษาข้อมูลบน root volume ไว้** ควรทำอย่างไร?",
      "options": [
        "ดาวน์โหลด private key เดิมอีกครั้งจากหน้า Key Pairs ใน EC2 console ซึ่งเป็นไฟล์ .pem ชุดเดิมที่สร้างไว้ตอน launch",
        "terminate instance แล้ว launch ใหม่จาก AMI เดิมพร้อม key pair ชุดใหม่",
        "แก้ User Data ให้ใส่ public key ใหม่แล้ว stop/start เพื่อให้ script รันซ้ำ",
        "stop instance, detach root volume ไปแนบ instance ชั่วคราวเพื่อแก้ authorized_keys แล้วแนบคืน"
      ],
      "answerIndex": 3,
      "explanation": "บน **EBS-backed instance** กู้ได้โดย **stop → detach root volume → แนบกับ instance ชั่วคราว → แก้ `authorized_keys` → แนบคืน** (instance-store root กู้ไม่ได้) · private key **ดาวน์โหลดได้ครั้งเดียว** AWS ไม่เก็บไว้ · terminate จะเสียข้อมูลบน root volume · User Data รันแค่ first boot การ stop/start ไม่รันซ้ำ"
    },
    {
      "q": "ทีมต้องการให้ developer เข้า Linux instance ผ่าน SSH โดย **ไม่ต้องแจกจ่ายหรือจัดการ SSH key ระยะยาว** ควบคุมสิทธิ์ด้วย IAM และให้ทุก connection request ถูกบันทึกใน CloudTrail Instance เป็น Amazon Linux 2023 ใน public subnet ควรใช้อะไร?",
      "options": [
        "EC2 Instance Connect โดยให้สิทธิ์ ec2-instance-connect:SendSSHPublicKey และเปิด port 22",
        "EC2 Instance Connect โดยปิด port 22 ทั้งหมด เพราะ key ถูกส่งผ่าน instance metadata",
        "สร้าง key pair เดียวให้ทุกคนใช้ร่วมกัน แล้วเก็บไฟล์ .pem ไว้ใน S3 ที่เข้ารหัส",
        "ใส่ public key ของทุก developer ลงใน User Data ของ instance ตอน launch"
      ],
      "answerIndex": 0,
      "explanation": "**EC2 Instance Connect** push public key ชั่วคราวที่อยู่ได้ **60 วินาที** ใช้ IAM (`ec2-instance-connect:SendSSHPublicKey`) คุมสิทธิ์และ log ลง CloudTrail แต่ **ยังต้องเปิด port 22** · ปิด 22 จะ timeout (คนละแบบกับ Session Manager) · key ร่วมกันคือการจัดการ key ระยะยาวและไม่ปลอดภัย · public key ใน User Data ยังเป็น key ถาวรและรันแค่ first boot"
    },
    {
      "q": "Developer ใช้ EC2 Instance Connect แบบ browser-based กับ instance ใน **private subnet ที่ไม่มี public IP และไม่มี Internet Gateway** แล้วเชื่อมต่อไม่ได้ ต้องการเข้าใช้ SSH **โดยไม่เพิ่ม public IP หรือ IGW** ควรทำอย่างไร?",
      "options": [
        "แนบ Elastic IP ให้ instance ชั่วคราวเฉพาะช่วงที่ต้องเชื่อมต่อด้วย Instance Connect",
        "สร้าง EC2 Instance Connect Endpoint ใน VPC แล้วเชื่อมต่อผ่าน endpoint นั้น",
        "เพิ่ม route ไปยัง Internet Gateway ใน route table ของ private subnet นั้น",
        "ติดตั้ง package ec2-instance-connect ใหม่บน instance แล้วลองเชื่อมต่ออีกครั้ง"
      ],
      "answerIndex": 1,
      "explanation": "**EC2 Instance Connect Endpoint** เชื่อมต่อผ่าน VPC endpoint ไปยัง instance ใน private subnet **โดยไม่ต้องมี IGW/public IP** · Elastic IP และ route ไป IGW ขัดกับเงื่อนไขโจทย์ และ Elastic IP ใน subnet ไม่มี IGW ก็ใช้ไม่ได้ · ติดตั้ง package ใหม่ไม่แก้ปัญหา network ที่เข้าไม่ถึง instance"
    },
    {
      "q": "ทีม security ห้ามเปิด inbound port ใด ๆ บน EC2 instances และไม่อนุญาตให้มี SSH key ทั้งยังต้องการคุมสิทธิ์ผ่าน IAM และเก็บ log ของ session ทีม developer ยังต้องเข้า shell ของ instance เพื่อ debug ได้ ควรใช้อะไร?",
      "options": [
        "EC2 Instance Connect ที่ push key ชั่วคราว 60 วินาทีผ่าน IAM",
        "EC2 Instance Connect Endpoint ที่เชื่อมต่อผ่าน VPC endpoint",
        "SSM Session Manager ซึ่งไม่ต้องมี SSH key หรือ inbound port",
        "SSH ผ่าน bastion host ที่เปิด port 22 เฉพาะ IP ของบริษัท"
      ],
      "answerIndex": 2,
      "explanation": "**Session Manager** ไม่ต้องมี SSH key และ **ไม่ต้องเปิด inbound port** คุมสิทธิ์ด้วย IAM และ log ลง CloudTrail/CloudWatch ได้ · EC2 Instance Connect **ยังต้องเปิด port 22** แม้ key จะชั่วคราว · Instance Connect Endpoint ยังเป็น SSH ที่ต้องอนุญาต port 22 · bastion ต้องเปิด 22 และจัดการ key"
    },
    {
      "q": "แอป Node.js บน EC2 ต้องอ่าน secret จาก DynamoDB table ปัจจุบัน access key ถูก bake อยู่ใน AMI และ rotate ยาก ทีมต้องการเปลี่ยนเป็นวิธีที่ปลอดภัย **โดยไม่ต้อง terminate instance ที่กำลังรันอยู่** ควรทำอย่างไร?",
      "options": [
        "สร้าง AMI ใหม่ที่มี access key ชุดใหม่ แล้ว launch instance ใหม่มาแทนตัวเดิม",
        "ย้าย access key ไปไว้ใน User Data แล้ว stop/start instance เพื่อโหลดค่าใหม่ ตอนเริ่ม session ใหม่",
        "ย้าย access key ไปเก็บใน Secrets Manager แล้วให้แอปดึงตอนเริ่มทำงานด้วย key เดิมของ IAM user",
        "สร้าง role ที่ trust ec2.amazonaws.com แล้วใช้ Modify IAM role แนบกับ instance ที่รันอยู่"
      ],
      "answerIndex": 3,
      "explanation": "ใช้ **IAM Role ผ่าน instance profile** — **Actions > Security > Modify IAM role** เปลี่ยน/แนบ role ได้ **ขณะ instance รัน** แล้ว SDK ดึง temporary credentials จาก IMDS ที่หมุนให้อัตโนมัติ · AMI ใหม่ยังเป็น access key และต้อง terminate ตัวเดิม · User Data ไม่ปลอดภัยและไม่รันซ้ำหลัง stop/start · Secrets Manager ที่ต้องเรียกด้วย access key เดิมยังเป็น long-term key ที่ต้อง rotate เอง"
    },
    {
      "q": "บริษัทมี production database บน EC2 ที่ต้องรัน 24/7 คงที่ตลอดอย่างน้อย 3 ปี ใช้ instance type และ region เดิมแน่นอน ต้องการ **ส่วนลดสูงสุด** สำหรับ workload นี้ ควรเลือก purchasing option ใด?",
      "options": [
        "Standard Reserved Instance แบบ 3 ปี",
        "Compute Savings Plans แบบ 3 ปี",
        "Convertible Reserved Instance แบบ 3 ปี",
        "On-Demand Capacity Reservation"
      ],
      "answerIndex": 0,
      "explanation": "workload **steady 24/7 ระยะยาว** และไม่ต้องเปลี่ยน instance → **Standard RI** ให้ส่วนลดสูงสุด (~72%) · Compute Savings Plans ยืดหยุ่นกว่าแต่ส่วนลดสูงสุด ~66% · Convertible RI เปลี่ยน attributes ได้แต่ส่วนลดน้อยกว่า Standard · Capacity Reservation **ไม่ลดราคา** คิดราคา On-Demand"
    },
    {
      "q": "บริษัทใช้ทั้ง EC2, Fargate และ Lambda ปริมาณค่อนข้างคงที่ และมีแผนย้าย workload จาก instance family เดิมไป Graviton และย้ายบาง region ภายในปีหน้า ต้องการ **ลดค่าใช้จ่ายระยะยาวโดยคงความยืดหยุ่น** ควรเลือกอะไร?",
      "options": [
        "EC2 Instance Savings Plans ที่ล็อก family ของ instance",
        "Compute Savings Plans แบบ commit $/hour 1 หรือ 3 ปี",
        "Standard Reserved Instances ของ instance type ปัจจุบัน",
        "Spot Instances ร่วมกับ Spot Fleet สำหรับทุก workload"
      ],
      "answerIndex": 1,
      "explanation": "**Compute Savings Plans** ยืดหยุ่นที่สุด — เปลี่ยน family/region/OS/tenancy ได้ และครอบ **Fargate/Lambda** ด้วย · EC2 Instance Savings Plans **ล็อก family** · Standard RI ผูก instance attributes และไม่ครอบ Fargate/Lambda · Spot ถูกแต่ถูก reclaim ได้ ไม่เหมาะกับทุก workload"
    },
    {
      "q": "ทีม data ต้องรัน batch job ประมวลผล log ทุกคืน job ทำ checkpoint และ retry ได้เมื่อ instance หาย ไม่มีกำหนดเวลาเสร็จที่เคร่งครัด ต้องการ **ค่าใช้จ่ายต่ำที่สุด** ควรเลือก purchasing option ใด?",
      "options": [
        "Standard Reserved Instances แบบ 1 ปีสำหรับช่วงเวลากลางคืน",
        "On-Demand Instances คิดเงินรายวินาทีเฉพาะช่วงที่ job รัน",
        "Spot Instances ที่รองรับ interruption notice ล่วงหน้า 2 นาที",
        "Dedicated Instances เพื่อไม่ให้ถูกแชร์ hardware กับ account อื่น"
      ],
      "answerIndex": 2,
      "explanation": "งาน **batch ที่ทน interruption** และต้องการราคาต่ำสุด → **Spot** (ลดได้ถึง ~90%) โดย AWS ให้ **interruption notice 2 นาที** · RI ต้อง commit 1–3 ปีและคิดเงินตลอดแม้รันแค่กลางคืน · On-Demand ไม่ผูกมัดแต่แพงกว่า Spot มาก · Dedicated Instances แพงกว่าและไม่เกี่ยวกับโจทย์"
    },
    {
      "q": "บริษัทมี software license เดิมที่คิดราคาตาม **จำนวน physical socket/core** และ compliance ต้องการเห็นและควบคุมการวาง instance บน physical server ต้องการย้ายมา EC2 โดยใช้ license เดิม (BYOL) ควรเลือกอะไร?",
      "options": [
        "Dedicated Instances ที่รันบน hardware ไม่แชร์กับ account อื่น",
        "On-Demand Capacity Reservation ที่ระบุจำนวน instance ใน AZ ที่ต้องการ",
        "Standard Reserved Instances แบบ 3 ปีใน region เดิม",
        "Dedicated Hosts ที่จองทั้ง physical server และมองเห็น sockets/cores"
      ],
      "answerIndex": 3,
      "explanation": "**Dedicated Hosts** จองทั้ง physical server เห็น **sockets/cores** เหมาะกับ **BYOL** ที่คิดตาม physical และ compliance · Dedicated Instances ไม่แชร์ hardware แต่ **ไม่เห็น/ควบคุมระดับ host** · Capacity Reservation รับประกันความจุแต่ไม่ให้ข้อมูล socket · RI เป็นส่วนลดราคา ไม่ใช่การจอง hardware"
    },
    {
      "q": "ทีม e-commerce ต้องการ **รับประกันว่ามีความจุ EC2 ใน AZ หนึ่ง** สำหรับงาน flash sale 2 สัปดาห์ที่จะถึงนี้ ไม่ต้องการผูกมัด 1–3 ปี ควรใช้อะไร?",
      "options": [
        "On-Demand Capacity Reservation ใน AZ นั้นในช่วงเวลาที่ต้องการ",
        "Zonal Reserved Instance แบบ 1 ปีใน AZ นั้นเพื่อจองความจุ",
        "Spot Instances พร้อม Spot Fleet กระจายหลาย instance type",
        "Compute Savings Plans แบบ 1 ปีที่ครอบคลุมความจุใน AZ นั้น"
      ],
      "answerIndex": 0,
      "explanation": "**Capacity Reservations** จองความจุ On-Demand ใน **AZ ที่ระบุ** **ไม่มีข้อผูกมัดระยะเวลา** และคิดราคา On-Demand ไม่ว่าจะใช้หรือไม่ · Zonal RI จองความจุได้แต่ต้องผูก **1–3 ปี** · Spot ไม่รับประกันความจุและถูก reclaim ได้ · Savings Plans ให้ส่วนลดแต่ไม่จองความจุ"
    },
    {
      "q": "ทีมทดลอง stop EC2 instance ที่มี EBS volume 500 GB ทิ้งไว้ทั้งเดือนเพื่อประหยัดค่าใช้จ่าย แต่ปลายเดือนยังพบค่าใช้จ่ายที่เกี่ยวกับ instance นี้ ต้องการเข้าใจว่าส่วนใดยังถูกคิดเงินและ **ลดค่าใช้จ่ายให้เหลือน้อยที่สุด** หากไม่ต้องใช้ข้อมูลอีกแล้ว ข้อใดถูกต้อง?",
      "options": [
        "ค่า instance ยังคิดตามชั่วโมงขณะ stopped จึงต้อง terminate เพื่อหยุดค่า compute",
        "ค่า instance หยุดเมื่อ stopped แต่ EBS ยังคิดเงิน ต้องลบ volume หากไม่ใช้ข้อมูลแล้ว",
        "ค่า instance หยุดคิดเมื่อ stopped จึงไม่ต้องทำอะไรเพิ่ม เพราะ EBS ที่ไม่มีการอ่านเขียนไม่คิดเงิน",
        "EBS หยุดคิดเงินเมื่อ instance stopped ค่าที่เหลือมีแค่ค่า public IPv4 address เท่านั้น"
      ],
      "answerIndex": 1,
      "explanation": "EC2 คิดเงิน **ต่อวินาที (ขั้นต่ำ 1 นาทีต่อการ start)** ขณะ `running` และ **หยุดคิดค่า instance เมื่อ stopped/terminated** แต่ **EBS volume ยังคิดเงินอยู่** · stopped ไม่คิดค่า compute · EBS คิดตามขนาดที่ provision แม้ไม่มีการอ่านเขียน · EBS ยังคิดเงินแม้ instance stopped ส่วน public IPv4 เป็นค่าแยกที่ไม่ใช่สาเหตุหลักของ volume 500 GB"
    }
  ],
  "examQuestions": [
    {
      "q": "A startup lets its developers build trial workloads on EC2 in a sandbox account that belongs to an AWS Organizations structure. Executives are concerned that costs will spiral near month-end. They want the system to stop the specified EC2 instances in that account (in a single Region) automatically, with no manual action, once accumulated monthly spend reaches 90% of a $1,000 budget. The team has no time to write a Lambda function or any script. What should the team configure to **achieve this with the least operational effort**?",
      "options": [
        "Create a cost budget that sends alerts to an SNS topic, and have SNS trigger a Lambda function that calls `StopInstances` when spend reaches 90%.",
        "Create a cost budget with a budget action that stops the specified EC2 instances when spend reaches 90% of the budget.",
        "Create a CloudWatch billing alarm on the `EstimatedCharges` metric at $900, and select the EC2 Stop action in the alarm.",
        "Create a Cost Anomaly Detection monitor that emails the team immediately when spending is higher than the normal pattern."
      ],
      "answerIndex": 1,
      "explanation": "AWS Budgets **Budget Actions** run automatically when a threshold is reached, such as attaching an IAM policy or SCP, or stopping the specified EC2 or RDS instances in a single Region, so no code is needed · SNS and Lambda can work, but you must write and maintain the Lambda function yourself, which conflicts with the team having no time to write code · A billing alarm on `EstimatedCharges` is a CloudWatch alarm, and its EC2 stop action works only with instance-level metrics, not spend metrics; this metric is also in us-east-1 · Cost Anomaly Detection reports anomalies only; it does not set budget thresholds and does not stop resources"
    },
    {
      "q": "The finance team of an e-commerce company set up an AWS Budget with a cost budget of $5,000 per month and an alert at 100% of actual cost. During a major campaign, the alert email arrived several hours after spending had already exceeded the budget, because Budgets refreshes its data only a few times a day. Executives want a warning **as soon as the trend indicates the month will exceed the budget, even when actual spend is still below 50% of the budget**. The team must keep using the same budget. What should they do?",
      "options": [
        "Add an Actual notification at an 80% threshold of the budget, and send it to an SNS topic in addition to the existing email.",
        "Create a CloudWatch billing alarm on `EstimatedCharges` at $5,000 in us-east-1 that updates every 5 minutes.",
        "Add a Forecasted notification to the existing monthly budget with a threshold of 100% of the budget.",
        "Create a Cost Anomaly Detection monitor that sends a daily summary to an SNS topic when spending is higher than the normal pattern."
      ],
      "answerIndex": 2,
      "explanation": "Budgets supports **Forecasted** notifications, which project usage trends to predict whether spend will exceed the budget, so you are warned before the overrun happens · An Actual 80% notification is measured from costs already incurred, so it will not alert based on the trend while usage is still under 50%, and the data delay remains; sending to SNS does not make the data more current · A billing alarm can be set on `EstimatedCharges`, but the spend metric updates in cycles of several hours, not every 5 minutes, and it does not use the existing budget · Cost Anomaly Detection alerts on deviations from historical patterns and does not compare the trend against a budget limit"
    },
    {
      "q": "A fintech company lets its FinOps team access the Billing console with an IAM user whose policy grants the fine-grained `billing:*` and `ce:*` actions. However, when the user opens the Billing page, they get an access denied error, even though the policy has no explicit deny and the account is a standalone account. The security team has also stressed that the root user must not be used for daily work. What should the account owner do to fix this **with the fewest changes**?",
      "options": [
        "Attach a permissions boundary that allows `billing:*` to the IAM user so it gets full access to Billing.",
        "Enable MFA for all IAM users in the account first, because the Billing console requires MFA for access.",
        "Set up AWS Organizations, then have the management account use an SCP to allow billing actions in the member accounts.",
        "Sign in as the root user and enable IAM User and Role Access to Billing Information in the account settings."
      ],
      "answerIndex": 3,
      "explanation": "An IAM user or role can see Billing only after the root user enables **IAM User and Role Access to Billing Information** in the account settings, which is a one-time step, even when the policy allows everything · The `aws-portal:*` action family has been deprecated, so `billing:*` is used instead (the policy in the question already uses the new form) · A permissions boundary is a ceiling on permissions, not a grant, and it does not replace this account-level switch · (Member accounts in Organizations have this switch enabled by default, but a standalone account must enable it manually.) · The Billing console does not require MFA as a default condition for access (MFA is a best practice, not the cause) · An SCP is a guardrail that restricts permissions, not one that grants them, and a standalone account does not need Organizations at all"
    },
    {
      "q": "A logistics company runs its real-time analytics platform on c5.4xlarge instances. The platform keeps a large in-memory dataset that is loaded entirely into RAM. As the data grows, CloudWatch shows CPU at only 25%, but memory is full and the system swaps frequently, causing latency to spike. The team must move to a different instance family **without changing the application code**. Which option **best matches this workload pattern**?",
      "options": [
        "R-family (memory optimized) instances, which offer a high ratio of RAM to vCPU.",
        "A larger C-family instance, such as c5.9xlarge, which adds vCPUs and RAM together.",
        "An I-family (storage optimized) instance with NVMe instance store used as high-speed swap space.",
        "A T-family instance in Unlimited mode, which can burst above its baseline without a cap on CPU credits."
      ],
      "answerIndex": 0,
      "explanation": "A workload that keeps a large dataset in memory needs a high RAM-to-vCPU ratio, which is **R-family (memory optimized)** (or X-family for very high memory) · c5.9xlarge adds vCPUs that are not the bottleneck, and the C-family RAM-to-vCPU ratio is low, so you pay a premium for a small amount of extra RAM · I-family is designed for local disk IOPS, not RAM, and swapping to disk is still much slower than RAM · T-family Unlimited mode addresses running out of CPU credits, does not add RAM, and the problem in this question is memory"
    },
    {
      "q": "A media company runs daily video transcoding jobs on t3.xlarge instances because the hourly price is low. Each job keeps the CPU at nearly 100% for several hours, and Unlimited mode is enabled. At the end of the month, the bill shows unexpected surplus credit charges. The manager wants **consistent CPU performance and predictable costs** without changing the architecture of the workload. What should the company do?",
      "options": [
        "Switch the t3.xlarge to Standard mode so the CPU is throttled to its baseline and no surplus credits are charged.",
        "Move to a compute optimized instance family, such as C5, which does not use CPU credits.",
        "Change to a t3.2xlarge in Unlimited mode so that the baseline CPU per vCPU is high enough for the workload.",
        "Change to a t4g.xlarge (Graviton) that accumulates more baseline CPU credits than the t3 generation."
      ],
      "answerIndex": 1,
      "explanation": "T-family instances are burstable: they have a low baseline and spend CPU credits, so sustained high CPU usage consumes surplus credits in Unlimited mode. Moving to a **C-family (compute optimized)** instance gives full CPU at all times at a fixed cost · Standard mode stops surplus charges, but the CPU is throttled to the baseline, so performance is inconsistent and transcoding is much slower · The t3.2xlarge is still burstable, and its baseline per vCPU is unchanged (about 40%), so it still incurs surplus charges · The t4g is also burstable with a similar baseline, so it does not solve the problem of sustained 100% CPU"
    },
    {
      "q": "A SaaS company installs Apache through EC2 User Data when launching instances. A developer later changed the script to also install `php`, then stopped and started an existing instance to test it, but php was not found on the machine. The script has no syntax errors, and the log shows that the first run succeeded. The team wants **every new** instance launched from now on to have php installed. What is the explanation, and how should the team fix it?",
      "options": [
        "User Data runs only on reboot, so you must reboot instead of stopping and starting the instance to run the new script.",
        "User Data changed after launch is automatically detected by cloud-init and rerun when the instance is stopped and then started.",
        "User Data runs only on the first launch, so launch new instances with the updated script.",
        "User Data runs on every boot, but php must be installed through a Launch Template only, so the commands must be moved there first."
      ],
      "answerIndex": 2,
      "explanation": "By default, the User Data script runs as root only on the **first boot**. If you change it later and then stop/start or reboot, it does not run again, so you must launch a new instance from the launch template or the corrected script · The claim that it runs only on reboot is wrong, because a reboot does not run User Data again either · cloud-init does not detect edits to User Data and rerun them by itself (the default is to run once per instance) · User Data does not run on every boot by default, and the commands do not need to be moved to the Launch Template first"
    },
    {
      "q": "A streaming company's developers wrote a bootstrap script for EC2 that installs a monitoring agent, configures several files, and deploys a starter app. The script is about 60 KB in total. When they placed it in User Data, the system rejected it for exceeding the allowed size. The team wants instances launched by an Auto Scaling group to bootstrap themselves from boot, **without baking a new AMI every time the script changes**. What should they do?",
      "options": [
        "Request a quota increase through Service Quotas so the account's User Data size limit is larger than 60 KB.",
        "Create a custom AMI that embeds the entire script, and build a new AMI every time the script changes.",
        "Put the overflow part of the script in EC2 instance tags, then have User Data read it from instance metadata.",
        "Have a small User Data script download the full script from S3 using the instance profile, then run it."
      ],
      "answerIndex": 3,
      "explanation": "User Data is limited to **16 KB** (before base64 encoding). The standard approach is a short User Data script that downloads the real script from S3 (using permissions from the instance profile), so the script can be changed without building a new AMI · The 16 KB User Data limit is a fixed limit that cannot be raised through Service Quotas · A custom AMI works, but it conflicts with the requirement not to build a new AMI every time · Tags have a very small size limit (256 characters per value) and are not a place to store scripts"
    },
    {
      "q": "A company runs a web server on EC2. Its security group has only one inbound rule: HTTP port 80 from 0.0.0.0/0. Later, an administrator removed all outbound rules to harden the instance. Afterward, external users could still load the website normally, but a cron job on the server that calls a payment partner's API over HTTPS began timing out. The team wants to understand how this security group behaves. Which statement correctly explains it?",
      "options": [
        "Security groups are stateful, so responses to inbound connections are allowed out, but connections that the instance initiates require an outbound rule.",
        "Security groups are stateless, so an outbound rule for port 80 is needed to send responses, while outbound HTTPS is allowed by default.",
        "Security groups evaluate rules in ascending order of rule number, and an empty outbound rule set is treated as a deny before any matching inbound rule is reached.",
        "Security groups allow outbound traffic only on ports that match an inbound rule, so the API on port 443 is rejected because there is no inbound 443 rule."
      ],
      "answerIndex": 0,
      "explanation": "A security group is **stateful**: responses to connections that start from outside can go out without an outbound rule, but connections that the instance initiates (such as calling an external API) need an outbound rule that allows them · Saying that security groups are stateless is wrong (stateless describes network ACLs), and outbound HTTPS is not allowed by default since all rules were removed · Security groups have no rule numbers and no deny rules (they only have allow rules, all evaluated together); rule numbers are a concept of network ACLs · Security groups do not match outbound traffic to the ports of inbound rules"
    },
    {
      "q": "An insurance company's application has a web tier and a database tier on EC2 instances in Auto Scaling groups that scale in and out throughout the day, so the private IPs of the web instances change very often. The DBA team wants the database to accept connections on port 3306 **only from the web instances**, and **without having to update the rule every time an IP changes**. Where and how should the team configure the database's inbound rule?",
      "options": [
        "Add an inbound rule to the database's security group with the source set to the CIDR of the private subnet where the web tier runs.",
        "Add an inbound rule to the database's security group with the source set to the security group ID of the web tier.",
        "Add an inbound rule to the network ACL of the database subnet that allows port 3306 from the CIDR of the web subnet.",
        "Attach Elastic IPs to every web instance, then add those Elastic IPs as sources in the inbound rule."
      ],
      "answerIndex": 1,
      "explanation": "A security group can reference **another security group as its source**, so any instance with the web tier's security group is allowed automatically, regardless of its IP · A subnet CIDR allows every resource in that subnet, including ones that are not web instances, so it is too broad for 'only the web instances' · Network ACLs work at the subnet level, cannot reference security groups, and are stateless, so ephemeral ports must also be opened · Per-instance Elastic IPs in an Auto Scaling group must be managed manually, have a limited quota, and require constant rule updates, which conflicts with the requirement"
    },
    {
      "q": "A developer just changed a Node.js app on an EC2 instance (Amazon Linux 2023, public subnet) to listen on port 8080 instead of 80. From a home laptop, running `curl http://<public-ip>:8080` hangs and eventually shows Connection timed out, while `curl localhost:8080` on the instance returns a normal response. The subnet's route table already has a route to the Internet Gateway. What should be checked **first**?",
      "options": [
        "The state of the app process, to confirm it is listening on `0.0.0.0:8080` and not only on `127.0.0.1`.",
        "The security group's outbound rules, to confirm that ephemeral ports back to the laptop are allowed.",
        "Whether the security group's inbound rules allow TCP 8080 from the laptop's IP address.",
        "The permissions of the key pair file, to confirm it is set to `chmod 0400` before connecting over HTTP."
      ],
      "answerIndex": 2,
      "explanation": "A **timeout** means packets were dropped along the way (no one responded), and the most common cause is a security group that does not open port 8080 (unlike Connection refused, which means the packet reached the machine but no process is listening) · Checking that the app listens on 0.0.0.0 is reasonable, but a bind error usually produces Connection refused, not a timeout, and localhost works here anyway · Security groups are stateful, so return traffic goes out automatically without an outbound rule · The key pair is used for SSH and has nothing to do with HTTP"
    },
    {
      "q": "A retail company's DevOps team uses SSH to connect to EC2 instances (Amazon Linux 2023) without problems yesterday. This morning, everyone connecting on port 22 gets an immediate Connection refused message, not a long hang. The infrastructure team confirms that no changes were made to the security group, network ACL, or route table, and both status checks on the instance pass. Which check **best matches the root cause**?",
      "options": [
        "Check whether the security group's inbound rule still allows port 22 from the developers' IP addresses.",
        "Check whether the subnet's route table still has a route to the Internet Gateway, and whether the Elastic IP is still associated.",
        "Check whether the username is `ec2-user`, which matches the default user of Amazon Linux 2023.",
        "Check whether the sshd process on the instance is still running and listening on port 22."
      ],
      "answerIndex": 3,
      "explanation": "**Connection refused** means the packet reached the instance but no process is listening on that port (for example, sshd crashed or was stopped), so you must check the service on the machine · If the security group, NACL, or route is wrong, the symptom is a **timeout** (packets are dropped), and the question confirms nothing was changed · A wrong route or Elastic IP prevents reaching the instance at all, so it does not produce a refused response · A wrong username completes the TCP connection and then gives Permission denied (publickey), which is a different symptom from refused"
    },
    {
      "q": "A new developer launches an Ubuntu 22.04 instance in a public subnet using an existing key pair. The security group allows port 22 from their IP address, and the .pem file is set to `chmod 0400`. However, running `ssh -i key.pem ec2-user@<ip>` returns Permission denied (publickey), even though TCP connects to the machine. They need to log in **without creating a new key pair or changing the security group**. What should they do?",
      "options": [
        "Change the username in the ssh command to `ubuntu`, which is the default user of the Ubuntu AMI.",
        "Remove this IP's entry from the `known_hosts` file to clear an old host key that does not match.",
        "Change the username to `root`, because Ubuntu AMIs allow direct root login with a key pair.",
        "Convert the .pem file to .ppk with PuTTYgen and use the new file with the `ssh` command on OpenSSH."
      ],
      "answerIndex": 0,
      "explanation": "Each distro's AMI has a different default user: Amazon Linux uses `ec2-user`, and **Ubuntu uses `ubuntu`**. Using the wrong user produces Permission denied (publickey) even though the key is correct · A known_hosts problem produces a REMOTE HOST IDENTIFICATION HAS CHANGED warning, not a publickey denial · Root login is disabled on most AMIs (the key is restricted to the default user only) · .ppk is used by PuTTY on Windows only; OpenSSH can use .pem, and a file that reaches the machine successfully shows the format is not the problem"
    },
    {
      "q": "A developer at an e-learning company downloads the .pem file for the key pair attached to an EC2 instance (Amazon Linux 2023) to a MacBook, saving it in the Downloads folder. When running ssh, they get an error that the private key is unusable and is ignored. The security group correctly allows port 22 from their IP address. They want to get into the instance with this same key **as quickly as possible**. What should they do?",
      "options": [
        "Attach a new key pair to the instance from the console under Actions > Security > Modify key pair.",
        "Run `chmod 0400` on the .pem file, then run the same ssh command again.",
        "Add an inbound security group rule for port 22 from 0.0.0.0/0 so that SSH is not blocked.",
        "Convert the .pem file to .ppk with PuTTYgen, because macOS does not support PEM keys."
      ],
      "answerIndex": 1,
      "explanation": "OpenSSH rejects a private key whose permissions are too open, so set it to `chmod 0400` (or 0600) and run the same ssh command again immediately · EC2 has no console feature for changing the key pair of a running instance (you can only edit authorized_keys yourself or launch a new instance), and it is unnecessary here because the existing key works · Opening 0.0.0.0/0 has nothing to do with key file permissions and needlessly exposes the instance to risk · macOS works with .pem files in OpenSSH as usual; .ppk is meant for PuTTY"
    },
    {
      "q": "A media company's ops team has an Amazon Linux instance (EBS-backed) whose .pem files are all lost, meaning every copy of the key is gone. The instance stores important data on its root volume, and it has no SSM Agent or IAM instance profile installed. There is also no recent AMI. The team must get back into the machine with a new key **without losing any data on the root volume**. What should they do?",
      "options": [
        "Download the .pem file for the original key pair again from the Key Pairs page in the EC2 console, then reconnect with it.",
        "Connect through the browser using Session Manager, then add the new public key to `authorized_keys`.",
        "Stop the instance, detach its root volume and attach it temporarily to a rescue instance to edit `authorized_keys`, then reattach it as the root volume.",
        "Edit the User Data to include the new public key, then reboot the instance so the script runs again."
      ],
      "answerIndex": 2,
      "explanation": "When a key is lost, the recovery method for an EBS-backed instance is: stop -> detach the root volume -> attach it to a rescue instance -> edit `~/.ssh/authorized_keys` to add the new public key -> reattach the volume as the root device and start · AWS keeps only the public key and not the private key, so the .pem file cannot be downloaded again · Session Manager requires the SSM Agent and an instance profile, which the question says are not present · User Data does not run again on reboot (it runs only on first boot), so a new key will not be inserted that way"
    },
    {
      "q": "A company wants 40 developers to access Linux instances (Amazon Linux 2023) in a public subnet over SSH, without distributing private keys or managing long-term keys. It wants to control access per person with IAM policies and have every connection request recorded in CloudTrail. The network team allows port 22 to be opened from the company's IP addresses, but does not want an additional VPC endpoint created, and it wants access through the instance's public IP directly. Which approach should be used?",
      "options": [
        "EC2 Instance Connect Endpoint with port 22 closed, so users connect through a VPC endpoint in the instance's subnet.",
        "Create a single key pair for the whole team and store the .pem file in an encrypted S3 bucket restricted by the team's IAM policies.",
        "Put every developer's public key in User Data and have cloud-init add them to `authorized_keys`.",
        "EC2 Instance Connect, with the IAM permission `SendSSHPublicKey` and port 22 open in the security group."
      ],
      "answerIndex": 3,
      "explanation": "**EC2 Instance Connect** pushes a temporary public key (valid for 60 seconds) through the `SendSSHPublicKey` IAM permission, so there are no long-term keys to manage, and API calls are recorded in CloudTrail; port 22 must still be open to the instance · EIC Endpoint works with instances in any subnet but requires creating an additional endpoint, which conflicts with the requirements, and it does not connect through the public IP directly · A shared key for the whole team cannot control access per person or audit per person · Putting keys in User Data requires launching new instances each time people join or leave the team, and the keys are still long-term keys to manage"
    },
    {
      "q": "A logistics company engineer must SSH into an EC2 instance in a private subnet that has no public IP. The VPC has no Internet Gateway, no NAT, and no bastion host. The security team does not allow adding a public IP or an IGW, but it does allow IAM to control the connection. The browser-based Connect button in the console does not work. What should the engineer do?",
      "options": [
        "Create an EC2 Instance Connect Endpoint in a subnet of the VPC, and connect through that endpoint using IAM.",
        "Reinstall the `ec2-instance-connect` package on the instance, then try the browser-based Connect button again.",
        "Add a NAT Gateway in a public subnet and route the private subnet to the NAT so that Instance Connect can reach the instance.",
        "Create a VPC peering connection to another VPC that has an Internet Gateway, then connect over that path."
      ],
      "answerIndex": 0,
      "explanation": "**EC2 Instance Connect Endpoint (EICE)** is a VPC endpoint that provides SSH/RDP access to instances in private subnets without a public IP, an IGW, or a bastion host, and it is controlled by IAM · The `ec2-instance-connect` package is already installed on most AMIs, and the problem is the network path, not the agent · A NAT Gateway handles outbound traffic from instances and does not let outside users or the browser reach them, and NAT requires an IGW, which is prohibited · Peering to a VPC with an IGW does not bring inbound internet traffic to the instance, and peering is not transitive"
    },
    {
      "q": "A bank's security team has a policy that every EC2 instance must have no open inbound ports, and that SSH keys are prohibited in all cases. However, developers still need a shell to debug production. Access must be controlled by IAM, and every session must be recorded to S3 or CloudWatch Logs for audit. The instances run Amazon Linux 2023. Which approach should be chosen?",
      "options": [
        "EC2 Instance Connect, which pushes a temporary public key through IAM and opens port 22 from the company's IP address.",
        "AWS Systems Manager Session Manager, with session logging enabled to S3 or CloudWatch Logs.",
        "EC2 Instance Connect Endpoint, which uses IAM to connect over SSH through a VPC endpoint and records logs in CloudTrail.",
        "SSH through a bastion host in a public subnet that opens port 22 only to the company's IP and stores the key in Secrets Manager."
      ],
      "answerIndex": 1,
      "explanation": "**Session Manager** provides a shell through the SSM Agent without opening any inbound port or using SSH keys, is controlled by IAM, and records sessions fully to S3 or CloudWatch Logs · Plain EC2 Instance Connect still requires port 22 to be open, which violates the policy · EICE does not require opening a port from the internet, but it is still SSH using temporary keys, and CloudTrail records only API calls, not session content · A bastion requires port 22 to be open and still uses keys, which violates both prohibitions"
    },
    {
      "q": "A game company's Node.js app on EC2 must read data from a DynamoDB table. It currently uses an IAM user access key embedded in the AMI, which is very hard to rotate. After an audit, the security team has ordered that long-term credentials be retired, but this production instance must not be terminated during the urgent window. What should be done to switch to a secure method **without terminating the instance**?",
      "options": [
        "Create an IAM role, then run `aws configure` on the instance to enter the role's ARN in place of the access key embedded in the AMI.",
        "Move the access key into User Data encrypted with KMS, then stop and start the instance to load the new value.",
        "Create an IAM role that trusts `ec2.amazonaws.com`, attach it to the running instance as an instance profile, and delete the old key.",
        "Store the access key as a SecureString in SSM Parameter Store and have the app fetch it when it starts."
      ],
      "answerIndex": 2,
      "explanation": "You can associate (or replace) an **IAM instance profile** on a running EC2 instance without terminating it. An app using the AWS SDK then gets temporary credentials from instance metadata automatically (the role must trust `ec2.amazonaws.com`), but the credential provider chain uses an existing key first if it is still present, so the old key must be deleted · `aws configure` accepts an access key, not a role ARN · Storing the access key in User Data, even encrypted, is still a long-term credential, and User Data does not run again after stop/start · Parameter Store SecureString protects storage, but the key is still a long-term credential that needs rotation, which does not match the order to retire long-term credentials"
    },
    {
      "q": "A company has a production database on EC2 that must run 24/7 without interruption. It has confirmed that it will use the same instance family and Region for three years, with no plans to migrate the OS or change the family. Finance wants the **maximum possible discount** for this workload and accepts being locked into a contract for the full term. Which purchasing option should be chosen?",
      "options": [
        "3-year Compute Savings Plan, which applies to all instance families and all Regions.",
        "3-year Convertible Reserved Instance, which lets you change the instance family later.",
        "On-Demand Capacity Reservation with no end date in the database's Availability Zone.",
        "Standard Reserved Instance, 3-year term, All Upfront payment, specifying the instance type and Region."
      ],
      "answerIndex": 3,
      "explanation": "For a steady workload that will not change family or Region, the option with the largest discount is a **3-year Standard RI** (up to about 72%) · Compute Savings Plans and Convertible RIs are more flexible but offer lower discounts (up to about 66%), which is the price of flexibility the question does not need · A Capacity Reservation guarantees capacity in an AZ but **gives no discount** (it is billed at standard On-Demand rates), so it does not meet the discount requirement"
    },
    {
      "q": "A company has a mixed workload that includes EC2, ECS on Fargate, and Lambda, with fairly steady usage throughout the day. Next year, it plans to move some workloads to Graviton, change instance families, and move some workloads to a new Region. Executives want to reduce long-term costs by committing to an hourly spend amount, **without being tied to an instance family, Region, or compute type**. Which option should they choose?",
      "options": [
        "Compute Savings Plans with a commitment in US dollars per hour for a 1- or 3-year term.",
        "EC2 Instance Savings Plans that commit in US dollars per hour for a chosen family in a single Region.",
        "Convertible Reserved Instances that can be exchanged for a new family when moving to Graviton.",
        "Standard Reserved Instances of the current instance type, with the option to sell them on the Reserved Instance Marketplace."
      ],
      "answerIndex": 0,
      "explanation": "**Compute Savings Plans** apply to EC2 of any family, size, Region, or OS, plus Fargate and Lambda, which matches the plans to move to Graviton, change Regions, and run a mixed workload · EC2 Instance Savings Plans are tied to the chosen family and Region and do not cover Fargate or Lambda · Convertible RIs can change family, but they cover only EC2, require you to manage exchanges yourself, and do not cover Fargate or Lambda · Standard RIs are tied to type and Region and can be sold on the Marketplace, but that adds burden and risk, and they do not cover Fargate or Lambda"
    },
    {
      "q": "A data team at an insurance company runs a nightly log-processing job on EC2 that takes about 3 hours. The job writes checkpoints to S3 every 5 minutes and can retry if an instance is lost partway through. There is no strict SLA on completion time. The manager wants to **minimize compute costs** without changing the job's architecture. Which purchasing option should be used?",
      "options": [
        "A 1-year Compute Savings Plan committed to the same amount as the compute spend for the 3-hour window each night.",
        "Spot Instances across multiple instance types, handling the 2-minute interruption notice.",
        "1-year Standard Reserved Instances used only at night and left idle during the day.",
        "On-Demand Instances started in the early evening and terminated as soon as the job finishes."
      ],
      "answerIndex": 1,
      "explanation": "A job that tolerates interruption (checkpoints and retries) and has no fixed deadline suits **Spot Instances**, which can cost up to about 90% less than On-Demand and provide a 2-minute warning before reclamation · Savings Plans and RIs discount based on an hourly commitment; if you use only 3 hours a day, the rest of the commitment is wasted, and the price is still higher than Spot · On-Demand is flexible but full price, so it is not the lowest cost"
    },
    {
      "q": "A software company needs to move an application server that uses a license priced by the number of physical sockets and cores on the original machine to EC2. The compliance team needs evidence of the actual number of hardware cores on the machine running the license for audit (BYOL), and it must be able to determine which physical machine the instance is placed on. Which option should be chosen?",
      "options": [
        "Dedicated Instances, which run on hardware for a single account without sharing it with other accounts.",
        "On-Demand Capacity Reservations in an AZ, which guarantee capacity for the chosen instance type.",
        "Dedicated Hosts, which reserve an entire physical server and expose its hardware details.",
        "3-year Standard Reserved Instances with dedicated tenancy specified, in the same Region."
      ],
      "answerIndex": 2,
      "explanation": "A **Dedicated Host** provides a physical server reserved in full, shows the number of sockets and cores and the host ID, and gives control over instance placement, which makes it suitable for BYOL priced by socket or core · Dedicated Instances isolate hardware from other accounts but do not show socket/core visibility or provide placement control · Capacity Reservations guarantee capacity only, are unrelated to licensing, and do not expose the physical server · RIs are a financial discount and do not change the tenancy that would provide socket/core information"
    },
    {
      "q": "An e-commerce team is preparing a two-week flash sale campaign three weeks from now. They want to **guarantee capacity for the required EC2 instance type in a single AZ** so they do not encounter InsufficientInstanceCapacity errors during scale-out. The team does not want a 1- to 3-year commitment, and it is willing to pay On-Demand prices while the capacity is reserved. What should they choose?",
      "options": [
        "A 1-year Zonal Reserved Instance in the same AZ to reserve capacity for that instance type.",
        "A Spot Fleet spread across multiple instance types and multiple AZs to get capacity during scale-out.",
        "A 1-year Compute Savings Plan that covers usage during the campaign period.",
        "An On-Demand Capacity Reservation in that AZ, with an end date set to after the campaign."
      ],
      "answerIndex": 3,
      "explanation": "An **On-Demand Capacity Reservation** reserves capacity in a chosen AZ with no long-term commitment, can be created and canceled as needed (or given an end date), and is billed at On-Demand rates while it is held, which matches the requirement · A Zonal RI can also reserve capacity but requires a 1- or 3-year commitment, which conflicts with the requirement · Spot does not guarantee capacity and can be reclaimed at any time · Savings Plans are only a financial discount and **do not reserve capacity** in any AZ"
    },
    {
      "q": "A startup's engineering team stopped an m5.large EC2 instance that has a 500 GB gp3 EBS volume and an attached Elastic IP, and left them in place all month to save money. At the end of the month, they still see charges related to this instance. The team no longer needs the data and wants costs to be **as low as possible**. Which statement correctly explains the situation and the fix?",
      "options": [
        "Compute charges stop while the instance is stopped, but EBS volumes keep charging, so delete the volume and release the Elastic IP.",
        "Instance-hour charges continue while the instance is stopped and stop only when it is terminated, while EBS is not charged when the instance is stopped.",
        "A stopped instance is charged a minimum of 1 minute per hour of compute, so switch to Spot to eliminate this charge.",
        "EBS volumes stop charging when the instance is stopped, and the charges you still see are for automatic daily snapshots that AWS creates for you."
      ],
      "answerIndex": 0,
      "explanation": "When an instance is in the **stopped** state, compute (instance hours) is not charged, but **EBS volumes are still charged for their provisioned size**, and an Elastic IP that is not attached to a running instance is also charged for its IPv4 address. So delete the volume (after a snapshot if needed) and release the EIP if it is no longer needed · Saying that a stopped instance still incurs hourly compute charges is wrong · There is no 1-minute minimum per hour for a stopped instance, and Spot is unrelated · EBS does not stop charging when the instance is stopped, and AWS does not create snapshots automatically on its own"
    }
  ]
};

export default topic;
