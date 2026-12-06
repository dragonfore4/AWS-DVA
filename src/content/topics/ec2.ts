import type { Topic } from "../types";

const topic: Topic = {
  "slug": "ec2",
  "no": "02",
  "title": "EC2 Fundamentals",
  "subtitle": "EC2 compute basics for developers",
  "category": "compute",
  "icon": "Cpu",
  "summary": "EC2 instance types, AMI, User Data, Security Groups, purchasing options, placement groups, ENI, IMDS v1/v2",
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
    },
    {
      "id": "placement-groups",
      "no": "12",
      "title": "Placement Groups",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Placement Groups** ควบคุมว่า AWS จะวาง EC2 instances ทางกายภาพอย่างไร มี 3 แบบ ออกสอบบ่อยมาก"
        },
        {
          "type": "subCard",
          "title": "Cluster",
          "desc": "วาง instances ใกล้กันใน **AZ เดียว** ให้ **low latency + high throughput** (10 Gbps+) เหมาะกับ **HPC, big data ที่ต้องเสร็จเร็ว**. ข้อเสีย: ถ้า rack ล่ม instances ล่มพร้อมกัน (high risk)"
        },
        {
          "type": "subCard",
          "title": "Spread",
          "desc": "กระจายแต่ละ instance บน **hardware (rack) ต่างกัน** ให้ HA สูงสุด จำกัด **max 7 instances ต่อ AZ ต่อ group** เหมาะกับ **critical applications** ที่ต้องแยก failure"
        },
        {
          "type": "subCard",
          "title": "Partition",
          "desc": "แบ่ง instances เป็น **partitions** (สูงสุด **7 partitions ต่อ AZ**) แต่ละ partition อยู่คนละ rack รองรับ instances จำนวนมาก เหมาะกับ **distributed/big data systems** เช่น HDFS, HBase, Cassandra, Kafka"
        },
        {
          "type": "comparison",
          "headers": [
            "แบบ",
            "เป้าหมาย",
            "ข้อจำกัด",
            "Use case"
          ],
          "rows": [
            [
              "Cluster",
              "Performance",
              "High failure risk",
              "HPC, low latency"
            ],
            [
              "Spread",
              "Max HA",
              "7 instances/AZ",
              "Critical apps"
            ],
            [
              "Partition",
              "Scale + isolation",
              "7 partitions/AZ",
              "HDFS, Kafka, Cassandra"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "**Spread จำกัดแค่ 7 instances ต่อ AZ** — ถ้าโจทย์ต้องการ instances จำนวนมาก (เช่น 100+) พร้อม fault isolation คำตอบคือ **Partition** ไม่ใช่ Spread!",
          "title": "กับดักข้อสอบ"
        }
      ]
    },
    {
      "id": "eip-eni",
      "no": "13",
      "title": "Elastic IP & ENI",
      "blocks": [
        {
          "type": "heading",
          "text": "Elastic IP (EIP)"
        },
        {
          "type": "paragraph",
          "text": "Public IP default ของ EC2 จะ **เปลี่ยนทุกครั้งที่ stop/start**. **Elastic IP** เป็น **static public IPv4** ที่คุณเป็นเจ้าของ map ไป instance ได้คงที่ และ remap ไป instance อื่นได้เร็วเมื่อ failover"
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "AWS แนะนำให้**หลีกเลี่ยงการพึ่ง Elastic IP มากเกินไป** ควรใช้ **DNS name (Route 53)** หรือวาง instance หลัง **Load Balancer** แทนเพื่อความยืดหยุ่น. EIP ที่ไม่ได้ associate กับ running instance อาจมีค่าใช้จ่าย",
          "title": "หมายเหตุ"
        },
        {
          "type": "heading",
          "text": "ENI (Elastic Network Interface)"
        },
        {
          "type": "paragraph",
          "text": "**ENI** คือ virtual network card ที่ instance ใช้สื่อสาร แต่ละ ENI มี primary private IP, secondary private IPs, Elastic IP, MAC address, และ Security Group ของตัวเองได้"
        },
        {
          "type": "bulletList",
          "items": [
            "**ผูกกับ AZ เดียว** — detach/attach ไป instance อื่นใน AZ เดียวกันได้ (ใช้ทำ failover)",
            "**ไม่สามารถย้ายข้าม AZ ได้**",
            "ใช้แยก management traffic ออกจาก application traffic",
            "สร้างแยกอิสระจาก instance แล้วค่อย attach ได้"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "**ENI ผูกกับ AZ เดียว ย้ายข้าม AZ ไม่ได้** ถ้าโจทย์ถามเรื่อง failover ข้าม AZ ด้วย ENI — ทำไม่ได้! ทำได้แค่ภายใน AZ เดียวกัน",
          "title": "กับดักข้อสอบ"
        }
      ]
    },
    {
      "id": "imds",
      "no": "14",
      "title": "Instance Metadata Service (IMDS)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**IMDS (Instance Metadata Service)** ให้ instance ดึงข้อมูลของตัวเองได้ที่ link-local address **169.254.169.254** เช่น instance-id, private IP, IAM role credentials, user data โดย**ไม่ต้องใช้ IAM permission**"
        },
        {
          "type": "bulletList",
          "items": [
            "**/latest/meta-data/** — ดึง metadata เช่น hostname, instance-id, AZ",
            "**/latest/meta-data/iam/security-credentials/<role>** — ดึง temporary credentials ของ IAM role",
            "**/latest/user-data/** — ดึง user data ที่ใส่ตอน launch",
            "**ดึง metadata ได้ แต่ดึง user-data จาก meta-data path ไม่ได้** (คนละ path)"
          ]
        },
        {
          "type": "heading",
          "text": "IMDSv1 vs IMDSv2"
        },
        {
          "type": "comparison",
          "headers": [
            "ลักษณะ",
            "IMDSv1",
            "IMDSv2"
          ],
          "rows": [
            [
              "วิธีเรียก",
              "GET ตรงๆ",
              "ต้องขอ token ก่อน (PUT) แล้วแนบ token ใน GET"
            ],
            [
              "ความปลอดภัย",
              "เสี่ยง SSRF",
              "ป้องกัน SSRF (token-based, session-oriented)"
            ],
            [
              "Protocol",
              "HTTP",
              "HTTP (เหมือนกัน)"
            ]
          ]
        },
        {
          "type": "code",
          "text": "# IMDSv2: ขอ token ก่อน (มีอายุ TTL)\nTOKEN=$(curl -X PUT \"http://169.254.169.254/latest/api/token\" \\\n  -H \"X-aws-ec2-metadata-token-ttl-seconds: 21600\")\n\n# แล้วแนบ token ใน request ถัดไป\ncurl -H \"X-aws-ec2-metadata-token: $TOKEN\" \\\n  http://169.254.169.254/latest/meta-data/iam/security-credentials/",
          "lang": "bash"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "บังคับใช้ IMDSv2 อย่างเดียวด้วย metadata option **HttpTokens=required** เพื่อกัน SSRF. ตั้ง **HttpPutResponseHopLimit=1** เพื่อกัน container/pod ดึง credentials ของ host. โจทย์ security มักโยงไปที่ IMDSv2",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "IMDS **ไม่ใช้ HTTPS** และไม่ใช้ port พิเศษ — มันคือ HTTP ที่ **169.254.169.254** เสมอ. อย่าสับสนว่า v2 เปลี่ยนเป็น HTTPS — v2 แค่เพิ่ม **token** เท่านั้น",
          "title": "กับดักข้อสอบ"
        }
      ]
    },
    {
      "id": "ami",
      "no": "15",
      "title": "AMI (สรุป — รายละเอียดดูบท EC2 Data Management)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AMI** คือ template ที่กำหนด OS, software, configuration ที่จะใช้ launch instance ออกมา การใช้ **custom AMI** ที่ติดตั้ง software ไว้ล่วงหน้า (**pre-baking**) ช่วยให้ boot เร็วขึ้นและลดการรัน User Data ทุกครั้ง"
        },
        {
          "type": "bulletList",
          "items": [
            "**Public AMI** — AWS จัดเตรียมไว้ เช่น Amazon Linux 2",
            "**Custom AMI** — คุณสร้างและ maintain เอง",
            "**AWS Marketplace AMI** — ซื้อจาก vendor (อาจมี software license รวมมา)"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "**AMI เป็น region-specific** ถ้าจะใช้ใน region อื่นต้อง **copy AMI ข้าม region** ก่อน หลายคนเข้าใจผิดว่า AMI ใช้ได้ทุก region เลย — ผิด!",
          "title": "กับดักข้อสอบ"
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
      "q": "แอปต้องการ HPC ที่ network latency ต่ำมากระหว่าง instances และ high throughput ควรใช้ Placement Group แบบใด?",
      "options": [
        "Spread",
        "Cluster",
        "Partition",
        "Single-AZ Auto Scaling"
      ],
      "answerIndex": 1,
      "explanation": "Cluster placement group วาง instances ไว้ใกล้กันใน AZ เดียว ให้ low latency และ high network throughput (10 Gbps+) เหมาะกับ HPC. ข้อเสียคือถ้า rack ล่ม instances ทั้งหมดล่มพร้อมกัน. Spread กระจายให้ HA สูงสุด. Partition เหมาะกับ distributed systems ขนาดใหญ่ เช่น HDFS, Kafka"
    },
    {
      "q": "ต้องการแยก instances ออกจากกันให้มี hardware ต่างกันเพื่อลดความเสี่ยง failure พร้อมกัน (critical apps ที่ต้องการ HA สูงสุด) ใช้ Placement Group ใด?",
      "options": [
        "Cluster",
        "Partition",
        "Spread",
        "Dedicated"
      ],
      "answerIndex": 2,
      "explanation": "Spread placement group วางแต่ละ instance บน hardware (rack) ต่างกัน จำกัด max 7 instances ต่อ AZ ต่อ group เหมาะกับ critical applications ที่ต้องการแยก failure domain. Cluster ตรงกันข้าม (รวมกันเพื่อ performance). Partition รองรับ instance จำนวนมากกว่าโดยแบ่งเป็น partitions"
    },
    {
      "q": "คุณต้องการ IP ที่คงที่ (static public IPv4) สำหรับ EC2 instance ที่อาจถูก stop/start บ่อย ควรใช้อะไร?",
      "options": [
        "Public IP ที่ instance ได้รับ default",
        "Elastic IP",
        "Private IP",
        "IMDS endpoint"
      ],
      "answerIndex": 1,
      "explanation": "Public IP default ของ EC2 จะเปลี่ยนทุกครั้งที่ stop/start instance. Elastic IP เป็น static public IPv4 ที่คุณเป็นเจ้าของและ map ไปยัง instance ได้คงที่. AWS แนะนำให้หลีกเลี่ยงการใช้ EIP จำนวนมาก (ควรใช้ DNS name หรือ Load Balancer แทนถ้าเป็นไปได้)"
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
      "q": "ข้อใดอธิบายความแตกต่างหลักระหว่าง IMDSv1 และ IMDSv2 ได้ถูกต้อง?",
      "options": [
        "IMDSv2 ต้องดึง session token ก่อน (PUT request) แล้วใช้ token ใน request ถัดไป",
        "IMDSv2 ใช้ HTTPS ส่วน v1 ใช้ HTTP",
        "IMDSv1 เร็วกว่าเพราะ cache credentials",
        "IMDSv2 ไม่รองรับ IAM role"
      ],
      "answerIndex": 0,
      "explanation": "IMDSv2 เป็น token-based: ต้องเรียก PUT เพื่อขอ session token ก่อน แล้วแนบ token (header X-aws-ec2-metadata-token) ใน GET ถัดไป ช่วยป้องกัน SSRF attacks. IMDSv1 เป็น request/response ตรงๆ ไม่ปลอดภัยเท่า. ทั้งสองใช้ HTTP ที่ 169.254.169.254 (ไม่ใช่ HTTPS)"
    },
    {
      "q": "ENI (Elastic Network Interface) มีคุณสมบัติข้อใดถูกต้อง?",
      "options": [
        "ENI สามารถย้ายข้าม Availability Zone ได้อย่างอิสระ",
        "ENI หนึ่งตัวรองรับได้เพียง private IP เดียวเท่านั้น",
        "ENI ไม่สามารถมี Security Group แยกของตัวเอง",
        "ENI ผูกกับ AZ เดียว และย้าย attach ไปยัง instance อื่นใน AZ เดียวกันได้"
      ],
      "answerIndex": 3,
      "explanation": "ENI ผูกกับ AZ ที่สร้างมัน สามารถ detach แล้ว attach ไปยัง instance อื่นใน AZ เดียวกันได้ (ใช้ทำ failover). ENI หนึ่งตัวมี primary private IP ได้ 1 และ secondary private IPs หลายตัว, มี Elastic IP, MAC address, และ Security Group ของตัวเองได้"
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
      "q": "ระบบ distributed เช่น HDFS หรือ Kafka ที่ต้องการรองรับ instances จำนวนมาก (100+) และให้ rack-level fault isolation ควรใช้ Placement Group ใด?",
      "options": [
        "Cluster",
        "Partition",
        "Spread",
        "Dedicated"
      ],
      "answerIndex": 1,
      "explanation": "Partition placement group แบ่ง instances เป็น partitions (สูงสุด 7 partitions ต่อ AZ) แต่ละ partition อยู่บน rack แยกกัน รองรับ instances จำนวนมาก เหมาะกับ distributed/big data systems (HDFS, HBase, Cassandra, Kafka). Spread จำกัดแค่ 7 instances ต่อ AZ จึงไม่พอสำหรับ workload ขนาดใหญ่"
    },
    {
      "q": "คุณต้องการบังคับให้ทุก instance ใหม่ใช้เฉพาะ IMDSv2 เพื่อความปลอดภัยจาก SSRF ควรตั้งค่าใด?",
      "options": [
        "ตั้ง HttpTokens=required ใน instance metadata options",
        "ลบ IAM role ออกจาก instance",
        "เปิด Security Group port 80",
        "เปลี่ยน key pair"
      ],
      "answerIndex": 0,
      "explanation": "การตั้ง metadata option HttpTokens=required จะบังคับใช้ IMDSv2 เท่านั้น (ปิด v1) ป้องกัน SSRF ที่อาศัย v1 ดึง credentials. การลบ IAM role จะทำให้แอปเรียก AWS API ไม่ได้ ไม่ใช่ทางแก้ที่ถูก. นอกจากนี้ตั้ง HttpPutResponseHopLimit ได้เพื่อจำกัด container เข้าถึง metadata"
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
      "q": "คุณต้องการ attach network interface ตัวที่สองให้ EC2 instance เพื่อแยก management traffic ออกจาก application traffic ควรใช้อะไร?",
      "options": [
        "Elastic IP เพิ่ม",
        "IMDSv2 token",
        "Secondary ENI (Elastic Network Interface)",
        "Placement Group"
      ],
      "answerIndex": 2,
      "explanation": "การ attach ENI ตัวที่สองให้ instance ทำให้มีหลาย network interface แต่ละตัวมี IP/Security Group ของตัวเอง ใช้แยก traffic (เช่น management vs production) หรือทำ low-budget HA/failover ได้. Elastic IP เป็นแค่ static public IP ไม่ได้เพิ่ม interface. Placement Group คุมการวาง instance ทางกายภาพ"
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
  ]
};

export default topic;
