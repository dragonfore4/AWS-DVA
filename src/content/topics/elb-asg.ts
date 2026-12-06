import type { Topic } from "../types";

const topic: Topic = {
  "slug": "elb-asg",
  "no": "04",
  "title": "ELB & Auto Scaling Groups",
  "subtitle": "Load balancing & elastic scaling for EC2",
  "category": "compute",
  "icon": "Scale",
  "summary": "ELB 4 ชนิด (ALB/NLB/GLB/CLB), target groups, health checks, sticky sessions, SNI, cross-zone, deregistration delay และ ASG (launch template, scaling policies, cooldown, lifecycle hooks)",
  "readMin": 10,
  "sections": [
    {
      "id": "ha-scalability-concepts",
      "no": "01",
      "title": "แนวคิดพื้นฐาน: High Availability & Scalability",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ก่อนเข้าเรื่อง ELB และ ASG ต้องเข้าใจสองคำนี้ก่อน **Scalability** คือความสามารถในการรองรับ load ที่เพิ่มขึ้น ส่วน **High Availability (HA)** คือการทำให้ระบบยังทำงานต่อได้แม้บางส่วนล่ม (เช่น AZ ล่ม) ทั้งสองมักทำงานคู่กันแต่เป็นคนละแนวคิด"
        },
        {
          "type": "heading",
          "text": "Scalability มี 2 แบบ"
        },
        {
          "type": "subCard",
          "title": "Vertical Scalability (Scale Up/Down)",
          "desc": "เพิ่มขนาดของ instance เดียว (เช่น t2.micro -> m5.large) เหมาะกับ non-distributed system เช่น database (RDS, ElastiCache) มีเพดานจำกัดด้วย hardware"
        },
        {
          "type": "subCard",
          "title": "Horizontal Scalability (Scale Out/In)",
          "desc": "เพิ่ม/ลดจำนวน instances ใช้ได้กับ distributed system เช่น web app นี่คือสิ่งที่ Auto Scaling Group + ELB ทำให้เกิดขึ้น"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำให้แม่น: **Vertical = scale up/down (instance ใหญ่ขึ้น)**, **Horizontal = scale out/in (จำนวนเพิ่ม)**, **HA = ทนต่อการล่ม (มักรันข้ามหลาย AZ)**. ข้อสอบชอบสลับคำว่า scale up กับ scale out เพื่อหลอก",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "paragraph",
          "text": "**High Availability** มักหมายถึงการรัน application อย่างน้อย 2 AZ เป้าหมายคือรอดจาก data center / AZ failure ส่วน ELB และ ASG เป็นเครื่องมือหลักที่ทำให้ได้ทั้ง scalability และ HA พร้อมกัน"
        }
      ]
    },
    {
      "id": "elb-overview",
      "no": "02",
      "title": "Elastic Load Balancer (ELB) ภาพรวม",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Load Balancer** คือ server ที่กระจาย traffic ไปยัง backend (EC2 instances) หลายตัว ประโยชน์คือกระจาย load, เปิด single point of access (DNS), จัดการ failure ของ instance ได้อย่าง transparent, ทำ regular health checks, และ terminate SSL/TLS"
        },
        {
          "type": "paragraph",
          "text": "**ELB** เป็น managed load balancer ของ AWS ดูแล availability และ scaling ให้เอง integrate กับ EC2, ASG, ECS, ACM (certificates), CloudWatch, Route 53 และอื่น ๆ มี 4 ชนิด"
        },
        {
          "type": "bulletList",
          "items": [
            "**Application Load Balancer (ALB)** — Layer 7 (HTTP/HTTPS/gRPC/WebSocket)",
            "**Network Load Balancer (NLB)** — Layer 4 (TCP/UDP/TLS), performance สูง",
            "**Gateway Load Balancer (GLB)** — Layer 3 (IP packets), สำหรับ network appliances",
            "**Classic Load Balancer (CLB)** — legacy (Layer 4 และ 7), AWS แนะนำให้เลิกใช้"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "ELB ทำ health check ที่ port + protocol + path (เช่น HTTP 200 ที่ /health) ถ้า instance ตอบไม่ผ่าน healthy threshold/unhealthy threshold จะถูกถือว่า unhealthy และหยุดส่ง traffic ไปให้ จนกว่าจะกลับมา healthy",
          "title": "Health Checks"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ระวัง! เมื่อใช้ ELB ควรตั้งให้ EC2 security group **อนุญาต traffic จาก security group ของ load balancer** (ไม่ใช่จาก client IP โดยตรง) เพราะ traffic จริงมาจาก ELB และ ELB security group ต้องเปิดรับจาก internet (0.0.0.0/0 สำหรับ ALB HTTP/HTTPS)",
          "title": "กับดักข้อสอบ: Security Group"
        },
        {
          "type": "bulletList",
          "items": [
            "**Classic Load Balancer (CLB)** = รุ่นเก่า (2009) deprecated — **ข้อสอบมักให้เลือก ALB/NLB แทน** (ไม่รองรับ path/host routing, 1 cert ต่อ LB); ได้ DNS name แบบ `*.region.elb.amazonaws.com`",
            "ELB เป็น **internal (private)** หรือ **internet-facing (public)** ได้ — ทั้งสองแบบมี DNS name; หลัง LB ใช้ **private IP** ของ target",
            "ALB/NLB/GLB สร้างในหลาย AZ (ต้องเลือก subnets อย่างน้อย 2 AZ สำหรับ ALB); ตั้ง **Access logs** ไปเก็บใน S3 ได้"
          ]
        }
      ]
    },
    {
      "id": "alb-deep-dive",
      "no": "03",
      "title": "Application Load Balancer (ALB) เจาะลึก",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**ALB** ทำงานที่ **Layer 7** เหมาะกับ HTTP/HTTPS micro-services และ container-based applications จุดเด่นคือ routing ที่ฉลาดและรองรับ target หลายแบบ"
        },
        {
          "type": "heading",
          "text": "Listeners & Rules — routing ฉลาดได้แค่ไหน"
        },
        {
          "type": "bulletList",
          "items": [
            "**Path-based routing** — route ตาม URL path เช่น /users -> target group A, /posts -> target group B",
            "**Host-based routing** — route ตาม hostname เช่น api.example.com vs www.example.com",
            "**Query string / header-based routing** — route ตาม query parameter หรือ HTTP header",
            "**Routing actions** — forward, redirect (เช่น HTTP -> HTTPS), fixed-response"
          ]
        },
        {
          "type": "heading",
          "text": "Target Groups — ปลายทางของ ALB"
        },
        {
          "type": "bulletList",
          "items": [
            "**Instance** — EC2 instances (รองรับใช้กับ ASG ได้)",
            "**IP address** — ต้องเป็น private IP (รองรับ on-premises ผ่าน Direct Connect/VPN, peered VPC)",
            "**Lambda function** — request ถูกแปลงเป็น JSON event ส่งเข้า Lambda",
            "**Application Load Balancer** — กรณี ALB เป็น target ของ NLB"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ALB ให้ **fixed hostname (DNS name)** ไม่ใช่ static IP. ถ้าโจทย์ถามหา **static IP** ให้นึกถึง **NLB** ทันที. นอกจากนี้ ALB เห็น client IP ผ่าน header **X-Forwarded-For**, client port ผ่าน **X-Forwarded-Port**, protocol ผ่าน **X-Forwarded-Proto** (เพราะ ALB terminate connection จึงต้องส่งต่อใน header)",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "paragraph",
          "text": "**Routing algorithm** default ของ ALB คือ **round robin** สามารถเปลี่ยนเป็น **least outstanding requests** ได้ (เหมาะเมื่อแต่ละ request ใช้เวลาประมวลผลต่างกันมาก)"
        },
        {
          "type": "heading",
          "text": "ขั้นตอนสร้าง ALB (Hands-on สรุป)"
        },
        {
          "type": "bulletList",
          "items": [
            "สร้าง **target group** (instance) -> register EC2 instances ตั้ง **health check path/port/threshold**",
            "สร้าง **ALB** เลือก scheme (internet-facing), เลือก subnets หลาย AZ, ผูก **security group** (เปิด 80/443 จากภายนอก) และสร้าง **listener** (HTTP:80 / HTTPS:443) ชี้ไป target group",
            "แก้ SG ของ EC2 ให้รับ traffic **จาก SG ของ ALB** แทน public",
            "เพิ่ม **listener rules** (priority, conditions: path/host/header/query/source IP -> actions: forward (weighted target groups), redirect, fixed-response); rule `Default` ใช้เมื่อไม่ match",
            "ALB รองรับ **HTTP/2, WebSocket, gRPC** และ integrate กับ **Cognito/OIDC** เพื่อ authenticate ที่ listener"
          ]
        }
      ]
    },
    {
      "id": "alb-ecs-http-errors",
      "title": "ALB: Dynamic Port Mapping (ECS) & HTTP Errors",
      "blocks": [
        {
          "type": "bulletList",
          "items": [
            "**Dynamic port mapping**: ECS ตั้ง host port = **0** แล้ว port จริงถูกสุ่มจาก ephemeral range ของ instance จากนั้น register เข้า target group เป็นคู่ **instance ID + port** ทำให้ **หลาย task ของ service เดียวกันรันบน instance เดียวกันได้** (ใช้กับ ALB เท่านั้น)",
            "**502 Bad Gateway**: target ตอบกลับไม่ถูกรูปแบบ  |  **503 Service Unavailable**: target group **ไม่มี target ที่ register** (หรือทุกตัวเป็น unused)  |  **504 Gateway Timeout**: target ตอบไม่ทันเวลา",
            "**4xx** ที่ ALB ส่งคืนมักมาจากฝั่ง client  |  **5xx** มาจาก ALB หรือ target — ดูแยกใน CloudWatch metrics (`HTTPCode_ELB_5XX_Count` กับ `HTTPCode_Target_5XX_Count`)"
          ]
        }
      ],
      "no": "04"
    },
    {
      "id": "nlb-glb",
      "no": "05",
      "title": "Network LB (NLB) & Gateway LB (GLB)",
      "blocks": [
        {
          "type": "heading",
          "text": "Network Load Balancer (NLB)"
        },
        {
          "type": "paragraph",
          "text": "**NLB** ทำงานที่ **Layer 4** (TCP, UDP, TLS) ออกแบบมาเพื่อ **performance สูงสุด** รองรับได้ระดับล้าน requests/วินาที latency ต่ำมาก (~100 ms vs ~400 ms ของ ALB)"
        },
        {
          "type": "bulletList",
          "items": [
            "มี **static IP per AZ** และรองรับการ assign **Elastic IP** (ข้อได้เปรียบเหนือ ALB)",
            "Target types: instance, IP, และ Application Load Balancer",
            "Health check รองรับทั้ง TCP, HTTP, HTTPS",
            "ใช้ **flow hash algorithm** ในการกระจาย traffic"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "NLB และ GLB **ปิด cross-zone load balancing เป็น default** และเมื่อเปิดจะ **มีค่า inter-AZ data transfer**. ตรงข้ามกับ ALB ที่ **เปิด default และฟรี**. ถ้าโจทย์บอก traffic ไม่สมดุลข้าม AZ บน NLB คำตอบคือเปิด cross-zone",
          "title": "กับดักข้อสอบ: NLB cross-zone ปิด default"
        },
        {
          "type": "heading",
          "text": "Gateway Load Balancer (GLB)"
        },
        {
          "type": "paragraph",
          "text": "**GLB** ใช้สำหรับ deploy, scale, manage **third-party network virtual appliances** เช่น firewalls, IDS/IPS, deep packet inspection ทำงานที่ **Layer 3 (Network layer, IP packets)** ใช้ **GENEVE protocol บน port 6081**. มันทำหน้าที่ทั้ง transparent network gateway และ load balancer ส่ง traffic ผ่าน appliance ก่อนถึงปลายทาง"
        },
        {
          "type": "bulletList",
          "items": [
            "NLB รองรับ **TLS termination**, **preserve client source IP** (ไม่มี X-Forwarded-For เพราะเป็น L4), **long-lived TCP connections**, และ **PrivateLink** (VPC endpoint service) — security group เป็น optional",
            "**NLB ต้อง allow traffic บน SG ของ target** — ถ้าไม่มี SG ที่ NLB, target เห็น source IP ของ client โดยตรง",
            "**GLB** = **GWLB endpoint** + transparent gateway: route table ส่ง traffic ไป GWLBE -> GLB -> appliance (target group เป็น instance/IP) -> กลับมา"
          ]
        }
      ]
    },
    {
      "id": "lb-comparison",
      "no": "06",
      "title": "เปรียบเทียบ Load Balancer ทั้ง 4 ชนิด",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ตารางสรุปที่ออกสอบบ่อยที่สุด อ่านให้ขึ้นใจ เพราะข้อสอบเกือบทุกชุดมีคำถามแนว \"เลือก LB ให้เหมาะกับ scenario\""
        },
        {
          "type": "comparison",
          "headers": [
            "คุณสมบัติ",
            "ALB",
            "NLB",
            "GLB",
            "CLB"
          ],
          "rows": [
            [
              "OSI Layer",
              "7 (HTTP/S)",
              "4 (TCP/UDP/TLS)",
              "3 (IP/GENEVE)",
              "4 & 7 (legacy)"
            ],
            [
              "Static IP",
              "ไม่ (DNS name)",
              "ใช่ (per AZ + EIP)",
              "ไม่",
              "ไม่ (DNS name)"
            ],
            [
              "Path/Host routing",
              "ได้",
              "ไม่ได้",
              "ไม่ได้",
              "ไม่ได้"
            ],
            [
              "Target: Lambda",
              "ได้",
              "ไม่ได้",
              "ไม่ได้",
              "ไม่ได้"
            ],
            [
              "Cross-zone default",
              "เปิด (ฟรี)",
              "ปิด (มีค่า)",
              "ปิด (มีค่า)",
              "เปิด (ฟรี)"
            ],
            [
              "Use case",
              "web/microservice",
              "high perf, TCP/UDP",
              "firewall/IDS appliance",
              "อย่าใช้ของใหม่"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "Keyword mapping เร็ว ๆ: เห็น **HTTP/path/host/microservice/Lambda** -> **ALB**; เห็น **static IP / TCP / UDP / extreme performance / millions of requests** -> **NLB**; เห็น **third-party firewall/IDS/IPS appliance / GENEVE** -> **GLB**; เห็น **Classic Load Balancer** ในตัวเลือก มักเป็น distractor",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "sticky-sessions",
      "title": "Sticky Sessions (Session Affinity)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Sticky sessions** ทำให้ client เดิมถูกส่งไป instance เดิมเสมอ ใช้ได้กับ CLB และ ALB ผ่าน **cookie**. มีกับดักว่าอาจทำให้ load ไม่สมดุล"
        },
        {
          "type": "subCard",
          "title": "Application-based cookie",
          "desc": "Custom cookie สร้างโดย target (กำหนดชื่อเองได้ ห้ามชื่อ AWSALB, AWSALBAPP, AWSALBTG) หรือ application cookie ของ ALB เอง"
        },
        {
          "type": "subCard",
          "title": "Duration-based cookie",
          "desc": "Cookie สร้างโดย ELB อัตโนมัติ ชื่อ AWSALB (ALB) หรือ AWSELB (CLB) หมดอายุตาม duration ที่ตั้ง"
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "NLB ทำ stickiness ด้วย **source IP** ที่ Layer 4 (ไม่ใช้ cookie) เพราะมันไม่เห็น HTTP cookie",
          "title": "NLB stickiness ต่างออกไป"
        },
        {
          "type": "bulletList",
          "items": [
            "ตั้งที่ **target group** attribute (ALB/NLB) — ต้องเปิด stickiness แล้วเลือก cookie type",
            "cookie **มีวันหมดอายุ (duration 1 วินาที - 7 วัน)** เมื่อหมดแล้ว client อาจถูกส่งไป instance อื่น",
            "ใช้เมื่อไม่อยากให้ user ต้อง login ใหม่/เสีย session data — แต่ทางที่ดีกว่าคือเก็บ session ใน **ElastiCache/DynamoDB**"
          ]
        }
      ],
      "no": "07"
    },
    {
      "id": "cross-zone-lb",
      "title": "Cross-Zone Load Balancing",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Cross-zone load balancing** ทำให้แต่ละ LB node ใน AZ หนึ่งกระจาย traffic ไปยัง **ทุก target ในทุก AZ** เท่าๆ กัน แทนที่จะกระจายเฉพาะ target ใน AZ ของตัวเอง (ถ้าปิด: traffic แบ่งเท่ากันต่อ AZ ก่อน ทำให้ AZ ที่มี instance น้อยแบกภาระหนัก)"
        },
        {
          "type": "comparison",
          "headers": [
            "Load Balancer",
            "Default",
            "ค่าใช้จ่าย inter-AZ data"
          ],
          "rows": [
            [
              "**ALB**",
              "**เปิดเสมอ** (ปิดที่ระดับ LB ไม่ได้ ปรับได้ที่ target group)",
              "**ฟรี**"
            ],
            [
              "**NLB**",
              "**ปิด**",
              "**เสียค่า** inter-AZ data transfer เมื่อเปิด"
            ],
            [
              "**GLB**",
              "**ปิด**",
              "**เสียค่า** เมื่อเปิด"
            ],
            [
              "**CLB**",
              "ปิดเมื่อสร้างผ่าน CLI/API (**เปิด**เมื่อสร้างผ่าน Console)",
              "ฟรี"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "ถ้าโจทย์บอก traffic กระจายไม่เท่ากันระหว่าง instance ใน 2 AZ ที่มีจำนวนไม่เท่ากัน -> **เปิด cross-zone load balancing** (ALB เปิดอยู่แล้ว ส่วน NLB/GLB ต้องเปิดเองและเสียค่า data)"
        }
      ],
      "no": "08"
    },
    {
      "id": "ssl-sni",
      "title": "SSL/TLS Certificates & SNI",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Client ติดต่อ LB ผ่าน HTTPS ได้โดย **LB terminate TLS** (**SSL termination**) แล้วคุยกับ EC2 ด้วย HTTP ภายใน private network. Certificate เป็น **X.509** ที่ออก/นำเข้าที่ **AWS Certificate Manager (ACM)** (หรืออัปโหลด certificate เอง) แต่ละ HTTPS listener ต้องระบุ **default certificate** และเพิ่ม **certificate list** สำหรับหลายโดเมนได้ + กำหนด **security policy** (TLS version/ciphers)"
        },
        {
          "type": "paragraph",
          "text": "ELB terminate SSL ได้โดยใช้ X.509 certificate (จัดการผ่าน **ACM**). **SNI (Server Name Indication)** แก้ปัญหาการ load หลาย SSL certificate บน server เดียว โดย client ระบุ hostname ใน TLS handshake. **SNI รองรับเฉพาะ ALB และ NLB (และ CloudFront) ไม่รองรับ CLB**"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "CLB รองรับได้แค่ **1 SSL certificate ต่อ load balancer** ถ้าต้องการหลายโดเมน/หลาย cert ต้องสร้างหลาย CLB หรือ (ดีกว่า) ใช้ ALB/NLB + SNI. โจทย์มักให้ scenario multi-domain แล้วถามว่าจะแก้อย่างไร",
          "title": "กับดักข้อสอบ: CLB กับหลาย certificate"
        }
      ],
      "no": "09"
    },
    {
      "id": "connection-draining",
      "no": "10",
      "title": "Connection Draining (Deregistration Delay)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Connection Draining** (ชื่อใน CLB) หรือ **Deregistration Delay** (ชื่อใน ALB/NLB target group) คือเวลาที่ ELB ให้ in-flight requests ทำงานจนเสร็จ ก่อนจะถอด instance ที่กำลัง **draining/deregistering** หรือ **unhealthy** ออกจริง"
        },
        {
          "type": "bulletList",
          "items": [
            "ระหว่าง draining ELB จะ **หยุดส่ง request ใหม่** ไปยัง instance นั้น แต่ปล่อยให้ request เดิมเสร็จ",
            "ค่า default = **300 วินาที**, ตั้งได้ระหว่าง **0 ถึง 3600 วินาที**",
            "ตั้งเป็น **0** = ปิด feature นี้ (ตัด connection ทันที)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้า request แต่ละครั้งสั้น ตั้งค่าต่ำ (เช่น 30 วินาที) เพื่อ deregister เร็ว; ถ้า request ยาว (long-running) ตั้งสูงเพื่อไม่ตัดงานกลางคัน. ค่า default 300s เป็นตัวเลขที่ออกสอบ",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "asg-basics",
      "no": "11",
      "title": "Auto Scaling Group (ASG) พื้นฐาน",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Auto Scaling Group (ASG)** จัดการการ scale out/in EC2 instances อัตโนมัติ เป้าหมายคือรักษาจำนวน instance ตาม load, ลงทะเบียน instance ใหม่กับ load balancer ให้อัตโนมัติ, และ **replace instance ที่ unhealthy**. ตัว ASG เองฟรี จ่ายแค่ค่า resource ที่ launch"
        },
        {
          "type": "heading",
          "text": "ค่าหลัก 3 ตัว"
        },
        {
          "type": "bulletList",
          "items": [
            "**Minimum capacity** — จำนวน instance ขั้นต่ำที่ต้องมีเสมอ",
            "**Desired capacity** — จำนวนที่ ASG พยายามรักษาในภาวะปกติ",
            "**Maximum capacity** — เพดานบนที่ scaling จะปรับ desired ขึ้นไปได้"
          ]
        },
        {
          "type": "heading",
          "text": "Launch Template (แทน Launch Configuration)"
        },
        {
          "type": "paragraph",
          "text": "ASG ต้องมี template บอกว่าจะ launch instance แบบไหน (AMI, instance type, EC2 user data, EBS, security groups, key pair, IAM role). AWS แนะนำให้ใช้ **Launch Template** แทน **Launch Configuration** (legacy)"
        },
        {
          "type": "comparison",
          "headers": [
            "คุณสมบัติ",
            "Launch Template",
            "Launch Configuration"
          ],
          "rows": [
            [
              "สถานะ",
              "แนะนำ (ปัจจุบัน)",
              "legacy (ไม่แนะนำ)"
            ],
            [
              "Versioning",
              "มี (สร้างหลาย version)",
              "ไม่มี (immutable)"
            ],
            [
              "Multiple instance types",
              "ได้",
              "ไม่ได้"
            ],
            [
              "Mix On-Demand + Spot",
              "ได้ (mixed instances policy)",
              "ไม่ได้"
            ],
            [
              "T2/T3 unlimited",
              "รองรับ",
              "ไม่รองรับ"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์พูดถึง **mixed instances (On-Demand + Spot)**, **multiple instance types**, หรือ **versioning** ต้องเป็น **Launch Template** เท่านั้น. Launch Configuration ทำไม่ได้และกำลังถูก deprecate",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "bulletList",
          "items": [
            "ASG **ลงทะเบียน instance เข้า target group/CLB ให้อัตโนมัติ** เมื่อผูก load balancer (attach target group ที่ ASG)",
            "เลือก **subnets หลาย AZ** ให้ ASG กระจาย instance สมดุล (AZ rebalancing)",
            "ใช้ **ELB health check** type เพื่อ replace instance ที่ app ไม่ตอบ (ดูหัวข้อ Health Checks)",
            "ใช้ **Scale-in protection** ป้องกัน instance ถูก terminate ตอน scale in (ตั้งต่อ instance หรือเป็น default ของ group)"
          ]
        }
      ]
    },
    {
      "id": "asg-scaling-policies",
      "no": "12",
      "title": "Scaling Policies",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ASG ปรับ desired capacity ได้หลายวิธี เลือกให้ตรงกับ scenario"
        },
        {
          "type": "subCard",
          "title": "Target Tracking Scaling",
          "desc": "ตั้งง่ายสุด — ระบุ target ของ metric เช่น Average CPU = 50% แล้ว AWS สร้าง CloudWatch alarm และจัดการ scale in/out ให้เอง"
        },
        {
          "type": "subCard",
          "title": "Simple Scaling",
          "desc": "ผูกกับ CloudWatch alarm 1 ตัว -> ปรับ capacity 1 ครั้ง (เช่น CPU > 70% เพิ่ม 2 instances) ต้องรอ cooldown ก่อนทำซ้ำ ตอบสนองช้ากว่า step"
        },
        {
          "type": "subCard",
          "title": "Step Scaling",
          "desc": "ปรับ capacity เป็นขั้น ๆ ตามขนาดของ alarm breach (เช่น CPU 60-70% +1, CPU >70% +3) ละเอียดและตอบสนองดีกว่า simple"
        },
        {
          "type": "subCard",
          "title": "Scheduled Scaling",
          "desc": "ตั้ง min/max/desired ตามเวลาที่รู้ล่วงหน้า เช่น เพิ่ม capacity ทุกวันศุกร์ 17:00 (recurring schedule)"
        },
        {
          "type": "subCard",
          "title": "Predictive Scaling",
          "desc": "ใช้ Machine Learning วิเคราะห์ historical load เพื่อ forecast และ schedule scaling ล่วงหน้า เหมาะกับ load ที่มี pattern เป็นรอบ ๆ"
        },
        {
          "type": "paragraph",
          "text": "**Metrics ที่ใช้ scale บ่อย**: CPUUtilization, RequestCountPerTarget (ต่อ instance ของ ALB target), Average Network In/Out, หรือ custom CloudWatch metric"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "แยกให้ออก: **รู้เวลาแน่นอน** -> Scheduled; **มี pattern ตามประวัติแต่ไม่เป๊ะเวลา** -> Predictive; **อยากรักษา metric ที่ค่าหนึ่ง** -> Target Tracking; **ต้องการ step ละเอียดตาม breach size** -> Step. โจทย์ชอบให้ scenario แล้วถามว่า policy ไหนเหมาะ/ตั้งง่ายสุด",
          "title": "กับดักข้อสอบ: เลือก policy ให้ถูก"
        }
      ]
    },
    {
      "id": "asg-custom-metric-flow",
      "title": "Custom Metric Scaling (PutMetricData)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ถ้าต้องการ scale ตามตัวชี้วัดที่ AWS ไม่มีให้ (เช่น จำนวน user ที่ล็อกอิน, ความยาวของงานค้าง) ให้ทำตามลำดับนี้:"
        },
        {
          "type": "bulletList",
          "items": [
            "1) แอปพลิเคชันเรียก **`PutMetricData`** ส่ง **custom metric** เข้า CloudWatch",
            "2) สร้าง **CloudWatch Alarm** บน metric นั้น",
            "3) ให้ alarm เป็น **trigger ของ scaling policy** (step / simple scaling) ของ ASG",
            "**ASG ไม่มีค่าใช้จ่าย** จ่ายเฉพาะ resource ที่สร้าง และ **IAM role** ใน launch template จะถูกใช้กับ instance ทุกตัวที่ ASG เปิด"
          ]
        }
      ],
      "no": "13"
    },
    {
      "id": "asg-cooldown-lifecycle-health",
      "no": "14",
      "title": "Cooldown, Lifecycle Hooks & Health Checks",
      "blocks": [
        {
          "type": "heading",
          "text": "Cooldown Period"
        },
        {
          "type": "paragraph",
          "text": "**Cooldown** (default **300 วินาที**) เป็นช่วงหลังเกิด scaling activity ที่ ASG จะไม่ launch/terminate เพิ่ม เพื่อให้ metric ปรับตัวนิ่ง ป้องกัน scale ซ้ำซ้อน. **Tip**: ใช้ AMI ที่ติดตั้งของพร้อมแล้ว (golden AMI) เพื่อให้ instance boot เร็ว ลดเวลาที่ต้องรอใน cooldown"
        },
        {
          "type": "heading",
          "text": "Lifecycle Hooks"
        },
        {
          "type": "paragraph",
          "text": "**Lifecycle hooks** ให้ instance หยุดที่สถานะ wait ก่อนเปลี่ยนสถานะ เพื่อทำงานเตรียม/ทำความสะอาด"
        },
        {
          "type": "bulletList",
          "items": [
            "**Pending:Wait** — ก่อน instance เข้า InService (ติดตั้ง config, ดึงข้อมูล, warm-up)",
            "**Terminating:Wait** — ก่อน instance ถูก terminate (drain logs, ดึงข้อมูลออก, debug)"
          ]
        },
        {
          "type": "heading",
          "text": "Health Checks ใน ASG"
        },
        {
          "type": "bulletList",
          "items": [
            "**EC2 status checks** (default) — ตรวจระดับ instance/hypervisor เท่านั้น",
            "**ELB health checks** — ถือ unhealthy เมื่อ target group health check fail (ตรวจถึง application layer)",
            "**Custom health check** — ส่งสถานะเข้ามาเองผ่าน API/CLI (SetInstanceHealth)"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "**Health check grace period** (default **300 วินาที**) คือเวลาที่ ASG รอให้ instance ใหม่ boot และ start application ก่อนเริ่มนับ health เพื่อไม่ให้ ASG terminate instance ที่ยัง bootstrap ไม่เสร็จทิ้งโดยเข้าใจผิด",
          "title": "Health check grace period"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ถ้า application ค้าง (ไม่ตอบ HTTP) แต่ instance ยังรันอยู่ — **EC2 status check ยังถือว่า healthy** จะไม่ replace ให้! ต้องเปิด **ELB health checks** ใน ASG เพื่อให้ตรวจถึง app และ replace instance ที่ app ตายได้",
          "title": "กับดักข้อสอบ: EC2 vs ELB health check"
        }
      ]
    },
    {
      "id": "asg-termination-policy",
      "title": "Termination Policy & Scale-in Protection",
      "blocks": [
        {
          "type": "paragraph",
          "text": "เมื่อ scale in ASG ต้องเลือกว่าจะ terminate instance ตัวไหน **ลำดับแรกเสมอคือรักษาความสมดุลข้าม AZ** (เลือก AZ ที่มี instance มากที่สุด) แล้วจึงใช้ termination policy"
        },
        {
          "type": "paragraph",
          "text": "**Default termination policy** (ภายใน AZ นั้น): (1) instance ที่ใช้ **configuration เก่า** (launch configuration -> launch template คนละตัว -> launch template เวอร์ชันเก่าสุด) (2) ถ้ายังมีหลายตัว เลือกตัวที่ **ใกล้ billing hour ถัดไปที่สุด** (3) สุ่ม — สำหรับ mixed instances group จะดู purchase option (Spot/On-Demand) และ allocation strategy ก่อน"
        },
        {
          "type": "bulletList",
          "items": [
            "**Predefined policies**: `Default`, `AllocationStrategy`, `OldestLaunchTemplate`, `OldestLaunchConfiguration`, `ClosestToNextInstanceHour`, `NewestInstance`, `OldestInstance`",
            "**Scale-in protection** — instance ที่ protected จะไม่ถูกเลือก terminate ตอน scale in (แต่ยังถูกแทนที่ได้ถ้า unhealthy หรือถูก terminate เองด้วยมือ/Spot interruption)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "อยากให้ instance รุ่นเก่า (AMI/launch template เก่า) ถูกถอดออกก่อน -> `OldestLaunchTemplate` / default policy. อยากไล่ instance type เก่าออก -> `OldestInstance`. หลัง scale-out ที่ทดลอง config ใหม่และไม่อยากเก็บ -> `NewestInstance`"
        }
      ],
      "no": "15"
    },
    {
      "id": "asg-instance-refresh",
      "title": "ASG Instance Refresh",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Instance Refresh** ใช้ **อัปเดต instance ทั้งหมดใน ASG** ให้ตรงกับ **Launch Template ใหม่** (เช่น AMI ใหม่) แบบทยอยแทนที่ โดยกำหนด **minimum healthy percentage** ได้ และตั้ง **warm-up time** ให้ instance ใหม่พร้อมก่อนแทนตัวถัดไป"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้เมื่อ **แก้ Launch Template แล้ว** instance เดิมยังเป็นของเก่า (การแก้ template ไม่เปลี่ยน instance ที่รันอยู่)",
            "ต่างจาก scaling policy: ไม่ได้เปลี่ยนจำนวน แต่ **แทนที่ instance เดิม**"
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "กำหนด **MinHealthyPercentage** (ค่า default ใน console 90%) และ **Instance warmup**; ตั้ง **MaxHealthyPercentage** เพื่อให้ launch ก่อน terminate ได้",
            "**Checkpoints** — หยุดรอที่ % ที่กำหนดเพื่อตรวจสอบก่อนไปต่อ; **Skip matching** — ข้าม instance ที่ใช้ launch template/AMI ตรงกับเป้าหมายอยู่แล้ว",
            "**Auto rollback** ด้วย CloudWatch alarms — ถ้า alarm ทำงานระหว่าง refresh ให้ย้อนกลับ config เดิม",
            "เริ่มด้วย CLI: `aws autoscaling start-instance-refresh --auto-scaling-group-name my-asg --preferences '{\"MinHealthyPercentage\":90,\"InstanceWarmup\":120}'`"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "title": "ดูเพิ่ม",
          "body": "ASG ทำงานร่วมกับ **CloudWatch alarms/metrics** (CPU, `RequestCountPerTarget`, custom metrics) และ **SNS notifications** เมื่อ launch/terminate instance ได้"
        }
      ],
      "no": "16"
    },
    {
      "id": "asg-cli-config-examples",
      "no": "17",
      "title": "ตัวอย่าง CLI & Config",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ตัวอย่าง command ที่เกี่ยวข้อง (ระดับที่ออกสอบมักเป็นแนวคิดมากกว่า syntax เป๊ะ แต่ควรคุ้นรูปแบบ)"
        },
        {
          "type": "heading",
          "text": "สร้าง ASG ด้วย launch template"
        },
        {
          "type": "code",
          "text": "aws autoscaling create-auto-scaling-group \\\n  --auto-scaling-group-name my-asg \\\n  --launch-template LaunchTemplateName=my-template,Version='$Latest' \\\n  --min-size 2 \\\n  --max-size 10 \\\n  --desired-capacity 2 \\\n  --vpc-zone-identifier \"subnet-aaa,subnet-bbb\" \\\n  --target-group-arns arn:aws:elasticloadbalancing:...:targetgroup/my-tg/abc \\\n  --health-check-type ELB \\\n  --health-check-grace-period 300",
          "lang": "bash"
        },
        {
          "type": "heading",
          "text": "Target tracking policy (รักษา CPU 50%)"
        },
        {
          "type": "code",
          "text": "{\n  \"TargetValue\": 50.0,\n  \"PredefinedMetricSpecification\": {\n    \"PredefinedMetricType\": \"ASGAverageCPUUtilization\"\n  }\n}",
          "lang": "json"
        },
        {
          "type": "code",
          "text": "aws autoscaling put-scaling-policy \\\n  --auto-scaling-group-name my-asg \\\n  --policy-name cpu50-target-tracking \\\n  --policy-type TargetTrackingScaling \\\n  --target-tracking-configuration file://config.json",
          "lang": "bash"
        },
        {
          "type": "heading",
          "text": "เพิ่ม lifecycle hook (Terminating:Wait)"
        },
        {
          "type": "code",
          "text": "aws autoscaling put-lifecycle-hook \\\n  --lifecycle-hook-name drain-logs-hook \\\n  --auto-scaling-group-name my-asg \\\n  --lifecycle-transition autoscaling:EC2_INSTANCE_TERMINATING \\\n  --heartbeat-timeout 300",
          "lang": "bash"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำตัวเลข default ที่ออกบ่อย: **cooldown = 300s**, **health check grace period = 300s**, **deregistration delay = 300s (range 0-3600)**, **CLB = 1 cert**, **SNI = ALB/NLB only**. และจำว่า ASG จะ register/deregister instance กับ target group ให้อัตโนมัติเมื่อผูก ASG เข้ากับ load balancer",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "บริษัทรัน HTTP/HTTPS web application และต้องการ route traffic ไปยัง microservices ต่างกันตาม URL path (เช่น /users vs /orders) ควรใช้ Load Balancer ชนิดใด?",
      "options": [
        "Network Load Balancer (NLB)",
        "Application Load Balancer (ALB)",
        "Gateway Load Balancer (GLB)",
        "Classic Load Balancer (CLB)"
      ],
      "answerIndex": 1,
      "explanation": "ALB ทำงานที่ Layer 7 และรองรับ path-based / host-based routing rules จึง route ตาม URL path ได้ NLB เป็น Layer 4 (TCP/UDP) ไม่เห็น HTTP path; GLB ใช้สำหรับ third-party virtual appliances (firewall/IDS); CLB เป็น legacy ที่ AWS แนะนำให้เลิกใช้และไม่มี advanced routing"
    },
    {
      "q": "แอปต้องการ static IP per Availability Zone และรองรับ throughput สูงระดับล้าน requests/sec ที่ latency ต่ำมาก (TCP) ควรใช้อะไร?",
      "options": [
        "Application Load Balancer",
        "Classic Load Balancer",
        "Network Load Balancer",
        "Gateway Load Balancer"
      ],
      "answerIndex": 2,
      "explanation": "NLB ทำงานที่ Layer 4 ให้ performance สูงและ latency ต่ำมาก และมี static IP ต่อ AZ (รองรับ Elastic IP) ALB ไม่ให้ static IP (ได้แค่ static DNS name); CLB เป็น legacy; GLB ใช้กับ network appliances"
    },
    {
      "q": "ใน ALB การส่ง client IP จริงไปยัง backend instance ทำได้อย่างไร?",
      "options": [
        "ดูจาก source IP ของ TCP packet โดยตรง",
        "เปิด Proxy Protocol v2",
        "ใช้ header X-Forwarded-For",
        "อ่านจาก cookie AWSALB"
      ],
      "answerIndex": 2,
      "explanation": "เพราะ ALB เป็น Layer 7 และทำ connection termination เอง backend จะเห็น private IP ของ ALB ไม่ใช่ client จึงต้องอ่าน client IP จาก header X-Forwarded-For (และมี X-Forwarded-Proto, X-Forwarded-Port) ส่วน Proxy Protocol ใช้กับ NLB/CLB ที่ Layer 4"
    },
    {
      "q": "Sticky sessions (session affinity) ของ ALB ใช้กลไกอะไรในการผูก client กับ instance เดิม?",
      "options": [
        "Source IP hashing",
        "Connection ID",
        "Cookie",
        "Elastic IP mapping"
      ],
      "answerIndex": 2,
      "explanation": "ALB และ CLB ใช้ cookie-based stickiness โดย ALB มี application-based cookie (custom) และ duration-based cookie (AWSALB ที่สร้างโดย ELB) NLB ทำ stickiness ด้วย source IP ที่ Layer 4 ไม่ใช้ cookie ข้อนี้ถามเฉพาะ ALB"
    },
    {
      "q": "Cross-zone load balancing ของ ALB มีลักษณะอย่างไรเรื่องการกระจาย traffic และค่าใช้จ่าย?",
      "options": [
        "เปิดโดย default และมีค่า inter-AZ data charge",
        "ปิดโดย default ต้องเปิดเองและฟรี",
        "เปิดโดย default และไม่มีค่า inter-AZ data charge",
        "ไม่รองรับ cross-zone load balancing"
      ],
      "answerIndex": 2,
      "explanation": "ALB เปิด cross-zone load balancing เป็น default และไม่คิดค่า inter-AZ data transfer สำหรับ ALB ส่วน NLB และ GLB ปิด default และเปิดได้แต่จะมีค่า inter-AZ data transfer cross-zone ทำให้ traffic กระจายเท่ากันทุก instance ข้าม AZ"
    },
    {
      "q": "ต้องการ terminate SSL/TLS หลายโดเมน (multiple certificates) บน ALB ตัวเดียว โดย client เลือก cert ตาม hostname ต้องใช้อะไร?",
      "options": [
        "Multiple listeners แยกตาม port",
        "SNI (Server Name Indication)",
        "Sticky sessions",
        "Connection draining"
      ],
      "answerIndex": 1,
      "explanation": "SNI ให้ ALB/NLB host หลาย TLS certificate บน listener เดียว และเลือก cert ที่ถูกต้องตาม hostname ที่ client ส่งมาใน TLS handshake ใช้กับ ALB และ NLB (ไม่ใช่ CLB) จึงรองรับ multiple domains/certs บน load balancer เดียว"
    },
    {
      "q": "Deregistration delay (connection draining) มีหน้าที่อะไร?",
      "options": [
        "เพิ่ม timeout ของ health check",
        "รอให้ in-flight requests เสร็จก่อนถอด instance ออก",
        "หน่วงการเพิ่ม instance ใหม่เข้า ASG",
        "เปลี่ยน routing algorithm เป็น least outstanding requests"
      ],
      "answerIndex": 1,
      "explanation": "Deregistration delay (เดิมเรียก connection draining ใน CLB) ให้เวลา in-flight / active requests เสร็จสิ้นก่อนที่ instance ที่กำลัง deregister หรือ unhealthy จะถูกถอดออกจริง ค่า default 300 วินาที ตั้งได้ 0-3600 วินาที ตั้ง 0 = ปิด draining ทันที"
    },
    {
      "q": "ใน Auto Scaling Group ค่าใดเป็นจำนวน instance ที่ ASG พยายามรักษาไว้ในภาวะปกติ?",
      "options": [
        "Desired capacity",
        "Minimum capacity",
        "Maximum capacity",
        "Cooldown count"
      ],
      "answerIndex": 0,
      "explanation": "Desired capacity คือจำนวน instance ที่ ASG ตั้งเป้าจะรักษา ส่วน Minimum/Maximum เป็นขอบเขตล่าง-บนที่ scaling policy จะปรับ desired ได้ภายในนั้น ASG จะ launch/terminate ให้ actual = desired เสมอ"
    },
    {
      "q": "ต้องการให้ ASG รักษา average CPU utilization ของ group ไว้ที่ 50% โดยไม่ต้องกำหนด threshold ขึ้น/ลงเอง ควรใช้ scaling policy ใด?",
      "options": [
        "Simple scaling policy",
        "Target tracking scaling policy",
        "Step scaling policy",
        "Scheduled scaling"
      ],
      "answerIndex": 1,
      "explanation": "Target tracking ให้เราระบุ target value ของ metric (เช่น Average CPU = 50%) แล้ว AWS จัดการ scale in/out ให้อัตโนมัติ ตั้งง่ายที่สุด Simple/Step ต้องผูกกับ CloudWatch Alarm และกำหนด adjustment เอง; Scheduled ใช้กับเวลาที่รู้ล่วงหน้า"
    },
    {
      "q": "ทีมรู้ว่าทุกวันศุกร์ 18:00 มี traffic peak จึงอยากเพิ่ม capacity ล่วงหน้าตามเวลา ควรใช้อะไร?",
      "options": [
        "Predictive scaling",
        "Scheduled scaling action",
        "Target tracking on CPU",
        "Lifecycle hook"
      ],
      "answerIndex": 1,
      "explanation": "Scheduled scaling เหมาะกับ load ที่คาดการณ์ตามเวลาได้แน่นอน (recurring schedule) สามารถตั้ง min/max/desired ตามเวลาที่กำหนด ส่วน Predictive scaling ใช้ ML วิเคราะห์ historical metrics เพื่อ forecast แต่ข้อนี้รู้เวลาแน่นอนอยู่แล้วจึงใช้ scheduled ตรงไปตรงมา"
    },
    {
      "q": "ก่อนที่ instance ใหม่จะเข้าสถานะ InService ต้องการรันสคริปต์ติดตั้ง config และดึงข้อมูลก่อน หรือก่อน terminate ต้องการ drain logs ควรใช้อะไรใน ASG?",
      "options": [
        "Cooldown period",
        "Lifecycle hooks",
        "Health check grace period",
        "Deregistration delay"
      ],
      "answerIndex": 1,
      "explanation": "Lifecycle hooks ให้ instance หยุดที่สถานะ Pending:Wait (ก่อน InService) หรือ Terminating:Wait (ก่อน Terminated) เพื่อทำงานเตรียม/ทำความสะอาดให้เสร็จก่อนเปลี่ยนสถานะ Cooldown เป็นช่วงพักหลัง scaling; grace period คือเวลารอก่อนเริ่มเช็ค health"
    },
    {
      "q": "Health check grace period ใน ASG มีไว้เพื่ออะไร?",
      "options": [
        "ให้เวลา instance ใหม่ boot และ start app ก่อนเริ่มนับ health check",
        "รอ cooldown ระหว่าง scaling activity",
        "หน่วง deregistration ของ unhealthy instance",
        "กำหนด interval ระหว่าง health check"
      ],
      "answerIndex": 0,
      "explanation": "Health check grace period (default 300 วินาที) คือเวลาที่ ASG รอให้ instance ที่เพิ่ง launch ทำการ bootstrap / start application ก่อนจะเริ่มตรวจ health เพื่อไม่ให้ ASG เข้าใจผิดว่า unhealthy แล้ว terminate ทิ้งระหว่างที่ยัง boot ไม่เสร็จ"
    },
    {
      "q": "ASG ควรใช้ health check แบบใดเพื่อตรวจว่า application ตอบสนองได้จริง ไม่ใช่แค่ instance ยังรันอยู่?",
      "options": [
        "EC2 status checks เท่านั้น",
        "CloudWatch alarm health check",
        "ELB health checks",
        "Route 53 health check"
      ],
      "answerIndex": 2,
      "explanation": "การเปิด ELB health checks ใน ASG ทำให้ ASG ถือว่า instance unhealthy เมื่อ load balancer target group health check ล้มเหลว (ตรวจถึง application layer เช่น HTTP 200 ที่ /health) ส่วน EC2 status check ตรวจแค่ระดับ instance/hypervisor ไม่รู้ว่า app ตายหรือไม่"
    },
    {
      "q": "AWS แนะนำให้สร้าง EC2 instance config สำหรับ ASG ด้วยอะไร แทนของเดิมที่ deprecated?",
      "options": [
        "Launch templates",
        "Launch configurations",
        "AMI snapshots",
        "CloudFormation stacks เท่านั้น"
      ],
      "answerIndex": 0,
      "explanation": "Launch templates เป็นรุ่นใหม่ที่ AWS แนะนำ รองรับ versioning, multiple instance types, mix of On-Demand/Spot, T2/T3 unlimited และฟีเจอร์ใหม่ ๆ ส่วน Launch configurations เป็นของเก่าที่ immutable และ AWS ไม่พัฒนาต่อ (no longer recommended)"
    },
    {
      "q": "คุณต้องการ scale อย่างละเอียดตามขนาดของการเบี่ยงเบน metric เช่น CPU 60-70% เพิ่ม 1 instance แต่ CPU >70% เพิ่ม 3 instances ควรใช้ policy ใด?",
      "options": [
        "Step scaling policy",
        "Simple scaling policy",
        "Target tracking policy",
        "Predictive scaling"
      ],
      "answerIndex": 0,
      "explanation": "Step scaling ให้กำหนดหลาย step adjustment ตามขนาดของ alarm breach (เช่นช่วง metric ต่าง ๆ เพิ่ม instance ต่างกัน) Simple scaling ทำได้แค่ปรับเดียวต่อ alarm และต้องรอ cooldown ก่อนทำซ้ำ จึงตอบสนองช้ากว่าและไม่ละเอียดเท่า step"
    },
    {
      "q": "GLB (Gateway Load Balancer) ทำงานที่ Layer ใด และใช้ protocol อะไรในการส่ง traffic ไป appliance?",
      "options": [
        "Layer 7, HTTP",
        "Layer 4, TCP",
        "Layer 3, GENEVE protocol บน port 6081",
        "Layer 2, ARP"
      ],
      "answerIndex": 2,
      "explanation": "GLB ทำงานที่ Layer 3 (Network layer, IP packets) ใช้ GENEVE protocol บน port 6081 เพื่อส่ง traffic ไปยัง third-party virtual appliances เช่น firewall, IDS/IPS, deep packet inspection แล้วส่งกลับ มัน transparent ต่อ traffic flow"
    },
    {
      "q": "NLB ต้องการให้ target ทุกตัวรับ traffic เท่ากันข้าม AZ แต่ทีมพบว่า traffic ไม่สมดุล สาเหตุที่เป็นไปได้และวิธีแก้คือ?",
      "options": [
        "NLB ไม่รองรับ cross-zone จึงแก้ไม่ได้",
        "cross-zone load balancing ของ NLB ปิด default ต้องเปิดเอง",
        "ต้องเปลี่ยนเป็น CLB",
        "ต้องเพิ่ม sticky sessions"
      ],
      "answerIndex": 1,
      "explanation": "NLB (และ GLB) ปิด cross-zone load balancing เป็น default ดังนั้น traffic ที่เข้า node ของ AZ หนึ่งจะกระจายเฉพาะ target ใน AZ นั้น ถ้า target แต่ละ AZ ไม่เท่ากันจะไม่สมดุล แก้โดยเปิด cross-zone (จะมีค่า inter-AZ data transfer สำหรับ NLB) ต่างจาก ALB ที่เปิด default และฟรี"
    },
    {
      "q": "Default cooldown period ของ ASG (simple scaling) คือเท่าไร และมีหน้าที่อะไร?",
      "options": [
        "60 วินาที, รอ health check",
        "300 วินาที, ป้องกัน scaling เพิ่มเติมจน metric นิ่งหลัง scaling activity",
        "30 วินาที, รอ instance boot",
        "900 วินาที, รอ lifecycle hook"
      ],
      "answerIndex": 1,
      "explanation": "Default cooldown ของ ASG คือ 300 วินาที (5 นาที) เป็นช่วงเวลาหลังจากเกิด scaling activity ที่ ASG จะไม่เริ่ม scaling เพิ่ม เพื่อให้ metric ปรับตัวนิ่งก่อน (โดยเฉพาะกับ simple scaling) ป้องกันการ scale ซ้ำซ้อนเกินจำเป็น"
    },
    {
      "q": "ALB target group รองรับ target type แบบใดบ้าง?",
      "options": [
        "EC2 instances เท่านั้น",
        "เฉพาะ IP address",
        "เฉพาะ container ใน ECS",
        "Instance, IP address, Lambda function, และ Application Load Balancer"
      ],
      "answerIndex": 3,
      "explanation": "ALB target group รองรับ target types: instance (EC2), ip (private IP รวมถึง on-prem ผ่าน Direct Connect/VPN, peered VPC), lambda (invoke Lambda function), และ application load balancer (ALB เป็น target ของ NLB ก็มีกรณีพิเศษ) จึงยืดหยุ่นกว่าแค่ EC2"
    },
    {
      "q": "ใน scenario ASG ใช้ launch template และต้องการให้รองรับทั้ง On-Demand และ Spot Instances แบบผสมเพื่อลดต้นทุน ต้องทำอย่างไร?",
      "options": [
        "ใช้ mixed instances policy ใน ASG ร่วมกับ launch template",
        "ใช้ launch configuration ที่กำหนด Spot",
        "สร้าง ASG แยกกันสอง group",
        "ใช้ scheduled scaling"
      ],
      "answerIndex": 0,
      "explanation": "Mixed instances policy ใน ASG (ทำได้กับ launch template เท่านั้น ไม่ใช่ launch configuration) ให้ผสม On-Demand และ Spot และหลาย instance type ในกลุ่มเดียว กำหนดสัดส่วน base/percentage ได้ ช่วยประหยัดและเพิ่มความทนทาน นี่คือเหตุผลหนึ่งที่ AWS แนะนำ launch template"
    },
    {
      "q": "ALB routing algorithm แบบ default คืออะไร และมีทางเลือกอะไรอีก?",
      "options": [
        "Least outstanding requests เป็น default",
        "Source IP hash เป็น default",
        "Random เป็น default",
        "Round robin เป็น default, เลือก least outstanding requests ได้"
      ],
      "answerIndex": 3,
      "explanation": "ALB ใช้ round robin เป็น default routing algorithm และสามารถเปลี่ยนเป็น least outstanding requests ได้ (เหมาะเมื่อ request มี processing time ไม่เท่ากัน) ส่วน NLB ใช้ flow hash algorithm ที่ Layer 4"
    },
    {
      "q": "ทีมสร้าง AMI ใหม่และอัปเดต Launch Template ของ ASG แล้ว แต่ instance เดิมยังรัน AMI เก่า ควรทำอะไรเพื่อทยอยแทนที่ instance ทั้งหมดโดยไม่ downtime?",
      "options": [
        "เพิ่ม Desired capacity เป็นสองเท่าเท่านั้น",
        "เริ่ม Instance Refresh พร้อมกำหนด minimum healthy percentage",
        "เปลี่ยน Security Group",
        "ปิด ASG"
      ],
      "answerIndex": 1,
      "explanation": "การแก้ Launch Template ไม่กระทบ instance ที่รันอยู่ **Instance Refresh** จะทยอยแทนที่ด้วย template ใหม่ โดยคง healthy percentage ที่ตั้งไว้"
    },
    {
      "q": "ALB คืน HTTP 503 ตลอดเวลา สาเหตุที่เป็นไปได้มากที่สุดคือข้อใด?",
      "options": [
        "Security Group เปิดพอร์ต 22 ไม่ได้",
        "SSL certificate หมดอายุ",
        "target group ไม่มี target ที่ register (หรือไม่มี healthy target)",
        "client ส่ง header ผิดรูปแบบ"
      ],
      "answerIndex": 2,
      "explanation": "**503** จาก ALB มักแปลว่า target group **ไม่มี target ที่ใช้งานได้** ส่ง **502** คือ response จาก target ผิดรูปแบบ และ **504** คือ target timeout"
    },
    {
      "q": "ต้องการรันหลาย task ของ ECS service เดียวกันบน EC2 instance เดียว โดยแต่ละ task ใช้ container port 80 เหมือนกัน ควรใช้อะไร?",
      "options": [
        "Classic Load Balancer ที่ port คงที่",
        "NLB พร้อม Elastic IP เดียว",
        "Route 53 weighted routing",
        "ALB ร่วมกับ dynamic port mapping (host port = 0)"
      ],
      "answerIndex": 3,
      "explanation": "**ALB dynamic port mapping** สุ่ม host port ให้แต่ละ task แล้ว register เป็น instance ID + port จึงรันหลาย task บน instance เดียวกันได้"
    },
    {
      "q": "ASG ต้อง terminate instance ตอน scale in โดยใช้ default termination policy ลำดับการตัดสินใจเริ่มจากข้อใด?",
      "options": [
        "เลือก AZ ที่มี instance มากที่สุดเพื่อรักษาสมดุล แล้วเลือก instance ที่ใช้ config เก่าสุด",
        "terminate instance ที่ใหม่ที่สุดเสมอ",
        "สุ่มเลือกจากทุก AZ",
        "terminate instance ที่ CPU สูงสุด"
      ],
      "answerIndex": 0,
      "explanation": "ASG รักษาสมดุลระหว่าง AZ ก่อน แล้วใช้ default policy: config เก่าก่อน -> ใกล้ billing hour -> สุ่ม"
    },
    {
      "q": "ต้องการไม่ให้ instance บางตัวใน ASG ถูก terminate ตอน scale in ควรทำอย่างไร?",
      "options": [
        "เปิด scale-in protection บน instance นั้น",
        "เพิ่ม cooldown เป็น 3600 วินาที",
        "ลด max capacity",
        "เปลี่ยนเป็น Launch Configuration"
      ],
      "answerIndex": 0,
      "explanation": "Scale-in protection ป้องกันไม่ให้ instance ถูกเลือกตอน scale in"
    },
    {
      "q": "ข้อใดถูกต้องเกี่ยวกับ cross-zone load balancing?",
      "options": [
        "ALB เปิดอยู่เสมอและฟรี ส่วน NLB ปิดเป็น default และเสียค่า inter-AZ data เมื่อเปิด",
        "NLB เปิดเป็น default และฟรี",
        "ALB ต้องเปิดเองและเสียค่า data",
        "CLB เปิดเสมอทุกกรณี"
      ],
      "answerIndex": 0,
      "explanation": "ALB: เปิดเสมอ ฟรี. NLB/GLB: ปิดเป็น default เสียค่า data เมื่อเปิด. CLB: ขึ้นกับวิธีสร้าง (console เปิด, CLI/API ปิด)"
    },
    {
      "q": "HTTPS listener ของ ALB ที่ต้องรองรับหลายโดเมน (หลาย certificate) ทำได้อย่างไร?",
      "options": [
        "เพิ่ม certificates เข้า listener certificate list โดย ALB เลือกด้วย SNI",
        "สร้าง ALB หนึ่งตัวต่อหนึ่งโดเมนเท่านั้น",
        "ใช้ได้ certificate เดียวต่อ ALB",
        "ต้องใช้ Classic Load Balancer"
      ],
      "answerIndex": 0,
      "explanation": "ALB/NLB รองรับ SNI และ certificate list หลายใบ; CLB รองรับได้ 1 cert"
    }
  ]
};

export default topic;
