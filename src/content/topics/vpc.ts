import type { Topic } from "../types";

const topic: Topic = {
  "slug": "vpc",
  "no": "07",
  "title": "VPC Fundamentals",
  "subtitle": "เครือข่ายพื้นฐานบน AWS สำหรับ DVA-C02 ตามคอร์ส Stephane Maarek",
  "category": "networking",
  "icon": "Network",
  "summary": "สรุปครบทุกองค์ประกอบของ VPC สำหรับ developer ตั้งแต่ CIDR, Subnet, IGW, NAT Gateway/Instance, Route Table, การเปรียบเทียบ NACL vs Security Group, VPC Flow Logs, VPC Peering, VPC Endpoints (Gateway/Interface), การเชื่อม on-premises ด้วย Site-to-Site VPN และ Direct Connect รวมถึง Three-Tier Architecture และ cheat sheet พร้อมกับดักข้อสอบและ quiz แนวสอบจริง",
  "readMin": 22,
  "sections": [
    {
      "id": "vpc-and-cidr",
      "no": "01",
      "title": "Amazon VPC และ CIDR Range",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon VPC (Virtual Private Cloud)** คือ **virtual network** ส่วนตัวของคุณบน AWS ที่ทำงานอยู่ภายใน **Region เดียว** เปรียบเสมือน data center เสมือนที่คุณควบคุมเองได้เต็มที่ ทั้งการแบ่ง subnet, การกำหนด routing และการควบคุม security คุณ launch resources เช่น **EC2 instances** ลงไปภายใน VPC"
        },
        {
          "type": "paragraph",
          "text": "เมื่อสร้าง VPC คุณต้องกำหนด **CIDR range** (Classless Inter-Domain Routing) ซึ่งเป็นช่วงของ private IP addresses ที่ VPC จะใช้ เช่น `10.0.0.0/16`"
        },
        {
          "type": "bulletList",
          "items": [
            "VPC CIDR block ขนาดได้ตั้งแต่ **/16** (ใหญ่สุด = 65,536 IPs) ถึง **/28** (เล็กสุด = 16 IPs)",
            "ควรใช้ช่วง **private IP** ตาม RFC 1918: `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`",
            "VPC ผูกกับ **Region** เดียว — ครอบหลาย Region ไม่ได้",
            "CIDR ของ VPC **ห้ามทับซ้อน (overlap)** กับ network อื่นที่จะเชื่อมต่อ เช่น VPC ที่ peering หรือ on-premises"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "AWS ทุก account มี **default VPC** ในแต่ละ Region พร้อม subnet ในแต่ละ AZ และ internet connectivity ตั้งแต่ต้น ทำให้ instance ที่ launch ได้ public IP โดยไม่ต้อง config เพิ่ม"
        }
      ]
    },
    {
      "id": "subnets",
      "no": "02",
      "title": "Subnets: Public vs Private",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Subnet** คือการแบ่ง CIDR ของ VPC ออกเป็นช่วงย่อยๆ จุดสำคัญที่ต้องจำคือ **แต่ละ subnet ผูกกับ Availability Zone (AZ) เดียวเท่านั้น** ไม่สามารถข้าม AZ ได้ การกระจาย subnet หลาย AZ จึงเป็นพื้นฐานของ high availability"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "กับดักข้อสอบ: AWS **reserve 5 IP addresses** ในทุก subnet (ไม่ใช่ 2) ได้แก่ network address, VPC router, DNS, reserved สำหรับอนาคต และ broadcast ดังนั้น subnet `/24` (256 IPs) ใช้งานจริงได้แค่ **251** IPs"
        },
        {
          "type": "subCard",
          "title": "Public Subnet",
          "desc": "Subnet ที่มี route ไปยัง **Internet Gateway (IGW)** ใน route table จึงเข้าถึง internet ได้และถูกเข้าถึงจาก internet โดยตรง มักใช้วาง **Load Balancer**, **NAT Gateway** และ bastion host"
        },
        {
          "type": "subCard",
          "title": "Private Subnet",
          "desc": "Subnet ที่**ไม่มี** route ตรงไปยัง IGW จึงเข้าถึงจาก internet ภายนอกไม่ได้ ใช้วาง application servers และ databases หากต้องออก internet (เช่นดึง update) ต้องผ่าน **NAT Gateway** ที่อยู่ใน public subnet"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "Tip ข้อสอบ: สิ่งที่ทำให้ subnet เป็น public หรือ private คือ **route table** ที่ associate กับมัน ไม่ใช่ชื่อหรือขนาด CIDR — ถ้าโจทย์ถามว่าทำไม instance เข้า internet ไม่ได้ ให้ดู route table ก่อน"
        }
      ]
    },
    {
      "id": "igw-nat",
      "no": "03",
      "title": "Internet Gateway, NAT Gateway และ NAT Instance",
      "blocks": [
        {
          "type": "paragraph",
          "text": "องค์ประกอบเหล่านี้ควบคุมการเข้าออก internet ของ resources ใน VPC"
        },
        {
          "type": "heading",
          "text": "Internet Gateway (IGW)"
        },
        {
          "type": "bulletList",
          "items": [
            "เป็น component ที่ทำให้ resources ใน VPC **เชื่อมต่อ internet** ได้",
            "แนบกับ VPC (หนึ่ง IGW ต่อหนึ่ง VPC) และ **horizontally scaled, redundant, highly available** โดย AWS",
            "ทำหน้าที่ทั้ง routing และ **NAT** ให้ instance ที่มี public IP",
            "ใช้คู่กับ route table ของ public subnet (route `0.0.0.0/0` -> IGW)"
          ]
        },
        {
          "type": "heading",
          "text": "NAT Gateway vs NAT Instance"
        },
        {
          "type": "paragraph",
          "text": "ทั้งคู่ให้ instance ใน **private subnet ออก internet ได้ทางเดียว (outbound)** เพื่อดาวน์โหลด patches/updates โดย internet จะ initiate connection เข้ามาไม่ได้ ต้องวางใน **public subnet**"
        },
        {
          "type": "comparison",
          "headers": [
            "คุณสมบัติ",
            "NAT Gateway",
            "NAT Instance"
          ],
          "rows": [
            [
              "ประเภท",
              "Managed โดย AWS",
              "EC2 instance ที่ manage เอง"
            ],
            [
              "High Availability",
              "Redundant ภายใน AZ เดียว (ต้องสร้างหลายตัวข้าม AZ)",
              "ต้อง setup HA เอง"
            ],
            [
              "Bandwidth",
              "Scale อัตโนมัติถึง 100 Gbps",
              "ขึ้นกับ instance type"
            ],
            [
              "Security Group",
              "ใช้ไม่ได้",
              "ใช้ได้"
            ],
            [
              "Bastion host",
              "ทำไม่ได้",
              "ทำได้"
            ],
            [
              "Maintenance",
              "ไม่ต้อง",
              "ต้อง patch เอง"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "กับดัก: **NAT Gateway แต่ละตัวอยู่ใน AZ เดียว** หากต้องการ HA ต้องสร้าง NAT Gateway ในแต่ละ AZ และให้ private subnet ใน AZ นั้น route ไป NAT Gateway ของ AZ ตัวเอง — ถ้า NAT ของ AZ หนึ่งล่ม subnet AZ นั้นจะเสีย internet"
        }
      ]
    },
    {
      "id": "nacl-vs-sg",
      "no": "04",
      "title": "NACL vs Security Groups",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ทั้งสองเป็น firewall แต่ทำงานคนละระดับและคนละพฤติกรรม เป็นหัวข้อที่ออกสอบบ่อยมาก"
        },
        {
          "type": "comparison",
          "headers": [
            "คุณสมบัติ",
            "Security Group",
            "Network ACL (NACL)"
          ],
          "rows": [
            [
              "ระดับที่ทำงาน",
              "**ENI / instance**",
              "**Subnet**"
            ],
            [
              "State",
              "**Stateful** (return traffic auto-allow)",
              "**Stateless** (ต้องกำหนด inbound+outbound แยก)"
            ],
            [
              "Rule type",
              "**Allow เท่านั้น**",
              "**Allow และ Deny**"
            ],
            [
              "การประเมิน rule",
              "ประเมินทุก rule รวมกัน",
              "ตาม **rule number** น้อย->มาก หยุดที่ rule แรกที่ match"
            ],
            [
              "จำนวนต่อ resource",
              "หนึ่ง instance มีได้หลาย SG",
              "หนึ่ง subnet มีได้ NACL เดียว"
            ],
            [
              "Default",
              "Deny inbound, Allow outbound",
              "Default NACL = allow ทั้งหมด; custom NACL = deny ทั้งหมด"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "Tip จำง่าย: **SG = stateful, allow-only, ระดับ instance** ส่วน **NACL = stateless, allow+deny, ระดับ subnet, มี rule number** ใช้ NACL เมื่อต้อง **block IP เฉพาะ** (เพราะ SG block ไม่ได้ มีแต่ allow)"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "กับดัก NACL stateless: เนื่องจาก return traffic ไม่ถูก allow อัตโนมัติ ต้องเปิด **ephemeral ports (1024-65535)** ใน outbound rule สำหรับ response กลับ มิฉะนั้น connection จะใช้งานไม่ได้แม้ inbound เปิดแล้ว"
        },
        {
          "type": "paragraph",
          "text": "ลำดับการประเมิน: incoming traffic ผ่าน **NACL ของ subnet ก่อน** แล้วจึงถึง **Security Group ของ instance**"
        }
      ]
    },
    {
      "id": "flow-logs",
      "no": "05",
      "title": "VPC Flow Logs",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**VPC Flow Logs** จับ **metadata ของ IP traffic** (ไม่ใช่ payload เนื้อหาจริง) ที่เข้า-ออก network interfaces ใช้สำหรับ monitoring, troubleshooting connectivity และ security analysis"
        },
        {
          "type": "bulletList",
          "items": [
            "สร้างได้ที่ระดับ **VPC, Subnet หรือ ENI**",
            "เก็บข้อมูล: source/destination IP, source/destination port, protocol, จำนวน packets/bytes และ **action (ACCEPT / REJECT)**",
            "ส่ง log ไปยัง **Amazon S3, CloudWatch Logs หรือ Amazon Data Firehose**",
            "จับ traffic ของ AWS managed services ได้ด้วย เช่น ELB, RDS, ElastiCache, NAT Gateway"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "Tip ข้อสอบ: ถ้าโจทย์ถามว่า traffic ถูก block ที่ไหน ให้ดู field **ACCEPT/REJECT** ใน Flow Logs ถ้าเห็น REJECT ให้ตรวจ Security Group และ NACL — Flow Logs ช่วยระบุว่าปัญหาอยู่ที่ network layer ไม่ใช่ application"
        }
      ]
    },
    {
      "id": "vpc-peering",
      "no": "06",
      "title": "VPC Peering",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**VPC Peering** เชื่อมต่อ VPC สองตัวเข้าด้วยกันผ่าน AWS network ให้สื่อสารกันได้เหมือนอยู่ใน network เดียว (ใช้ private IP) สามารถ peer ข้าม Region และข้าม Account ได้"
        },
        {
          "type": "bulletList",
          "items": [
            "**CIDR ห้ามทับซ้อน (must not overlap)** มิฉะนั้น routing จะกำกวม",
            "**Non-transitive**: ถ้า A peer B และ B peer C, A กับ C สื่อสารกันไม่ได้ ต้องสร้าง peering A-C โดยตรง",
            "ต้อง **update route tables** ทั้งสองฝั่งเพื่อให้รู้เส้นทางไปยัง CIDR ของอีกฝั่ง",
            "สามารถอ้างอิง **Security Group ของ peer VPC** ได้ (ใน Region เดียวกัน)"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "กับดักที่ออกบ่อย: VPC Peering เป็น **non-transitive** — ห้ามเข้าใจผิดว่าเชื่อมต่อทอดกันได้ ถ้ามีหลาย VPC ต้องเชื่อมกันแบบ full mesh หรือพิจารณาใช้ **Transit Gateway** แทน"
        }
      ]
    },
    {
      "id": "vpc-endpoints",
      "no": "07",
      "title": "VPC Endpoints (Gateway vs Interface/PrivateLink)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**VPC Endpoints** ให้ resources ใน VPC เข้าถึง **AWS services โดยไม่ต้องออก internet** (ไม่ผ่าน IGW/NAT) traffic อยู่ภายใน AWS network ทั้งหมด เพิ่มความปลอดภัยและลด latency"
        },
        {
          "type": "subCard",
          "title": "Gateway Endpoint",
          "desc": "สำหรับ S3 และ DynamoDB เท่านั้น"
        },
        {
          "type": "subCard",
          "title": "Interface Endpoint (AWS PrivateLink)",
          "desc": "สำหรับ service อื่นๆ ส่วนใหญ่"
        },
        {
          "type": "comparison",
          "headers": [
            "คุณสมบัติ",
            "Gateway Endpoint",
            "Interface Endpoint"
          ],
          "rows": [
            [
              "Services",
              "S3, DynamoDB",
              "ส่วนใหญ่ (รวม S3)"
            ],
            [
              "กลไก",
              "Route table entry",
              "ENI + private IP"
            ],
            [
              "ค่าใช้จ่าย",
              "**ฟรี**",
              "มีค่าใช้จ่าย (ชั่วโมง + GB)"
            ],
            [
              "Security Group",
              "ไม่ใช้",
              "ใช้"
            ],
            [
              "เข้าถึงจาก on-premises",
              "ไม่ได้",
              "ได้ (ผ่าน DX/VPN)"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "Tip ตัดสินใจในข้อสอบ: ถ้าเป็น **S3 หรือ DynamoDB** และเน้น **ประหยัด/ฟรี** -> เลือก **Gateway Endpoint** ถ้าเป็น service อื่น หรือต้องเข้าถึงจาก **on-premises** -> เลือก **Interface Endpoint (PrivateLink)**"
        }
      ]
    },
    {
      "id": "hybrid-connectivity",
      "no": "08",
      "title": "เชื่อม On-Premises: Site-to-Site VPN และ Direct Connect",
      "blocks": [
        {
          "type": "paragraph",
          "text": "สองวิธีหลักในการเชื่อม on-premises data center กับ AWS VPC"
        },
        {
          "type": "comparison",
          "headers": [
            "คุณสมบัติ",
            "Site-to-Site VPN",
            "Direct Connect (DX)"
          ],
          "rows": [
            [
              "ประเภท connection",
              "Encrypted (IPsec) ผ่าน **public internet**",
              "**Dedicated private** physical connection"
            ],
            [
              "Encryption",
              "Encrypted โดย default",
              "ไม่ encrypted โดย default (เพิ่ม VPN ทับได้)"
            ],
            [
              "ระยะเวลา setup",
              "เร็ว (ไม่กี่นาที-ชั่วโมง)",
              "นาน (หลายสัปดาห์ ต้อง provision physical)"
            ],
            [
              "Bandwidth/Latency",
              "แปรผันตาม internet",
              "สม่ำเสมอ คาดเดาได้"
            ],
            [
              "ค่าใช้จ่าย",
              "ต่ำกว่า",
              "สูงกว่า"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "ฝั่ง VPN ต้องมี **Virtual Private Gateway (VGW)** ที่ฝั่ง AWS และ **Customer Gateway (CGW)** ที่ฝั่ง on-premises ส่วน Direct Connect เชื่อมผ่าน **AWS Direct Connect location**"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "Tip: โจทย์ที่ต้องการ **ตั้งเร็ว/encrypted/ชั่วคราว** -> Site-to-Site VPN; โจทย์ที่ต้องการ **bandwidth สูงสม่ำเสมอ/latency ต่ำ/ปริมาณข้อมูลมาก** -> Direct Connect (อาจใช้ VPN เป็น backup ของ DX)"
        }
      ]
    },
    {
      "id": "cheat-sheet",
      "no": "09",
      "title": "VPC Cheat Sheet",
      "blocks": [
        {
          "type": "paragraph",
          "text": "สรุปสั้นๆ สำหรับทบทวนก่อนสอบ DVA-C02"
        },
        {
          "type": "bulletList",
          "items": [
            "**VPC** = virtual network ใน Region เดียว, CIDR /16 ถึง /28",
            "**Subnet** = ผูกกับ 1 AZ, AWS reserve **5 IPs** ต่อ subnet",
            "**Public subnet** = route table ชี้ไป **IGW**; **Private subnet** = ไม่มี route ตรงไป IGW",
            "**IGW** = เชื่อม internet, redundant/HA, 1 ต่อ VPC",
            "**NAT Gateway** = managed, ใน public subnet, ให้ private subnet ออก internet ทางเดียว, 1 ต่อ AZ",
            "**NACL** = subnet level, stateless, allow+deny, มี rule number",
            "**Security Group** = instance/ENI level, stateful, allow-only",
            "**Flow Logs** = metadata (ACCEPT/REJECT) -> S3 / CloudWatch Logs / Amazon Data Firehose",
            "**VPC Peering** = non-transitive, CIDR ห้ามทับ, update route tables",
            "**Gateway Endpoint** = S3 & DynamoDB, ฟรี, route table",
            "**Interface Endpoint (PrivateLink)** = service อื่น, ใช้ ENI, มีค่าใช้จ่าย",
            "**Site-to-Site VPN** = encrypted ผ่าน internet, เร็ว; **Direct Connect** = private dedicated, latency สม่ำเสมอ"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "Tip สุดท้าย: คำถามเกี่ยวกับ 'ทำไมเข้า internet ไม่ได้' ให้ไล่ตามลำดับ -> Route table -> IGW/NAT -> NACL -> Security Group -> Public IP เพราะข้อสอบมักซ่อนปัญหาไว้ในขั้นใดขั้นหนึ่งของห่วงโซ่นี้"
        }
      ]
    },
    {
      "id": "three-tier",
      "no": "10",
      "title": "Three-Tier Architecture",
      "blocks": [
        {
          "type": "paragraph",
          "text": "สถาปัตยกรรมมาตรฐานที่รวมแนวคิด VPC ทั้งหมดเข้าด้วยกัน แบ่งเป็น 3 ชั้นเพื่อความปลอดภัยและ scalability"
        },
        {
          "type": "bulletList",
          "items": [
            "**Tier 1 - Public/Web tier**: public subnet วาง **Elastic Load Balancer (ELB)** รับ traffic จาก internet ผ่าน Route 53",
            "**Tier 2 - Application tier**: private subnet วาง EC2/Auto Scaling Group รับคำขอจาก ELB ออก internet ผ่าน NAT Gateway",
            "**Tier 3 - Database tier**: private subnet วาง **RDS / ElastiCache** เข้าถึงได้เฉพาะจาก application tier เท่านั้น"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "กระจาย subnet ของแต่ละ tier ข้าม **หลาย AZ** เพื่อ high availability และใช้ Security Group แบบ chain (ELB SG -> App SG -> DB SG) เพื่อจำกัด traffic ระหว่าง tier"
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "บริษัทต้องการให้ EC2 instances ใน private subnet ดาวน์โหลด security patches จาก internet ได้ แต่ห้าม internet เริ่มต้น connection เข้ามาหา instance เหล่านี้ ควรใช้อะไร?",
      "options": [
        "Internet Gateway แนบกับ private subnet โดยตรง",
        "VPC Endpoint แบบ Gateway",
        "NAT Gateway ใน public subnet พร้อม route จาก private subnet ไปยัง NAT Gateway",
        "Security Group ที่ allow outbound ทั้งหมด"
      ],
      "answerIndex": 2,
      "explanation": "NAT Gateway ต้องอยู่ใน public subnet (ที่มี route ไป IGW) และ private subnet route 0.0.0.0/0 ไปยัง NAT Gateway ทำให้ instance ออก internet ได้ทางเดียว (outbound) แต่ internet เริ่ม connection เข้ามาไม่ได้ การแนบ IGW กับ subnet โดยตรงจะทำให้กลายเป็น public subnet ซึ่งไม่ตรงความต้องการ"
    },
    {
      "q": "ข้อใดอธิบายความแตกต่างหลักระหว่าง Network ACL (NACL) กับ Security Group ได้ถูกต้อง?",
      "options": [
        "NACL ทำงานระดับ subnet เป็น stateless มีทั้ง allow และ deny ส่วน SG ทำงานระดับ ENI/instance เป็น stateful allow เท่านั้น",
        "NACL เป็น stateful และมีเฉพาะ allow rules ส่วน SG เป็น stateless",
        "ทั้งคู่ทำงานระดับ subnet เหมือนกัน",
        "SG มี rule number ที่ประเมินตามลำดับ ส่วน NACL ไม่มี"
      ],
      "answerIndex": 0,
      "explanation": "NACL อยู่ระดับ subnet เป็น stateless (ต้องกำหนด inbound และ outbound แยกกัน) รองรับทั้ง allow และ deny และประเมิน rule ตาม rule number จากน้อยไปมาก ส่วน Security Group อยู่ระดับ ENI/instance เป็น stateful (return traffic อนุญาตอัตโนมัติ) และมีเฉพาะ allow rules"
    },
    {
      "q": "แอปพลิเคชันใน private subnet ต้องอ่าน/เขียนข้อมูลกับ Amazon S3 โดยไม่ต้องการให้ traffic ออกไปผ่าน internet และไม่ต้องการเสียค่าใช้จ่ายเพิ่มสำหรับ endpoint ควรใช้อะไร?",
      "options": [
        "Interface Endpoint (PrivateLink) ไปยัง S3",
        "Gateway Endpoint ไปยัง S3",
        "NAT Gateway",
        "Site-to-Site VPN"
      ],
      "answerIndex": 1,
      "explanation": "S3 และ DynamoDB ใช้ Gateway Endpoint ซึ่ง free (ไม่มีค่าใช้จ่ายต่อชั่วโมง) ทำงานโดยเพิ่ม route ใน route table ไปยัง prefix list ของ service ทำให้ traffic ไม่ออก internet ส่วน Interface Endpoint ใช้ ENI และมีค่าใช้จ่าย เหมาะกับ service อื่นๆ ที่ไม่ใช่ S3/DynamoDB (แม้ S3 จะรองรับ Interface ด้วยก็ตามแต่มีค่าใช้จ่าย)"
    },
    {
      "q": "VPC A (10.0.0.0/16) peering กับ VPC B (172.16.0.0/16) และ VPC B peering กับ VPC C (192.168.0.0/16) ข้อใดถูกต้องเกี่ยวกับการสื่อสารระหว่าง A และ C?",
      "options": [
        "A สื่อสารกับ C ได้โดยอัตโนมัติผ่าน B",
        "A สื่อสารกับ C ไม่ได้ เพราะ VPC Peering เป็น non-transitive ต้องสร้าง peering ระหว่าง A กับ C โดยตรง",
        "A สื่อสารกับ C ได้ถ้าเปิด transitive routing ใน B",
        "A สื่อสารกับ C ไม่ได้เพราะ CIDR ทับซ้อนกัน"
      ],
      "answerIndex": 1,
      "explanation": "VPC Peering เป็น non-transitive หมายความว่า traffic จะไม่ routed ผ่าน VPC กลาง ต้องสร้าง peering connection โดยตรงระหว่าง A กับ C และเพิ่ม route ทั้งสองฝั่ง CIDR ของทั้งสามไม่ทับกันจึง peering ได้ตามปกติ"
    },
    {
      "q": "ทีม security ต้องการ capture ข้อมูล metadata ของ IP traffic ที่ accept และ reject ใน VPC เพื่อ troubleshoot connectivity ควรใช้ feature ใด?",
      "options": [
        "CloudTrail",
        "VPC Flow Logs",
        "AWS Config",
        "X-Ray"
      ],
      "answerIndex": 1,
      "explanation": "VPC Flow Logs จับ metadata ของ network traffic (source/destination IP, port, protocol, action ACCEPT/REJECT, bytes) ได้ที่ระดับ VPC, subnet หรือ ENI และส่งไปยัง S3, CloudWatch Logs หรือ Amazon Data Firehose ได้ ใช้ troubleshoot connectivity เช่นดูว่า traffic ถูก SG/NACL block หรือไม่"
    },
    {
      "q": "ใน VPC Flow Logs หากเห็น record ที่ action เป็น REJECT สำหรับ inbound traffic ควรตรวจสอบอะไรก่อน?",
      "options": [
        "Route table ของ subnet",
        "DNS resolution",
        "IAM permissions ของ instance",
        "Security Group และ NACL rules"
      ],
      "answerIndex": 3,
      "explanation": "action REJECT ใน Flow Logs หมายถึง traffic ถูก block โดย security control ควรตรวจ Security Group (inbound rules) และ NACL (inbound/outbound เพราะ stateless) ก่อน เพราะเป็นตัวที่ allow/deny traffic ระดับ network"
    },
    {
      "q": "องค์กรต้องการเชื่อม on-premises data center กับ AWS VPC ผ่าน connection แบบ encrypted ที่ตั้งได้รวดเร็วผ่าน public internet ควรเลือกอะไร?",
      "options": [
        "Direct Connect (DX)",
        "Site-to-Site VPN",
        "VPC Peering",
        "Transit Gateway เท่านั้น"
      ],
      "answerIndex": 1,
      "explanation": "Site-to-Site VPN สร้าง encrypted tunnel (IPsec) ผ่าน public internet ตั้งค่าได้เร็ว ส่วน Direct Connect เป็น private dedicated physical connection ที่ให้ throughput สม่ำเสมอกว่าแต่ใช้เวลา provision หลายสัปดาห์และ traffic ไม่ encrypted โดย default"
    },
    {
      "q": "public subnet ใน VPC แตกต่างจาก private subnet อย่างไร?",
      "options": [
        "public subnet มี route ไปยัง Internet Gateway (IGW) ใน route table",
        "public subnet มี larger CIDR range เสมอ",
        "public subnet ไม่สามารถมี EC2 instance ได้",
        "public subnet ต้องมี NAT Gateway เสมอ"
      ],
      "answerIndex": 0,
      "explanation": "สิ่งที่ทำให้ subnet เป็น public คือ route table ของมันมี route (เช่น 0.0.0.0/0) ชี้ไปยัง Internet Gateway และ instance มี public IP ส่วน private subnet ไม่มี route ตรงไป IGW ขนาด CIDR ไม่เกี่ยวกับ public/private"
    },
    {
      "q": "NACL ของ subnet มี inbound rule number 100 = ALLOW HTTP จาก 0.0.0.0/0 และ rule number 200 = DENY HTTP จาก 1.2.3.4/32 traffic จาก 1.2.3.4 จะเป็นอย่างไร?",
      "options": [
        "ถูก DENY เพราะ rule 200 match",
        "ถูก DENY เพราะ NACL deny by default",
        "ขึ้นกับ Security Group",
        "ถูก ALLOW เพราะ rule 100 มี number ต่ำกว่าและถูกประเมินก่อน"
      ],
      "answerIndex": 3,
      "explanation": "NACL ประเมิน rule ตาม rule number จากน้อยไปมาก และหยุดที่ rule แรกที่ match rule 100 (ต่ำกว่า) match traffic จาก 1.2.3.4 ก่อน และเป็น ALLOW จึงอนุญาต traffic โดยไม่ถึง rule 200 ดังนั้นต้องวาง DENY rule ที่ number ต่ำกว่า ALLOW rule"
    },
    {
      "q": "ข้อใดเป็นจริงเกี่ยวกับ CIDR range ของ VPC ใน AWS?",
      "options": [
        "VPC CIDR block ขนาดได้ตั้งแต่ /16 (65536 IPs) ถึง /28 (16 IPs)",
        "VPC ต้องใช้ CIDR /16 เท่านั้น",
        "CIDR ของ VPC สามารถทับซ้อนกับ VPC ที่ peering ได้",
        "AWS reserve 2 IP addresses ในแต่ละ subnet"
      ],
      "answerIndex": 0,
      "explanation": "VPC CIDR block ได้ตั้งแต่ /16 (ใหญ่สุด 65536 IPs) ถึง /28 (เล็กสุด 16 IPs) AWS reserve 5 IP addresses ในแต่ละ subnet (ไม่ใช่ 2) และ CIDR ห้ามทับซ้อนกับ VPC ที่จะ peering"
    },
    {
      "q": "แต่ละ subnet ผูกกับอะไร และ AWS reserve กี่ IP ในแต่ละ subnet?",
      "options": [
        "ผูกกับ Availability Zone (AZ) เดียว และ reserve 5 IPs",
        "ผูกกับ Region และ reserve 3 IPs",
        "ผูกกับหลาย AZ และ reserve 2 IPs",
        "ผูกกับ VPC Endpoint และ reserve 4 IPs"
      ],
      "answerIndex": 0,
      "explanation": "แต่ละ subnet อยู่ใน AZ เดียวเท่านั้น (ไม่ข้าม AZ) และ AWS reserve 5 IP addresses แรก/ท้ายในแต่ละ subnet (network address, VPC router, DNS, future use, broadcast) เช่น subnet /24 ใช้งานได้ 251 IPs"
    },
    {
      "q": "NAT Gateway มีข้อได้เปรียบอะไรเหนือ NAT Instance?",
      "options": [
        "NAT Gateway ใช้ Security Group ได้ ส่วน NAT Instance ใช้ไม่ได้",
        "NAT Gateway เป็น managed service มี high availability ใน AZ และ scale bandwidth อัตโนมัติ ไม่ต้อง manage",
        "NAT Gateway ราคาถูกกว่าเสมอและทำหน้าที่ bastion host ได้",
        "NAT Gateway ทำงานข้าม AZ ได้ในตัวเดียว"
      ],
      "answerIndex": 1,
      "explanation": "NAT Gateway เป็น managed service ที่ AWS ดูแลให้ มี redundancy ภายใน AZ และ scale bandwidth ได้ถึง 100 Gbps อัตโนมัติ ไม่ต้อง patch/manage ส่วน NAT Instance เป็น EC2 ที่ต้อง manage เอง ใช้ SG ได้และทำ bastion ได้แต่ต้อง HA เอง NAT Gateway แต่ละตัวอยู่ใน AZ เดียว ต้องสร้างหลายตัวเพื่อ HA ข้าม AZ"
    },
    {
      "q": "Interface Endpoint (AWS PrivateLink) ทำงานอย่างไร?",
      "options": [
        "เพิ่ม route ใน route table ไปยัง prefix list ของ service",
        "สร้าง VPN tunnel ไปยัง AWS service",
        "สร้าง ENI ที่มี private IP ใน subnet เป็น entry point เข้าหา service",
        "ต้องใช้ Internet Gateway เพื่อทำงาน"
      ],
      "answerIndex": 2,
      "explanation": "Interface Endpoint (PrivateLink) สร้าง ENI พร้อม private IP ใน subnet ของคุณ ทำหน้าที่เป็น entry point เข้าหา service และเสียค่าใช้จ่ายต่อชั่วโมง/ต่อ GB ส่วน Gateway Endpoint (S3/DynamoDB) เป็นแบบเพิ่ม route ใน route table และ free"
    },
    {
      "q": "ใน Three-Tier Architecture ทั่วไปบน AWS โดยปกติ tier ใดวางใน private subnet?",
      "options": [
        "Load Balancer tier",
        "Web/Presentation tier เท่านั้น",
        "Application tier และ Database tier",
        "ทุก tier ต้องอยู่ใน public subnet"
      ],
      "answerIndex": 2,
      "explanation": "รูปแบบทั่วไป: public subnet วาง ELB และอาจมี web tier ที่ public-facing ส่วน Application tier (logic) และ Database tier (เช่น RDS) วางใน private subnet เพื่อความปลอดภัย ไม่ให้เข้าถึงจาก internet โดยตรง โดย app เข้าถึง internet ผ่าน NAT Gateway"
    },
    {
      "q": "เพื่อให้ instance ใน private subnet ของ Region เดียวกันเข้าถึง DynamoDB โดยไม่ผ่าน internet และไม่มีค่าใช้จ่าย endpoint ควรกำหนดค่าอะไร?",
      "options": [
        "Gateway Endpoint ไปยัง DynamoDB พร้อมแก้ route table",
        "Interface Endpoint ไปยัง DynamoDB",
        "NAT Instance",
        "VPC Peering ไปยัง AWS account ของ DynamoDB"
      ],
      "answerIndex": 0,
      "explanation": "DynamoDB รองรับ Gateway Endpoint (เช่นเดียวกับ S3) ซึ่ง free และทำงานโดยเพิ่ม route ใน route table ของ subnet ไปยัง prefix list ของ DynamoDB ทำให้ traffic อยู่ภายใน AWS network ไม่ออก internet"
    },
    {
      "q": "ข้อใดอธิบาย Direct Connect (DX) ได้ถูกต้องที่สุด?",
      "options": [
        "เป็น encrypted tunnel ผ่าน public internet",
        "เป็น service สำหรับเชื่อม VPC สอง VPC ใน Region เดียวกัน",
        "เป็น managed NAT service",
        "เป็น dedicated private physical connection จาก on-premises ไปยัง AWS ให้ throughput และ latency ที่สม่ำเสมอ"
      ],
      "answerIndex": 3,
      "explanation": "Direct Connect (DX) เป็น dedicated private physical connection ระหว่าง on-premises กับ AWS ผ่าน DX location ให้ bandwidth และ latency ที่สม่ำเสมอ ไม่ผ่าน public internet (traffic ไม่ encrypted โดย default สามารถเพิ่ม VPN ทับเพื่อ encrypt ได้) ใช้เวลา provision นานกว่า VPN"
    },
    {
      "q": "Security Group เป็น stateful หมายความว่าอย่างไร?",
      "options": [
        "ถ้า inbound traffic ถูก allow แล้ว return (outbound) traffic จะถูกอนุญาตอัตโนมัติ ไม่ต้องเพิ่ม rule",
        "ต้องกำหนด inbound และ outbound rule แยกสำหรับ return traffic",
        "สามารถใช้ทั้ง allow และ deny rules",
        "ทำงานที่ระดับ subnet"
      ],
      "answerIndex": 0,
      "explanation": "Security Group เป็น stateful: ถ้าอนุญาต inbound request เข้ามา response ที่ออกไปจะถูกอนุญาตอัตโนมัติโดยไม่ต้องสร้าง outbound rule (และในทางกลับกัน) ต่างจาก NACL ที่ stateless ต้องกำหนด rule ทั้งสองทิศทาง"
    },
    {
      "q": "ทำไม VPC Peering สอง VPC จึงไม่สามารถมี CIDR range ที่ทับซ้อนกันได้?",
      "options": [
        "เพราะ routing จะ ambiguous ไม่สามารถระบุได้ว่า IP เป้าหมายอยู่ VPC ไหน",
        "เพราะ AWS จำกัดจำนวน VPC",
        "เพราะ Security Group จะ conflict",
        "เพราะ NACL ไม่รองรับ"
      ],
      "answerIndex": 0,
      "explanation": "ถ้า CIDR ทับซ้อน routing จะกำกวม (ambiguous) เพราะ IP address เดียวกันอาจอยู่ได้ทั้งสอง VPC ทำให้ระบุปลายทางไม่ได้ AWS จึงไม่อนุญาตให้ peering VPC ที่มี CIDR ทับกัน"
    },
    {
      "q": "Route table มีหน้าที่อะไรใน VPC?",
      "options": [
        "กรอง traffic ที่ระดับ instance",
        "capture metadata ของ traffic",
        "ทำ NAT translation",
        "กำหนดเส้นทางว่า traffic จาก subnet จะถูก route ไปที่ใด (เช่น IGW, NAT, peering, endpoint)"
      ],
      "answerIndex": 3,
      "explanation": "Route table กำหนด routing rules ว่า traffic ที่ออกจาก subnet (associated กับ route table นั้น) จะไปที่ไหน เช่น local (ภายใน VPC), IGW, NAT Gateway, VPC Peering, หรือ VPC Endpoint การ associate route table กับ subnet เป็นตัวกำหนดว่า subnet เป็น public หรือ private"
    }
  ],
  "midQuestions": [
    {
      "q": "ทีมสร้าง subnet ขนาด `10.0.1.0/24` สำหรับ application server และวางแผนว่าจะ launch instance ให้ได้มากที่สุดตามจำนวน IP ที่ใช้ได้จริงใน subnet นี้ ควรวางแผนไว้กี่ instance (ไม่นับ resource อื่นที่ใช้ IP)?",
      "options": [
        "254 instance เพราะ AWS reserve เพียง network และ broadcast address",
        "251 instance เพราะ AWS reserve 5 IP ในทุก subnet",
        "256 instance เพราะ /24 ให้ IP ใช้ได้ครบทุกตัวใน subnet",
        "250 instance เพราะ AWS reserve 6 IP ในทุก subnet"
      ],
      "answerIndex": 1,
      "explanation": "/24 มี 256 IP และ AWS **reserve 5 IP** (network, VPC router, DNS, อนาคต, broadcast) เหลือ **251** · 254 คือการนับแบบ network ทั่วไปที่ reserve แค่ 2 · 256 ไม่นับ reserved เลย · 250 ใช้จำนวน reserve ที่ผิด"
    },
    {
      "q": "instance ใน subnet หนึ่งไม่สามารถเข้า internet ได้ แม้ VPC มี Internet Gateway แนบอยู่ และ instance มี public IP แล้ว ทีมควรตรวจสิ่งแรกที่ตรงกับสาเหตุที่พบบ่อยที่สุดของอาการนี้คืออะไร?",
      "options": [
        "ตรวจว่า VPC เปิด DNS hostnames และ DNS resolution ไว้หรือไม่",
        "ตรวจว่า CIDR ของ subnet ใหญ่กว่า /24 และมี IP เหลือพอหรือไม่",
        "ตรวจว่า route table ของ subnet มี 0.0.0.0/0 ไปยัง Internet Gateway",
        "ตรวจว่า VPC มี Internet Gateway แนบอยู่มากกว่าหนึ่งตัวหรือไม่"
      ],
      "answerIndex": 2,
      "explanation": "สิ่งที่ทำให้ subnet เป็น public คือ **route table** ที่ชี้ `0.0.0.0/0` ไป IGW ไม่ใช่ชื่อ, DNS setting หรือขนาด CIDR จึงต้องดูก่อนเป็นอันดับแรก · DNS setting ไม่ใช่เงื่อนไขของการออก internet ด้วย IP · ขนาด CIDR ไม่เกี่ยวกับการเข้า internet · VPC หนึ่งแนบ IGW ได้หนึ่งตัวเท่านั้น จึงไม่ใช่สาเหตุ"
    },
    {
      "q": "application server ใน private subnet ต้องดาวน์โหลด patch จาก internet แต่ **ห้ามให้ internet เริ่มเชื่อมต่อเข้ามา** และทีมไม่ต้องการดูแล instance เอง ควรใช้อะไร?",
      "options": [
        "NAT Instance ใน public subnet พร้อมตั้งค่า source/destination check เอง",
        "Internet Gateway ที่ route จาก private subnet ไปโดยตรงทุก destination",
        "NAT Gateway ที่วางไว้ใน private subnet เดียวกับ application server",
        "NAT Gateway ใน public subnet พร้อม route จาก private subnet"
      ],
      "answerIndex": 3,
      "explanation": "**NAT Gateway** เป็น managed service วางใน **public subnet** ให้ private subnet ออก outbound ได้ทางเดียว · NAT Instance ต้อง patch/HA เอง ขัดกับ \"ไม่ดูแลเอง\" · route ตรงไป IGW ทำให้ subnet กลายเป็น public และ instance ต้องมี public IP · NAT Gateway ใน private subnet ไม่มี route ไป IGW จึงออก internet ไม่ได้"
    },
    {
      "q": "ระบบ production มี private subnet ใน 3 AZ ใช้ NAT Gateway ตัวเดียวใน AZ-a ทีมพบว่าเมื่อ AZ-a มีปัญหา ทุก AZ เสีย internet ออกทันที ต้องการ high availability ที่ดีขึ้น ควรปรับอย่างไร?",
      "options": [
        "สร้าง NAT Gateway ทุก AZ และ route ตาม AZ ของ subnet นั้น",
        "เพิ่ม NAT Gateway ตัวที่สองใน AZ-a และ route ทุก subnet ไปที่ทั้งสองตัว",
        "เปลี่ยนเป็น Internet Gateway ที่ redundant เพื่อใช้แทน NAT ทุก AZ",
        "เพิ่ม Security Group ที่อนุญาตทุก AZ ให้ใช้ NAT Gateway ของ AZ-a"
      ],
      "answerIndex": 0,
      "explanation": "NAT Gateway แบบ zonal **อยู่ใน AZ เดียว** (redundant ภายใน AZ นั้น; ปัจจุบันมี regional NAT gateway ที่ขยายข้าม AZ ให้อัตโนมัติ แต่ข้อสอบมักอ้าง zonal) ถ้าต้องการ HA ต้องสร้างหนึ่งตัวต่อ AZ และ route ตาม AZ · ตัวที่สองใน AZ เดิมไม่แก้ปัญหาเมื่อทั้ง AZ ล่ม · IGW ไม่ทำ NAT ให้ private instance ที่ไม่มี public IP · NAT Gateway **ใช้ Security Group ไม่ได้**"
    },
    {
      "q": "ทีม security พบ IP address ของผู้โจมตีรายหนึ่งส่งคำขอมายัง web tier และต้องการ **บล็อกเฉพาะ IP นี้** ระดับ subnet โดยที่ traffic อื่นยังเข้าได้ตามปกติ ควรใช้อะไร?",
      "options": [
        "เพิ่ม rule แบบ Deny ใน Security Group ของ web tier สำหรับ IP นั้น",
        "เพิ่ม Deny rule ใน NACL ของ subnet ด้วยเลข rule ต่ำกว่า allow",
        "เอา IP ออกจาก inbound rule ของ Security Group แล้วเพิ่มทุก IP อื่นแทน",
        "ลบ route ไปยัง Internet Gateway ออกจาก route table ของ subnet นั้น"
      ],
      "answerIndex": 1,
      "explanation": "**NACL** รองรับทั้ง allow และ deny และประเมินตามเลข rule จากน้อยไปมาก หยุดที่ rule แรกที่ match จึงใส่ deny ด้วยเลขต่ำกว่า allow · Security Group **เป็น allow-only** ไม่มี deny rule · การไล่เพิ่มทุก IP อื่นทำไม่ได้จริงกับ internet · ลบ route ไป IGW ตัดทุกคนออกหมด"
    },
    {
      "q": "ทีมเพิ่ม custom NACL ให้ subnet โดยเปิด inbound TCP 443 แล้ว แต่ผู้ใช้ยังเชื่อมต่อ HTTPS ไม่ได้ ทั้งที่ Security Group อนุญาตแล้ว สาเหตุที่เป็นไปได้มากที่สุดคืออะไร?",
      "options": [
        "NACL เป็น stateful จึงต้องปิด inbound rule ก่อนจึงจะทำงานได้ถูกต้อง",
        "Security Group ต้องเปิด ephemeral ports ทั้ง inbound และ outbound ด้วย",
        "NACL เป็น stateless ต้องเปิด outbound ephemeral ports 1024-65535",
        "custom NACL ใหม่ allow ทั้งหมดโดยค่าเริ่มต้น จึงเกิด conflict กับ Security Group"
      ],
      "answerIndex": 2,
      "explanation": "**NACL เป็น stateless** return traffic ไม่ถูก allow อัตโนมัติ ต้องมี outbound rule สำหรับ **ephemeral ports 1024-65535** · NACL ไม่ใช่ stateful (SG ต่างหากที่ stateful) · SG stateful จึงไม่ต้องเปิด ephemeral ports เอง · custom NACL **deny ทั้งหมด** เป็นค่าเริ่มต้น (default NACL ถึงจะ allow ทั้งหมด)"
    },
    {
      "q": "web server ใน VPC ไม่สามารถเชื่อมต่อฐานข้อมูล RDS ได้ ทีมต้องการหลักฐานว่า traffic ถูก **ปฏิเสธ (REJECT)** ที่ network layer หรือไม่ โดยดูได้ในระดับ network interface และเก็บไว้วิเคราะห์ใน S3 ควรใช้อะไร?",
      "options": [
        "เปิด VPC Flow Logs แล้วอ่าน payload ของแพ็กเก็ตที่ถูกปฏิเสธโดยตรง",
        "เปิด CloudTrail data events ของ S3 เพื่อดู traffic ที่ถูกปฏิเสธ",
        "เปิด VPC Reachability Analyzer เพื่อดู traffic จริงที่ถูกปฏิเสธระหว่าง subnet",
        "เปิด VPC Flow Logs ไป S3 แล้วดู field action ACCEPT หรือ REJECT"
      ],
      "answerIndex": 3,
      "explanation": "**VPC Flow Logs** เก็บ metadata ของ IP traffic (IP/port/protocol/bytes และ action **ACCEPT/REJECT**) ที่ระดับ VPC, subnet หรือ ENI ส่งไป S3, CloudWatch Logs หรือ Firehose ได้ · มัน **ไม่เก็บ payload** · CloudTrail บันทึก API call ไม่ใช่ traffic ระดับ network · Reachability Analyzer วิเคราะห์ configuration ของเส้นทาง ไม่ได้บันทึก traffic จริงหรือ action ACCEPT/REJECT"
    },
    {
      "q": "บริษัทมี VPC A, B และ C โดย A peer กับ B และ B peer กับ C ทีมต้องการให้ instance ใน A คุยกับ C ได้ โดยใช้ VPC Peering เท่านั้น ควรทำอย่างไร?",
      "options": [
        "สร้าง peering A-C โดยตรงและอัปเดต route table ทั้งสองฝั่ง",
        "เพิ่ม route ใน A ให้ส่งผ่าน peering กับ B ไปยัง CIDR ของ C",
        "แก้ Security Group ใน B ให้ส่งต่อ traffic จาก A ไปยัง C ได้",
        "เปิด transitive routing บน peering connection ของ A-B และ B-C"
      ],
      "answerIndex": 0,
      "explanation": "VPC Peering เป็น **non-transitive** A กับ C จึงคุยกันไม่ได้ผ่าน B ต้องสร้าง peering A-C เองและ **อัปเดต route table ทั้งสองฝั่ง** · การเพิ่ม route ผ่าน B ไม่ทำงานเพราะไม่ transitive · Security Group ไม่ใช่กลไก routing · ไม่มีตัวเลือก transitive routing บน peering (ต้องใช้ Transit Gateway ถ้ามี VPC จำนวนมาก)"
    },
    {
      "q": "ทีมพยายามสร้าง VPC Peering ระหว่าง VPC ที่ใช้ CIDR `10.0.0.0/16` สองตัวใน account ต่างกัน แต่ทำไม่ได้ ต้องการเชื่อมสองเครือข่ายนี้ต่อ ปัญหาหลักคืออะไร?",
      "options": [
        "VPC Peering ใช้ข้าม account ไม่ได้ ต้องอยู่ account เดียวกันเท่านั้น",
        "CIDR ของสอง VPC ซ้อนทับกัน ซึ่ง VPC Peering ไม่อนุญาต",
        "VPC Peering ใช้ได้เฉพาะ VPC ที่อยู่ใน Region เดียวกันเท่านั้น",
        "VPC Peering ต้องใช้ Internet Gateway แนบทั้งสองฝั่งก่อนจึงจะสร้างได้"
      ],
      "answerIndex": 1,
      "explanation": "CIDR ของ VPC ที่จะ peer **ห้ามทับซ้อน** เพราะ routing จะกำกวม · Peering ทำได้ **ข้าม account** · ทำได้ **ข้าม Region** ได้ด้วย · ไม่ต้องใช้ IGW เพราะ traffic วิ่งผ่าน AWS network ด้วย private IP"
    },
    {
      "q": "แอปพลิเคชันใน private subnet ต้องอ่าน/เขียน S3 จำนวนมากและทีมต้องการให้ traffic **ไม่ผ่าน NAT Gateway/internet** โดย **ค่าใช้จ่ายต่ำที่สุด** ควรใช้อะไร?",
      "options": [
        "Interface VPC Endpoint (PrivateLink) สำหรับ S3 ใน private subnet",
        "NAT Gateway ในแต่ละ AZ พร้อม route ไปยัง S3",
        "Gateway VPC Endpoint สำหรับ S3 พร้อม route table entry",
        "Site-to-Site VPN จาก VPC กลับไปยัง S3 ผ่าน Virtual Private Gateway"
      ],
      "answerIndex": 2,
      "explanation": "**Gateway Endpoint** รองรับ **S3 และ DynamoDB** ทำงานผ่าน route table entry และ **ฟรี** · Interface Endpoint ใช้กับ S3 ได้เช่นกันแต่มีค่าชั่วโมงและค่า GB · NAT Gateway มีค่าชั่วโมงและค่าข้อมูล และ traffic ออกทาง internet path · Site-to-Site VPN ใช้เชื่อม on-premises ไม่ใช่วิธีเข้าถึง S3 จาก VPC"
    },
    {
      "q": "ระบบ on-premises ต้องเรียก API ของ AWS service ที่เป็น Interface Endpoint (เช่น SQS) ผ่าน private connection ที่มีอยู่แล้ว (Direct Connect หรือ VPN) โดย **ไม่ผ่าน internet** ควรเลือก VPC endpoint ประเภทใด?",
      "options": [
        "Gateway Endpoint เพราะเข้าถึงจาก on-premises ผ่าน route table ได้",
        "Gateway Endpoint โดยผูก Security Group ของ on-premises กับ endpoint",
        "NAT Gateway ที่ตั้งค่า route จาก on-premises ไปยัง public endpoint ของ SQS",
        "Interface Endpoint (AWS PrivateLink) เพราะเข้าถึงจาก on-premises ได้"
      ],
      "answerIndex": 3,
      "explanation": "**Interface Endpoint** ใช้ ENI + private IP และเข้าถึงจาก **on-premises ผ่าน DX/VPN** ได้ และรองรับ service ส่วนใหญ่ · Gateway Endpoint รองรับแค่ S3/DynamoDB และ **เข้าจาก on-premises ไม่ได้** และ **ไม่ใช้ Security Group** · NAT Gateway ให้ private subnet ออก internet ไม่ใช่ทางเข้าจาก on-premises"
    },
    {
      "q": "บริษัทต้องเชื่อม data center กับ VPC ภายในสองสามวันเพื่อทำ migration ชั่วคราว ต้องการ **การเข้ารหัสในตัว** และตั้งค่าได้เร็วโดยค่าใช้จ่ายต่ำ ควรเลือกอะไร?",
      "options": [
        "AWS Site-to-Site VPN (IPsec) ผ่าน VGW และ Customer Gateway",
        "AWS Direct Connect ซึ่ง provision physical connection ภายในไม่กี่ชั่วโมง",
        "VPC Peering ระหว่าง VPC กับเครือข่าย on-premises โดยตรงเลย",
        "Gateway VPC Endpoint ที่เชื่อมไปยัง data center ของบริษัทเอง"
      ],
      "answerIndex": 0,
      "explanation": "**Site-to-Site VPN** เข้ารหัส (IPsec) ตั้งเร็วและถูกกว่า ต้องมี **VGW** ฝั่ง AWS และ **CGW** ฝั่ง on-premises · Direct Connect ใช้เวลา provision หลายสัปดาห์ ไม่เข้ารหัสโดย default และแพงกว่า · VPC Peering เชื่อมระหว่าง VPC ไม่ใช่ on-premises · Gateway Endpoint ใช้เข้าถึง S3/DynamoDB เท่านั้น"
    },
    {
      "q": "บริษัทต้องส่งข้อมูลหลายสิบ TB ต่อวันจาก on-premises ไป AWS ต้องการ **bandwidth สูงสม่ำเสมอและ latency ที่คาดเดาได้** โดยยอมให้ตั้งค่านานหลายสัปดาห์ ควรใช้อะไร?",
      "options": [
        "Site-to-Site VPN ที่เปิดหลาย tunnel บน internet เพื่อรวม bandwidth ให้ได้ระดับสม่ำเสมอ",
        "AWS Direct Connect ซึ่งเป็น dedicated private connection",
        "VPC Peering ระหว่าง VPC กับ data center",
        "Interface Endpoint ที่เปิดไว้ในทุก AZ ของ VPC"
      ],
      "answerIndex": 1,
      "explanation": "**Direct Connect** เป็น dedicated private physical connection ให้ bandwidth/latency สม่ำเสมอ เหมาะกับข้อมูลปริมาณมาก (setup นานหลายสัปดาห์) · VPN วิ่งบน internet ประสิทธิภาพ **แปรผัน** ตามเครือข่าย · VPC Peering ใช้เชื่อมระหว่าง VPC · Interface Endpoint เป็นทางเข้าถึง AWS service ไม่ใช่การเชื่อมต่อกับ data center"
    },
    {
      "q": "ทีมออกแบบ three-tier บน AWS ต้องการให้ **เฉพาะ application tier เท่านั้นที่เข้าถึง database ได้** และ application tier รับ traffic จาก load balancer เท่านั้น ควรออกแบบอย่างไร?",
      "options": [
        "NACL อนุญาต 0.0.0.0/0 ให้ทุก tier เพราะ Security Group ใช้ไม่ได้ระหว่าง tier",
        "วาง database ใน public subnet และจำกัดด้วย Security Group ที่เปิดทุก port",
        "Security Group chain: ELB SG → App SG → DB SG ตาม tier",
        "วาง application server ใน public subnet เดียวกับ database เพื่อลด hop"
      ],
      "answerIndex": 2,
      "explanation": "แนวทางมาตรฐานคือ **Security Group chain** (ELB SG → App SG → DB SG) โดย web ใน public subnet ส่วน app และ DB อยู่ private subnet จำกัด traffic ระหว่าง tier · NACL เปิด 0.0.0.0/0 ไม่ได้จำกัดแบบ tier-to-tier · database ใน public subnet เพิ่มพื้นที่เสี่ยง · รวม app กับ DB ใน subnet เดียวกันไม่ได้ทำให้การเข้าถึงถูกจำกัดตามชั้น"
    },
    {
      "q": "ทีมต้องการให้ VPC ที่สร้างใหม่ใช้ CIDR block ที่ใหญ่ที่สุดเท่าที่ AWS อนุญาต และยังไม่ซ้อนทับกับเครือข่าย on-premises (172.16.0.0/12) ควรเลือก CIDR ใด?",
      "options": [
        "ใช้ CIDR block 10.0.0.0/8",
        "ใช้ CIDR block 172.16.0.0/12",
        "ใช้ CIDR block 192.168.0.0/24",
        "ใช้ CIDR block 10.0.0.0/16"
      ],
      "answerIndex": 3,
      "explanation": "VPC CIDR ใหญ่สุดคือ **/16** (65,536 IP) เล็กสุด **/28** และควรอยู่ใน RFC 1918 · `10.0.0.0/16` ไม่ซ้อนกับ 172.16.0.0/12 และถูกต้องตามขนาด · `/8` ใหญ่เกินที่ VPC รองรับ · `172.16.0.0/12` ทับซ้อนกับ on-premises และใหญ่เกิน /16 · `192.168.0.0/24` ไม่ซ้อนทับแต่เล็กกว่า /16 จึงไม่ใช่ขนาดใหญ่สุดที่อนุญาต"
    },
    {
      "q": "ทีมต้องการแยกว่า traffic ที่ถูกปฏิเสธมาจากชั้นไหน: instance ไม่ตอบ ทีมตรวจแล้วเห็น REJECT ใน Flow Logs และ Security Group อนุญาต inbound ถูกต้องแล้ว ขั้นตรวจถัดไปที่เหมาะสมที่สุดคืออะไร?",
      "options": [
        "ตรวจ NACL ของ subnet ว่ามี deny rule หรือขาด ephemeral ports",
        "ตรวจว่า instance มี Internet Gateway ของตัวเองแนบอยู่หรือไม่",
        "ตรวจ route table ของ subnet ว่ามี route 0.0.0.0/0 ไปยัง Internet Gateway หรือไม่",
        "ตรวจว่า instance เปิด source/destination check ไว้หรือไม่"
      ],
      "answerIndex": 0,
      "explanation": "REJECT ชี้ว่าปัญหาอยู่ที่ network layer และเมื่อ SG ถูกต้องแล้วก็ต้องดู **NACL** (stateless มี deny และต้องเปิด ephemeral ports) ซึ่งประเมินก่อน SG · IGW แนบกับ VPC ไม่ใช่ instance · route table ที่ผิดทำให้ packet ไปไม่ถึง ไม่ใช่ REJECT ที่ ENI ซึ่ง Flow Logs แสดง · source/destination check ใช้กับ instance ที่ส่งต่อ traffic (เช่น NAT instance) ไม่ทำให้เกิด REJECT"
    },
    {
      "q": "ทีมต้องการ NAT สำหรับ private subnet โดยไม่ต้อง patch หรือดูแล scaling เองและต้องการ bandwidth ที่ scale อัตโนมัติ ทีมกำลังเปรียบเทียบ NAT Gateway กับ NAT Instance ควรเลือกอย่างไร?",
      "options": [
        "NAT Instance เพราะ AWS patch ให้และ scale bandwidth อัตโนมัติเช่นกัน",
        "NAT Gateway เพราะ AWS บริหารให้ และ scale ถึง 100 Gbps อัตโนมัติ",
        "NAT Instance เพราะใช้ Security Group ได้ จึงไม่ต้องดูแลอะไรเอง",
        "NAT Gateway เพราะใช้เป็น bastion host ได้ด้วยในตัวเดียวกัน"
      ],
      "answerIndex": 1,
      "explanation": "**NAT Gateway** เป็น managed ไม่ต้อง patch bandwidth scale ถึง 100 Gbps (แบบ zonal redundant ใน AZ เดียว) · NAT Instance เป็น EC2 ที่ **ต้อง patch และ setup HA เอง** แม้ใช้ SG ได้ · NAT Gateway **ใช้ SG ไม่ได้** และ **ทำเป็น bastion host ไม่ได้** ต่างจาก NAT Instance"
    },
    {
      "q": "บริษัทต้องการใช้ DNS name ภายใน เช่น `db.corp.internal` กับ EC2 ใน VPC และ **ไม่ต้องการให้ชื่อนี้ resolve จากอินเทอร์เน็ต** ทีมต้องเลือก hosted zone แบบใดและต้องทำอะไรเพิ่ม?",
      "options": [
        "Public Hosted Zone และปิด inbound ที่ Security Group ของ instance",
        "Public Hosted Zone แล้ว attach Internet Gateway ให้กับ VPC นั้น",
        "Private Hosted Zone และ associate กับ VPC ที่ต้องการ resolve",
        "Private Hosted Zone โดยไม่ต้อง associate กับ VPC ใดทั้งสิ้น"
      ],
      "answerIndex": 2,
      "explanation": "**Private Hosted Zone** resolve ได้เฉพาะ **VPC ที่ associate ไว้** เหมาะกับชื่อภายใน · Public Hosted Zone ใครก็ query ชื่อได้ การปิด SG ไม่ซ่อนชื่อ DNS · IGW ไม่เกี่ยวกับการ resolve DNS · ถ้าไม่ associate กับ VPC ใดก็ไม่มี VPC ที่ resolve ชื่อนี้ได้"
    },
    {
      "q": "Default NACL ของ VPC ถูกแทนที่ด้วย custom NACL ใหม่ที่เพิ่งสร้างและผูกกับ subnet ทันที โดยยังไม่เพิ่ม rule ใด ผลที่เกิดขึ้นกับ traffic ใน subnet นั้นคืออะไร?",
      "options": [
        "ทุก traffic ถูก allow เหมือน default NACL ทุกประการจนกว่าจะแก้",
        "เฉพาะ inbound ถูก deny ส่วน outbound ยังคง allow ตามเดิมทั้งหมด",
        "Security Group เข้ามาทำหน้าที่แทนและ allow traffic ที่ผ่านได้",
        "ทุก traffic ทั้งขาเข้าและขาออกถูก deny จนกว่าจะเพิ่ม allow rule"
      ],
      "answerIndex": 3,
      "explanation": "Default NACL = allow ทั้งหมด แต่ **custom NACL ใหม่ = deny ทั้งหมด** จนกว่าจะเพิ่ม rule · ไม่ใช่ allow เหมือน default · NACL เป็น stateless จึงจัดการทั้ง inbound และ outbound แยกกัน และ deny ทั้งสองทิศ · Security Group ทำงานเพิ่มอีกชั้น ไม่ได้มาแทน NACL"
    }
  ],
  "examQuestions": [
    {
      "q": "ทีมของบริษัท logistics สร้าง subnet `10.0.1.0/24` สำหรับ application server ที่รันใน Auto Scaling group และวางแผนว่าจะ scale ได้สูงสุดเท่าจำนวน IP ที่ใช้ได้จริง ทีมต้องการคำนวณจำนวน **IP ที่ใช้ได้จริงของ subnet นี้ทั้งหมด** ก่อนหักส่วนที่ resource อื่นใช้ ควรวางแผนไว้กี่ IP?",
      "options": [
        "251 IP เพราะ AWS reserve 5 IP ในทุก subnet",
        "254 IP เพราะ AWS reserve เพียง network address และ broadcast address ของ subnet",
        "256 IP เพราะ CIDR /24 ให้ IP ใช้ได้ครบทุกตัวใน subnet",
        "250 IP เพราะ AWS reserve 6 IP ในทุก subnet ที่อยู่ใน VPC เดียวกัน"
      ],
      "answerIndex": 0,
      "explanation": "/24 มี 256 IP และ AWS reserve **5 IP** ในทุก subnet (network address, VPC router, DNS, อนาคต, และ broadcast) เหลือใช้ได้ **251** · 254 เป็นการคำนวณแบบเครือข่ายทั่วไปที่ reserve เพียง 2 ตัว ซึ่งไม่ใช่กฎของ AWS · 256 ใช้ไม่ได้เพราะ network และ broadcast รวมถึงที่ AWS reserve ใช้เป็นที่อยู่ของ instance ไม่ได้ · 250 ผิดเพราะ reserve 5 ไม่ใช่ 6"
    },
    {
      "q": "นักพัฒนาของสตาร์ทอัพ launch EC2 ใน subnet ที่ถูกตั้งชื่อว่า `public-1a` และมี public IPv4 ถูก assign ให้แล้ว VPC มี Internet Gateway แนบอยู่ และ Security Group อนุญาต outbound ทุก traffic แต่ instance ยัง `curl` ออก internet ไม่ได้และผู้ใช้ภายนอกเข้า port 80 ไม่ได้ ทีมควรตรวจ **สาเหตุที่พบบ่อยที่สุด** ของอาการนี้เป็นอันดับแรกคืออะไร?",
      "options": [
        "ตรวจว่า VPC มี Internet Gateway แนบอยู่มากกว่าหนึ่งตัวเพื่อรองรับ traffic ขาออก",
        "ตรวจว่า route table ที่ผูกกับ subnet มี route `0.0.0.0/0` ชี้ไปยัง Internet Gateway",
        "ตรวจว่า Security Group ของ instance ระบุ source เป็นชื่อ subnet ที่ถูกต้องใน inbound rule",
        "ตรวจว่า Network ACL ของ VPC เป็น default NACL ซึ่ง deny traffic ทั้งหมดไว้ก่อน"
      ],
      "answerIndex": 1,
      "explanation": "subnet จะเป็น public ก็ต่อเมื่อ **route table ของ subnet มี `0.0.0.0/0` → Internet Gateway** (ชื่อ subnet เป็นเพียงป้ายชื่อ) ถ้าไม่มี route นี้ traffic ออก internet ไม่ได้แม้มี public IP และ IGW แนบอยู่ · VPC ต้องการ IGW เพียงหนึ่งตัวต่อ VPC (แนบหลายตัวไม่ได้) · Security Group ระบุ source เป็นชื่อ subnet ไม่ได้ (ระบุได้เป็น CIDR หรือ SG) · default NACL **อนุญาต** ทุก traffic ไม่ใช่ deny"
    },
    {
      "q": "แอป batch ของบริษัทการเงินรันบน EC2 ใน private subnet และต้องดาวน์โหลด OS patch และ package จาก internet เป็นประจำ ทีม security กำหนดว่า **ห้ามให้ internet เริ่มเชื่อมต่อเข้ามาที่ instance** และทีม infra เล็กไม่ต้องการ patch หรือ scale instance สำหรับ NAT เอง ควรใช้อะไร?",
      "options": [
        "NAT Instance ใน public subnet โดยปิด source/destination check บน instance",
        "Internet Gateway ที่ route จาก private subnet ไปโดยตรงสำหรับ destination ทุกปลายทาง",
        "NAT Gateway ที่วางใน public subnet และมี route จาก private subnet ไปยัง NAT Gateway",
        "NAT Gateway ที่วางไว้ใน private subnet เดียวกับ application server เพื่อลด hop"
      ],
      "answerIndex": 2,
      "explanation": "**NAT Gateway** เป็น managed service ที่วางใน **public subnet** (มี route ไป IGW) ให้ instance ใน private subnet เริ่มเชื่อมต่อออก internet ได้แต่ internet เริ่มเชื่อมต่อเข้ามาไม่ได้ และ AWS ดูแล patch/scale ให้ · NAT Instance ใช้งานได้แต่ต้อง patch ตั้งค่า source/destination check และ scale เอง ขัดข้อกำหนดเรื่องภาระการดูแล · route ไป IGW จาก private subnet ตรง ๆ จะทำให้ instance ที่มี public IP ถูกเข้าถึงจาก internet ได้ และ subnet นั้นกลายเป็น public · NAT Gateway ใน private subnet ไม่มีเส้นทางออก IGW จึงใช้งานไม่ได้"
    },
    {
      "q": "ระบบ production ของบริษัทอีคอมเมิร์ซมี private subnet ใน 3 AZ แต่ใช้ zonal NAT Gateway เพียงตัวเดียวใน AZ-a ทุก subnet ใช้ route table เดียวกันชี้ไปที่ NAT Gateway นั้น เมื่อ AZ-a มีปัญหา ทุก AZ เสียการเชื่อมต่อ internet ขาออกทันที ทีมต้องการ **high availability ที่ดีขึ้นโดยไม่พึ่ง AZ เดียว** และไม่ต้องจ่าย data transfer ข้าม AZ โดยไม่จำเป็น ควรปรับอย่างไร?",
      "options": [
        "เพิ่ม NAT Gateway ตัวที่สองใน AZ-a แล้ว route ทุก private subnet ไปยังทั้งสองตัวเพื่อกระจายโหลด",
        "เพิ่ม Elastic IP ตัวที่สองให้ NAT Gateway ตัวเดิมใน AZ-a เพื่อให้มี redundancy ข้าม AZ",
        "เปลี่ยนเป็น NAT Instance ใน Auto Scaling group ข้าม 3 AZ ที่ทุก subnet ใช้ route เดียวกัน",
        "สร้าง NAT Gateway ในทุก AZ และให้ route table ของแต่ละ AZ ชี้ไปยัง NAT Gateway ใน AZ ตัวเอง"
      ],
      "answerIndex": 3,
      "explanation": "NAT Gateway แบบ zonal เป็น resource **ผูกกับ AZ เดียว** (redundant ภายใน AZ นั้น ปัจจุบันมี Regional NAT Gateway ที่ขยายข้าม AZ อัตโนมัติ แต่ข้อสอบมักถามแบบ zonal ต่อ AZ) การออกแบบ HA ที่ถูกต้องคือสร้าง NAT Gateway ต่อ AZ และให้ route table ของแต่ละ AZ ชี้ไป NAT ใน AZ เดียวกัน ทำให้ AZ หนึ่งล่มไม่กระทบอีกสอง และไม่เสียค่าข้าม AZ · NAT ตัวที่สองใน AZ เดียวกันก็ล่มพร้อมกันเมื่อ AZ ล่ม และ route table มี default route ชี้ได้ตัวเดียว · EIP เพิ่มไม่ได้ทำให้ NAT ข้าม AZ · NAT Instance ใน ASG ต้องจัดการ failover เอง ซับซ้อนกว่าและ route table ยังชี้ instance ตัวเดียวอยู่"
    },
    {
      "q": "ทีม security ของบริษัทเกมพบจาก log ว่า IP address หนึ่งของผู้โจมตีส่งคำขอจำนวนมากมายัง web tier ใน public subnet และต้องการ **บล็อกเฉพาะ IP นี้** ที่ระดับ subnet โดยที่ traffic ของผู้ใช้อื่นยังเข้าได้ตามปกติและไม่ต้องแก้ Security Group ของ instance ทีละตัว ควรทำอย่างไร?",
      "options": [
        "เพิ่ม rule แบบ deny ใน Network ACL ของ subnet สำหรับ IP นั้น โดยให้เลข rule ต่ำกว่า rule ที่ allow",
        "เพิ่ม rule แบบ deny ใน Security Group ของ web tier สำหรับ IP นั้น",
        "ลบ IP นั้นออกจาก inbound rule ของ Security Group แล้วเพิ่มทุก IP อื่นที่ต้องการอนุญาตแทน",
        "ลบ route ไปยัง Internet Gateway ออกจาก route table ของ subnet นั้นชั่วคราว"
      ],
      "answerIndex": 0,
      "explanation": "**NACL** รองรับทั้ง allow และ **deny** rule และประเมินตามเลข rule จากต่ำไปสูง จึงเพิ่ม deny สำหรับ IP เดียวด้วยเลขต่ำกว่า allow ได้ · Security Group มีแต่ allow rule ไม่มี deny rule · การแก้ SG เป็น allow-list ของทุก IP อื่นทำไม่ได้จริงกับผู้ใช้ทั่วไปบน internet และต้องแก้ทีละ SG · ลบ route ไป IGW ตัด internet ทั้ง subnet ซึ่งกระทบผู้ใช้ปกติทุกคน"
    },
    {
      "q": "ทีมของบริษัทค้าปลีกสร้าง custom NACL ใหม่ ผูกกับ public subnet ของ web tier แล้วเพิ่ม inbound rule อนุญาต TCP 443 จาก 0.0.0.0/0 และเพิ่ม outbound rule อนุญาตเฉพาะ TCP 80 และ 443 ไปยัง 0.0.0.0/0 Security Group ของ instance อนุญาต 443 แล้วเช่นกัน แต่ผู้ใช้ยังเชื่อมต่อ HTTPS ไม่ได้ สาเหตุที่เป็นไปได้มากที่สุดคืออะไร?",
      "options": [
        "NACL เป็น stateful ดังนั้นต้องลบ outbound rule ออกเพื่อให้ response ของ connection ผ่านได้",
        "NACL เป็น stateless จึงต้องมี outbound rule อนุญาต ephemeral ports (1024-65535) ให้ response ออกไปยัง client",
        "Security Group ต้องเปิด ephemeral ports ทั้ง inbound และ outbound เพราะ NACL ส่งต่อให้ตรวจ",
        "custom NACL ใหม่ allow ทั้งหมดเป็นค่าเริ่มต้นและ conflict กับ rule ของ Security Group"
      ],
      "answerIndex": 1,
      "explanation": "**NACL เป็น stateless** ไม่จำ connection ต้องอนุญาตทั้งขาเข้าและขาออกแยกกัน response ของ HTTPS ออกที่ **ephemeral port (1024-65535)** ของ client ดังนั้น outbound rule ที่อนุญาตเฉพาะ 80/443 จะ drop response · NACL ไม่ใช่ stateful (นั่นคือ Security Group) · SG เป็น stateful ไม่ต้องเปิด ephemeral ports · custom NACL ใหม่ **deny ทั้งหมด** เป็นค่าเริ่มต้นจนกว่าจะเพิ่ม allow (default NACL ต่างหากที่ allow ทั้งหมด)"
    },
    {
      "q": "web server ใน VPC ของบริษัทประกันเชื่อมต่อฐานข้อมูล RDS ไม่ได้ ทีมสงสัยว่ามี traffic ถูก **ปฏิเสธ** ที่ชั้น network แต่ยังไม่ทราบว่าถูกปฏิเสธที่ Security Group หรือ NACL ต้องการหลักฐานระดับ network interface พร้อมเก็บไว้วิเคราะห์ย้อนหลังใน S3 โดยไม่ต้องติดตั้ง agent บน instance ควรใช้อะไร?",
      "options": [
        "เปิด VPC Flow Logs แล้วอ่าน payload ของแพ็กเก็ตที่ถูก REJECT เพื่อดูเนื้อหาของ traffic",
        "เปิด CloudTrail data events ของ S3 และ RDS เพื่อดู traffic ระดับแพ็กเก็ตที่ถูกปฏิเสธ",
        "เปิด VPC Flow Logs ส่งไปยัง S3 แล้วดู field `action` ที่เป็น ACCEPT หรือ REJECT",
        "เปิด VPC Traffic Mirroring ไปยัง S3 โดยตรง เพื่อให้เห็น action ACCEPT หรือ REJECT ของทุกแพ็กเก็ต"
      ],
      "answerIndex": 2,
      "explanation": "**VPC Flow Logs** บันทึกข้อมูลของ traffic (src/dst IP, port, protocol, bytes, **action ACCEPT/REJECT**) ระดับ VPC/subnet/ENI และส่งไป S3, CloudWatch Logs หรือ Firehose ได้ โดยไม่ต้องติดตั้ง agent · Flow Logs ไม่เก็บ payload ของแพ็กเก็ต (เก็บเฉพาะ metadata) · CloudTrail บันทึก API calls ไม่ใช่ network traffic · Traffic Mirroring คัดลอกแพ็กเก็ตจริงไปยัง appliance/NLB เพื่อตรวจสอบ ส่งตรงไป S3 ไม่ได้ และไม่แสดง action ACCEPT/REJECT"
    },
    {
      "q": "บริษัทมี VPC A, VPC B และ VPC C ในหนึ่ง Region โดย A peer กับ B และ B peer กับ C ทีมต้องการให้ instance ใน A สื่อสารกับ instance ใน C ได้ ใช้ **VPC Peering เท่านั้น** (ไม่ใช้ Transit Gateway) และ CIDR ของทั้งสาม VPC ไม่ซ้อนทับกัน ควรทำอย่างไร?",
      "options": [
        "เพิ่ม route ใน A ที่ส่ง traffic ของ CIDR ฝั่ง C ผ่าน peering ของ A-B ไปยัง B",
        "แก้ Security Group ใน B ให้ส่งต่อ traffic จาก A ไปยัง C",
        "เปิดฟีเจอร์ transitive routing บน peering connection ของ A-B และ B-C",
        "สร้าง peering connection ระหว่าง A และ C โดยตรง และอัปเดต route table ทั้งสองฝั่ง"
      ],
      "answerIndex": 3,
      "explanation": "VPC Peering **ไม่เป็น transitive**: A-B และ B-C ไม่ได้ทำให้ A คุยกับ C ได้ ต้องสร้าง peering **A-C โดยตรง** และอัปเดต route table ทั้งสองฝั่ง (ถ้ามีหลาย VPC มากควรใช้ Transit Gateway) · route ผ่าน B ไม่ทำงานเพราะ peering ไม่ forward traffic ของ VPC อื่น · Security Group ไม่ใช่ตัวส่งต่อ traffic · ไม่มีฟีเจอร์ transitive routing บน peering connection"
    },
    {
      "q": "ทีมพยายามสร้าง VPC Peering ระหว่าง VPC ของบริษัทที่ใช้ CIDR `10.0.0.0/16` กับ VPC ของ partner ที่เป็น account อื่นใน Region เดียวกันซึ่งก็ใช้ `10.0.0.0/16` เช่นกัน การสร้าง request ล้มเหลว และต้องการเชื่อมสองเครือข่ายนี้โดยใช้ VPC Peering ปัญหาหลักคืออะไร?",
      "options": [
        "CIDR ของสอง VPC ซ้อนทับกัน ซึ่ง VPC Peering ไม่อนุญาตให้สร้าง",
        "VPC Peering ใช้ข้าม AWS account ไม่ได้ ต้องเป็น account เดียวกันเท่านั้น",
        "Security Group ฝั่ง partner ต้องอนุญาต traffic จาก CIDR ของบริษัทก่อน จึงจะสร้าง peering request ได้",
        "VPC Peering ต้องมี Internet Gateway แนบกับทั้งสองฝั่งก่อนจึงจะสร้างได้"
      ],
      "answerIndex": 0,
      "explanation": "VPC Peering **ไม่อนุญาตให้ CIDR ซ้อนทับกัน** เพราะ routing ระหว่างสองเครือข่ายจะกำกวม ต้องออกแบบ CIDR ไม่ซ้ำก่อนสร้าง · peering ใช้ข้าม account ได้ (ต้องให้ฝั่งปลายทาง accept) และข้าม Region ได้ด้วย (inter-Region peering) · Security Group มีผลกับ traffic หลังเชื่อมต่อแล้ว ไม่ใช่เงื่อนไขของการสร้าง peering request · peering ไม่ต้องใช้ Internet Gateway เพราะ traffic วิ่งบน AWS private network"
    },
    {
      "q": "แอป data processing ของบริษัท media ใน private subnet อ่านเขียนข้อมูลกับ S3 bucket ใน Region เดียวกันหลายร้อย GB ต่อวัน ปัจจุบัน traffic ผ่าน NAT Gateway ทำให้ค่า data processing สูงมาก ทีมต้องการให้ traffic ไป S3 **ไม่ผ่าน NAT Gateway และไม่ออก internet** โดย **ค่าใช้จ่ายต่ำที่สุด** และไม่ต้องเข้าถึง S3 จาก on-premises ควรใช้อะไร?",
      "options": [
        "Interface VPC Endpoint (AWS PrivateLink) สำหรับ S3 ใน private subnet",
        "Gateway VPC Endpoint สำหรับ S3 พร้อม route table entry",
        "NAT Gateway เพิ่มอีกหนึ่งตัวในแต่ละ AZ พร้อม route ไปยัง S3 โดยตรง",
        "Site-to-Site VPN จาก VPC ไปยัง S3 ผ่าน Virtual Private Gateway"
      ],
      "answerIndex": 1,
      "explanation": "**Gateway VPC Endpoint** สำหรับ S3 (และ DynamoDB) **ไม่มีค่าใช้จ่าย** ทำงานผ่าน route table entry และไม่ผ่าน NAT/internet จึงถูกที่สุดเมื่อไม่ต้องการเข้าถึงจาก on-premises · Interface Endpoint สำหรับ S3 ทำได้และเข้าถึงจาก on-premises ได้ แต่คิดค่า endpoint ต่อชั่วโมงและค่า data processing · NAT Gateway ยังคิดค่า data processing ต่อ GB และ traffic ออกผ่าน internet path · Site-to-Site VPN ใช้เชื่อม on-premises กับ VPC ไม่ใช่เส้นทางสู่ S3 และมีค่าใช้จ่ายต่อ connection"
    },
    {
      "q": "ระบบ on-premises ของบริษัทผลิตต้องเรียก API ของ Amazon SQS ที่ใช้ผ่าน VPC endpoint ใน VPC ของ AWS โดยมี Direct Connect เชื่อมอยู่แล้ว และนโยบายกำหนดว่า traffic **ต้องไม่ออกผ่าน internet** ทีมต้องเลือกชนิด VPC endpoint ที่ใช้เข้าถึงจาก on-premises ได้ ควรเลือกอะไร?",
      "options": [
        "Gateway Endpoint เพราะเข้าถึงจาก on-premises ได้โดยเพิ่ม route table entry ฝั่ง Direct Connect",
        "Gateway Endpoint โดยผูก Security Group ของ on-premises กับ endpoint เพื่อควบคุมการเข้าถึง",
        "Interface Endpoint (AWS PrivateLink) เพราะมี private IP ใน VPC ที่ on-premises เข้าถึงผ่าน Direct Connect หรือ VPN ได้",
        "NAT Gateway ที่มี route จาก on-premises ไปยัง public endpoint ของ SQS ผ่าน Direct Connect"
      ],
      "answerIndex": 2,
      "explanation": "**Interface Endpoint (PrivateLink)** สร้าง ENI ที่มี private IP ใน subnet ของ VPC จึงเข้าถึงได้จาก on-premises ผ่าน Direct Connect/VPN โดยไม่ผ่าน internet และรองรับบริการส่วนใหญ่ รวมถึง SQS · Gateway Endpoint (S3, DynamoDB) ทำงานผ่าน route table ใน VPC เท่านั้น **เข้าถึงจาก on-premises ไม่ได้** · Gateway Endpoint ไม่ผูก Security Group (Security Group ใช้กับ Interface Endpoint) · NAT Gateway ใช้ให้ resource ใน VPC ออก internet ไม่ใช่ให้ on-premises เข้า และ public endpoint ของ SQS อยู่บน internet"
    },
    {
      "q": "บริษัทต้องเชื่อมต่อ data center กับ VPC ภายในสองสามวันเพื่อทำ migration ฐานข้อมูลชั่วคราว ต้องการ **การเข้ารหัสในตัวระหว่างทาง** ตั้งค่าได้เร็ว และค่าใช้จ่ายต่ำ ไม่ต้องการสั่งเดินสาย physical กับ partner ใด ๆ ควรเลือกอะไร?",
      "options": [
        "AWS Direct Connect ที่ provision physical connection แบบ dedicated พร้อมเปิดใช้ MACsec",
        "VPC Peering ระหว่าง VPC กับเครือข่าย on-premises ผ่าน peering connection ที่ขอจาก AWS",
        "AWS Direct Connect ร่วมกับ Direct Connect Gateway เพื่อเชื่อมหลาย VPC เข้ากับ on-premises",
        "AWS Site-to-Site VPN (IPsec) ผ่าน Virtual Private Gateway และ Customer Gateway"
      ],
      "answerIndex": 3,
      "explanation": "**Site-to-Site VPN** ใช้ IPsec เข้ารหัส traffic ผ่าน internet ตั้งค่าได้ภายในไม่กี่นาทีถึงชั่วโมง ไม่ต้องมี physical circuit และค่าใช้จ่ายต่ำ เหมาะกับการเชื่อมชั่วคราว · Direct Connect ต้อง provision circuit ใช้เวลาหลายสัปดาห์ ราคาสูง และโดยปกติ traffic ไม่ถูกเข้ารหัสเอง (MACsec ใช้ได้เฉพาะ dedicated connection บางรุ่น) · VPC Peering เชื่อมระหว่าง VPC กับ VPC เท่านั้น ไม่รองรับ on-premises · Direct Connect Gateway ก็ยังต้องมี Direct Connect connection ซึ่งไม่ตรงกับ 'สองสามวัน'"
    },
    {
      "q": "บริษัทวิจัยจีโนมต้องส่งข้อมูลหลายสิบ TB ต่อวันจาก data center ไป AWS อย่างต่อเนื่องหลายปี ต้องการ **bandwidth สูงสม่ำเสมอและ latency ที่คาดเดาได้** ไม่ต้องการพึ่ง public internet และยอมให้เวลาตั้งค่านานหลายสัปดาห์ ควรเลือกอะไร?",
      "options": [
        "AWS Direct Connect ซึ่งเป็น dedicated private connection",
        "AWS Site-to-Site VPN สองเส้นแบบ ECMP เพื่อให้ได้ throughput รวมสูงขึ้น",
        "VPC Peering ระหว่าง VPC กับ data center ผ่าน Transit Gateway",
        "AWS Snowball Edge ที่ส่งอุปกรณ์ไปรับข้อมูลเป็นรอบ ๆ ทุกสัปดาห์"
      ],
      "answerIndex": 0,
      "explanation": "**Direct Connect** ให้ dedicated private connection (1/10/100 Gbps) พร้อม bandwidth สม่ำเสมอ latency คาดเดาได้ และไม่ผ่าน public internet เหมาะกับการถ่ายข้อมูลปริมาณมากต่อเนื่อง ยอมเวลาตั้งค่านานได้ · Site-to-Site VPN วิ่งบน internet ประสิทธิภาพขึ้นกับสภาพ internet และแต่ละ tunnel มี throughput จำกัด · VPC Peering/Transit Gateway เชื่อมระหว่าง VPC ด้วยกัน (หรือ attach VPN/DX) แต่ไม่ใช่ช่องทางเชื่อม data center ในตัวเอง · Snowball เหมาะกับ migration ครั้งเดียวแบบ offline ไม่ใช่การส่งต่อเนื่องแบบ network"
    },
    {
      "q": "ทีมออกแบบระบบ three-tier บน AWS ประกอบด้วย ALB, application tier และ database tier ใน VPC เดียว ต้องการให้ **เฉพาะ application tier เท่านั้นที่เข้าถึง database ได้** และ application tier รับ traffic จาก load balancer เท่านั้น โดยทีมไม่ต้องการแก้ rule ทุกครั้งที่ instance scale เข้าออก ควรออกแบบอย่างไร?",
      "options": [
        "ใช้ NACL อนุญาต CIDR ของ subnet แต่ละ tier ให้คุยกันแล้วปล่อย Security Group เป็นค่า default",
        "ใช้ Security Group chain: ALB SG เป็น source ของ App SG และ App SG เป็น source ของ DB SG",
        "วาง database ใน public subnet เดียวกับ application tier และจำกัดด้วย Security Group ที่อนุญาตเฉพาะ port ของ database",
        "ให้ Security Group ของ DB อนุญาต CIDR ทั้ง VPC ที่ port ของ database เพราะ traffic ภายใน VPC เชื่อถือได้"
      ],
      "answerIndex": 1,
      "explanation": "**Security Group chaining** อ้างอิง SG เป็น source ระหว่าง tier (ALB SG → App SG → DB SG) ทำให้ผ่านได้เฉพาะ resource ที่แนบ SG ของ tier ก่อนหน้า และไม่ต้องแก้ rule เมื่อ IP เปลี่ยนเพราะ scale · NACL ระดับ subnet กว้างกว่า stateless และ SG default ไม่ได้จำกัดการเข้าถึงให้เฉพาะ tier · database ใน public subnet เพิ่มพื้นผิวโจมตี ไม่ควรทำแม้จำกัดด้วย SG · CIDR ทั้ง VPC ให้ทุก resource ใน VPC เข้าถึง database ได้ ไม่ใช่เฉพาะ app tier"
    },
    {
      "q": "ทีมกำลังออกแบบ VPC ใหม่และต้องการ CIDR block ที่ **ใหญ่ที่สุดเท่าที่ AWS อนุญาต** สำหรับ VPC (primary CIDR) โดย on-premises ใช้ช่วง `172.16.0.0/12` อยู่และต้องเชื่อมต่อกันผ่าน VPN ในอนาคต ทีมต้องการให้ไม่ซ้อนทับกับ on-premises ควรเลือก CIDR block ใด?",
      "options": [
        "ใช้ CIDR block 10.0.0.0/8",
        "ใช้ CIDR block 172.16.0.0/12",
        "ใช้ CIDR block 10.0.0.0/16",
        "ใช้ CIDR block 192.168.0.0/32"
      ],
      "answerIndex": 2,
      "explanation": "VPC รองรับ CIDR ขนาดตั้งแต่ **/16 (ใหญ่สุด) ถึง /28 (เล็กสุด)** และ `10.0.0.0/16` ไม่ซ้อนทับกับ `172.16.0.0/12` ของ on-premises · `10.0.0.0/8` ใหญ่เกินกว่า /16 ที่ AWS อนุญาต จึงสร้างไม่ได้ · `172.16.0.0/12` ซ้อนทับกับ on-premises เองทั้งหมด และก็ใหญ่กว่า /16 · `192.168.0.0/32` เล็กกว่า /28 ที่อนุญาต (และไม่ใช่ block ที่ใหญ่ที่สุด)"
    },
    {
      "q": "ทีมของบริษัทค้าปลีกตรวจปัญหา connection ที่ไม่ผ่านไปยัง instance พบว่า VPC Flow Logs แสดง REJECT สำหรับ traffic ขาเข้าที่ port 8443 ในขณะที่ Security Group ของ instance อนุญาต inbound TCP 8443 จาก source ที่ถูกต้องแล้ว ทีมต้องการหาว่า traffic ถูกปฏิเสธที่ชั้นไหนต่อ ขั้นตรวจถัดไปที่เหมาะสมที่สุดคืออะไร?",
      "options": [
        "ตรวจ Security Group outbound rule ว่าอนุญาต response กลับหรือไม่ เพราะ SG ไม่ใช่ stateful",
        "ตรวจ route table ของ subnet ว่ามี route ไปยัง Internet Gateway สำหรับ port 8443 หรือไม่",
        "ตรวจ MTU ของ instance ว่าตั้ง jumbo frame ไม่ตรงกับ path ของ traffic ขาเข้าหรือไม่",
        "ตรวจ Network ACL ของ subnet ว่ามี deny rule หรือไม่อนุญาต ephemeral ports ขาออก"
      ],
      "answerIndex": 3,
      "explanation": "เมื่อ SG อนุญาตแล้วแต่ยังมี REJECT ในชั้น network ผู้ต้องสงสัยถัดไปคือ **NACL** ของ subnet (deny rule หรือขาด ephemeral port เพราะ stateless) เนื่องจาก NACL ทำหน้าที่คู่กับ SG ในเส้นทางเดียวกัน · SG เป็น stateful จึงไม่ต้องมี outbound rule สำหรับ response ของ connection ที่อนุญาตแล้ว · route table ไปยัง IGW เกี่ยวกับการเข้าถึงอินเทอร์เน็ต ไม่ทำให้เกิด REJECT ใน Flow Logs ของ port เฉพาะ · MTU ทำให้ packet ถูกทิ้งหรือแตก ไม่ใช่การ REJECT ตามกฎ"
    },
    {
      "q": "ทีมของบริษัท SaaS ขนาดเล็กกำลังเปรียบเทียบ NAT Gateway กับ NAT Instance สำหรับ private subnet ที่ต้องดึง package จาก internet พวกเขาต้องการ **ไม่ต้อง patch ระบบปฏิบัติการหรือดูแล scaling เอง** และต้องการ bandwidth ที่ปรับตามโหลดอัตโนมัติ ควรเลือกอย่างไร?",
      "options": [
        "NAT Gateway เพราะ AWS บริหารจัดการให้และ scale bandwidth ได้ถึง 100 Gbps โดยอัตโนมัติ",
        "NAT Instance เพราะ AWS patch ระบบปฏิบัติการให้และ scale bandwidth ตามขนาด instance อัตโนมัติ",
        "NAT Instance เพราะใช้ Security Group และเป็น bastion host ได้ในตัว จึงดูแลน้อยกว่า",
        "NAT Gateway เพราะใช้ Security Group ควบคุมได้และใช้เป็น bastion host ได้ในตัวเดียวกัน"
      ],
      "answerIndex": 0,
      "explanation": "**NAT Gateway** เป็น managed service: AWS patch และ scale bandwidth ให้ (ถึง 100 Gbps) มี redundancy ภายใน AZ ตรงกับข้อกำหนดไม่ต้องดูแลเอง · NAT Instance เป็น EC2 ธรรมดา ต้อง patch เอง เลือกขนาด instance เอง และต้องทำ HA เอง AWS ไม่ได้ patch ให้ · NAT Instance ใช้ Security Group และทำเป็น bastion ได้จริงแต่เป็นภาระดูแลเพิ่ม ไม่ใช่ข้อดีตามเงื่อนไข · NAT Gateway ไม่รองรับ Security Group (ใช้ NACL ที่ subnet) และใช้เป็น bastion ไม่ได้"
    },
    {
      "q": "ทีมสร้าง Private Hosted Zone สำหรับ `db.corp.internal` แล้ว associate กับ VPC แล้ว แต่ EC2 ใน VPC ยัง resolve ชื่อนี้ไม่ได้ ตรวจพบว่า VPC ปิด DNS attribute ไว้ ทีมต้อง **ตั้งค่า attribute ของ VPC ให้ถูกต้อง** เพื่อให้ private hosted zone ใช้งานได้ ควรทำอย่างไร?",
      "options": [
        "เปิดเฉพาะ `enableDnsHostnames` เพราะ `enableDnsSupport` เปิดอยู่เสมอและแก้ไขไม่ได้",
        "เปิดทั้ง `enableDnsSupport` และ `enableDnsHostnames` ของ VPC ที่ associate กับ zone",
        "สร้าง DHCP options set ใหม่ที่ชี้ DNS server ไปที่ public resolver แล้วปิด `enableDnsSupport`",
        "เปิดเฉพาะ `enableDnsSupport` เพราะ `enableDnsHostnames` ใช้กับ public DNS hostname เท่านั้น"
      ],
      "answerIndex": 1,
      "explanation": "private hosted zone ต้องให้ VPC เปิดทั้ง `enableDnsSupport` (ให้ Route 53 Resolver ตอบ query) และ `enableDnsHostnames` จึงจะ resolve ชื่อใน zone ได้ · `enableDnsSupport` ปรับเปลี่ยนได้และไม่ได้เปิดอยู่เสมอ · DHCP options ที่ชี้ไป public resolver ทำให้ไม่ผ่าน Route 53 Resolver จึงไม่เห็น private zone · เปิดเพียง attribute เดียวไม่เพียงพอสำหรับ private hosted zone"
    },
    {
      "q": "วิศวกรสร้าง custom NACL ใหม่เพื่อแทนที่ default NACL ของ subnet ในระบบ staging และผูกกับ subnet ทันทีโดยยังไม่ได้เพิ่ม rule ใด ๆ เลย ขณะที่ Security Group ของ instance ยัง allow ทุก traffic อยู่ ผลที่เกิดขึ้นกับ traffic ของ instance ใน subnet นั้นคืออะไร?",
      "options": [
        "ทุก traffic ถูก allow เหมือน default NACL เพราะ Security Group allow อยู่ จึงยังไม่มีผลกระทบ",
        "เฉพาะ inbound ถูก deny ส่วน outbound ยัง allow เพราะ NACL เป็น stateful",
        "ทุก traffic ทั้งขาเข้าและขาออกถูก deny จนกว่าจะเพิ่ม allow rule ใน NACL",
        "Security Group เข้ามาทำหน้าที่แทนและตัดสินว่า traffic ผ่านได้หรือไม่เพียงลำพัง"
      ],
      "answerIndex": 2,
      "explanation": "**custom NACL** ที่สร้างใหม่ **deny ทุก traffic ทั้ง inbound และ outbound** เป็นค่าเริ่มต้นจนกว่าจะเพิ่ม allow rule (ต่างจาก default NACL ที่ allow ทั้งหมด) และ NACL ถูกประเมินก่อนถึง Security Group ที่ระดับ subnet · SG allow ไม่ override NACL deny เพราะ traffic ต้องผ่านทั้งสองชั้น · NACL เป็น stateless ไม่ใช่ stateful และ deny ทั้งสองทิศทาง · SG ไม่ได้ทำหน้าที่แทน NACL"
    }
  ]
};

export default topic;
