import type { Topic } from "../types";

const topic: Topic = {
  "slug": "vpc",
  "no": "07",
  "title": "VPC Fundamentals",
  "subtitle": "เครือข่ายพื้นฐานบน AWS สำหรับ DVA-C03 ตามคอร์ส Stephane Maarek",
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
          "text": "**Amazon VPC (Virtual Private Cloud)** คือ **virtual network** ส่วนตัวของคุณบน AWS อยู่ใน **Region เดียว**"
        },
        {
          "type": "bulletList",
          "items": [
            "เปรียบเหมือน data center เสมือนที่คุณคุมเอง ทั้งการแบ่ง subnet, routing และ security",
            "แล้วค่อย launch resources เช่น **EC2 instances** ลงไปใน VPC"
          ]
        },
        {
          "type": "paragraph",
          "text": "เมื่อสร้าง VPC ต้องกำหนด **CIDR range** (Classless Inter-Domain Routing) คือช่วง private IP ที่ VPC ใช้ เช่น `10.0.0.0/16` (เลขหลัง / ยิ่งน้อย ช่วง IP ยิ่งใหญ่)"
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
          "text": "**Subnet** คือช่วงย่อยที่แบ่งมาจาก CIDR ของ VPC ต้องจำว่า **subnet 1 ตัวอยู่ใน Availability Zone (AZ) เดียวเท่านั้น** ข้าม AZ ไม่ได้ ดังนั้นถ้าอยากได้ high availability ต้องสร้าง subnet กระจายหลาย AZ"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "กับดักข้อสอบ: AWS **reserve 5 IP** ในทุก subnet (ไม่ใช่ 2) คือ network address, VPC router, DNS, เผื่ออนาคต และ broadcast ตัวอย่าง subnet `/24` มี 256 IP แต่ใช้ได้จริง **251** IP"
        },
        {
          "type": "subCard",
          "title": "Public Subnet",
          "desc": "Subnet ที่ route table มี route ไปยัง **Internet Gateway (IGW)** ทำให้ออก internet ได้ และ internet เข้าถึงได้โดยตรง มักวาง **Load Balancer**, **NAT Gateway** และ bastion host (เครื่องกลางสำหรับ SSH เข้าไปยังเครื่องใน private subnet) ไว้ที่นี่"
        },
        {
          "type": "subCard",
          "title": "Private Subnet",
          "desc": "Subnet ที่**ไม่มี** route ตรงไปยัง IGW จึงถูกเข้าถึงจาก internet ไม่ได้ ใช้วาง application servers และ databases ถ้าต้องออก internet (เช่นดึง update) ให้ผ่าน **NAT Gateway** ที่อยู่ใน public subnet"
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
          "text": "ทั้งคู่ให้ instance ใน **private subnet ออก internet ได้ทางเดียว (outbound)** เช่นเพื่อโหลด patches/updates ส่วน internet จะเริ่ม connection เข้ามาเองไม่ได้ ทั้ง NAT Gateway และ NAT Instance ต้องวางใน **public subnet**"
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
          "body": "กับดัก: **NAT Gateway 1 ตัวอยู่ใน AZ เดียว** ถ้าต้องการ HA ให้สร้าง NAT Gateway ทุก AZ และให้ private subnet แต่ละ AZ route ไป NAT Gateway ของ AZ ตัวเอง ถ้า NAT ของ AZ ไหนล่ม เฉพาะ subnet ใน AZ นั้นจะออก internet ไม่ได้"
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
          "text": "ทั้งสองเป็น firewall แต่ทำงานคนละระดับและคนละพฤติกรรม เป็นหัวข้อที่ออกสอบบ่อยมาก (ENI = Elastic Network Interface การ์ดเครือข่ายเสมือนที่ผูกกับ instance)"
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
          "body": "กับดัก NACL stateless: NACL ไม่จำการเชื่อมต่อ จึงไม่ allow response ให้อัตโนมัติ ต้องเปิด **ephemeral ports (1024-65535)** ใน outbound rule สำหรับ response กลับ ไม่งั้นใช้งานไม่ได้แม้ inbound เปิดแล้ว"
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
          "text": "**VPC Peering** เชื่อม VPC สองตัวผ่าน AWS network ให้คุยกันด้วย private IP เหมือนอยู่ network เดียวกัน peer ข้าม Region และข้าม Account ได้"
        },
        {
          "type": "bulletList",
          "items": [
            "**CIDR ห้ามทับซ้อน (must not overlap)** มิฉะนั้น routing จะกำกวม",
            "**Non-transitive** (ไม่ส่งต่อทอดกัน): ถ้า A peer B และ B peer C แล้ว A กับ C ยังคุยกันไม่ได้ ต้องสร้าง peering A-C เพิ่มเอง",
            "ต้อง **update route tables** ทั้งสองฝั่งเพื่อให้รู้เส้นทางไปยัง CIDR ของอีกฝั่ง",
            "สามารถอ้างอิง **Security Group ของ peer VPC** ได้ (ใน Region เดียวกัน)"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "กับดักที่ออกบ่อย: VPC Peering เป็น **non-transitive** — ห้ามเข้าใจผิดว่าเชื่อมต่อทอดกันได้ ถ้ามีหลาย VPC ต้องเชื่อมกันแบบ full mesh หรือพิจารณาใช้ **Transit Gateway** (ตัวกลางศูนย์กลางที่ VPC หลายตัวมาต่อเข้าด้วยกัน) แทน"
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
        },
        {
          "type": "heading",
          "text": "Endpoint Policy - คุมว่าใครทำอะไรผ่าน endpoint ได้"
        },
        {
          "type": "paragraph",
          "text": "Endpoint ทำให้ traffic ไม่ออก internet แต่ยังต้องการกฎคุมว่าใครทำอะไรได้ผ่านทางนี้ นั่นคือ endpoint policy:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Endpoint policy** คือ resource-based policy (JSON) ที่แนบกับ VPC endpoint เพื่อกำหนดว่า principal ไหนทำ action อะไรผ่าน endpoint นี้ได้",
            "ถ้าไม่แนบ จะได้ **default policy** ที่ allow ทุกอย่าง (Principal `*`, Action `*`, Resource `*`)",
            "Endpoint policy **ไม่ได้แทนที่** IAM policy หรือ resource policy (เช่น S3 bucket policy) ต้องผ่านทุกชั้นพร้อมกัน",
            "ตัวอย่าง: endpoint policy ที่ allow เฉพาะ bucket `my-secure-bucket` ทำให้ใช้ endpoint นี้เข้า bucket อื่นไม่ได้",
            "บริการบางตัวไม่รองรับ endpoint policy ถ้าไม่รองรับจะเข้าถึงได้เต็มที่ผ่าน endpoint",
            "แก้ policy แล้วอาจใช้เวลาไม่กี่นาทีกว่าจะมีผล"
          ]
        },
        {
          "type": "heading",
          "text": "จำกัด S3 bucket ให้เข้าได้เฉพาะผ่าน endpoint"
        },
        {
          "type": "paragraph",
          "text": "ถ้าต้องการให้ข้อมูลใน S3 เข้าถึงได้เฉพาะจากภายใน VPC ให้เขียน condition ใน bucket policy ดังนี้:"
        },
        {
          "type": "bulletList",
          "items": [
            "ใน **bucket policy** ใช้ condition `aws:SourceVpce` เพื่อ deny ทุก request ที่ไม่ได้มาจาก endpoint ที่ระบุ (ใส่แค่ endpoint ID เช่น `vpce-1a2b3c4d`)",
            "ใช้ `aws:SourceVpc` ถ้าอยากอนุญาตทั้ง VPC ที่อาจมีหลาย endpoint",
            "**`aws:SourceIp` ใช้ไม่ได้** กับ request ที่ผ่าน VPC endpoint เพราะ S3 เห็นเป็น private IP ให้ใช้ `aws:VpcSourceIp` แทน",
            "ระวัง: policy แบบนี้ทำให้เข้า bucket ผ่าน Console ไม่ได้ด้วย (เพราะ request จาก Console ไม่ได้มาจาก endpoint) และถ้าใส่ ID ผิดอาจล็อกตัวเองออกจาก bucket"
          ]
        },
        {
          "type": "heading",
          "text": "Private DNS และ Troubleshooting"
        },
        {
          "type": "paragraph",
          "text": "**Private DNS** = ให้ชื่อ DNS ปกติของบริการ (ที่โค้ดใช้อยู่แล้ว) ชี้มาที่ endpoint ใน VPC แทนที่จะชี้ออก internet ส่วนข้างล่างคือข้อควรรู้และจุดเช็คเมื่อใช้ไม่ได้:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Interface endpoint** เปิด **Private DNS** ได้ เมื่อเปิดแล้ว โค้ดเรียกชื่อ DNS ปกติของบริการ (เช่น `sqs.us-east-1.amazonaws.com`) แล้ว traffic จะวิ่งผ่าน endpoint เอง ไม่ต้องแก้โค้ด",
            "ถ้าไม่เปิด Private DNS ต้องระบุ endpoint URL เองใน SDK/CLI (`--endpoint-url`)",
            "ถ้าใช้ DNS ของ Amazon ต้องเปิด **DNS resolution และ DNS hostnames** ของ VPC",
            "Gateway endpoint ใช้ได้เฉพาะใน Region เดียวกับ bucket และ **ไม่ขยายออกนอก VPC** (VPN, peering, Transit Gateway, Direct Connect ใช้ไม่ได้)",
            "เข้า S3 ผ่าน endpoint ไม่ได้ ให้เช็ค: endpoint policy, DNS settings ของ VPC, route table (ต้องมี route ไป endpoint), security group outbound, bucket policy และ IAM permission"
          ]
        },
        {
          "type": "heading",
          "text": "PrivateLink กับบริการ AI (DVA-C03)"
        },
        {
          "type": "paragraph",
          "text": "การเรียก **Amazon Bedrock** จากแอปใน VPC ให้ traffic ไม่ออก internet ทำได้ด้วย **interface endpoint (AWS PrivateLink)** ไม่ต้องใช้ IGW, NAT, VPN หรือ Direct Connect และ instance ไม่ต้องมี public IP"
        },
        {
          "type": "bulletList",
          "items": [
            "สร้าง interface endpoint ตามชนิดของ API (Bedrock แยก endpoint ตามประเภทการเรียก ต้องสร้างให้ตรงกับ API ที่แอปใช้):",
            "`com.amazonaws.<region>.bedrock` (control plane = API จัดการ/ตั้งค่า)",
            "`bedrock-runtime` (เรียก model เช่น `InvokeModel`/`Converse`)",
            "`bedrock-agent` (build-time ของ Agents)",
            "`bedrock-agent-runtime` (เรียก Agents/Knowledge Bases)",
            "เปิด **Private DNS** แล้วเรียก `bedrock-runtime.<region>.amazonaws.com` ตามปกติ traffic จะไปผ่าน endpoint โดยไม่ต้องแก้โค้ด",
            "แนบ **endpoint policy** เพื่อจำกัด action เช่น allow เฉพาะ `bedrock:InvokeModel` และ `bedrock:InvokeModelWithResponseStream`",
            "หลักคิดเดียวกันใช้กับบริการอื่น เช่น SQS, Secrets Manager, CloudWatch Logs"
          ]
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
              "นาน (หลายสัปดาห์ถึงหลายเดือน ต้อง provision physical)"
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
          "text": "สรุปสั้นๆ สำหรับทบทวนก่อนสอบ"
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
      "q": "A logistics company creates the subnet `10.0.1.0/24` for application servers that run in an Auto Scaling group. The team plans to scale up to the number of IP addresses that are actually available. The team needs to calculate the **total number of usable IP addresses in this subnet**, before accounting for addresses used by other resources. How many IP addresses should the team plan for?",
      "options": [
        "251 IP addresses, because AWS reserves 5 IP addresses in every subnet",
        "254 IP addresses, because AWS reserves only the network address and the broadcast address of a subnet",
        "256 IP addresses, because a /24 CIDR block makes every address in the subnet usable",
        "250 IP addresses, because AWS reserves 6 IP addresses in every subnet within the same VPC"
      ],
      "answerIndex": 0,
      "explanation": "A /24 has 256 IP addresses and AWS reserves **5 IP addresses** in every subnet (network address, VPC router, DNS, future use, and broadcast), which leaves **251** usable · 254 is the generic networking calculation that reserves only 2 addresses, which is not the AWS rule · 256 is not possible because the network and broadcast addresses, plus the addresses AWS reserves, cannot be assigned to instances · 250 is wrong because AWS reserves 5 addresses, not 6"
    },
    {
      "q": "A developer at a startup launches an EC2 instance in a subnet named `public-1a`, and a public IPv4 address is assigned to the instance. The VPC has an internet gateway attached, and the security group allows all outbound traffic. However, the instance cannot `curl` out to the internet and external users cannot reach port 80. What is the **most common cause** that the team should check FIRST?",
      "options": [
        "Check that the VPC has more than one internet gateway attached to support outbound traffic",
        "Check that the route table associated with the subnet has a `0.0.0.0/0` route that targets the internet gateway",
        "Check that the instance's security group specifies the correct subnet name as the source in its inbound rule",
        "Check that the VPC's network ACL is the default network ACL, which denies all traffic by default"
      ],
      "answerIndex": 1,
      "explanation": "A subnet is public only if its **route table has `0.0.0.0/0` → internet gateway** (the subnet name is just a label). Without this route, traffic cannot reach the internet even when a public IP address is assigned and an internet gateway is attached · A VPC needs only one internet gateway (multiple cannot be attached) · A security group cannot use a subnet name as a source (it accepts a CIDR block or a security group) · The default network ACL **allows** all traffic, it does not deny it"
    },
    {
      "q": "A financial company runs a batch application on EC2 instances in a private subnet. The instances must regularly download OS patches and packages from the internet. The security team requires that **the internet must not be able to initiate connections to the instances**, and the small infrastructure team does not want to patch or scale instances for NAT themselves. What should the team use?",
      "options": [
        "A NAT instance in a public subnet with the source/destination check disabled on the instance",
        "An internet gateway with a route from the private subnet directly to it for all destinations",
        "A NAT gateway placed in a public subnet, with a route from the private subnet to the NAT gateway",
        "A NAT gateway placed in the same private subnet as the application servers to reduce hops"
      ],
      "answerIndex": 2,
      "explanation": "A **NAT gateway** is a managed service placed in a **public subnet** (which has a route to the internet gateway). It lets instances in a private subnet initiate outbound connections to the internet while preventing the internet from initiating connections to them, and AWS handles patching and scaling · A NAT instance works but requires you to patch it, configure the source/destination check, and scale it yourself, which conflicts with the operational-overhead requirement · Routing directly to an internet gateway from a private subnet would make the subnet public and let instances with public IPs be reached from the internet · A NAT gateway in a private subnet has no path to the internet gateway, so it cannot work"
    },
    {
      "q": "An e-commerce company's production system has private subnets in 3 Availability Zones but uses only a single zonal NAT gateway in AZ-a. All subnets use the same route table that points to that NAT gateway. When AZ-a has an issue, every AZ immediately loses outbound internet connectivity. The team needs **better high availability that does not depend on a single AZ** and does not want to pay for unnecessary cross-AZ data transfer. How should the team change the design?",
      "options": [
        "Add a second NAT gateway in AZ-a and route all private subnets to both gateways to distribute load",
        "Add a second Elastic IP address to the existing NAT gateway in AZ-a to provide cross-AZ redundancy",
        "Replace the NAT gateway with NAT instances in an Auto Scaling group across 3 AZs, with all subnets using the same route",
        "Create a NAT gateway in every AZ and point each AZ's route table to the NAT gateway in its own AZ"
      ],
      "answerIndex": 3,
      "explanation": "A zonal NAT gateway is a resource **bound to a single AZ** (redundant within that AZ; a Regional NAT gateway that spans AZs automatically now exists, but the exam usually asks about the zonal, per-AZ design). The correct HA design is one NAT gateway per AZ, with each AZ's route table pointing to the NAT gateway in the same AZ, so a failure in one AZ does not affect the other two and there are no cross-AZ charges · A second NAT gateway in the same AZ fails together with the AZ, and a route table can have only one default route target · An additional EIP does not make a NAT gateway span AZs · NAT instances in an ASG require you to manage failover yourself, which is more complex, and the route table still points to a single instance"
    },
    {
      "q": "The security team at a gaming company finds in the logs that a single attacker IP address is sending a large number of requests to the web tier in a public subnet. The team needs to **block only this IP address** at the subnet level, while traffic from other users continues to be accepted and without editing the security group of each instance individually. What should the team do?",
      "options": [
        "Add a deny rule for that IP address to the subnet's network ACL, using a rule number lower than the allow rules",
        "Add a deny rule for that IP address to the web tier's security group",
        "Remove that IP address from the security group's inbound rules and add every other IP address that should be allowed instead",
        "Temporarily remove the route to the internet gateway from the subnet's route table"
      ],
      "answerIndex": 0,
      "explanation": "A **network ACL** supports both allow and **deny** rules and evaluates them in order from the lowest rule number to the highest, so a deny rule for a single IP address with a lower number than the allow rules works · Security groups have only allow rules and no deny rules · Converting the security group to an allow list of every other IP address is not practical for general internet users and requires editing each security group · Removing the route to the internet gateway cuts off internet access for the entire subnet and affects all legitimate users"
    },
    {
      "q": "A retail company creates a new custom network ACL and associates it with the public subnet of its web tier. The team adds an inbound rule that allows TCP 443 from 0.0.0.0/0 and an outbound rule that allows only TCP 80 and 443 to 0.0.0.0/0. The instance's security group also allows port 443, but users still cannot connect over HTTPS. What is the most likely cause?",
      "options": [
        "Network ACLs are stateful, so the outbound rule must be removed to let the connection's responses through",
        "Network ACLs are stateless, so an outbound rule must allow the ephemeral ports (1024-65535) for responses to reach the client",
        "The security group must open the ephemeral ports for both inbound and outbound traffic because the network ACL defers to it",
        "A new custom network ACL allows all traffic by default and conflicts with the security group rules"
      ],
      "answerIndex": 1,
      "explanation": "**Network ACLs are stateless**: they do not track connections, so inbound and outbound traffic must be allowed separately. The HTTPS response leaves on the client's **ephemeral port (1024-65535)**, so an outbound rule that allows only 80/443 drops the response · Network ACLs are not stateful (that describes security groups) · Security groups are stateful and do not need ephemeral ports opened · A new custom network ACL **denies all traffic** by default until allow rules are added (it is the default network ACL that allows everything)"
    },
    {
      "q": "A web server in an insurance company's VPC cannot connect to an RDS database. The team suspects that traffic is being **rejected** at the network layer, but does not know whether the security group or the network ACL is rejecting it. The team needs network-interface-level evidence that can be stored in Amazon S3 for later analysis, without installing an agent on the instance. What should the team use?",
      "options": [
        "Enable VPC Flow Logs and read the payload of the REJECTed packets to see the contents of the traffic",
        "Enable CloudTrail data events for S3 and RDS to see the rejected packet-level traffic",
        "Enable VPC Flow Logs with S3 as the destination and inspect the `action` field for ACCEPT or REJECT",
        "Enable VPC Traffic Mirroring directly to S3 so that the ACCEPT or REJECT action of every packet is visible"
      ],
      "answerIndex": 2,
      "explanation": "**VPC Flow Logs** record traffic information (source/destination IP, port, protocol, bytes, and the **ACCEPT/REJECT action**) at the VPC, subnet, or ENI level and can deliver it to S3, CloudWatch Logs, or Firehose without installing an agent · Flow Logs do not capture packet payloads (metadata only) · CloudTrail records API calls, not network traffic · Traffic Mirroring copies actual packets to an appliance or NLB for inspection, it cannot send directly to S3, and it does not show an ACCEPT/REJECT action"
    },
    {
      "q": "A company has VPC A, VPC B, and VPC C in one Region. A is peered with B, and B is peered with C. The team needs instances in A to communicate with instances in C using **VPC peering only** (no Transit Gateway). The CIDR blocks of the three VPCs do not overlap. What should the team do?",
      "options": [
        "Add a route in A that sends traffic for C's CIDR block through the A-B peering connection to B",
        "Modify the security group in B to forward traffic from A to C",
        "Enable the transitive routing feature on the A-B and B-C peering connections",
        "Create a peering connection directly between A and C and update the route tables on both sides"
      ],
      "answerIndex": 3,
      "explanation": "VPC peering is **not transitive**: A-B and B-C do not let A communicate with C. You must create a **direct A-C peering connection** and update the route tables on both sides (with many VPCs, Transit Gateway is preferable) · Routing through B does not work because a peering connection does not forward traffic from other VPCs · A security group does not forward traffic · There is no transitive routing feature on a peering connection"
    },
    {
      "q": "A team tries to create a VPC peering connection between the company's VPC, which uses CIDR block `10.0.0.0/16`, and a partner's VPC in a different account in the same Region that also uses `10.0.0.0/16`. The request fails, and the team still needs to connect the two networks using VPC peering. What is the main problem?",
      "options": [
        "The CIDR blocks of the two VPCs overlap, which VPC peering does not allow",
        "VPC peering cannot be used across AWS accounts and works only within the same account",
        "The partner's security group must first allow traffic from the company's CIDR block before a peering request can be created",
        "VPC peering requires an internet gateway to be attached to both VPCs before it can be created"
      ],
      "answerIndex": 0,
      "explanation": "VPC peering **does not allow overlapping CIDR blocks** because routing between the two networks would be ambiguous, so the CIDR blocks must be planned to be unique before the connection is created · Peering works across accounts (the accepter side must accept the request) and across Regions (inter-Region peering) · Security groups affect traffic after the connection is established, they are not a precondition for creating a peering request · Peering does not need an internet gateway because traffic travels over the AWS private network"
    },
    {
      "q": "A media company's data processing application in a private subnet reads and writes hundreds of GB per day to an S3 bucket in the same Region. Currently the traffic goes through a NAT gateway, which results in very high data processing charges. The team wants traffic to S3 to **bypass the NAT gateway and stay off the internet** at the **LOWEST cost**, and does not need to reach S3 from on premises. What should the team use?",
      "options": [
        "An interface VPC endpoint (AWS PrivateLink) for S3 in the private subnet",
        "A gateway VPC endpoint for S3 with a route table entry",
        "An additional NAT gateway in each AZ with a route directly to S3",
        "A Site-to-Site VPN from the VPC to S3 through a virtual private gateway"
      ],
      "answerIndex": 1,
      "explanation": "A **gateway VPC endpoint** for S3 (and DynamoDB) has **no additional charge**, works through a route table entry, and bypasses NAT and the internet, so it is the cheapest option when on-premises access is not required · An interface endpoint for S3 works and is reachable from on premises, but it incurs hourly endpoint charges and data processing charges · A NAT gateway still charges data processing per GB and sends traffic over the internet path · Site-to-Site VPN connects on premises to a VPC, it is not a path to S3, and it incurs charges per connection"
    },
    {
      "q": "A manufacturing company's on-premises system must call the Amazon SQS API through a VPC endpoint in an AWS VPC. A Direct Connect connection already exists, and the policy requires that traffic **must not traverse the internet**. The team must choose a type of VPC endpoint that can be accessed from on premises. Which should the team choose?",
      "options": [
        "A gateway endpoint, because it can be reached from on premises by adding a route table entry on the Direct Connect side",
        "A gateway endpoint with the on-premises security group attached to the endpoint to control access",
        "An interface endpoint (AWS PrivateLink), because it has private IP addresses in the VPC that on premises can reach over Direct Connect or VPN",
        "A NAT gateway with a route from on premises to the public SQS endpoint over Direct Connect"
      ],
      "answerIndex": 2,
      "explanation": "An **interface endpoint (PrivateLink)** creates an ENI with a private IP address in a VPC subnet, so it can be reached from on premises over Direct Connect or VPN without traversing the internet, and it supports most services including SQS · Gateway endpoints (S3, DynamoDB) work only through route tables inside the VPC and **cannot be reached from on premises** · Security groups cannot be attached to gateway endpoints (security groups apply to interface endpoints) · A NAT gateway lets resources in a VPC reach the internet, not the other way around for on premises, and the public SQS endpoint is on the internet"
    },
    {
      "q": "A company needs to connect its data center to a VPC for a couple of days to perform a temporary database migration. The company needs **built-in encryption in transit**, fast setup, and low cost, and does not want to order any physical cabling with a partner. What should the company choose?",
      "options": [
        "AWS Direct Connect with a provisioned dedicated physical connection and MACsec enabled",
        "VPC peering between the VPC and the on-premises network through a peering connection requested from AWS",
        "AWS Direct Connect with a Direct Connect gateway to connect multiple VPCs to on premises",
        "AWS Site-to-Site VPN (IPsec) using a virtual private gateway and a customer gateway"
      ],
      "answerIndex": 3,
      "explanation": "**Site-to-Site VPN** encrypts traffic with IPsec over the internet, can be set up in minutes to hours, needs no physical circuit, and is low cost, which suits a temporary connection · Direct Connect requires provisioning a circuit that takes weeks, is expensive, and normally does not encrypt traffic by itself (MACsec is available only on certain dedicated connections) · VPC peering connects only one VPC to another VPC and does not support on-premises networks · A Direct Connect gateway still requires a Direct Connect connection, which does not fit a timeframe of a couple of days"
    },
    {
      "q": "A genomics research company must continuously transfer tens of TB of data per day from its data center to AWS for several years. The company needs **consistently high bandwidth and predictable latency**, does not want to depend on the public internet, and can accept a setup time of several weeks. What should the company choose?",
      "options": [
        "AWS Direct Connect, a dedicated private connection",
        "Two AWS Site-to-Site VPN connections using ECMP to achieve higher aggregate throughput",
        "VPC peering between the VPC and the data center through Transit Gateway",
        "AWS Snowball Edge devices shipped to collect the data in periodic batches every week"
      ],
      "answerIndex": 0,
      "explanation": "**Direct Connect** provides a dedicated private connection (1/10/100 Gbps) with consistent bandwidth, predictable latency, and no use of the public internet, which suits continuous large-volume transfer where a long setup time is acceptable · Site-to-Site VPN runs over the internet, so performance depends on internet conditions and each tunnel has limited throughput · VPC peering and Transit Gateway connect VPCs to each other (or attach VPN/DX) but are not a connection to a data center by themselves · Snowball suits one-time offline migration, not continuous network-based transfer"
    },
    {
      "q": "A team designs a three-tier system on AWS consisting of an ALB, an application tier, and a database tier in a single VPC. The team needs **only the application tier to be able to reach the database** and the application tier to accept traffic only from the load balancer, without editing rules every time instances scale in or out. How should the team design this?",
      "options": [
        "Use network ACLs to allow the CIDR blocks of each tier's subnets to communicate and leave the security groups at their defaults",
        "Use security group chaining: the ALB security group is the source for the app security group, and the app security group is the source for the DB security group",
        "Place the database in the same public subnet as the application tier and restrict access with a security group that allows only the database port",
        "Configure the DB security group to allow the entire VPC CIDR block on the database port because traffic inside the VPC is trusted"
      ],
      "answerIndex": 1,
      "explanation": "**Security group chaining** references a security group as the source between tiers (ALB SG → App SG → DB SG), so only resources attached to the previous tier's security group are allowed, and no rules need to change when IP addresses change because of scaling · Network ACLs operate at the broader subnet level and are stateless, and default security groups do not restrict access to a single tier · A database in a public subnet increases the attack surface and should not be done even when restricted by a security group · Allowing the whole VPC CIDR block lets every resource in the VPC reach the database, not only the app tier"
    },
    {
      "q": "A team is designing a new VPC and wants the **largest CIDR block that AWS allows** for the VPC (primary CIDR). The on-premises network uses the range `172.16.0.0/12` and will be connected through VPN in the future. The team needs a CIDR block that does not overlap with the on-premises network. Which CIDR block should the team choose?",
      "options": [
        "Use CIDR block 10.0.0.0/8",
        "Use CIDR block 172.16.0.0/12",
        "Use CIDR block 10.0.0.0/16",
        "Use CIDR block 192.168.0.0/32"
      ],
      "answerIndex": 2,
      "explanation": "A VPC supports CIDR blocks from **/16 (largest) to /28 (smallest)**, and `10.0.0.0/16` does not overlap with the on-premises `172.16.0.0/12` · `10.0.0.0/8` is larger than the /16 that AWS allows, so it cannot be created · `172.16.0.0/12` overlaps completely with the on-premises range and is also larger than /16 · `192.168.0.0/32` is smaller than the /28 minimum allowed (and is not the largest block)"
    },
    {
      "q": "A retail company is troubleshooting a connection that does not reach an instance. VPC Flow Logs show REJECT for inbound traffic on port 8443, while the instance's security group already allows inbound TCP 8443 from the correct source. The team needs to determine which layer is rejecting the traffic. What is the most appropriate NEXT step?",
      "options": [
        "Check the security group outbound rules to see whether responses are allowed, because security groups are not stateful",
        "Check the subnet's route table for a route to the internet gateway for port 8443",
        "Check the instance's MTU to see whether jumbo frames are misconfigured for the inbound traffic path",
        "Check the subnet's network ACL for a deny rule or for missing outbound ephemeral port rules"
      ],
      "answerIndex": 3,
      "explanation": "When the security group allows the traffic but REJECT still appears at the network layer, the next suspect is the subnet's **network ACL** (a deny rule, or missing ephemeral ports because it is stateless), since the network ACL works alongside the security group in the same traffic path · Security groups are stateful, so no outbound rule is needed for responses to an already allowed connection · A route to the internet gateway relates to internet reachability and would not cause a REJECT for a specific port in Flow Logs · MTU issues cause packets to be dropped or fragmented, not rule-based REJECTs"
    },
    {
      "q": "A small SaaS company is comparing a NAT gateway with a NAT instance for a private subnet that must pull packages from the internet. The team wants to **avoid patching the operating system or managing scaling themselves** and wants bandwidth that adjusts automatically with load. Which should the team choose?",
      "options": [
        "A NAT gateway, because AWS manages it and it scales bandwidth automatically up to 100 Gbps",
        "A NAT instance, because AWS patches its operating system and scales bandwidth automatically with the instance size",
        "A NAT instance, because it uses security groups and can act as a bastion host, so it needs less management",
        "A NAT gateway, because it can be controlled with security groups and can also be used as a bastion host"
      ],
      "answerIndex": 0,
      "explanation": "A **NAT gateway** is a managed service: AWS patches it and scales bandwidth for it (up to 100 Gbps), and it is redundant within an AZ, which meets the requirement to avoid managing it yourself · A NAT instance is an ordinary EC2 instance that you must patch, size, and make highly available yourself, and AWS does not patch it for you · A NAT instance does support security groups and can serve as a bastion, but that adds management burden and is not an advantage under the stated requirement · A NAT gateway does not support security groups (use network ACLs on the subnet) and cannot be used as a bastion host"
    },
    {
      "q": "A team creates a private hosted zone for `db.corp.internal` and associates it with a VPC, but EC2 instances in the VPC still cannot resolve the name. The team finds that the VPC has its DNS attributes disabled. The team must **set the VPC attributes correctly** so that the private hosted zone works. What should the team do?",
      "options": [
        "Enable only `enableDnsHostnames`, because `enableDnsSupport` is always enabled and cannot be changed",
        "Enable both `enableDnsSupport` and `enableDnsHostnames` on the VPC associated with the zone",
        "Create a new DHCP options set that points the DNS server to a public resolver and disable `enableDnsSupport`",
        "Enable only `enableDnsSupport`, because `enableDnsHostnames` applies only to public DNS hostnames"
      ],
      "answerIndex": 1,
      "explanation": "A private hosted zone requires the VPC to have both `enableDnsSupport` (so the Route 53 Resolver can answer queries) and `enableDnsHostnames` enabled before names in the zone can be resolved · `enableDnsSupport` can be changed and is not always enabled · A DHCP options set that points to a public resolver bypasses the Route 53 Resolver, so it cannot see the private zone · Enabling only one attribute is not sufficient for a private hosted zone"
    },
    {
      "q": "An engineer creates a new custom network ACL to replace the default network ACL for a subnet in a staging environment and associates it with the subnet immediately without adding any rules. The security group of the instances still allows all traffic. What happens to the traffic of the instances in that subnet?",
      "options": [
        "All traffic is allowed, as with the default network ACL, because the security group allows it, so there is no impact",
        "Only inbound traffic is denied and outbound traffic is still allowed because network ACLs are stateful",
        "All inbound and outbound traffic is denied until allow rules are added to the network ACL",
        "The security group takes over and alone decides whether traffic is allowed"
      ],
      "answerIndex": 2,
      "explanation": "A newly created **custom network ACL denies all traffic, both inbound and outbound**, by default until allow rules are added (unlike the default network ACL, which allows everything), and the network ACL is evaluated at the subnet level before traffic reaches the security group · A security group allow does not override a network ACL deny because traffic must pass both layers · Network ACLs are stateless, not stateful, and deny in both directions · The security group does not take over the network ACL's role"
    }
  ]
};

export default topic;
