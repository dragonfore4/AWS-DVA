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
          "text": "ก่อนเริ่มใช้งาน EC2 ควรตั้ง **AWS Budgets** เพื่อกันค่าใช้จ่ายบานปลาย โดย root user ต้องเปิดสิทธิ์ให้ IAM user เข้าดู Billing ก่อน (**IAM User and Role Access to Billing Information** ใน Account settings) แล้วตั้ง budget จาก Billing console"
        },
        {
          "type": "bulletList",
          "items": [
            "**Budget types**: Cost budget, Usage budget, Reservation (RI) utilization/coverage, Savings Plans utilization/coverage",
            "แจ้งเตือนได้ทั้ง **Actual** (ใช้จริงเกิน threshold) และ **Forecasted** (คาดการณ์ว่าจะเกิน) ส่งไป **email และ/หรือ SNS topic**",
            "**Budget Actions** — ทำงานอัตโนมัติเมื่อถึง threshold เช่น แนบ IAM policy ที่ deny การสร้าง resource ใหม่ หรือสั่ง stop EC2/RDS instances",
            "ข้อมูล budget อัปเดตได้ **วันละไม่เกิน 3 ครั้ง** (ห่างกันราว 8-12 ชม.) จึงมี delay ระหว่างการใช้งานกับการแจ้งเตือน"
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
          "text": "**EC2 (Elastic Compute Cloud)** คือบริการ **IaaS (Infrastructure as a Service)** ที่ให้เราเช่า virtual servers (เรียกว่า **instances**) บน cloud ของ AWS เป็นหนึ่งในบริการพื้นฐานที่สำคัญที่สุดในข้อสอบ DVA-C02 เพราะบริการอื่นๆ จำนวนมากต่อยอดมาจาก EC2"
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
          "body": "EC2 เป็นบริการระดับ **region** และ instance จริงๆ จะรันใน **Availability Zone (AZ)** ใดอันหนึ่งเสมอ resource หลายอย่างของ EC2 (เช่น ENI, EBS volume) ผูกกับ AZ",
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
            "**Stateful** — ถ้าอนุญาต inbound traffic แล้ว response ขาออกถูกอนุญาตอัตโนมัติ (ไม่ต้องเพิ่ม rule ตรงข้าม)",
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
          "text": "**SSH (Secure Shell)** คือ protocol ควบคุม **Linux/Mac instance ระยะไกลผ่าน TCP port 22** ส่วน Windows instance (ไม่ใช่ SSH) ใช้ **RDP port 3389** ตัว key pair ประกอบด้วย **public key** (AWS เก็บบน instance) และ **private key (.pem)** (อยู่กับคุณ)"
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
              "**Security Group ไม่เปิด port 22** จาก IP ของเรา (สาเหตุอันดับ 1), NACL บล็อก, route table ไม่มี route ไป IGW, instance ไม่มี public IPv4, firewall ของบริษัทบล็อก 22",
              "เพิ่ม inbound rule SSH (22) จาก IP ของเรา ตรวจ route/NACL; ถ้า IP เปลี่ยนบ่อยให้ใช้ช่วง CIDR ที่ถูกต้อง"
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
          "body": "**Timeout = network (SG/NACL/route)**, **Refused = application**, **Permission denied = key/username** — และถ้าทำ private key หาย บน **EBS-backed instance** กู้ได้โดย stop instance แล้ว detach root volume ไปแนบกับ instance ชั่วคราวเพื่อแก้ `authorized_keys` (instance-store root volume กู้ไม่ได้)"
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
            "เมื่อกด Connect (console แบบ browser-based หรือ CLI `aws ec2-instance-connect ssh`) API จะ **push public key ชั่วคราวไปยัง instance metadata ซึ่งอยู่ได้ 60 วินาที** แล้ว sshd อ่าน key นั้นเพื่อ authenticate (ใช้ `AuthorizedKeysCommand`)",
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
          "text": "แอป/CLI บน EC2 ที่ต้องเรียก AWS API (เช่น `aws iam list-users`) **ต้องไม่ใช้ `aws configure` ใส่ access key บน instance** แต่ให้ **attach IAM Role** แทน ผ่าน **Instance Profile** (container ที่ส่ง role ให้ EC2; Console สร้างให้อัตโนมัติ)"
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
          "desc": "Commit **1 หรือ 3 ปี** ส่วนลดสูงสุด ~72%. **Standard RI** ส่วนลดมากแต่ยืดหยุ่นน้อย. **Convertible RI** เปลี่ยน instance attributes ได้แต่ส่วนลดน้อยกว่า. เหมาะกับ workload steady ระยะยาว เช่น database"
        },
        {
          "type": "subCard",
          "title": "Savings Plans",
          "desc": "Commit เป็น **$/hour** เป็นเวลา 1 หรือ 3 ปี (สูงสุด ~66%). **Compute Savings Plans** ยืดหยุ่นสุด (เปลี่ยน family/region/OS/tenancy/Fargate/Lambda ได้). **EC2 Instance Savings Plans** ล็อก family แต่ยังเปลี่ยน size/OS/AZ ได้"
        },
        {
          "type": "subCard",
          "title": "Capacity Reservations",
          "desc": "**จองความจุ (capacity) ของ On-Demand** ใน **AZ ที่ระบุ** เพื่อรับประกันว่ามี instance ให้รันเมื่อต้องการ **ไม่มีข้อผูกมัดระยะเวลา และไม่ลดราคา** (คิดราคา On-Demand ทั้งที่ใช้หรือไม่ก็ตาม). **ลดราคาได้** ถ้าใช้ร่วมกับ Savings Plans หรือ Regional RI. ต่างจาก Zonal RI ที่ผูก 1–3 ปีและได้ส่วนลด"
        },
        {
          "type": "subCard",
          "title": "Spot Instances",
          "desc": "ราคาถูกที่สุด (ลดได้ถึง ~90%) แต่ AWS **reclaim ได้** เมื่อ Spot price เกินที่กำหนด มี **interruption notice ล่วงหน้า 2 นาที**. เหมาะกับงานทน interruption: batch, data analysis, CI/CD. ใช้ร่วมกับ **Spot Fleet** เพื่อรวม Spot + On-Demand ตาม strategy"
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
          "type": "bulletList",
          "items": [
            "**Billing**: คิดเป็น **ต่อวินาที** (ขั้นต่ำ **1 นาที** ต่อการ start) ตั้งแต่ instance เป็น `running` และ **หยุดคิดค่า instance เมื่อ stopped/terminated** (แต่ **EBS volume ยังคิดเงินอยู่**)",
            "**T-family (T3, T3a, T4g)** = **burstable**: มี baseline CPU และสะสม **CPU credits** ตอนใช้ต่ำ แล้วใช้ credits ตอน burst",
            "**Unlimited mode**: ใช้ CPU เกิน baseline ได้ต่อเนื่อง โดยจ่ายค่า **surplus credits** เพิ่ม (T3/T3a/T4g เริ่มต้นเป็น unlimited)  |  **Standard mode**: credits หมดแล้วจะถูกจำกัด CPU",
            "workload ที่ใช้ CPU สูงต่อเนื่อง ควรเปลี่ยนไป instance family ที่ไม่ burstable"
          ]
        }
      ],
      "no": "11"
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
      "explanation": "Connection timeout มักเกิดจาก Security Group หรือ firewall บล็อก traffic (packet หายไปเงียบๆ ไม่มีการตอบกลับ). ส่วน connection refused หมายถึงไปถึง host แล้วแต่ไม่มี service ฟังที่ port นั้น (แอปไม่ run). โจทย์ DVA-C02 ชอบแยกสองคำนี้"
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
      "explanation": "Connection refused = packet ไปถึง host ได้ (network/SG ผ่าน) แต่ไม่มี application ฟังที่ port นั้น หรือ service ปฏิเสธ — เป็นปัญหาระดับแอป. Connection timeout = ไม่มีการตอบกลับเลย มักเกิดจาก Security Group/NACL/firewall บล็อก หรือ routing ผิด — เป็นปัญหาระดับ network. นี่เป็นจุดที่ DVA-C02 ชอบถาม"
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
  "examQuestions": [
    {
      "q": "ทีม developer ทดลองใช้ EC2 ใน sandbox account และกลัวค่าใช้จ่ายบานปลาย ต้องการให้ระบบ **หยุด EC2 instances อัตโนมัติ** เมื่อค่าใช้จ่ายรายเดือนถึง 90% ของงบที่ตั้งไว้ โดยไม่ต้องเขียนโค้ดเอง ควรใช้อะไร?",
      "options": [
        "AWS Cost Explorer ตั้ง report รายวันและส่งผลไปยัง SNS topic ของทีม",
        "AWS Budgets ตั้ง cost budget พร้อม Budget Action ที่สั่ง stop EC2 instances",
        "CloudWatch billing alarm บน EstimatedCharges ที่ส่ง email แจ้งทีมเมื่อถึงเกณฑ์",
        "AWS Budgets แบบ usage budget ที่ส่งแค่ email แจ้งเตือนเมื่อถึง 90% ของงบ"
      ],
      "answerIndex": 1,
      "explanation": "**Budget Actions** ทำงานอัตโนมัติเมื่อถึง threshold เช่น แนบ IAM policy deny หรือ **สั่ง stop EC2/RDS** · Cost Explorer ใช้วิเคราะห์/ดูย้อนหลัง ไม่ได้สั่ง action · billing alarm บน `EstimatedCharges` แจ้งเตือนได้แต่ไม่ stop instance เองหากไม่เพิ่มบริการ · budget ที่ส่งแค่ email ไม่ได้หยุด instance"
    },
    {
      "q": "Finance ตั้ง AWS Budget แจ้งเตือนเมื่อค่าใช้จ่ายจริงเกิน $500 แต่พบว่าบางครั้ง alert มาช้ากว่าเวลาที่ใช้เกินจริงหลายชั่วโมง ทีมต้องการ **ได้รับคำเตือนก่อนที่จะใช้เกินจริง** โดยใช้ Budgets ตัวเดิม ควรทำอย่างไร?",
      "options": [
        "ตั้งให้ Budgets อัปเดตข้อมูลทุก 5 นาทีเพื่อลด delay ของ alert",
        "เปลี่ยน alert ไปส่งเข้า SNS topic แทน email เพื่อให้ได้แบบ real-time",
        "เพิ่ม alert แบบ Forecasted ที่แจ้งเมื่อคาดการณ์ว่าจะเกินงบ",
        "เปลี่ยนเป็น Reservation utilization budget ที่อัปเดตข้อมูลบ่อยกว่า"
      ],
      "answerIndex": 2,
      "explanation": "Budgets แจ้งได้ทั้ง **Actual** และ **Forecasted** — forecasted เตือนก่อนเกินจริง · ข้อมูล budget อัปเดต **วันละไม่เกิน 3 ครั้ง** ตั้งเป็นทุก 5 นาทีไม่ได้ · เปลี่ยนช่องทางเป็น SNS ไม่ลด delay ของข้อมูล · RI utilization budget ใช้วัดการใช้ RI ไม่ใช่ค่าใช้จ่ายรวม และไม่ได้อัปเดตเร็วกว่า"
    },
    {
      "q": "IAM user ของทีม FinOps มี policy ที่อนุญาต Billing และ Budgets ครบแล้ว แต่เปิดหน้า Billing console ยังเห็น access denied ทั้งที่ policy ถูกต้อง ต้องการให้ user นี้เข้าดูได้โดย **ยังไม่ใช้ root ในงานประจำวัน** ข้อใดคือสาเหตุและวิธีแก้?",
      "options": [
        "ต้องแนบ AdministratorAccess ให้ user เพราะ Billing ต้องใช้สิทธิ์ระดับ admin เท่านั้น ของ account นี้",
        "ต้องสลับ region ของ console ไปที่ us-east-1 เพราะ Billing ใช้งานได้เฉพาะ region นั้น",
        "ต้องเปิด MFA ให้ user ก่อน เพราะ Billing console บังคับ MFA สำหรับ IAM users ทุกคน",
        "root ต้องเปิด IAM User and Role Access to Billing Information ใน Account settings ครั้งเดียว"
      ],
      "answerIndex": 3,
      "explanation": "ก่อนที่ IAM user จะดู Billing ได้ **root user ต้องเปิด IAM User and Role Access to Billing Information** ใน Account settings ก่อน (ทำครั้งเดียว จากนั้นไม่ต้องใช้ root อีก) · AdministratorAccess ก็ยังเข้าไม่ได้ถ้ายังไม่เปิดและให้สิทธิ์เกิน · region ไม่ใช่สาเหตุ (us-east-1 เกี่ยวกับ metric EstimatedCharges) · MFA ไม่ใช่เงื่อนไขของ Billing"
    },
    {
      "q": "บริษัทรัน in-memory cache ขนาดใหญ่และ real-time analytics ที่ต้องใช้ RAM สูงมากเมื่อเทียบกับ CPU ปัจจุบันใช้ c5.4xlarge แต่ memory ไม่พอและเกิด swap บ่อย ทีมต้องการเปลี่ยนเป็น instance family ที่ **ตรงกับ workload ที่สุด** ควรเลือกแบบใด?",
      "options": [
        "Memory optimized family เช่น R5 ที่ให้ RAM ต่อ vCPU สูง",
        "Compute optimized ขนาดใหญ่ขึ้น เช่น c5.9xlarge เพื่อให้ได้ RAM เพิ่ม",
        "Storage optimized family เช่น I3 ที่มี local storage IOPS สูงไว้ทำ swap",
        "Burstable family เช่น T3 แบบ unlimited mode เพื่อให้ burst ได้ต่อเนื่อง"
      ],
      "answerIndex": 0,
      "explanation": "**R family** (Memory optimized) เหมาะกับ **in-memory databases และ real-time big data analytics** · C family เน้น CPU จะได้ RAM เพิ่มแต่จ่ายค่า CPU เกินจำเป็น · I family เหมาะกับ OLTP/data warehouse ที่ใช้ local storage ไม่ใช่การแก้ RAM ไม่พอด้วย swap · T family burst ได้แค่ CPU ไม่ได้เพิ่ม memory"
    },
    {
      "q": "ทีม media ต้องรัน batch transcoding วิดีโอที่ใช้ CPU 100% ตลอดหลายชั่วโมง ปัจจุบันใช้ t3.xlarge แล้วพบว่าค่าใช้จ่ายสูงกว่าที่คาดเพราะมีค่า surplus credits ทุกเดือน ต้องการ **ประสิทธิภาพสม่ำเสมอและค่าใช้จ่ายคาดเดาได้** ควรทำอย่างไร?",
      "options": [
        "เปลี่ยน t3.xlarge เป็น Standard mode เพื่อหยุดค่า surplus credits ทั้งหมด",
        "เปลี่ยนไปใช้ compute optimized family เช่น C5 ที่ไม่ใช่ burstable",
        "ใช้ t3.2xlarge ใน Unlimited mode เพื่อให้ baseline CPU สูงขึ้นพอใช้งาน",
        "เปลี่ยนเป็น memory optimized family เช่น R5 ที่มี credit สะสมมากกว่า"
      ],
      "answerIndex": 1,
      "explanation": "workload ที่ใช้ CPU สูง **ต่อเนื่อง** ควรย้ายไป family ที่ **ไม่ burstable** — **C family** เหมาะกับ media transcoding/batch · Standard mode หยุดค่า surplus แต่ **CPU ถูก throttle** เมื่อ credits หมด · T ใหญ่ขึ้นใน Unlimited ยังเสียค่า surplus · R family ไม่ใช้ระบบ CPU credits และเน้น RAM ไม่ใช่ CPU"
    },
    {
      "q": "ทีมใช้ EC2 User Data ติดตั้ง Apache ตอน launch และต่อมาแก้ script ให้ติดตั้ง package เพิ่ม จากนั้น stop/start instance เดิม แต่ package ใหม่ไม่ถูกติดตั้ง ต้องการให้ instance **ใหม่** ที่ launch ต่อจากนี้ได้ package ครบ ข้อใดอธิบายและแก้ได้ถูกต้อง?",
      "options": [
        "User Data รันทุกครั้งที่ boot แต่ต้องใส่ `sudo` นำหน้าคำสั่งเพราะไม่ได้รันด้วย root",
        "ต้อง reboot แทน stop/start เพราะ User Data รันเฉพาะตอน reboot ของ instance",
        "User Data รันเฉพาะ first boot จึงต้อง launch instance ใหม่ด้วย script ที่แก้แล้ว",
        "User Data จำกัด 16 KB จึงต้องแยก package ใหม่ไปไว้ใน Security Group description"
      ],
      "answerIndex": 2,
      "explanation": "User Data รัน **ครั้งเดียวตอน first boot** ด้วยสิทธิ์ **root** การ stop/start จึงไม่รัน script ใหม่ instance ที่ launch ใหม่จะได้ script ที่แก้แล้ว · ไม่ต้องใส่ sudo เพราะรันเป็น root อยู่แล้ว · reboot ก็ไม่รัน User Data ซ้ำ · 16 KB เป็นข้อจำกัดขนาดจริงแต่ไม่ใช่สาเหตุ และ SG description ไม่ใช่ที่เก็บ script"
    },
    {
      "q": "Developer เขียน bootstrap script สำหรับ EC2 ที่ติดตั้ง agent, ตั้งค่า config และ deploy แอปเริ่มต้น รวมแล้ว script มีขนาดประมาณ 60 KB ทำให้ใส่ใน User Data ไม่ได้ ต้องการให้ยัง **bootstrap อัตโนมัติตอน launch** ควรทำอย่างไร?",
      "options": [
        "บีบอัด script ด้วย base64 เพื่อให้ขนาดเล็กลงกว่า 16 KB ก่อนใส่ User Data",
        "แบ่ง script เป็น 4 ส่วนแล้วใส่ใน User Data ของ instance เดียวกันหลายช่อง",
        "ขอเพิ่ม quota ขนาด User Data เป็น 64 KB ผ่าน Service Quotas console",
        "ให้ User Data สั้น ๆ ดาวน์โหลด script จริงจาก S3 มารัน"
      ],
      "answerIndex": 3,
      "explanation": "User Data จำกัด **ไม่เกิน 16 KB** — ถ้า script ใหญ่ให้ User Data **ดาวน์โหลด script จริงจาก S3** มารัน · base64 เป็น encoding ทำให้ขนาดใหญ่ขึ้น ไม่ใช่บีบอัด · instance มี User Data ได้ชุดเดียว · ไม่มีการขอเพิ่ม quota นี้ตามที่ lesson ระบุ"
    },
    {
      "q": "Web server บน EC2 เปิด inbound HTTP (80) จาก 0.0.0.0/0 ใน Security Group และ outbound rules ถูก admin ลบออกทั้งหมด ผู้ใช้ยังโหลดหน้าเว็บได้ปกติ แต่แอปเรียก API ภายนอกไม่ได้ ข้อใดอธิบายพฤติกรรมนี้ได้ถูกต้อง?",
      "options": [
        "SG เป็น stateful response ของ inbound ออกได้เอง แต่ connection ที่ instance เริ่มเองต้องมี outbound rule",
        "SG เป็น stateless จึงต้องเพิ่ม outbound rule port 80 ไปยัง 0.0.0.0/0 เพื่อให้ response ออกได้",
        "SG มี deny rule แบบ implicit สำหรับ API ภายนอก ต้องเพิ่ม allow rule ที่มีลำดับต่ำกว่า ที่มีอยู่ใน SG",
        "SG ประเมิน rule ตาม rule number ทำให้ outbound ถูก block ก่อนจะถึง rule ที่ allow"
      ],
      "answerIndex": 0,
      "explanation": "Security Group เป็น **stateful** — อนุญาต inbound แล้ว response ขาออก **ถูกอนุญาตอัตโนมัติ** แต่ traffic ที่ instance เริ่มเองต้องมี outbound rule · stateless คือคุณสมบัติของ **NACL** · SG มีแค่ **allow rules** ไม่มีลำดับ priority · การเรียงตาม rule number เป็นของ NACL ส่วน SG รวมทุก rule"
    },
    {
      "q": "แอปมี tier เว็บและ tier database บน EC2 ทีมต้องการให้ database รับ connection port 3306 **เฉพาะจาก web instances** ซึ่ง scale เข้าออกและเปลี่ยน IP ตลอด โดย **ไม่ต้องคอยแก้ rule เมื่อ IP เปลี่ยน** ควรตั้ง inbound rule ของ database SG อย่างไร?",
      "options": [
        "อนุญาต port 3306 จาก CIDR ของ subnet ที่ web tier อยู่ทั้งช่วง",
        "อนุญาต port 3306 โดยระบุ source เป็น Security Group ของ web tier",
        "อนุญาต port 3306 จาก 0.0.0.0/0 แล้วใช้ NACL deny IP ที่ไม่ใช่ web tier",
        "เพิ่ม private IP ของ web instance ทุกตัวผ่าน script ที่รันตอน scale out"
      ],
      "answerIndex": 1,
      "explanation": "SG **reference Security Group อื่น** ได้ — อนุญาต traffic จาก instance ใดก็ตามที่มี SG นั้น ไม่ขึ้นกับ IP · CIDR ของ subnet กว้างเกิน ครอบ instance อื่นในช่วงเดียวกัน · 0.0.0.0/0 + NACL ซับซ้อนและ NACL ต้องจัดการด้วย IP เหมือนเดิม · script อัปเดต IP เพิ่ม operational overhead และพลาดได้"
    },
    {
      "q": "Developer เพิ่งเปลี่ยนแอปบน EC2 ไปฟังที่ port 8080 จาก laptop ลอง `curl http://<public-ip>:8080` แล้วได้ **Connection timed out** ทั้งที่ `curl localhost:8080` บน instance ทำงานปกติ ควรตรวจสิ่งใดก่อน?",
      "options": [
        "process ของแอปว่ายังทำงานและ listen อยู่ที่ port 8080 บน instance หรือไม่",
        "สิทธิ์ของไฟล์ private key ว่าตั้ง `chmod 0400` ไว้ถูกต้องหรือไม่",
        "inbound rule ของ Security Group ว่าเปิด TCP 8080 จาก IP ของ laptop หรือยัง",
        "outbound rule ของ SG ว่าอนุญาต response ขาออกที่ port 8080 หรือไม่ ของ instance"
      ],
      "answerIndex": 2,
      "explanation": "**Connection timeout** = ปัญหา **network** มักเป็น **Security Group** ไม่เปิด port · process ไม่ listen จะได้ **connection refused** และ localhost ทำงานอยู่แล้ว · chmod 0400 เกี่ยวกับ SSH key ไม่ใช่ HTTP · SG เป็น stateful response ออกได้เองโดยไม่ต้องมี outbound rule"
    },
    {
      "q": "Developer SSH เข้า EC2 ได้ปกติเมื่อวาน วันนี้ได้ข้อความ **Connection refused** ที่ port 22 โดยไม่มีใครแก้ Security Group หรือ NACL ต้องการแก้ปัญหาให้ตรงจุดที่สุด ควรตรวจสอบสิ่งใด?",
      "options": [
        "ตรวจ inbound rule ของ Security Group ว่ายังเปิด port 22 จาก IP ของเราหรือไม่",
        "ตรวจ route table ของ subnet ว่ายังมี route ไปยัง Internet Gateway อยู่หรือไม่",
        "ตรวจ username ที่ใช้ว่าตรงกับ default user ของ AMI นั้นหรือไม่",
        "ตรวจ sshd บน instance ว่ายังทำงานและ listen ที่ port 22 อยู่หรือไม่"
      ],
      "answerIndex": 3,
      "explanation": "**Connection refused** = เข้าถึง host ได้แล้ว แต่ **sshd ไม่ทำงาน/ไม่ listen** → ปัญหาระดับ **application** · SG, NACL และ route ที่ผิดจะทำให้ได้ **timeout** ไม่ใช่ refused · username ผิดจะได้ **Permission denied (publickey)** หลังเชื่อมต่อสำเร็จแล้ว"
    },
    {
      "q": "Developer launch Ubuntu instance แล้วรัน `ssh -i key.pem ec2-user@<ip>` ได้ข้อความ **Permission denied (publickey)** ไฟล์ key ตั้ง chmod 0400 แล้ว และเป็น key pair เดียวกับตอน launch ต้องการแก้ให้เข้าได้ **โดยไม่เปลี่ยน key pair** ควรทำอย่างไร?",
      "options": [
        "เปลี่ยน username เป็น `ubuntu` ซึ่งเป็น default user ของ Ubuntu AMI",
        "เพิ่ม inbound rule port 22 จาก 0.0.0.0/0 ใน Security Group ของ instance",
        "แปลงไฟล์ .pem เป็น .ppk ด้วย PuTTYgen แล้วใช้ไฟล์ใหม่กับคำสั่ง ssh",
        "ลบ entry ของ IP นี้ออกจากไฟล์ `known_hosts` บนเครื่องของ developer"
      ],
      "answerIndex": 0,
      "explanation": "**Permission denied (publickey)** = ปัญหา **key/username** — default user ของ Ubuntu คือ `ubuntu` (Amazon Linux คือ `ec2-user`) · SG ไม่เปิดจะได้ timeout และการเปิดจาก 0.0.0.0/0 ก็ไม่ปลอดภัย · .ppk ใช้กับ PuTTY ไม่ใช่ ssh · known_hosts ผิดจะได้ **Host key verification failed**"
    },
    {
      "q": "Developer บน macOS ดาวน์โหลด key pair แล้วรัน ssh ได้ข้อความ **UNPROTECTED PRIVATE KEY FILE! ... bad permissions** และ key ถูก ignore Security Group เปิด port 22 จาก IP ของเขาแล้ว ต้องการเข้า instance ด้วย key นี้ **ให้ได้เร็วที่สุด** ควรทำอย่างไร?",
      "options": [
        "สร้าง key pair ใหม่แล้วแนบกับ instance ที่กำลังรันผ่าน console ทันที",
        "รัน `chmod 0400` กับไฟล์ .pem แล้ว ssh ใหม่ด้วยคำสั่งเดิม",
        "แปลงไฟล์ .pem เป็น .ppk ด้วย PuTTYgen เพราะ macOS ใช้ .pem ไม่ได้",
        "เปลี่ยน username เป็น root เพราะสิทธิ์ของไฟล์ key ใช้ได้เฉพาะ root"
      ],
      "answerIndex": 1,
      "explanation": "ข้อความ **bad permissions** แปลว่า permission ของ .pem กว้างเกินไป แก้ด้วย **`chmod 0400 key.pem`** · key pair ใหม่แนบกับ instance ที่รันอยู่ผ่าน console แบบนั้นไม่ได้และไม่จำเป็น · .ppk ใช้กับ PuTTY บน Windows รุ่นเก่า ส่วน macOS ใช้ ssh กับ .pem ได้ · username ไม่เกี่ยวกับ permission ของไฟล์"
    },
    {
      "q": "Developer ทำไฟล์ private key (.pem) ของ Amazon Linux instance แบบ **EBS-backed** หาย และ instance ไม่ได้ติดตั้ง SSM Agent ต้องการกลับเข้าเครื่องได้ด้วย key ใหม่ **โดยรักษาข้อมูลบน root volume ไว้** ควรทำอย่างไร?",
      "options": [
        "ดาวน์โหลด private key เดิมอีกครั้งจากหน้า Key Pairs ใน EC2 console ซึ่งเป็นไฟล์ .pem ชุดเดิมที่สร้างไว้ตอน launch",
        "terminate instance แล้ว launch ใหม่จาก AMI เดิมพร้อม key pair ชุดใหม่",
        "stop instance, detach root volume ไปแนบ instance ชั่วคราวเพื่อแก้ authorized_keys แล้วแนบคืน",
        "แก้ User Data ให้ใส่ public key ใหม่แล้ว stop/start เพื่อให้ script รันซ้ำ"
      ],
      "answerIndex": 2,
      "explanation": "บน **EBS-backed instance** กู้ได้โดย **stop → detach root volume → แนบกับ instance ชั่วคราว → แก้ `authorized_keys` → แนบคืน** (instance-store root กู้ไม่ได้) · private key **ดาวน์โหลดได้ครั้งเดียว** AWS ไม่เก็บไว้ · terminate จะเสียข้อมูลบน root volume · User Data รันแค่ first boot การ stop/start ไม่รันซ้ำ"
    },
    {
      "q": "ทีมต้องการให้ developer เข้า Linux instance ผ่าน SSH โดย **ไม่ต้องแจกจ่ายหรือจัดการ SSH key ระยะยาว** ควบคุมสิทธิ์ด้วย IAM และให้ทุก connection request ถูกบันทึกใน CloudTrail Instance เป็น Amazon Linux 2023 ใน public subnet ควรใช้อะไร?",
      "options": [
        "EC2 Instance Connect โดยปิด port 22 ทั้งหมด เพราะ key ถูกส่งผ่าน instance metadata",
        "สร้าง key pair เดียวให้ทุกคนใช้ร่วมกัน แล้วเก็บไฟล์ .pem ไว้ใน S3 ที่เข้ารหัส",
        "ใส่ public key ของทุก developer ลงใน User Data ของ instance ตอน launch",
        "EC2 Instance Connect โดยให้สิทธิ์ ec2-instance-connect:SendSSHPublicKey และเปิด port 22"
      ],
      "answerIndex": 3,
      "explanation": "**EC2 Instance Connect** push public key ชั่วคราวที่อยู่ได้ **60 วินาที** ใช้ IAM (`ec2-instance-connect:SendSSHPublicKey`) คุมสิทธิ์และ log ลง CloudTrail แต่ **ยังต้องเปิด port 22** · ปิด 22 จะ timeout (คนละแบบกับ Session Manager) · key ร่วมกันคือการจัดการ key ระยะยาวและไม่ปลอดภัย · public key ใน User Data ยังเป็น key ถาวรและรันแค่ first boot"
    },
    {
      "q": "Developer ใช้ EC2 Instance Connect แบบ browser-based กับ instance ใน **private subnet ที่ไม่มี public IP และไม่มี Internet Gateway** แล้วเชื่อมต่อไม่ได้ ต้องการเข้าใช้ SSH **โดยไม่เพิ่ม public IP หรือ IGW** ควรทำอย่างไร?",
      "options": [
        "สร้าง EC2 Instance Connect Endpoint ใน VPC แล้วเชื่อมต่อผ่าน endpoint นั้น",
        "แนบ Elastic IP ให้ instance ชั่วคราวเฉพาะช่วงที่ต้องเชื่อมต่อด้วย Instance Connect",
        "เพิ่ม route ไปยัง Internet Gateway ใน route table ของ private subnet นั้น",
        "ติดตั้ง package ec2-instance-connect ใหม่บน instance แล้วลองเชื่อมต่ออีกครั้ง"
      ],
      "answerIndex": 0,
      "explanation": "**EC2 Instance Connect Endpoint** เชื่อมต่อผ่าน VPC endpoint ไปยัง instance ใน private subnet **โดยไม่ต้องมี IGW/public IP** · Elastic IP และ route ไป IGW ขัดกับเงื่อนไขโจทย์ และ Elastic IP ใน subnet ไม่มี IGW ก็ใช้ไม่ได้ · ติดตั้ง package ใหม่ไม่แก้ปัญหา network ที่เข้าไม่ถึง instance"
    },
    {
      "q": "ทีม security ห้ามเปิด inbound port ใด ๆ บน EC2 instances และไม่อนุญาตให้มี SSH key ทั้งยังต้องการคุมสิทธิ์ผ่าน IAM และเก็บ log ของ session ทีม developer ยังต้องเข้า shell ของ instance เพื่อ debug ได้ ควรใช้อะไร?",
      "options": [
        "EC2 Instance Connect ที่ push key ชั่วคราว 60 วินาทีผ่าน IAM",
        "SSM Session Manager ซึ่งไม่ต้องมี SSH key หรือ inbound port",
        "EC2 Instance Connect Endpoint ที่เชื่อมต่อผ่าน VPC endpoint",
        "SSH ผ่าน bastion host ที่เปิด port 22 เฉพาะ IP ของบริษัท"
      ],
      "answerIndex": 1,
      "explanation": "**Session Manager** ไม่ต้องมี SSH key และ **ไม่ต้องเปิด inbound port** คุมสิทธิ์ด้วย IAM และ log ลง CloudTrail/CloudWatch ได้ · EC2 Instance Connect **ยังต้องเปิด port 22** แม้ key จะชั่วคราว · Instance Connect Endpoint ยังเป็น SSH ที่ต้องอนุญาต port 22 · bastion ต้องเปิด 22 และจัดการ key"
    },
    {
      "q": "แอป Node.js บน EC2 ต้องอ่าน secret จาก DynamoDB table ปัจจุบัน access key ถูก bake อยู่ใน AMI และ rotate ยาก ทีมต้องการเปลี่ยนเป็นวิธีที่ปลอดภัย **โดยไม่ต้อง terminate instance ที่กำลังรันอยู่** ควรทำอย่างไร?",
      "options": [
        "สร้าง AMI ใหม่ที่มี access key ชุดใหม่ แล้ว launch instance ใหม่มาแทนตัวเดิม",
        "ย้าย access key ไปไว้ใน User Data แล้ว stop/start instance เพื่อโหลดค่าใหม่ ตอนเริ่ม session ใหม่",
        "สร้าง role ที่ trust ec2.amazonaws.com แล้วใช้ Modify IAM role แนบกับ instance ที่รันอยู่",
        "สร้าง role แล้วรัน `aws configure` บน instance ใส่ ARN ของ role แทน access key"
      ],
      "answerIndex": 2,
      "explanation": "ใช้ **IAM Role ผ่าน instance profile** — **Actions > Security > Modify IAM role** เปลี่ยน/แนบ role ได้ **ขณะ instance รัน** แล้ว SDK ดึง temporary credentials จาก IMDS ที่หมุนให้อัตโนมัติ · AMI ใหม่ยังเป็น access key และต้อง terminate ตัวเดิม · User Data ไม่ปลอดภัยและไม่รันซ้ำหลัง stop/start · `aws configure` ไม่ได้ใช้เพื่อผูก role กับ instance"
    },
    {
      "q": "บริษัทมี production database บน EC2 ที่ต้องรัน 24/7 คงที่ตลอดอย่างน้อย 3 ปี ใช้ instance type และ region เดิมแน่นอน ต้องการ **ส่วนลดสูงสุด** สำหรับ workload นี้ ควรเลือก purchasing option ใด?",
      "options": [
        "Compute Savings Plans แบบ 3 ปี",
        "Convertible Reserved Instance แบบ 3 ปี",
        "On-Demand Capacity Reservation",
        "Standard Reserved Instance แบบ 3 ปี"
      ],
      "answerIndex": 3,
      "explanation": "workload **steady 24/7 ระยะยาว** และไม่ต้องเปลี่ยน instance → **Standard RI** ให้ส่วนลดสูงสุด (~72%) · Compute Savings Plans ยืดหยุ่นกว่าแต่ส่วนลดสูงสุด ~66% · Convertible RI เปลี่ยน attributes ได้แต่ส่วนลดน้อยกว่า Standard · Capacity Reservation **ไม่ลดราคา** คิดราคา On-Demand"
    },
    {
      "q": "บริษัทใช้ทั้ง EC2, Fargate และ Lambda ปริมาณค่อนข้างคงที่ และมีแผนย้าย workload จาก instance family เดิมไป Graviton และย้ายบาง region ภายในปีหน้า ต้องการ **ลดค่าใช้จ่ายระยะยาวโดยคงความยืดหยุ่น** ควรเลือกอะไร?",
      "options": [
        "Compute Savings Plans แบบ commit $/hour 1 หรือ 3 ปี",
        "EC2 Instance Savings Plans ที่ล็อก family ของ instance",
        "Standard Reserved Instances ของ instance type ปัจจุบัน",
        "Spot Instances ร่วมกับ Spot Fleet สำหรับทุก workload"
      ],
      "answerIndex": 0,
      "explanation": "**Compute Savings Plans** ยืดหยุ่นที่สุด — เปลี่ยน family/region/OS/tenancy ได้ และครอบ **Fargate/Lambda** ด้วย · EC2 Instance Savings Plans **ล็อก family** · Standard RI ผูก instance attributes และไม่ครอบ Fargate/Lambda · Spot ถูกแต่ถูก reclaim ได้ ไม่เหมาะกับทุก workload"
    },
    {
      "q": "ทีม data ต้องรัน batch job ประมวลผล log ทุกคืน job ทำ checkpoint และ retry ได้เมื่อ instance หาย ไม่มีกำหนดเวลาเสร็จที่เคร่งครัด ต้องการ **ค่าใช้จ่ายต่ำที่สุด** ควรเลือก purchasing option ใด?",
      "options": [
        "Standard Reserved Instances แบบ 1 ปีสำหรับช่วงเวลากลางคืน",
        "Spot Instances ที่รองรับ interruption notice ล่วงหน้า 2 นาที",
        "On-Demand Instances คิดเงินรายวินาทีเฉพาะช่วงที่ job รัน",
        "Dedicated Instances เพื่อไม่ให้ถูกแชร์ hardware กับ account อื่น"
      ],
      "answerIndex": 1,
      "explanation": "งาน **batch ที่ทน interruption** และต้องการราคาต่ำสุด → **Spot** (ลดได้ถึง ~90%) โดย AWS ให้ **interruption notice 2 นาที** · RI ต้อง commit 1–3 ปีและคิดเงินตลอดแม้รันแค่กลางคืน · On-Demand ไม่ผูกมัดแต่แพงกว่า Spot มาก · Dedicated Instances แพงกว่าและไม่เกี่ยวกับโจทย์"
    },
    {
      "q": "บริษัทมี software license เดิมที่คิดราคาตาม **จำนวน physical socket/core** และ compliance ต้องการเห็นและควบคุมการวาง instance บน physical server ต้องการย้ายมา EC2 โดยใช้ license เดิม (BYOL) ควรเลือกอะไร?",
      "options": [
        "Dedicated Instances ที่รันบน hardware ไม่แชร์กับ account อื่น",
        "On-Demand Capacity Reservation ใน AZ ที่ต้องการ แต่ละตัวที่ใช้",
        "Dedicated Hosts ที่จองทั้ง physical server และมองเห็น sockets/cores",
        "Standard Reserved Instances แบบ 3 ปีใน region เดิม"
      ],
      "answerIndex": 2,
      "explanation": "**Dedicated Hosts** จองทั้ง physical server เห็น **sockets/cores** เหมาะกับ **BYOL** ที่คิดตาม physical และ compliance · Dedicated Instances ไม่แชร์ hardware แต่ **ไม่เห็น/ควบคุมระดับ host** · Capacity Reservation รับประกันความจุแต่ไม่ให้ข้อมูล socket · RI เป็นส่วนลดราคา ไม่ใช่การจอง hardware"
    },
    {
      "q": "ทีม e-commerce ต้องการ **รับประกันว่ามีความจุ EC2 ใน AZ หนึ่ง** สำหรับงาน flash sale 2 สัปดาห์ที่จะถึงนี้ ไม่ต้องการผูกมัด 1–3 ปี และเข้าใจว่าจะคิดราคา On-Demand ระหว่างที่จองไว้ ควรใช้อะไร?",
      "options": [
        "Zonal Reserved Instance แบบ 1 ปีใน AZ นั้นเพื่อจองความจุ",
        "Spot Instances พร้อม Spot Fleet กระจายหลาย instance type",
        "Compute Savings Plans แบบ 1 ปีที่ครอบคลุมความจุใน AZ นั้น",
        "On-Demand Capacity Reservation ใน AZ นั้นในช่วงเวลาที่ต้องการ"
      ],
      "answerIndex": 3,
      "explanation": "**Capacity Reservations** จองความจุ On-Demand ใน **AZ ที่ระบุ** **ไม่มีข้อผูกมัดระยะเวลา** และคิดราคา On-Demand ไม่ว่าจะใช้หรือไม่ · Zonal RI จองความจุได้แต่ต้องผูก **1–3 ปี** · Spot ไม่รับประกันความจุและถูก reclaim ได้ · Savings Plans ให้ส่วนลดแต่ไม่จองความจุ"
    },
    {
      "q": "ทีมทดลอง stop EC2 instance ที่มี EBS volume 500 GB ทิ้งไว้ทั้งเดือนเพื่อประหยัดค่าใช้จ่าย แต่ปลายเดือนยังพบค่าใช้จ่ายที่เกี่ยวกับ instance นี้ ต้องการเข้าใจว่าส่วนใดยังถูกคิดเงินและ **ลดค่าใช้จ่ายให้เหลือน้อยที่สุด** หากไม่ต้องใช้ข้อมูลอีกแล้ว ข้อใดถูกต้อง?",
      "options": [
        "ค่า instance หยุดเมื่อ stopped แต่ EBS ยังคิดเงิน ต้องลบ volume หากไม่ใช้ข้อมูลแล้ว",
        "ค่า instance ยังคิดตามชั่วโมงขณะ stopped จึงต้อง terminate เพื่อหยุดค่า compute",
        "stopped instance ยังคิดขั้นต่ำ 1 นาทีต่อชั่วโมง จึงต้องเปลี่ยนเป็น Spot เพื่อลดค่า",
        "EBS หยุดคิดเงินเมื่อ instance stopped ค่าที่เห็นมาจาก CPU credits ที่สะสมไว้"
      ],
      "answerIndex": 0,
      "explanation": "EC2 คิดเงิน **ต่อวินาที (ขั้นต่ำ 1 นาทีต่อการ start)** ขณะ `running` และ **หยุดคิดค่า instance เมื่อ stopped/terminated** แต่ **EBS volume ยังคิดเงินอยู่** · stopped ไม่คิดค่า compute · ขั้นต่ำ 1 นาทีเป็นต่อการ start ไม่ใช่ต่อชั่วโมงขณะ stopped · EBS ยังคิดเงิน และ CPU credits ไม่ใช่ค่าใช้จ่าย"
    }
  ]
};

export default topic;
