import type { Topic } from "../types";

const topic: Topic = {
  "slug": "route53",
  "no": "06",
  "title": "Route 53",
  "subtitle": "เจาะลึก DNS, Hosted Zones, Records, Routing Policies และ Health Checks สำหรับสอบ DVA-C02",
  "category": "networking",
  "icon": "Globe",
  "summary": "Route 53 คือ managed authoritative DNS และ domain registrar ของ AWS ที่ให้ 100% SLA บทนี้ปูพื้นฐาน DNS แล้วเจาะลึกหัวข้อที่ออกสอบบ่อย ได้แก่ Public vs Private Hosted Zones, record types, ความต่างระหว่าง Alias vs CNAME (จุดออกสอบสำคัญ), TTL, Routing Policies ทั้ง 8 แบบพร้อมสถานการณ์ที่ควรเลือกใช้แต่ละแบบ และ Health Checks 3 ประเภทที่ใช้คู่กับ Failover",
  "readMin": 22,
  "sections": [
    {
      "id": "dns-fundamentals",
      "no": "01",
      "title": "DNS Fundamentals (พื้นฐาน DNS)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**DNS (Domain Name System)** คือระบบที่แปลง human-friendly hostnames (เช่น www.google.com) ไปเป็น machine IP addresses (เช่น 172.217.18.36) เปรียบเสมือนสมุดโทรศัพท์ของอินเทอร์เน็ต DNS ใช้ **hierarchical naming structure** ที่เริ่มจาก root ลงมา"
        },
        {
          "type": "heading",
          "text": "ส่วนประกอบของ DNS"
        },
        {
          "type": "bulletList",
          "items": [
            "**Domain Registrar** - ผู้รับจดทะเบียน domain เช่น Amazon Route 53, GoDaddy",
            "**DNS Records** - เช่น A, AAAA, CNAME, NS ใช้กำหนดว่า domain resolve ไปที่ใด",
            "**Zone File** - ไฟล์ที่เก็บ DNS records ทั้งหมด",
            "**Name Server (NS)** - server ที่ทำหน้าที่ resolve DNS queries (Authoritative หรือ Non-Authoritative)",
            "**TLD (Top Level Domain)** - ส่วนขวาสุด เช่น .com, .org, .gov, .in",
            "**SLD (Second Level Domain)** - เช่น amazon.com, google.com"
          ]
        },
        {
          "type": "code",
          "text": "http://api.www.example.com.\n         |   |    |     | |\n      sub  sub  SLD  TLD  root (trailing dot)\n\nFQDN = api.www.example.com.\nTLD  = .com\nSLD  = example.com\nSubdomain = www, api",
          "lang": "text"
        },
        {
          "type": "paragraph",
          "text": "กระบวนการ resolve: Web Browser ถาม **Local DNS Server** (มักจัดการโดย ISP/บริษัท) ซึ่งจะไปถาม **Root DNS Server (ICANN)** > **TLD DNS Server (IANA)** > **SLD DNS Server (Domain Registrar)** จนได้ IP address กลับมาแล้ว cache ไว้ตาม TTL"
        }
      ]
    },
    {
      "id": "route53-overview",
      "no": "02",
      "title": "Amazon Route 53 Overview",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon Route 53** เป็น highly available, scalable, fully managed และ **Authoritative DNS** (ลูกค้าสามารถ update DNS records ได้เอง) นอกจากนี้ยังเป็น **Domain Registrar** ด้วย ชื่อ 53 มาจาก port มาตรฐานของ DNS"
        },
        {
          "type": "bulletList",
          "items": [
            "ความสามารถในการ **check health ของ resources** ผ่าน Health Checks",
            "เป็น AWS service เดียวที่ให้ **100% availability SLA**",
            "สามารถใช้เป็นได้ทั้ง DNS service และ Domain Registrar"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "Authoritative หมายถึงลูกค้า (เรา) สามารถ update DNS records ได้เอง Route 53 เป็น authoritative DNS server สำหรับ domains ที่เราจัดการผ่าน Hosted Zone",
          "title": "Authoritative คืออะไร"
        }
      ]
    },
    {
      "id": "hosted-zones",
      "no": "03",
      "title": "Hosted Zones (Public vs Private)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Hosted Zone** คือ container ที่เก็บ records ซึ่งกำหนดว่าจะ route traffic ไปยัง domain และ subdomains อย่างไร มี 2 ประเภท"
        },
        {
          "type": "subCard",
          "title": "Public Hosted Zone",
          "desc": "ใช้กับ records ที่ระบุวิธี route traffic บน **อินเทอร์เน็ต (public domain names)** เช่น application1.mypublicdomain.com ใครก็ตามบนอินเทอร์เน็ตสามารถ query ได้"
        },
        {
          "type": "subCard",
          "title": "Private Hosted Zone",
          "desc": "ใช้กับ records ที่ระบุวิธี route traffic **ภายใน VPC** (private domain names) สามารถ resolve ได้เฉพาะภายใน VPC ที่ associate ไว้ เช่น application1.company.internal ใช้กับ private resources เท่านั้น"
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "Route 53 คิดเงิน $0.50 ต่อ hosted zone ต่อเดือน (ตัวเลขอาจเปลี่ยนได้ โฟกัสที่แนวคิดมากกว่าตัวเลขในการสอบ)",
          "title": "ค่าใช้จ่าย"
        }
      ]
    },
    {
      "id": "record-types",
      "no": "04",
      "title": "DNS Record Types",
      "blocks": [
        {
          "type": "paragraph",
          "text": "แต่ละ record มีองค์ประกอบ: **Domain/subdomain name**, **Record Type**, **Value**, **Routing Policy**, และ **TTL** Route 53 รองรับ record types หลายแบบ แต่ที่ออกสอบหลักคือ A, AAAA, CNAME, NS"
        },
        {
          "type": "bulletList",
          "items": [
            "**A record** - map hostname ไปยัง **IPv4** address",
            "**AAAA record** - map hostname ไปยัง **IPv6** address",
            "**CNAME record** - map hostname ไปยัง hostname อื่น (target ต้องเป็น A หรือ AAAA) ใช้กับ **root domain ไม่ได้**",
            "**NS record** - ระบุ Name Servers ของ Hosted Zone ควบคุมว่า traffic ถูก route ไปอย่างไร"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "CNAME ไม่สามารถสร้างบน top node ของ DNS namespace (zone apex / root domain) ได้ เช่น สร้าง CNAME สำหรับ example.com ไม่ได้ แต่สร้างสำหรับ www.example.com ได้ ถ้าโจทย์ต้องการชี้ root domain ไปยัง AWS resource ต้องใช้ Alias",
          "title": "กับดักข้อสอบ: CNAME กับ root domain"
        }
      ]
    },
    {
      "id": "ttl",
      "no": "05",
      "title": "TTL (Time To Live)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**TTL** คือระยะเวลา (วินาที) ที่ client/DNS resolver จะ **cache** คำตอบ DNS ไว้ก่อนถาม Route 53 ใหม่ เป็นข้อบังคับสำหรับทุก record ยกเว้น Alias"
        },
        {
          "type": "comparison",
          "headers": [
            "ประเด็น",
            "High TTL (เช่น 24 ชม.)",
            "Low TTL (เช่น 60 วินาที)"
          ],
          "rows": [
            [
              "Traffic ไป Route 53",
              "น้อย (ประหยัด)",
              "มาก (แพงขึ้น)"
            ],
            [
              "ความเร็วในการ update record",
              "ช้า (เป็นไปได้ที่ client มีข้อมูลเก่า)",
              "เร็ว (update มีผลเร็ว)"
            ],
            [
              "เหมาะกับ",
              "record ที่ไม่ค่อยเปลี่ยน",
              "record ที่เปลี่ยนบ่อย"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "แนวปฏิบัติที่ดีคือลด TTL ลงล่วงหน้า (เช่นเป็น 60s) ก่อนวางแผนเปลี่ยน record เพื่อให้ client cache ข้อมูลเก่าสั้นที่สุด เมื่อเปลี่ยนเสร็จค่อยปรับ TTL กลับขึ้นได้ สำหรับ Alias records ไม่ต้องตั้ง TTL เพราะ Route 53 จัดการให้",
          "title": "Tip: ลด TTL ก่อนเปลี่ยน record"
        }
      ]
    },
    {
      "id": "alias-vs-cname",
      "no": "06",
      "title": "Alias Records vs CNAME (จุดออกสอบสำคัญ)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Alias record** เป็น record เฉพาะของ Route 53 ที่ชี้ hostname ไปยัง **AWS resources** ทำงานเสมือน extension ของ DNS โดย Route 53 จัดการ mapping IP ที่เปลี่ยนแปลงให้อัตโนมัติ และ **ไม่มีค่าใช้จ่ายต่อ query**"
        },
        {
          "type": "comparison",
          "headers": [
            "ประเด็น",
            "Alias Record",
            "CNAME Record"
          ],
          "rows": [
            [
              "ใช้กับ Zone Apex (root domain)",
              "ได้",
              "ไม่ได้"
            ],
            [
              "ค่าใช้จ่าย query",
              "ฟรี",
              "ปกติ (มีค่าใช้จ่าย)"
            ],
            [
              "ชี้ไปที่",
              "AWS resources เท่านั้น",
              "hostname ใดก็ได้"
            ],
            [
              "Record Type",
              "เป็น type A หรือ AAAA",
              "type CNAME"
            ],
            [
              "TTL",
              "Route 53 กำหนดให้อัตโนมัติ (set เองไม่ได้)",
              "กำหนดเองได้"
            ],
            [
              "Health Check",
              "รองรับ",
              "-"
            ]
          ]
        },
        {
          "type": "heading",
          "text": "Alias Targets ที่ใช้ได้"
        },
        {
          "type": "bulletList",
          "items": [
            "Elastic Load Balancers (ALB/NLB/CLB)",
            "CloudFront Distributions",
            "API Gateway",
            "Elastic Beanstalk environments",
            "S3 Websites (S3 static website)",
            "VPC Interface Endpoints",
            "Global Accelerator",
            "Route 53 record ในอีก hosted zone เดียวกัน"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ไม่สามารถสร้าง Alias record ชี้ไปยัง EC2 DNS name โดยตรงได้ ถ้าโจทย์ให้ชี้ root domain ไปที่ EC2 ต้องใช้ A record กับ IP หรือผ่าน ELB",
          "title": "กับดักข้อสอบ: Alias ชี้ EC2 ไม่ได้"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์พูดถึงการชี้ root domain (เช่น example.com ไม่มี www) ไปยัง ALB, CloudFront, หรือ S3 website คำตอบคือ Alias record (type A) เสมอ เพราะ CNAME ใช้กับ root ไม่ได้และ Alias ฟรี",
          "title": "Tip สอบ: เห็น root/apex domain + AWS resource = Alias"
        }
      ]
    },
    {
      "id": "routing-policies",
      "no": "07",
      "title": "Routing Policies (8 แบบ)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Routing Policy** กำหนดว่า Route 53 ตอบ DNS queries อย่างไร (ไม่ได้ route traffic จริงเหมือน Load Balancer แต่ตอบกลับ IP/hostname) มี 8 แบบที่ออกสอบ"
        },
        {
          "type": "subCard",
          "title": "1. Simple",
          "desc": "route traffic ไปยัง single resource สามารถใส่หลายค่าใน record เดียวได้ (client สุ่มเลือก) **ไม่สามารถ associate Health Check ได้** ใช้เมื่อ redirect ไป resource เดียว"
        },
        {
          "type": "subCard",
          "title": "2. Weighted",
          "desc": "ควบคุม **สัดส่วน (%)** ของ requests ไปยังแต่ละ resource ผ่านค่า weight (relative ไม่จำเป็นต้องรวมเป็น 100) ใช้กับ load balancing ระหว่าง regions, A/B testing, canary deployment รองรับ Health Checks; weight=0 หยุดส่ง traffic"
        },
        {
          "type": "subCard",
          "title": "3. Latency-based",
          "desc": "route ไปยัง resource ที่มี **latency ต่ำสุด** เทียบกับตำแหน่งผู้ใช้ ดีเมื่อสนใจ performance latency อิงจาก traffic ระหว่าง users กับ AWS Regions"
        },
        {
          "type": "subCard",
          "title": "4. Failover (Active-Passive)",
          "desc": "ใช้ **Health Check** กับ primary record เมื่อ primary unhealthy จะ failover ไป secondary อัตโนมัติ"
        },
        {
          "type": "subCard",
          "title": "5. Geolocation",
          "desc": "route ตาม **ตำแหน่งของผู้ใช้** (Continent, Country, US State) เลือกที่เจาะจงที่สุดก่อน ควรสร้าง **default record** เผื่อ location ที่ไม่ match ใช้กับ website localization, content distribution"
        },
        {
          "type": "subCard",
          "title": "6. Geoproximity",
          "desc": "route ตามตำแหน่งทางภูมิศาสตร์ของ users และ resources โดยใช้ค่า **bias** (positive=ขยายพื้นที่, negative=ย่อพื้นที่) ต้องใช้ **Route 53 Traffic Flow**"
        },
        {
          "type": "subCard",
          "title": "7. IP-based",
          "desc": "route ตาม **client IP ranges (CIDR)** ที่กำหนด ใช้ optimize performance หรือลดต้นทุน network โดย map IP block ไป endpoint"
        },
        {
          "type": "subCard",
          "title": "8. Multi-Value Answer",
          "desc": "ตอบกลับได้สูงสุด **8 healthy records** ต่อ query (สุ่ม) ใช้กับ Health Checks ทำ client-side load balancing **ไม่ใช่สิ่งทดแทน ELB**"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "% หรือ A/B test = Weighted, performance/response time = Latency-based, DR/disaster recovery = Failover, ตาม country/continent = Geolocation, ขยาย/ย่อพื้นที่ด้วย bias = Geoproximity, client-side LB หลาย record = Multi-Value Answer",
          "title": "Tip สอบ: จับคู่ keyword กับ policy"
        }
      ]
    },
    {
      "id": "weighted-geoproximity-details",
      "no": "08",
      "title": "Weighted & Geoproximity: รายละเอียด",
      "blocks": [
        {
          "type": "bulletList",
          "items": [
            "**Weighted**: record ต้อง **ชื่อและ type เดียวกัน** น้ำหนัก **0 = ไม่ได้ traffic** และถ้า **ทุก record = 0** traffic จะกระจายเท่า ๆ กัน",
            "**Geoproximity bias**: ขยายพื้นที่ **+1 ถึง +99**, ลดพื้นที่ **-1 ถึง -99** (ต้องใช้ **Traffic Flow**)",
            "**Alias record** มี health check ในตัวผ่าน **Evaluate Target Health**"
          ]
        },
        {
          "type": "heading",
          "text": "Health Check & Traffic Flow"
        },
        {
          "type": "bulletList",
          "items": [
            "**Request interval**: default **30 วินาที** หรือ **Fast = 10 วินาที** (**คิดเงินเพิ่ม**) และตั้งแล้วเปลี่ยนไม่ได้ ส่วน **failure threshold** คือจำนวนครั้งติดกันที่ต้องผ่าน/ไม่ผ่านก่อนเปลี่ยนสถานะ",
            "Health check ของ HTTP/HTTPS ใช้ได้กับ **endpoint ที่ public** และ firewall ต้องอนุญาต IP ของ Route 53 health checker",
            "**Traffic Flow**: ตัวแก้ไขแบบ visual สร้าง **traffic policy** (มี version) เพื่อวาง routing หลายชั้น เช่น geolocation + failover ได้"
          ]
        }
      ],
    },
    {
      "id": "health-checks",
      "no": "09",
      "title": "Route 53 Health Checks",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Health Checks ใช้ตรวจสอบสุขภาพของ resources (ส่วนใหญ่ใช้สำหรับ public resources) ช่วยทำ **automated DNS failover** มี 3 ประเภทหลัก"
        },
        {
          "type": "subCard",
          "title": "1. Monitor an Endpoint",
          "desc": "ตรวจ application/server/AWS resource ผ่าน endpoint โดยมี health checkers ~15 ตัวจากทั่วโลก ส่ง request ถ้า >18% รายงานว่า healthy ถือว่า Healthy รองรับ HTTP/HTTPS/TCP สามารถตั้ง threshold เช่น 3 (default) **endpoint ต้องตอบ status code 2xx/3xx**"
        },
        {
          "type": "subCard",
          "title": "2. Calculated Health Checks",
          "desc": "**รวมผลของหลาย child health checks** เป็น parent เดียว ใช้ logic OR/AND/NOT และกำหนดจำนวนที่ต้อง pass ได้ ใช้เมื่อต้องการ maintenance website โดยไม่ทำให้ทุก health check fail"
        },
        {
          "type": "subCard",
          "title": "3. CloudWatch Alarm based",
          "desc": "สร้าง Health Check ที่อิง **CloudWatch Alarm** เหมาะกับ **private resources** เพราะ Route 53 health checkers อยู่นอก VPC เข้าถึง private endpoints ไม่ได้ จึงสร้าง CloudWatch Metric + Alarm แล้วผูก Health Check กับ Alarm นั้น"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "Route 53 health checkers อยู่บนอินเทอร์เน็ต (นอก VPC) จึง monitor private endpoint โดยตรงไม่ได้ ถ้าโจทย์พูดถึง private VPC หรือ on-premises คำตอบคือ CloudWatch Alarm based Health Check",
          "title": "กับดักข้อสอบ: Private resources"
        },
        {
          "type": "code",
          "text": "aws route53 create-health-check \\\n  --caller-reference 2024-health-1 \\\n  --health-check-config '{\n    \"IPAddress\": \"203.0.113.10\",\n    \"Port\": 443,\n    \"Type\": \"HTTPS\",\n    \"ResourcePath\": \"/health\",\n    \"RequestInterval\": 30,\n    \"FailureThreshold\": 3\n  }'",
          "lang": "bash"
        }
      ]
    },
    {
      "id": "third-party-and-cli",
      "no": "10",
      "title": "3rd Party Domains & CLI",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Domain Registrar != DNS Service** เราสามารถซื้อ domain จาก registrar ภายนอก (เช่น GoDaddy, Google Domains) แล้วยังใช้ Route 53 เป็น DNS service ได้"
        },
        {
          "type": "bulletList",
          "items": [
            "สร้าง **Public Hosted Zone** ใน Route 53",
            "Route 53 จะให้ชุด **NS records (Name Servers)** มา",
            "นำ NS records เหล่านั้นไป update ที่ registrar ภายนอก (3rd party website)",
            "จากนั้น Route 53 จะทำหน้าที่จัดการ DNS records ทั้งหมด"
          ]
        },
        {
          "type": "code",
          "text": "aws route53 change-resource-record-sets \\\n  --hosted-zone-id Z123456ABCDEFG \\\n  --change-batch '{\n    \"Changes\": [{\n      \"Action\": \"UPSERT\",\n      \"ResourceRecordSet\": {\n        \"Name\": \"app.example.com\",\n        \"Type\": \"A\",\n        \"AliasTarget\": {\n          \"HostedZoneId\": \"Z35SXDOTRQ7X7K\",\n          \"DNSName\": \"my-alb-123.us-east-1.elb.amazonaws.com\",\n          \"EvaluateTargetHealth\": true\n        }\n      }\n    }]\n  }'",
          "lang": "bash"
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "1) Alias ใช้กับ root domain + ฟรี, CNAME ใช้ root ไม่ได้ 2) เลือก Routing Policy ตาม keyword ในโจทย์ 3) Failover ต้องใช้ Health Check 4) Private resources ใช้ CloudWatch Alarm based Health Check 5) Route 53 ให้ 100% SLA",
          "title": "สรุปจุดออกสอบสำคัญ"
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "คุณต้องการให้ root domain (zone apex) เช่น example.com ชี้ไปยัง Application Load Balancer ใน Route 53 คุณควรใช้ record type ใด?",
      "options": [
        "Alias record (type A)",
        "CNAME record",
        "NS record",
        "TXT record"
      ],
      "answerIndex": 0,
      "explanation": "CNAME ไม่สามารถใช้กับ zone apex (root domain) ได้ ต้องใช้ Alias record ซึ่งสามารถชี้ root domain ไปยัง AWS resources เช่น ALB ได้ และยังฟรีด้วย"
    },
    {
      "q": "ข้อใดอธิบายความแตกต่างระหว่าง Alias record และ CNAME record ได้ถูกต้อง?",
      "options": [
        "Alias ใช้ได้เฉพาะ subdomain ส่วน CNAME ใช้กับ root ได้",
        "Alias มีค่าใช้จ่ายต่อ query ส่วน CNAME ฟรี",
        "Alias ใช้กับ zone apex ได้และฟรี ส่วน CNAME ใช้กับ root domain ไม่ได้",
        "CNAME ชี้ไป AWS resources เท่านั้น ส่วน Alias ชี้ไปที่ไหนก็ได้"
      ],
      "answerIndex": 2,
      "explanation": "Alias record ใช้กับ zone apex/root domain ได้ ฟรี (ไม่คิดค่า query) และชี้ไปยัง AWS resources ส่วน CNAME ไม่สามารถใช้กับ root domain ได้ ใช้ได้เฉพาะ non-root (เช่น www)"
    },
    {
      "q": "บริษัทต้องการกระจาย traffic ไปยัง 2 servers โดยให้ 70% ไป server A และ 30% ไป server B เพื่อทดสอบเวอร์ชันใหม่ ควรใช้ Routing Policy ใด?",
      "options": [
        "Latency-based",
        "Failover",
        "Geolocation",
        "Weighted"
      ],
      "answerIndex": 3,
      "explanation": "Weighted Routing Policy ให้กำหนดสัดส่วน (weight) ของ traffic ไปยังแต่ละ resource ได้ เหมาะกับการทำ load balancing ระหว่าง regions, A/B testing หรือ canary deployment"
    },
    {
      "q": "แอปพลิเคชันมี endpoint ในหลาย AWS regions และต้องการให้ผู้ใช้เชื่อมต่อไป region ที่ให้ response time ต่ำที่สุด ควรใช้ Routing Policy ใด?",
      "options": [
        "Latency-based",
        "Geolocation",
        "Weighted",
        "Multi-Value Answer"
      ],
      "answerIndex": 0,
      "explanation": "Latency-based Routing Policy จะ redirect ผู้ใช้ไปยัง resource ที่มี latency ต่ำสุดเมื่อเทียบกับตำแหน่งผู้ใช้ เหมาะเมื่อเมื่อสนใจ performance/latency เป็นหลัก"
    },
    {
      "q": "Failover Routing Policy ของ Route 53 ทำงานร่วมกับสิ่งใดเพื่อตรวจสอบว่า primary resource ยัง healthy หรือไม่?",
      "options": [
        "CloudFront distribution",
        "Health Check",
        "Auto Scaling Group",
        "Elastic IP"
      ],
      "answerIndex": 1,
      "explanation": "Failover Routing Policy ต้องใช้คู่กับ Health Check บน primary record เมื่อ primary unhealthy Route 53 จะ failover ไปยัง secondary record อัตโนมัติ"
    },
    {
      "q": "ข้อใดคือ TTL (Time To Live) ใน Route 53 record?",
      "options": [
        "ระยะเวลาที่ DNS resolver จะ cache คำตอบไว้ก่อน query ใหม่",
        "ระยะเวลาที่ domain registration หมดอายุ",
        "จำนวน query สูงสุดต่อวินาที",
        "เวลา latency ระหว่าง regions"
      ],
      "answerIndex": 0,
      "explanation": "TTL คือระยะเวลาที่ client/resolver จะ cache DNS record ไว้ ค่า TTL สูงประหยัด query แต่ update ช้า ค่า TTL ต่ำ update เร็วแต่ query เยอะ หมายเหตุ: Alias records จะกำหนด TTL อัตโนมัติโดย Route 53"
    },
    {
      "q": "องค์กรต้องการ DNS resolution สำหรับ resources ภายใน VPC เท่านั้น โดยไม่เปิดเผยสู่อินเทอร์เน็ต ควรใช้อะไร?",
      "options": [
        "Public Hosted Zone",
        "Private Hosted Zone",
        "Geolocation routing",
        "Public NS records"
      ],
      "answerIndex": 1,
      "explanation": "Private Hosted Zone ให้ DNS resolution เฉพาะภายใน VPC ที่ระบุ (one or more VPCs) ไม่สามารถ resolve จากอินเทอร์เน็ตได้ ส่วน Public Hosted Zone ใช้สำหรับ public domain names"
    },
    {
      "q": "คุณต้องการ route traffic ตามตำแหน่งทางภูมิศาสตร์ของผู้ใช้ เช่น ผู้ใช้จากยุโรปไปยัง EU servers และต้องการกำหนด default record สำหรับ location ที่ไม่ตรง ควรใช้ Routing Policy ใด?",
      "options": [
        "Latency-based",
        "Geoproximity",
        "Geolocation",
        "Weighted"
      ],
      "answerIndex": 2,
      "explanation": "Geolocation Routing Policy route ตามตำแหน่งของผู้ใช้ (continent, country, US state) และสามารถสร้าง default record สำหรับ location ที่ไม่ match ได้ เหมาะกับ localization, content distribution, load balancing ตามภูมิภาค"
    },
    {
      "q": "Routing Policy ใดใช้ bias เพื่อขยายหรือย่อขนาดพื้นที่ที่ทางภูมิศาสตร์ที่ traffic จะถูก route ไปยัง resource หนึ่งๆ?",
      "options": [
        "Geolocation",
        "IP-based",
        "Latency-based",
        "Geoproximity"
      ],
      "answerIndex": 3,
      "explanation": "Geoproximity Routing Policy route ตามตำแหน่งทางภูมิศาสตร์ของ resources และ users และใช้ค่า bias (positive เพื่อขยาย, negative เพื่อย่อ) เพื่อปรับขนาดพื้นที่ที่ที่ traffic ถูกส่งไป ต้องใช้ Route 53 Traffic Flow"
    },
    {
      "q": "Multi-Value Answer Routing Policy ทำหน้าที่อะไร?",
      "options": [
        "แทนที่ ELB ในการทำ load balancing แบบเต็มรูปแบบ",
        "route ตาม latency เท่านั้น",
        "ส่งกลับหลาย records (สูงสุด 8) ที่ healthy เพื่อทำ client-side load balancing",
        "ใช้สำหรับ private hosted zone เท่านั้น"
      ],
      "answerIndex": 2,
      "explanation": "Multi-Value Answer ส่งกลับได้สูงสุด 8 healthy records ต่อ query (สุ่ม) ใช้ร่วมกับ Health Checks ทำ client-side load balancing แต่ไม่ใช่สิ่งทดแทน ELB"
    },
    {
      "q": "ข้อใดเกี่ยวกับ Amazon Route 53 SLA ถูกต้อง?",
      "options": [
        "99.9% availability",
        "99.99% availability",
        "ไม่มี SLA",
        "100% availability SLA"
      ],
      "answerIndex": 3,
      "explanation": "Route 53 เป็นบริการเดียวของ AWS ที่ให้ 100% availability SLA"
    },
    {
      "q": "Health Check ประเภทใดของ Route 53 ที่รวมผลของ child health checks หลายตัวเข้าด้วยกัน?",
      "options": [
        "Health checks that monitor an endpoint",
        "Calculated Health Checks",
        "CloudWatch Alarm based Health Checks",
        "Latency Health Checks"
      ],
      "answerIndex": 1,
      "explanation": "Calculated Health Checks รวม (combine) ผลลัพธ์ของหลาย child health checks เป็น parent health check เดียว โดยกำหนดจำนวนที่ต้อง pass ได้ (OR/AND/NOT)"
    },
    {
      "q": "เมื่อต้องการ monitor metric ที่ private resources (เช่น private VPC หรือ on-premises) ที่ Route 53 health checker ไม่สามารถเข้าถึงได้โดยตรง ควรใช้ Health Check แบบใด?",
      "options": [
        "CloudWatch Alarm based Health Check",
        "Endpoint health check ที่ public IP",
        "Calculated health check เท่านั้น",
        "ไม่สามารถทำได้"
      ],
      "answerIndex": 0,
      "explanation": "เนื่องจาก Route 53 health checkers อยู่นอก VPC จึงเข้าถึง private endpoints ไม่ได้ วิธีแก้คือสร้าง CloudWatch Metric + Alarm แล้วสร้าง Health Check ที่อิงกับ CloudWatch Alarm นั้น"
    },
    {
      "q": "FQDN (Fully Qualified Domain Name) เช่น api.www.example.com. ส่วนใดคือ TLD (Top Level Domain)?",
      "options": [
        "api",
        "www",
        "example",
        "com"
      ],
      "answerIndex": 3,
      "explanation": "com คือ TLD (Top Level Domain), example.com คือ SLD (Second Level Domain), www คือ subdomain และทั้งหมดต่อกันเป็น FQDN โดยมี trailing dot แทน root"
    },
    {
      "q": "record type ใดที่ map hostname ไปยัง IPv6 address?",
      "options": [
        "A record",
        "AAAA record",
        "CNAME record",
        "NS record"
      ],
      "answerIndex": 1,
      "explanation": "AAAA record map hostname ไปยัง IPv6 address ส่วน A record map ไปยัง IPv4, CNAME map hostname ไปยัง hostname อื่น, NS ระบุ name servers ของ hosted zone"
    },
    {
      "q": "คุณซื้อ domain จาก registrar ภายนอก (เช่น GoDaddy) แต่ต้องการใช้ Route 53 จัดการ DNS records ต้องทำอย่างไร?",
      "options": [
        "ย้าย domain มาที่ Route 53 เท่านั้นจึงจะใช้ได้",
        "สร้าง Private Hosted Zone และ peer VPC",
        "สร้าง Public Hosted Zone ใน Route 53 แล้วอัปเดต NS records ที่ registrar ภายนอกให้ชี้มาที่ Route 53",
        "ใช้ CNAME ชี้ไป registrar"
      ],
      "answerIndex": 2,
      "explanation": "คุณสามารถใช้ Route 53 เป็น DNS service สำหรับ domain ที่ซื้อจาก registrar อื่นได้ โดยสร้าง Public Hosted Zone แล้วนำ NS records ของ Route 53 ไปตั้งค่าที่ registrar ภายนอก (domain registrar กับ DNS service เป็นคนละหน้าที่กัน)"
    },
    {
      "q": "Alias records สามารถชี้ไปยัง target ใดได้บ้าง? (เลือกที่ถูกที่สุด)",
      "options": [
        "EC2 instance public DNS โดยตรง",
        "RDS DB instance endpoint",
        "NAT Gateway",
        "ELB, CloudFront, S3 website, API Gateway, Elastic Beanstalk environment"
      ],
      "answerIndex": 3,
      "explanation": "Alias records ชี้ไปยัง AWS managed resources เช่น ELB, CloudFront distributions, S3 website buckets, API Gateway, Elastic Beanstalk, VPC interface endpoints แต่ไม่สามารถสร้าง Alias ชี้ไปยัง EC2 DNS name โดยตรงได้"
    },
    {
      "q": "ทีมต้องการให้ DNS update มีผลเร็วที่สุดเมื่อเปลี่ยน IP ของ server ที่อาจเปลี่ยนบ่อย ควรตั้งค่า TTL อย่างไร?",
      "options": [
        "ตั้ง TTL สูง เช่น 86400 วินาที",
        "ไม่ต้องตั้ง TTL",
        "ตั้ง TTL ต่ำ เช่น 60 วินาที",
        "ใช้ Alias เพื่อหลีกเลี่ยง TTL"
      ],
      "answerIndex": 2,
      "explanation": "TTL ต่ำ (เช่น 60s) ทำให้ resolver cache สั้น update มีผลเร็ว แต่แลกกับ query ที่ Route 53 มากขึ้น (ค่าใช้จ่ายสูงขึ้น) TTL สูงประหยัดแต่ update ช้า"
    },
    {
      "q": "Simple Routing Policy มีข้อจำกัดใดที่สำคัญ?",
      "options": [
        "ไม่สามารถใช้กับ A record",
        "สามารถ associate กับ Health Check ได้",
        "route ตาม latency เท่านั้น",
        "ไม่สามารถ associate กับ Health Check ได้"
      ],
      "answerIndex": 3,
      "explanation": "Simple Routing Policy ไม่สามารถ associate กับ Health Checks ได้ ถ้ามีหลายค่าใน record เดียว client จะสุ่มเลือกเอง ถ้าต้องการ health check ต้องใช้ policy อื่น"
    },
    {
      "q": "ผู้ใช้รายงานว่า website ยังชี้ IP เก่าหลังจากเปลี่ยน record ไปแล้วหลายชั่วโมง สาเหตุที่เป็นไปได้มากที่สุดคืออะไร?",
      "options": [
        "Route 53 ล่ม",
        "ต้อง restart EC2",
        "ต้องใช้ Alias record เท่านั้น",
        "TTL ของ record เดิมตั้งไว้สูง ทำให้ resolver ยัง cache ค่าเก่า"
      ],
      "answerIndex": 3,
      "explanation": "ถ้า TTL ของ record เดิมสูง resolver จะยัง cache ค่าเก่าจน TTL หมดอายุ ทำให้ดูเหมือน update ยังไม่มีผล แนวปฏิบัติคือลด TTL ล่วงหน้าก่อนทำการเปลี่ยน record"
    },
    {
      "q": "Weighted routing ที่ตั้งน้ำหนักทุก record เป็น 0 จะเกิดอะไรขึ้น?",
      "options": [
        "ไม่มี traffic ไปที่ใดเลย",
        "ใช้ record แรกเท่านั้น",
        "DNS ล้มเหลว",
        "traffic กระจายเท่า ๆ กันทุก record"
      ],
      "answerIndex": 3,
      "explanation": "น้ำหนัก 0 ปกติคือไม่ส่ง traffic แต่ถ้า **ทุก record เป็น 0** Route 53 จะ route แบบเท่า ๆ กัน"
    }
  ]
};

export default topic;
