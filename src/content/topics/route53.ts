import type { Topic } from "../types";

const topic: Topic = {
  "slug": "route53",
  "no": "06",
  "title": "Route 53",
  "subtitle": "เจาะลึก DNS, Hosted Zones, Records, Routing Policies และ Health Checks สำหรับสอบ DVA-C03",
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
          "text": "**DNS (Domain Name System)** คือระบบที่แปลงชื่อที่คนอ่านง่ายเป็น IP address ที่เครื่องใช้"
        },
        {
          "type": "paragraph",
          "text": "IP address คือเลขที่อยู่ของเครื่องบนเครือข่าย คนจำยาก จึงมี DNS ช่วยแปลงชื่อเป็นเลข"
        },
        {
          "type": "bulletList",
          "items": [
            "ตัวอย่าง: www.google.com เป็น 172.217.18.36",
            "เปรียบเหมือนสมุดโทรศัพท์ของอินเทอร์เน็ต",
            "ชื่อใน DNS เรียงเป็นชั้น (hierarchical) เริ่มจาก root ลงมา"
          ]
        },
        {
          "type": "heading",
          "text": "ส่วนประกอบของ DNS"
        },
        {
          "type": "paragraph",
          "text": "ศัพท์ 6 ตัวนี้จะถูกใช้ตลอดทั้งบท จึงควรรู้ความหมายก่อน"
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
          "text": "กระบวนการ resolve (แปลงชื่อเป็น IP) ทีละขั้น:"
        },
        {
          "type": "bulletList",
          "items": [
            "1) Web Browser ถาม **Local DNS Server** (ISP หรือบริษัทดูแล)",
            "2) Local DNS Server ถาม **Root DNS Server** (ICANN) ได้คำตอบว่าไปถาม TLD server ไหน",
            "3) ถาม **TLD DNS Server** (เช่น .com, IANA) ได้คำตอบว่าไปถาม SLD server ไหน",
            "4) ถาม **SLD DNS Server** (Domain Registrar ดูแล) ได้ IP address จริงกลับมา",
            "5) Local DNS Server จำ (cache) คำตอบไว้ตามเวลา **TTL**"
          ]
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
          "text": "**Amazon Route 53** เป็นบริการ DNS ที่ highly available, scalable และ fully managed เป็น **Authoritative DNS** (เราแก้ DNS records เองได้) และเป็น **Domain Registrar** (ซื้อ domain ได้) ด้วย ชื่อ 53 มาจาก port มาตรฐานของ DNS"
        },
        {
          "type": "paragraph",
          "text": "จุดเด่นของ Route 53 ที่ควรจำสำหรับข้อสอบ"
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
          "desc": "ใช้กับ records ที่ระบุวิธี route traffic **ภายใน VPC** (private domain names) เช่น application1.company.internal ชื่อนี้ resolve ได้เฉพาะจาก VPC ที่ associate ไว้ จึงเหมาะกับ private resources เท่านั้น"
        },
        {
          "type": "paragraph",
          "text": "VPC = เครือข่ายส่วนตัวของคุณใน AWS ข้อควรรู้เมื่อใช้ private hosted zone มีดังนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "Private hosted zone จะทำงานได้ต่อเมื่อ VPC เปิด **`enableDnsSupport`** และ **`enableDnsHostnames`** เป็น true ทั้งคู่",
            "**Split-view DNS**: สร้าง public และ private hosted zone ที่ **ชื่อเดียวกัน** (เช่น example.com) แล้วคนใน VPC จะเห็นข้อมูลชุดหนึ่ง คนบน internet เห็นอีกชุดหนึ่ง",
            "ถ้ามี zone ซ้อนกัน (เช่น example.com กับ accounting.example.com) Route 53 เลือก zone ที่ **ชื่อตรงที่สุด**",
            "Health check ที่ผูกกับ record ใน private hosted zone ใช้ได้กับ failover, weighted, latency และอีกหลาย policy แต่ checker (ตัวส่ง request ไปตรวจ) อยู่นอก VPC ต้องใช้ CloudWatch Alarm based health check สำหรับ private endpoint (อธิบายเพิ่มในหัวข้อ 09)"
          ]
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
          "type": "heading",
          "text": "Record 4 ชนิดหลักที่ออกสอบ"
        },
        {
          "type": "bulletList",
          "items": [
            "**A record** - map hostname ไปยัง **IPv4** address",
            "**AAAA record** - map hostname ไปยัง **IPv6** address",
            "**CNAME record** - map hostname ไปยัง hostname อื่น (target ต้องเป็น A หรือ AAAA) ใช้กับ **root domain ไม่ได้** (root domain/zone apex = ชื่อเปล่า ๆ ไม่มี www เช่น example.com)",
            "**NS record** - ระบุ Name Servers ของ Hosted Zone ควบคุมว่า traffic ถูก route ไปอย่างไร"
          ]
        },
        {
          "type": "paragraph",
          "text": "Record type อื่นที่ Route 53 รองรับ (รู้จักหน้าที่คร่าว ๆ พอ ไม่ใช่จุดเน้นของข้อสอบ):"
        },
        {
          "type": "bulletList",
          "items": [
            "**CAA** - ระบุว่า certificate authority (CA) ใดออก certificate ให้ domain นี้ได้ ช่วยกัน CA ที่ไม่ได้รับอนุญาตออก cert",
            "**DS** - อ้างอิง zone key ของ subdomain ที่ delegate ไป ใช้สร้าง chain of trust ตอนตั้ง DNSSEC signing",
            "**MX** - ระบุ mail server ของ domain และลำดับความสำคัญ (priority) เมื่อมีหลายตัว",
            "**NAPTR** - ใช้กับ DDDS application เพื่อแปลงค่าหนึ่งเป็นอีกค่า เช่น เบอร์โทรเป็น SIP URI",
            "**PTR** - map IP address กลับเป็นชื่อ domain (reverse lookup)",
            "**SOA** - ข้อมูลเริ่มต้นของ zone (start of authority) ของ domain และ hosted zone นั้น",
            "**TXT** - เก็บ string ข้อความ ใช้บ่อยกับการพิสูจน์ความเป็นเจ้าของ domain และอีเมล",
            "**SPF** - ใช้ยืนยันผู้ส่งอีเมลในอดีต แต่ AWS ไม่แนะนำให้สร้างแล้ว ให้ใช้ TXT แทน",
            "**SRV** - บอกตำแหน่งของ service ประกอบด้วย priority, weight, port และชื่อ host"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "CNAME สร้างบน top node ของ DNS namespace (zone apex / root domain) ไม่ได้ เช่น สร้าง CNAME สำหรับ example.com ไม่ได้ แต่สร้างสำหรับ www.example.com ได้. ถ้าโจทย์ต้องการชี้ root domain ไปยัง AWS resource -> ต้องใช้ Alias",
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
          "body": "แนวปฏิบัติที่ดี: ลด TTL ลงล่วงหน้า (เช่นเป็น 60s) ก่อนวางแผนเปลี่ยน record เพื่อให้ client cache ข้อมูลเก่าสั้นที่สุด. เมื่อเปลี่ยนเสร็จค่อยปรับ TTL กลับขึ้นได้. สำหรับ Alias records ไม่ต้องตั้ง TTL เพราะ Route 53 จัดการให้",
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
          "text": "**Alias record** เป็น record เฉพาะของ Route 53 ที่ชี้ hostname ไปยัง **AWS resources** Route 53 ตามดู IP ที่เปลี่ยนไปของ resource ให้เอง และ **ไม่คิดค่า query**"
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
          "type": "paragraph",
          "text": "Alias ชี้ได้เฉพาะ AWS resource ในรายการนี้ ซึ่งเป็นเหตุให้ชี้ไป EC2 โดยตรงไม่ได้ (ดูกับดักด้านล่าง)"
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
          "text": "**Routing Policy** กำหนดว่า Route 53 จะ **ตอบ** DNS query อย่างไร Route 53 ไม่ได้ส่ง traffic จริงเหมือน Load Balancer มันแค่ตอบ IP/hostname กลับไป แล้ว client ค่อยไปต่อเอง มี 8 แบบที่ออกสอบ"
        },
        {
          "type": "subCard",
          "title": "1. Simple",
          "desc": "ชี้ไปยัง resource เดียว ใส่หลายค่าใน record เดียวได้ (client สุ่มเลือกเอง) แต่ **ผูก Health Check ไม่ได้**"
        },
        {
          "type": "subCard",
          "title": "2. Weighted",
          "desc": "**คืออะไร:** กำหนด **สัดส่วน** ของ requests ไปแต่ละ resource ด้วยค่า weight (เป็นค่าเปรียบเทียบ ไม่ต้องรวมเป็น 100) เช่น weight 70 กับ 30 = ส่ง 70% และ 30%. **ใช้เมื่อ:** A/B testing, canary deployment, กระจายระหว่าง regions. **จำไว้สอบ:** รองรับ Health Checks และ weight=0 จะไม่ส่ง traffic ไปที่นั้น"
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
          "desc": "ตอบตาม **ตำแหน่งของผู้ใช้** (Continent, Country, US State) โดยเลือกที่เจาะจงที่สุดก่อน ควรสร้าง **default record** ไว้รับผู้ใช้ที่ไม่ตรงกับ location ไหนเลย ใช้กับ website localization, content distribution"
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
          "desc": "ตอบกลับได้สูงสุด **8 healthy records** ต่อ query (สุ่ม) ใช้ร่วมกับ Health Checks ให้ client เลือกเอง (client-side load balancing) **ไม่ใช่ตัวแทนของ ELB**"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "% หรือ A/B test = Weighted. performance/response time = Latency-based. DR/disaster recovery = Failover. ตาม country/continent = Geolocation. ขยาย/ย่อพื้นที่ด้วย bias = Geoproximity. client-side LB หลาย record = Multi-Value Answer",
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
          "type": "paragraph",
          "text": "หัวข้อนี้ขยายความ policy ที่มีกฎปลีกย่อยเยอะที่สุด คือ Weighted กับ Geoproximity (Traffic Flow = เครื่องมือ visual ของ Route 53 สำหรับวาด routing)"
        },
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
          "type": "paragraph",
          "text": "ตัวเลือกของ health check (ตรวจว่า resource ยังตอบปกติไหม) ที่ตั้งได้ และ Traffic Flow ที่ใช้ประกอบ routing หลายชั้น"
        },
        {
          "type": "bulletList",
          "items": [
            "**Request interval**: default **30 วินาที** หรือ **Fast = 10 วินาที** (**คิดเงินเพิ่ม**) ตั้งแล้วเปลี่ยนไม่ได้",
            "**Failure threshold**: จำนวนครั้งติดกันที่ต้องผ่าน/ไม่ผ่าน ก่อนเปลี่ยนสถานะ healthy/unhealthy",
            "Health check ของ HTTP/HTTPS ใช้ได้กับ **endpoint ที่ public** และ firewall ต้องอนุญาต IP ของ Route 53 health checker",
            "**Traffic Flow**: ตัวแก้ไขแบบ visual สร้าง **traffic policy** (มี version) เพื่อวาง routing หลายชั้น เช่น geolocation + failover ได้"
          ]
        }
      ]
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
          "desc": "**คืออะไร:** ตรวจ application/server/AWS resource ผ่าน endpoint โดยมี health checkers ~15 ตัวจากทั่วโลกส่ง request ไปตรวจ. **เกณฑ์:** ถ้ามากกว่า 18% ของ checker รายงานว่า healthy ถือว่า Healthy. รองรับ HTTP/HTTPS/TCP และตั้ง threshold ได้ (default = 3). **จำไว้สอบ:** **endpoint ต้องตอบ status code 2xx/3xx**"
        },
        {
          "type": "subCard",
          "title": "2. Calculated Health Checks",
          "desc": "**รวมผลของหลาย child health checks** เป็น parent ตัวเดียว ใช้ logic OR/AND/NOT และกำหนดได้ว่าต้อง pass กี่ตัว ใช้เมื่อต้องการปิดปรับปรุง (maintenance) เว็บ โดยไม่ให้ health check ทั้งหมดกลายเป็น fail"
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
          "type": "heading",
          "text": "รายละเอียดเพิ่มเติมของ Health Check"
        },
        {
          "type": "paragraph",
          "text": "ตัวเลือกและข้อจำกัดที่พบบ่อยตอนตั้ง health check จริง"
        },
        {
          "type": "bulletList",
          "items": [
            "**เลือก location ได้** - health checker กระจายอยู่หลายตำแหน่งทั่วโลก และเลือกได้ว่าจะให้ใช้ location ไหน กับกำหนดความถี่ได้ที่ทุก 10 หรือ 30 วินาที",
            "**String matching** - health check แบบ HTTP/HTTPS ตั้งให้ตรวจข้อความใน response body ได้ โดย search string ต้องอยู่ภายใน **5,120 byte แรก** ของ body (เปิดใช้แล้วมีค่าใช้จ่ายเพิ่ม และเปลี่ยนค่านี้ภายหลังไม่ได้)",
            "**เปิด firewall/security group** - ต้องอนุญาต IP range ของ health checker ที่ AWS ประกาศใน `ip-ranges.json` (ค้นค่า `\"service\": \"ROUTE53_HEALTHCHECKS\"`) ไม่เช่นนั้น endpoint จะถูกมองว่า unhealthy",
            "**Calculated health check** - parent หนึ่งตัวรวมผล child ได้สูงสุด 255 ตัว (หน้า docs ของ console ระบุ 256) และ child ของ calculated health check เป็น calculated health check อีกชั้นไม่ได้"
          ]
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
          "type": "paragraph",
          "text": "วิธีย้ายการจัดการ DNS มา Route 53 โดยไม่ต้องย้ายการจดโดเมน ทำตามลำดับนี้"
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
          "type": "paragraph",
          "text": "ตัวอย่าง CLI สร้าง/แก้ Alias record ให้ชี้ไป ALB (`UPSERT` = สร้างถ้ายังไม่มี แก้ถ้ามีแล้ว)"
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
  ],
  "midQuestions": [
    {
      "q": "บริษัทอีคอมเมิร์ซใช้โดเมน example.com บน Route 53 และต้องการให้ผู้ใช้ที่เข้า `example.com` (ไม่มี www) ไปที่ Application Load Balancer โดย **ไม่เสียค่า query เพิ่มและไม่ต้องจัดการ IP เอง** ควรสร้าง record แบบใด?",
      "options": [
        "สร้าง CNAME record ที่ zone apex ชี้ไปยัง DNS name ของ ALB",
        "สร้าง A record ที่ zone apex ชี้ไปยัง IP ปัจจุบันของ ALB",
        "สร้าง NS record ที่ zone apex ชี้ไปยัง DNS name ของ ALB",
        "สร้าง Alias record (type A) ที่ zone apex ชี้ไปยัง ALB"
      ],
      "answerIndex": 3,
      "explanation": "**Alias record** ใช้ได้ที่ zone apex ชี้ไป AWS resource ได้ ฟรีค่า query และ Route 53 ตามการเปลี่ยน IP ของ ALB ให้เอง · CNAME สร้างบน root domain **ไม่ได้** · A record ชี้ IP ตรง ๆ ต้องแก้เองเมื่อ IP ของ ALB เปลี่ยนและมีค่า query · NS record ใช้ระบุ name server ของ hosted zone ไม่ได้ใช้ชี้ไป load balancer"
    },
    {
      "q": "ทีมมี EC2 instance เดียวที่มี Elastic IP ทำหน้าที่เป็น web server ของ `example.com` และต้องการชี้ root domain ไปที่ instance นี้บน Route 53 โดย **ไม่เพิ่ม load balancer** ควรทำอย่างไร?",
      "options": [
        "สร้าง A record ที่ root domain ชี้ไปที่ Elastic IP ของ instance",
        "สร้าง Alias record ที่ root domain ชี้ไปที่ public DNS name ของ EC2 instance",
        "สร้าง CNAME record ที่ root domain ชี้ไปที่ public DNS name ของ EC2 instance",
        "สร้าง Alias record แบบ AAAA ที่ root domain ชี้ไปที่ EC2 instance โดยตรง"
      ],
      "answerIndex": 0,
      "explanation": "Alias **ชี้ไปที่ EC2 DNS name โดยตรงไม่ได้** ถ้าไม่ใช้ ELB ต้องใช้ **A record กับ IP** (Elastic IP จะไม่เปลี่ยนเมื่อ stop/start) · CNAME ใช้กับ root domain ไม่ได้ · Alias AAAA ก็ไม่รองรับ EC2 เป็น target เช่นกัน"
    },
    {
      "q": "ทีมจะย้าย record `api.example.com` ไปชี้ endpoint ใหม่ตอนเที่ยงคืนวันพรุ่งนี้ ปัจจุบัน record ตั้ง TTL 86,400 วินาที และต้องการให้ผู้ใช้ส่วนใหญ่เห็นปลายทางใหม่ **เร็วที่สุดหลังย้าย** ควรทำอะไรล่วงหน้า?",
      "options": [
        "เปลี่ยนค่า record ทันทีแล้วรอให้ resolver ทุกตัวหมดอายุ cache เอง ตามเวลาเดิม",
        "ลด TTL ของ record ลงเหลือ 60 วินาทีก่อนวันย้าย แล้วค่อยเปลี่ยนค่า record",
        "เพิ่ม TTL เป็น 604,800 วินาทีเพื่อให้ resolver ถาม Route 53 น้อยลง",
        "เปลี่ยน record เป็น Alias เพราะ Alias ไม่มี cache ฝั่ง client เลย"
      ],
      "answerIndex": 1,
      "explanation": "TTL คือเวลาที่ resolver/client **cache** คำตอบ การ **ลด TTL ล่วงหน้า** ทำให้ cache เก่าหมดอายุเร็วเมื่อเปลี่ยน record · เปลี่ยนทันทีโดยไม่ลด TTL ทำให้ client เห็นค่าเก่านานถึง 24 ชม. · เพิ่ม TTL ยิ่งทำให้ช้าลง · Alias แค่ไม่ต้องตั้ง TTL เอง แต่ไม่ได้ทำให้ cache หายไป และใช้ไม่ได้กับปลายทางที่ไม่ใช่ AWS resource"
    },
    {
      "q": "ทีมต้องการ rollout เวอร์ชันใหม่ของเว็บไซต์แบบ canary โดยให้ผู้ใช้ 10% เข้า ALB ใหม่และ 90% เข้า ALB เดิม ภายใต้ชื่อโดเมนเดียวกัน และสามารถปรับสัดส่วนได้ภายหลัง **โดยไม่เพิ่มบริการอื่น** ควรใช้ routing policy ใด?",
      "options": [
        "Latency-based routing โดยตั้ง latency ของ ALB ใหม่ให้สูงกว่า",
        "Multi-Value Answer routing โดยใส่ ALB ทั้งสองไว้ในชุดคำตอบ",
        "Weighted routing โดยกำหนด weight 10 และ 90 ให้ record สองตัว",
        "Failover routing โดยตั้ง ALB ใหม่เป็น secondary ของ ALB เดิม"
      ],
      "answerIndex": 2,
      "explanation": "**Weighted** ควบคุมสัดส่วนของ query ที่ตอบไปแต่ละ resource ได้ตาม weight (relative ไม่ต้องรวม 100) เหมาะกับ canary/A-B test · Latency-based เลือกตาม latency ไม่ใช่สัดส่วนที่กำหนด · Multi-Value ตอบหลายค่าแบบสุ่ม ควบคุมสัดส่วนไม่ได้ · Failover ส่ง traffic ไป secondary เฉพาะตอน primary unhealthy"
    },
    {
      "q": "ทีมตั้ง Weighted routing ให้ record ชื่อเดียวกันสามตัวชี้ไปสามภูมิภาค แต่ระหว่างทดสอบเผลอตั้ง weight เป็น 0 ให้ **ทั้งสามตัว** ผู้ใช้จะเจอพฤติกรรมใด?",
      "options": [
        "Route 53 ตอบ NXDOMAIN เพราะไม่มี record ที่มี weight มากกว่า 0",
        "Route 53 ตอบเฉพาะ record แรกที่สร้างเป็น default ของชุดนี้",
        "Route 53 ตอบ record ที่มี latency ต่ำสุดจากตำแหน่งของผู้ใช้",
        "Route 53 ตอบโดยกระจาย traffic ไปทั้งสาม record เท่า ๆ กัน"
      ],
      "answerIndex": 3,
      "explanation": "weight = 0 ทำให้ record นั้น **ไม่ได้ traffic** แต่ถ้า **ทุก record เป็น 0** Route 53 จะกระจายเท่า ๆ กัน · ไม่ตอบ NXDOMAIN เพราะ record ยังอยู่ · ไม่มีการเลือก record แรกเป็น default ของ Weighted · การเลือกตาม latency เป็นพฤติกรรมของ Latency-based policy ไม่ใช่ Weighted"
    },
    {
      "q": "แอปพลิเคชันถูก deploy ใน us-east-1 และ ap-southeast-1 ผู้ใช้ทั่วโลกบ่นว่าช้า ทีมต้องการให้ DNS ตอบ endpoint ที่ **ตอบสนองเร็วที่สุดสำหรับผู้ใช้แต่ละคน** โดยไม่ผูกกับประเทศ ควรใช้ routing policy ใด?",
      "options": [
        "Latency-based routing โดยสร้าง record ต่อ Region ที่มี endpoint",
        "Geolocation routing โดยแยก record ตามประเทศของผู้ใช้แต่ละคน",
        "Weighted routing โดยตั้ง weight เท่ากันให้ทั้งสอง Region",
        "Simple routing โดยใส่ทั้งสอง endpoint ไว้ใน record เดียวกัน"
      ],
      "answerIndex": 0,
      "explanation": "**Latency-based** ตอบ resource ที่มี latency ต่ำสุดเมื่อเทียบกับตำแหน่งผู้ใช้ เหมาะกับโจทย์ที่เน้น performance · Geolocation ผูกกับตำแหน่งที่ตั้งผู้ใช้ ไม่ได้วัดความเร็ว · Weighted แบ่งสัดส่วนคงที่ ไม่สนใจความเร็ว · Simple ที่มีหลายค่า client สุ่มเลือกเองจึงอาจได้ Region ที่ไกลกว่า"
    },
    {
      "q": "เว็บไซต์ใช้ ALB หลักใน us-east-1 และต้องสลับไป ALB สำรองใน us-west-2 อัตโนมัติเมื่อตัวหลักไม่ตอบสนอง (active-passive) ทีมจะตั้งค่า Route 53 อย่างไร?",
      "options": [
        "ใช้ Simple routing แล้วผูก health check กับ record ทั้งสอง",
        "ใช้ Failover routing โดยผูก health check กับ primary record",
        "ใช้ Latency-based routing โดยไม่ต้องมี health check",
        "ใช้ Geolocation routing โดยกำหนด default record เป็น ALB สำรอง"
      ],
      "answerIndex": 1,
      "explanation": "**Failover (active-passive)** ใช้ health check บน primary เมื่อ unhealthy Route 53 จะตอบ secondary ให้อัตโนมัติ · Simple routing **ผูก health check ไม่ได้** · Latency-based ไม่มีแนวคิด primary/secondary และถ้าไม่มี health check ก็จะยังตอบ endpoint ที่ล่ม · Geolocation แบ่งตามที่ตั้งผู้ใช้ ไม่ใช่สถานะสุขภาพ"
    },
    {
      "q": "บริษัทต้องแสดงเว็บภาษาไทยให้ผู้ใช้ในประเทศไทย ภาษาญี่ปุ่นให้ผู้ใช้ในญี่ปุ่น และต้องมีเวอร์ชันภาษาอังกฤษสำหรับผู้ใช้จากที่อื่นทุกแห่งที่ไม่ตรงกับสองประเทศ ควรตั้งค่า Route 53 อย่างไร?",
      "options": [
        "ใช้ Geolocation routing เฉพาะไทยและญี่ปุ่น โดยไม่ต้องมี default record เพิ่ม",
        "ใช้ Latency-based routing แล้วหวังว่า Region ใกล้ผู้ใช้จะตรงกับภาษาที่ต้องการ",
        "ใช้ Geolocation routing สร้าง record ของไทยและญี่ปุ่น และเพิ่ม default record",
        "ใช้ Geoproximity routing โดยตั้ง bias 99 ให้ endpoint ภาษาอังกฤษเป็นหลัก"
      ],
      "answerIndex": 2,
      "explanation": "**Geolocation** ตอบตามที่ตั้งผู้ใช้ (continent/country/US state) และ **ควรมี default record** สำหรับตำแหน่งที่ไม่ match ไม่เช่นนั้นผู้ใช้อื่นจะไม่ได้คำตอบ · Latency-based วัดความเร็ว ไม่ได้ผูกกับประเทศ · Geoproximity ขยาย/ย่อพื้นที่ด้วย bias ตามระยะทาง ไม่ใช่การกำหนดตามประเทศ"
    },
    {
      "q": "บริษัทมี endpoint ใน eu-west-1 และ us-east-1 ต้องการส่งผู้ใช้ไปยัง Region ที่ใกล้ที่สุดในเชิงภูมิศาสตร์ และ **ขยายพื้นที่ที่ eu-west-1 รับดูแลให้กว้างขึ้น** เพราะ capacity มากกว่า ควรใช้อะไร?",
      "options": [
        "Geolocation routing แล้วเพิ่ม default record ที่ชี้ไปยัง eu-west-1 อย่างเดียว",
        "Weighted routing โดยตั้ง weight ของ eu-west-1 ให้สูงกว่า us-east-1 มาก ๆ",
        "Latency-based routing แล้วปรับค่า latency ของ eu-west-1 ให้ต่ำลงด้วยตนเอง",
        "Geoproximity routing พร้อมตั้ง bias เป็นค่าบวกให้ eu-west-1"
      ],
      "answerIndex": 3,
      "explanation": "**Geoproximity** เลือกตามตำแหน่งผู้ใช้และ resource พร้อม **bias** (+1 ถึง +99 ขยาย, -1 ถึง -99 ย่อ) (สร้างเป็น record ใน hosted zone ได้โดยตรง เดิมต้องผ่าน Traffic Flow เท่านั้นซึ่งยังใช้ได้เมื่อต้องการ policy หลายชั้น) · Geolocation ผูกกับขอบเขต continent/country ที่ตายตัว ไม่มี bias · Weighted ไม่สนใจตำแหน่งทางภูมิศาสตร์ · Latency-based วัดความเร็ว และไม่มีค่าให้ปรับ latency เอง"
    },
    {
      "q": "บริษัทรู้ช่วง CIDR ของ ISP พันธมิตรที่ใช้ peering เชื่อมตรงกับ endpoint หนึ่ง และต้องการให้ผู้ใช้จาก CIDR เหล่านั้นถูกส่งไป endpoint นั้นเพื่อลดต้นทุน network ควรใช้ routing policy ใด?",
      "options": [
        "IP-based routing โดย map CIDR block ของ ISP ไปยัง endpoint ดังกล่าว",
        "Geolocation routing โดยเลือกประเทศของ ISP พันธมิตรเป็นเงื่อนไขหลัก",
        "Latency-based routing โดยหวังให้ endpoint นั้นมี latency ต่ำสุดเอง",
        "Weighted routing โดยให้ endpoint นั้นมี weight สูงสุดเมื่อเทียบกับตัวอื่น"
      ],
      "answerIndex": 0,
      "explanation": "**IP-based routing** ตอบตาม client IP range (CIDR) ที่กำหนด ใช้ optimize performance หรือลดต้นทุน network ได้ตรงตามโจทย์ · Geolocation ใช้ขอบเขตภูมิศาสตร์ ไม่ใช่ CIDR ที่ระบุ · Latency-based ไม่รับประกันว่า CIDR นั้นไปที่ endpoint ที่ต้องการ · Weighted ไม่ได้แยกตามแหล่งที่มาของ client"
    },
    {
      "q": "ทีมมี web server 12 ตัวที่มี public IP ต้องการให้ DNS ตอบเฉพาะ IP ของตัวที่ **ผ่าน health check** กลับไปให้ client หลายค่าในครั้งเดียวเพื่อกระจายโหลดฝั่ง client ควรใช้ routing policy ใด และตอบได้สูงสุดกี่ค่า?",
      "options": [
        "Simple routing ซึ่งใส่หลายค่าได้และผูก health check ได้ทุกค่า",
        "Multi-Value Answer ซึ่งตอบได้สูงสุด 8 healthy records ต่อ query",
        "Weighted routing ซึ่งตอบ healthy record ได้สูงสุด 12 ค่าต่อ query",
        "Failover routing ซึ่งตอบ healthy record ได้ครั้งละ 8 ค่า"
      ],
      "answerIndex": 1,
      "explanation": "**Multi-Value Answer** ใช้ร่วมกับ health check ตอบ healthy record ได้สูงสุด **8** ค่าต่อ query (สุ่ม) เป็น client-side load balancing ไม่ใช่สิ่งทดแทน ELB · Simple routing **ผูก health check ไม่ได้** · Weighted ตอบทีละ record ตาม weight · Failover ตอบ primary หรือ secondary ไม่ใช่ชุดหลายค่า"
    },
    {
      "q": "แอปพลิเคชันรันบน EC2 ใน private subnet ที่ไม่มี public endpoint ทีมต้องการ Route 53 failover เมื่อแอปล่ม แต่ health checker ของ Route 53 เข้า endpoint ภายใน VPC ไม่ได้ ควรทำอย่างไร?",
      "options": [
        "สร้าง health check แบบ endpoint ที่ชี้ไปยัง private IP ของ instance โดยตรง",
        "สร้าง Calculated health check ที่รวม child ซึ่งเป็น private endpoint ภายใน VPC",
        "สร้าง CloudWatch metric และ alarm แล้วสร้าง health check แบบอิง CloudWatch Alarm",
        "เปิด Fast interval 10 วินาทีเพื่อให้ health checker เข้าถึง private IP ได้"
      ],
      "answerIndex": 2,
      "explanation": "Route 53 health checker อยู่ **นอก VPC** เข้า private endpoint ไม่ได้ จึงใช้ **health check ที่อิง CloudWatch Alarm** ให้ alarm สะท้อนสถานะแอป · endpoint health check ชี้ private IP ก็ยังเข้าไม่ถึง · Calculated health check แค่รวมผล child ที่ยังต้องตรวจได้ · Fast interval เปลี่ยนความถี่ ไม่ได้เปลี่ยนตำแหน่งเครือข่าย"
    },
    {
      "q": "ทีมต้องทำ maintenance เว็บไซต์ที่มี health check หลายตัว (web, API, database) และไม่อยากให้ Route 53 failover เมื่อปิดบริการย่อยตัวเดียวชั่วคราว ควรใช้ health check ประเภทใด?",
      "options": [
        "Endpoint health check เดี่ยว ผูกกับแต่ละ record ที่ใช้ชื่อเดียวกันของเว็บไซต์",
        "CloudWatch Alarm based health check ที่ปล่อยให้ alarm อยู่ในสถานะ INSUFFICIENT_DATA",
        "Endpoint health check ที่ตั้ง failure threshold เป็นค่าสูงมากเพื่อกัน fail",
        "Calculated health check ที่รวมผล child health checks ด้วย logic และจำนวนที่ต้อง pass"
      ],
      "answerIndex": 3,
      "explanation": "**Calculated health check** รวมผลหลาย child เป็น parent เดียวด้วย OR/AND/NOT และกำหนดจำนวนที่ต้อง pass จึงปิดบริการย่อยบางตัวได้โดยไม่ fail ทั้งหมด · health check เดี่ยวหลายตัวบน record เดียวกันไม่ได้ให้การรวมผลแบบนี้ · alarm ที่อยู่ในสถานะไม่แน่นอนไม่ใช่วิธีควบคุมที่เชื่อถือได้ · threshold สูงแค่หน่วงการตรวจพบ ไม่ได้ยกเว้นบริการ"
    },
    {
      "q": "บริษัทต้องการ hostname `db.corp.internal` ที่ resolve ได้เฉพาะจาก EC2 ภายใน VPC ของตนและ **ไม่เปิดให้เห็นบนอินเทอร์เน็ต** ควรสร้างอะไรใน Route 53?",
      "options": [
        "Private Hosted Zone ที่ associate กับ VPC แล้วสร้าง record ในนั้น",
        "Public Hosted Zone แล้วสร้าง record ที่มีค่าเป็น private IP",
        "Public Hosted Zone พร้อม Geolocation record จำกัดเฉพาะ Region ของ VPC",
        "Private Hosted Zone ที่ไม่ต้อง associate กับ VPC ใด"
      ],
      "answerIndex": 0,
      "explanation": "**Private Hosted Zone** ตอบ query ได้เฉพาะจาก VPC ที่ associate ไว้ เหมาะกับชื่อภายในองค์กร · Public Hosted Zone ใครก็ query ได้ แม้ค่าเป็น private IP ชื่อก็ยังเปิดเผย · Geolocation ไม่ได้จำกัดตาม VPC · ถ้าไม่ associate กับ VPC จะไม่มี VPC ใด resolve ชื่อนี้ได้"
    },
    {
      "q": "บริษัทจดโดเมนไว้กับ registrar ภายนอกและต้องการให้ Route 53 จัดการ DNS records ทั้งหมดของโดเมนนั้น หลังสร้าง Public Hosted Zone แล้วต้องทำอะไรต่อ?",
      "options": [
        "ย้ายการจดทะเบียนโดเมนมายัง Route 53 Registrar ก่อนจึงจะใช้ได้",
        "นำ NS records ที่ Route 53 ให้มาไปอัปเดตที่ registrar ภายนอก",
        "สร้าง Private Hosted Zone ชื่อเดียวกันแล้ว associate กับ VPC",
        "คัดลอกค่า A record ทั้งหมดไปตั้งที่ registrar ภายนอก"
      ],
      "answerIndex": 1,
      "explanation": "**Domain Registrar ≠ DNS service** ใช้ registrar อื่นได้ โดยสร้าง Public Hosted Zone แล้วนำ **NS records** ไปตั้งที่ registrar เพื่อให้ Route 53 เป็น authoritative · ไม่จำเป็นต้องโอนโดเมนมา Route 53 · Private Hosted Zone ใช้ภายใน VPC ไม่ได้ทำให้อินเทอร์เน็ตถาม Route 53 · การคัดลอก A record ไปที่ registrar ไม่ได้ย้ายหน้าที่ DNS"
    },
    {
      "q": "ทีมใช้ Alias record ชี้ `app.example.com` ไปยัง ALB และต้องการให้ Route 53 ตอบ endpoint สำรองอัตโนมัติเมื่อ ALB ไม่มี target ที่ healthy โดย **ไม่ต้องสร้าง health check แยก** ควรเปิดตัวเลือกใด?",
      "options": [
        "ตั้ง TTL ของ Alias record เป็น 5 วินาทีเพื่อให้ failover ทำงานเร็วขึ้น",
        "เปลี่ยน Alias record เป็น CNAME เพื่อให้ผูก health check ได้ตามปกติ",
        "เปิด Evaluate Target Health บน Alias record พร้อมตั้ง Failover routing",
        "เปิด Fast interval 10 วินาทีบน Alias record นี้โดยตรงเพื่อตรวจ ALB"
      ],
      "answerIndex": 2,
      "explanation": "Alias record มี health check ในตัวผ่าน **Evaluate Target Health** จึงใช้คู่กับ Failover ได้โดยไม่ต้องสร้าง health check แยก · Alias ไม่มี TTL ให้ตั้งเอง (Route 53 กำหนดให้) · เปลี่ยนเป็น CNAME จะเสีย Alias และไม่ได้ประเมินสถานะ target ให้ · Fast interval เป็นตัวเลือกของ health check แยก ไม่ใช่ของ Alias record"
    },
    {
      "q": "ทีมต้องตรวจจับ endpoint ที่ล่มให้เร็วขึ้นกว่าค่าเริ่มต้น 30 วินาที และยอมจ่ายเพิ่มเพื่อให้ failover เกิดเร็วขึ้น ควรตั้ง health check อย่างไร?",
      "options": [
        "เลือก request interval 5 วินาทีซึ่งไม่มีค่าใช้จ่ายเพิ่มจากค่าเริ่มต้น",
        "ลด TTL ของ health check เป็น 5 วินาทีเพื่อให้ตรวจพบไวขึ้นมาก",
        "เพิ่ม failure threshold เป็น 10 ครั้งเพื่อให้ตรวจพบความล้มเหลวไว",
        "เลือก request interval แบบ Fast (10 วินาที) ตอนสร้าง health check ซึ่งคิดเงินเพิ่ม"
      ],
      "answerIndex": 3,
      "explanation": "health check มี interval ค่าเริ่มต้น **30 วินาที** หรือ **Fast = 10 วินาที** ซึ่ง **คิดเงินเพิ่ม** (และตั้งแล้วเปลี่ยนไม่ได้) · ไม่มีตัวเลือก 5 วินาทีฟรี · health check ไม่ได้ใช้ TTL แบบ DNS record · การเพิ่ม failure threshold ทำให้ต้องล้มเหลวติดกันหลายครั้งขึ้น จึงตรวจพบ **ช้าลง**"
    },
    {
      "q": "health check แบบ HTTPS ของ Route 53 ชี้ไปที่ public endpoint ของแอปที่อยู่หลัง firewall แต่สถานะเป็น unhealthy ตลอด แม้ตัวแอปทำงานปกติ สาเหตุที่น่าจะเป็นที่สุดคืออะไร?",
      "options": [
        "firewall ยังไม่ได้อนุญาต IP ของ Route 53 health checker",
        "Route 53 health check รองรับเฉพาะ private endpoint ที่อยู่ใน VPC เท่านั้น",
        "endpoint ต้องตอบ status code 5xx ตลอดเวลาจึงจะนับว่าเป็น healthy",
        "ต้องใช้ Alias record เท่านั้นจึงจะตรวจสอบ HTTPS ของ endpoint ได้"
      ],
      "answerIndex": 0,
      "explanation": "health check แบบ HTTP/HTTPS ตรวจ **public endpoint** จากภายนอก firewall จึงต้องอนุญาต IP ของ Route 53 health checker และ endpoint ต้องตอบ **2xx/3xx** · Route 53 ตรวจ private endpoint ในเครือข่ายภายในไม่ได้ ไม่ใช่ตรงข้าม · 5xx ถือว่า unhealthy · health check ไม่ต้องใช้ Alias record"
    },
    {
      "q": "บริษัทต้องการ routing หลายชั้น เช่น แยกตามประเทศก่อนด้วย Geolocation แล้วในแต่ละประเทศให้มี Failover ระหว่าง primary และ secondary พร้อมเก็บเป็น version เพื่อ rollback ได้ ควรใช้เครื่องมือใด?",
      "options": [
        "ใช้ Simple record หลายตัวแล้วปรับ weight เองตามประเทศที่ต้องการ",
        "Route 53 Traffic Flow สร้าง traffic policy แบบ visual ซึ่งมี version",
        "ใช้ Multi-Value Answer ร่วมกับ health check ในทุก record ของโดเมน",
        "ใช้ Latency-based record ซ้อนกันหลายชั้นโดยไม่ต้องมี Traffic Flow"
      ],
      "answerIndex": 1,
      "explanation": "**Traffic Flow** เป็น visual editor สร้าง **traffic policy** (มี version) เพื่อวาง routing หลายชั้น เช่น geolocation + failover · Simple record ไม่มี weight และซ้อนนโยบายไม่ได้ · Multi-Value Answer เป็นชุดคำตอบแบบ client-side ไม่ใช่การซ้อนนโยบาย · Latency-based เพียงอย่างเดียวไม่ครอบคลุมการแยกตามประเทศและ failover"
    },
    {
      "q": "ทีมต้องชี้ `www.example.com` ไปที่ CloudFront distribution และต้องการ **ลดค่า query ของ Route 53** ให้ต่ำที่สุด โดยไม่มีข้อจำกัดเรื่อง zone apex ควรสร้าง record ใด?",
      "options": [
        "CNAME record ชี้ไปที่ domain name ของ CloudFront distribution นั้นโดยตรง",
        "A record ที่ชี้ไปยัง IP ของ edge location ที่อยู่ใกล้ผู้ใช้ที่สุด",
        "Alias record (type A หรือ AAAA) ชี้ไปที่ CloudFront distribution",
        "NS record ที่ชี้ไปยัง domain name ของ CloudFront distribution นั้น"
      ],
      "answerIndex": 2,
      "explanation": "**Alias record** ชี้ CloudFront ได้ และ **query ไม่มีค่าใช้จ่าย** ต่างจาก CNAME ที่คิดตามปกติ ทั้งที่ใช้ได้กับ subdomain ทั้งคู่ · A record ชี้ IP edge ตรง ๆ ไม่ได้เพราะ IP เปลี่ยนและมีหลายตัว · NS ใช้ระบุ name server ไม่ใช่ปลายทางของเว็บ"
    }
  ],
  "examQuestions": [
    {
      "q": "An e-commerce company hosts the domain `example.com` in Amazon Route 53. An Application Load Balancer in us-east-1 serves the main website. Users who enter `example.com` (without www, the zone apex) must be routed to the ALB. The company wants **no additional query charges for this record** and does not want to update IP addresses manually when the ALB changes. Which type of record should the company create?",
      "options": [
        "A CNAME record at the zone apex that points to the DNS name of the ALB",
        "An A record at the zone apex that points to the ALB's currently resolved IP addresses",
        "An alias record (type A) at the zone apex that points to the ALB",
        "An NS record at the zone apex that points to the DNS name of the ALB"
      ],
      "answerIndex": 2,
      "explanation": "An **alias record** can be created at the zone apex and can point directly to an AWS resource such as an ALB. Alias queries to AWS resources are free, and Route 53 tracks IP address changes automatically · A CNAME record cannot be created at the zone apex under the DNS standard, and CNAME queries are charged · An A record with the ALB's IP addresses would need manual updates because ALB IP addresses can change at any time · An NS record is used to delegate a zone, not to point to a load balancer"
    },
    {
      "q": "A startup runs a web server on a single EC2 instance that has an Elastic IP address. The startup does not use a load balancer, to keep costs low in the early stage. The team needs to point the root domain `example.com` in Route 53 to this instance **without adding a load balancer**, and the record must work at the zone apex. What should the team do?",
      "options": [
        "Create an alias record at the root domain that points to the public DNS name of the EC2 instance",
        "Create a CNAME record at the root domain that points to the public DNS name of the EC2 instance",
        "Create an alias AAAA record at the root domain that points directly to the EC2 instance",
        "Create an A record at the root domain that points to the instance's Elastic IP address"
      ],
      "answerIndex": 3,
      "explanation": "The EC2 instance has a static Elastic IP address, so an **A record** at the root domain can point directly to it · Alias records work only with AWS resources that Route 53 supports (such as ELB, CloudFront, API Gateway, S3 website endpoints, and Global Accelerator) and **do not support an EC2 instance or the public DNS name of an EC2 instance** · A CNAME record at the zone apex is not allowed under the DNS standard · An alias AAAA record requires a resource that supports IPv6 and cannot point directly to an EC2 instance"
    },
    {
      "q": "A retail company will move `api.example.com` to a new endpoint at midnight tomorrow. The record currently has a TTL of 86,400 seconds (24 hours). The team wants most users to see the new destination **as quickly as possible after the change** and can tolerate a temporary increase in queries to Route 53. What should the team do in advance?",
      "options": [
        "Lower the TTL of the record to about 60 seconds at least one original TTL period before the migration, and then change the record value",
        "Change the record value as soon as the migration time arrives and wait for all resolvers to expire their caches based on the original TTL",
        "Increase the TTL to 604,800 seconds so that resolvers query Route 53 less often and the migration is more stable",
        "Convert the record to an alias record before the migration because alias records are never cached by resolvers"
      ],
      "answerIndex": 0,
      "explanation": "Resolvers cache answers according to the **TTL**. With an original TTL of 24 hours, users might see the old destination for up to 24 hours, so the team must **lower the TTL in advance** (by at least the original TTL period) and then change the record value, so that caches expire quickly after the migration · Changing the value without lowering the TTL first leaves users with cached answers pointing to the old destination for a long time · Increasing the TTL makes caches last even longer · Alias records have no TTL to set (Route 53 determines it), do not disable caching on the client side, and cannot point to endpoints outside AWS"
    },
    {
      "q": "A media company wants to roll out a new version of its website as a canary release. 10% of users must reach a new ALB and 90% must reach the existing ALB, under the same domain name `www.example.com`. The team must be able to adjust the proportions later based on monitoring results, **without adding any service other than Route 53**. Which routing policy should the team use?",
      "options": [
        "Latency-based routing, with the record for the new ALB placed in a Region that has higher latency",
        "Weighted routing, with two records of the same name that have weights of 10 and 90",
        "Multi-value answer routing, with both ALBs in the answer set of a single record",
        "Failover routing, with the new ALB configured as the secondary of the existing ALB and a health check attached"
      ],
      "answerIndex": 1,
      "explanation": "**Weighted routing** distributes traffic in proportion to the weight of each record (10:90) and can be adjusted later, which suits canary releases and A/B testing · Latency-based routing selects the endpoint based on measured latency to the user, not on a specified proportion, and you cannot tune the latency yourself · Multi-value answer routing returns multiple values and lets the client choose, so it does not control proportions · Failover routing sends traffic to the secondary only when the primary is unhealthy, not 10% of the time"
    },
    {
      "q": "A team configures weighted routing with three records named `app.example.com` that point to three Regions. During testing, the team accidentally sets the weight to **0 for all three records**. How does Route 53 respond to users who query this name?",
      "options": [
        "Route 53 returns NXDOMAIN because no record has a weight greater than 0",
        "Route 53 returns only the first record created in this set as the default",
        "Route 53 responds by distributing traffic equally across all three records",
        "Route 53 automatically returns the record with the lowest latency from the user's location"
      ],
      "answerIndex": 2,
      "explanation": "In weighted routing, if all records have a weight of 0, Route 53 **responds by distributing traffic equally across all records** (a weight of 0 on a single record stops traffic to that record, but when every record is 0 they are treated as equal) · NXDOMAIN means the name does not exist, which is not the case here · Route 53 does not pick the first record as a default · Selecting by latency is the behavior of latency-based routing"
    },
    {
      "q": "A gaming company deploys its application in us-east-1 and ap-southeast-1. Users around the world report slow responses. The team wants DNS to return the endpoint that provides the **best response time for each individual user**, without being fixed to the user's country or continent and without defining the proportions manually. Which routing policy should the team use?",
      "options": [
        "Geolocation routing, with separate records for each user's country",
        "Weighted routing, with equal weights for both Regions",
        "Geoproximity routing, with a positive bias for both Regions",
        "Latency-based routing, with one record for each Region that has an endpoint"
      ],
      "answerIndex": 3,
      "explanation": "**Latency-based routing** sends users to the Region that provides the lowest latency, based on AWS measurements between users and Regions · Geolocation decides based on location (country or continent), not actual latency, so a user in a nearby country might get higher latency than from another Region · Weighted routing distributes by proportion and ignores location and speed · Geoproximity routing uses geographic distance plus a bias, not measured latency (it previously required Traffic Flow; you can now create these records directly, but the visual map still requires Traffic Flow)"
    },
    {
      "q": "An insurance company's website uses a primary ALB in us-east-1 and must automatically switch to a standby ALB in us-west-2 when the primary ALB stops responding (active-passive). The standby ALB must receive no regular traffic as long as the primary is healthy. How should the team configure Route 53?",
      "options": [
        "Use failover routing with primary and secondary records, and associate a health check with the primary record",
        "Use weighted routing with a weight of 90 for the primary ALB and 10 for the standby ALB, and associate health checks with both",
        "Use latency-based routing and associate health checks with the records in both Regions",
        "Use geolocation routing with the default record set to the standby ALB and a health check associated with the primary"
      ],
      "answerIndex": 0,
      "explanation": "**Failover routing** is designed for active-passive setups: Route 53 returns the primary as long as its health check passes and switches to the secondary when the primary is unhealthy · Weighted routing always sends a proportion of traffic to the standby, so the standby ALB would receive regular traffic, which violates the requirement · Latency-based routing sends users to the lowest-latency Region, so both Regions receive regular traffic (active-active) · Geolocation routing splits traffic by country and is not a failover mechanism"
    },
    {
      "q": "A company must show a Thai-language website to users in Thailand and a Japanese-language website to users in Japan. It must also serve an English version to users from all other countries that do not match these two, and it must ensure that no user receives a no-answer response from DNS. How should the team configure Route 53?",
      "options": [
        "Use geolocation routing with records only for Thailand and Japan, so that users from other countries are sent to the nearest version",
        "Use geolocation routing with records for Thailand and Japan, and add a default record for all other locations",
        "Use latency-based routing and place the endpoint for each language in a Region close to the users of that country",
        "Use geoproximity routing with a high bias for the English endpoint so that it serves all other users"
      ],
      "answerIndex": 1,
      "explanation": "**Geolocation routing** routes users by country or continent and requires a **default record** for locations that match no record, or those users receive no answer · Geolocation does not automatically send users to the nearest version; without a matching record and a default record, Route 53 returns no answer · Latency-based routing decides on speed, not country, so users in Thailand might not receive the Thai endpoint · Geoproximity routing is based on distance and bias, not the user's country (it previously required Traffic Flow; you can now create these records directly, but the visual map still requires Traffic Flow)"
    },
    {
      "q": "A SaaS company has endpoints in eu-west-1 and us-east-1. The company wants to route users to the **geographically closest** Region and to **expand the area that eu-west-1 serves** because it has more capacity. The company must be able to adjust the setting later based on the results. What should the company use?",
      "options": [
        "Geolocation routing with a default record that points to eu-west-1",
        "Weighted routing with a much higher weight for eu-west-1 than for us-east-1",
        "Geoproximity routing with a positive bias for eu-west-1",
        "Latency-based routing with the latency value for eu-west-1 manually lowered in the record"
      ],
      "answerIndex": 2,
      "explanation": "**Geoproximity routing** (it previously required Traffic Flow; you can now create these records directly, but the visual map still requires Traffic Flow) routes based on geographic distance and uses a **bias** to expand (positive value) or shrink the area that each resource serves, which matches the requirement · Geolocation splits traffic by fixed country or continent and has no concept of expanding an area by distance · Weighted routing splits by proportion and does not consider the user's location · Latency-based routing uses latency measured by AWS and has no parameter for adjusting latency manually"
    },
    {
      "q": "A telecommunications company knows the CIDR ranges of several partner ISPs and has a direct peering connection to an endpoint in only one Region to reduce network costs. The team wants users who originate from those ISP CIDR ranges to always be sent to that endpoint, based on the user's IP address range. Which routing policy should the team use?",
      "options": [
        "Geolocation routing, with the countries of the partner ISPs as the main record condition",
        "Geoproximity routing, with a high bias for the endpoint that is peered with those ISPs",
        "Weighted routing, with the highest weight for the peered endpoint compared with the others",
        "IP-based routing, with a CIDR collection that maps the ISP CIDR blocks to that endpoint"
      ],
      "answerIndex": 3,
      "explanation": "**IP-based routing** maps the CIDR ranges of users (client IP addresses) to the desired endpoints, which suits cases where the origin network is known, such as peered ISPs · Geolocation uses the country, which is too broad and also covers users who are not on those ISPs · Geoproximity is based on geographic distance, not IP ranges · Weighted routing splits traffic by general proportion and does not separate users by origin"
    },
    {
      "q": "A team has 12 web servers, each with its own public IP address. The team wants DNS to return only the IP addresses of servers that **pass health checks**, returning multiple values to the client in a single response to distribute load on the client side, without using a load balancer. Which routing policy should the team use, and how many values can be returned per query?",
      "options": [
        "Multi-value answer routing, which returns up to 8 healthy records per query",
        "Simple routing with multiple values in a single record and a health check associated with each value",
        "Weighted routing, which can return up to 12 healthy records per query",
        "Failover routing, which returns 8 healthy records at a time"
      ],
      "answerIndex": 0,
      "explanation": "**Multi-value answer routing** returns multiple records (up to **8 healthy records** per query) and filters out values that fail health checks. It acts as simple client-side load balancing and is not a replacement for ELB · Simple routing returns all values in a single record and **cannot be associated with a health check** · Weighted routing returns a single value per query based on weight · Failover routing returns the primary or the secondary set, not multiple values at once"
    },
    {
      "q": "An accounting company runs an application on EC2 in a private subnet that has no public endpoint. The team wants Route 53 to fail over to a standby endpoint when the application goes down, **without exposing this endpoint to the internet**, and wants the health status to be based on a metric measured inside the VPC. What should the team do?",
      "options": [
        "Create a standard endpoint health check that points directly to the private IP address of the instance",
        "Create a CloudWatch metric and alarm, and then create a Route 53 health check that is based on that CloudWatch alarm",
        "Create a calculated health check that combines child health checks that are private endpoints inside the VPC",
        "Enable the Fast interval of 10 seconds so that the health checkers can reach the private IP address in the VPC faster"
      ],
      "answerIndex": 1,
      "explanation": "Create a **CloudWatch alarm** on a metric that reflects the application's health, and then create a **CloudWatch alarm health check** so that Route 53 monitors the state of that alarm, with no need to expose an endpoint to the internet · A traditional endpoint health check probes from outside the VPC, which conflicts with the requirement not to expose the endpoint · A calculated health check combines the results of other health checks and does not provide a metric source inside the VPC · The Fast interval changes only the frequency and does not change the source of the status data"
    },
    {
      "q": "A team must perform maintenance on a website that has separate health checks for the web tier, the API, and the database. The team does not want Route 53 to fail over the entire site when only one sub-service is temporarily down, but it must fail over when the overall status falls below a defined threshold, for example when fewer than 2 of 3 checks pass. Which type of health check should the team use?",
      "options": [
        "A single endpoint health check associated with the main record that checks only the URL of the website",
        "A CloudWatch alarm health check, with alarms for all three services combined into a single metric",
        "A calculated health check that combines the results of child health checks by using AND, OR, or a minimum number that must pass",
        "An endpoint health check with a very high failure threshold to prevent failover from occurring"
      ],
      "answerIndex": 2,
      "explanation": "A **calculated health check** combines the results of child health checks by using AND/OR or a minimum number that must pass, which matches the requirement of 2 out of 3 and allows a sub-service to be taken down without failing over the entire site · A single endpoint check reflects only one URL and does not combine the status of other services · A CloudWatch alarm-based check requires you to build the combined metric yourself, which is more complex and is not the tool for combining multiple health checks · A very high failure threshold delays detection of real failures and is not conditional control"
    },
    {
      "q": "A company needs the hostname `db.corp.internal` to resolve only from EC2 instances inside its own VPC and not be visible on the public internet. The team already has enableDnsHostnames and enableDnsSupport turned on for the VPC. What should the team create in Route 53?",
      "options": [
        "A public hosted zone with a record that points to the private IP address of the database",
        "A public hosted zone with a geolocation record that is limited to the Region of the VPC",
        "A private hosted zone that does not need to be associated with any VPC because it works for the whole account",
        "A private hosted zone that is associated with the VPC, and then create the record in it"
      ],
      "answerIndex": 3,
      "explanation": "A **private hosted zone** resolves only from the VPCs that are associated with it, so it is not exposed on the internet · A public hosted zone exposes every record on the internet, even if the value is a private IP address (the name can still be resolved from anywhere) · Geolocation decides based on the user's location and does not restrict resolution to a VPC · A private hosted zone that is not associated with a VPC does not resolve from anywhere"
    },
    {
      "q": "A company registered the domain `example.com` with an external registrar other than Route 53 and wants Route 53 to manage all DNS records for the domain. The team created a public hosted zone named `example.com` and added all the records, but users are still not receiving records from Route 53. What must the team do next so that Route 53 answers DNS queries for this domain?",
      "options": [
        "Take the 4 NS record values that Route 53 provides and set them as the name servers at the external registrar",
        "Transfer the domain registration to Route 53 first, because hosted zones work only for domains registered with Route 53",
        "Create a private hosted zone with the same name and associate it with a VPC so that users from the internet can resolve it",
        "Copy all the A record values to the external registrar so that the registrar answers on behalf of Route 53"
      ],
      "answerIndex": 0,
      "explanation": "To make Route 53 handle DNS for a domain registered with another registrar, you must **set the domain's name servers at the registrar to match the NS records of the hosted zone** (normally 4 values). You do not need to transfer the registration · A hosted zone works with domains from any registrar and does not require registration with Route 53 · A private hosted zone resolves only inside the VPC, not from the internet · Copying A records to the registrar does not make Route 53 the DNS responder"
    },
    {
      "q": "A team uses an alias record to point `app.example.com` to a primary ALB and has a standby ALB in another Region. The team wants Route 53 to automatically return the standby endpoint when the primary ALB has no healthy targets, **without creating a separate Route 53 health check** and without writing additional code. How should the team configure this?",
      "options": [
        "Set the TTL of the alias record to 5 seconds so that failover occurs faster when the ALB is unhealthy",
        "Enable Evaluate Target Health on the alias record for the primary ALB and configure failover routing",
        "Change the alias record to a CNAME record and associate a standard endpoint health check with it",
        "Enable the Fast interval of 10 seconds directly on this alias record so that the ALB is checked more frequently"
      ],
      "answerIndex": 1,
      "explanation": "An alias record has a built-in health check through **Evaluate Target Health**, which uses the ALB's target status (whether it has healthy targets) together with failover routing to switch to the secondary, with no separate health check needed · The TTL of an alias record is unrelated to health checking, and an alias record uses the TTL of the target resource · Changing to a CNAME does not work because a CNAME cannot be used at the apex, and it would mean creating the separate health check the team wants to avoid · The Fast interval is an option of endpoint health checks, not of alias records"
    },
    {
      "q": "A fintech company's payment application uses a Route 53 failover endpoint health check that probes every 30 seconds (the default). The team finds that detecting a failed endpoint and failing over takes longer than the SLA allows, and the team is willing to pay more to make failover happen sooner. How should the team configure the health check?",
      "options": [
        "Choose a request interval of 5 seconds, which has no additional charge compared with the default",
        "Reduce the TTL of the health check to 5 seconds so that failures are detected much faster",
        "Choose the Fast request interval (10 seconds) when creating the health check, which incurs an additional charge",
        "Increase the failure threshold to 10 so that failures are detected more accurately and sooner"
      ],
      "answerIndex": 2,
      "explanation": "Route 53 health checks probe every **30 seconds** by default, or you can choose **Fast = 10 seconds** (at an additional charge) to detect failures sooner · There is no 5-second option; the only choices are 10 or 30 seconds · TTL is a DNS record concept, not a health check parameter · Increasing the failure threshold (the number of consecutive failures) makes detection take longer, not shorter"
    },
    {
      "q": "A Route 53 HTTPS health check points to the public endpoint of a retail company's API, which sits behind an on-premises firewall. The health check always reports unhealthy, even though the team called the same endpoint from an internal machine and the API returned 200 normally. DNS and the certificate are both correct. What is the MOST likely cause?",
      "options": [
        "An HTTPS health check requires the endpoint to use a certificate issued by ACM to pass the check",
        "String matching on the response body must always be enabled for the endpoint to be considered healthy",
        "Only an alias record can be used to check the HTTPS endpoint",
        "The firewall does not yet allow the IP address ranges of the Route 53 health checkers"
      ],
      "answerIndex": 3,
      "explanation": "Route 53 health checkers use IP address ranges that AWS publishes, from multiple Regions. If the endpoint's firewall or security group does not allow these IP addresses, the health check fails even though the application is healthy, so you must allow the published IP ranges · The type of certificate is not a condition for passing a health check · String matching is an optional setting, not required, and a healthy endpoint normally means a 2xx/3xx response · Health checks are unrelated to the record type and do not require an alias record"
    },
    {
      "q": "A streaming company needs multi-layer routing for its domain: route by country first with geolocation, and then within each country fail over between a primary and a secondary endpoint. The configuration must be versioned so that it can be rolled back if it is changed incorrectly. The team does not want to create dozens of nested records by hand. Which tool should the team use?",
      "options": [
        "Route 53 Traffic Flow, by creating a visual traffic policy that has versioning",
        "Create geolocation and failover records separately by hand and reference them through multiple layers of alias records",
        "Use multi-value answer routing with a health check on every record in the domain",
        "Use multiple layers of nested latency-based records to simulate country-based routing and failover"
      ],
      "answerIndex": 0,
      "explanation": "**Route 53 Traffic Flow** lets you create a visual **traffic policy** that combines multiple routing policies (for example geolocation to failover) and provides **versioning** for rollback. You attach it to the domain through a policy record · Building it by hand with nested alias records is possible in theory but is hard to maintain and has no versioning, which the team does not want · Multi-value answer routing does not separate by country and does not provide primary/secondary failover · Latency-based routing decides on speed, not country"
    },
    {
      "q": "An e-commerce company needs to point `www.example.com` to a CloudFront distribution that has a matching alternate domain name (CNAME). The company wants to **minimize Route 53 query charges**, and this name is not the zone apex. Which record should the company create?",
      "options": [
        "A CNAME record that points to the distribution's domain name `dxxxx.cloudfront.net`",
        "An alias record (type A and AAAA) that points to the CloudFront distribution",
        "An A record that points to the IP address of the nearest edge location to users, found by using nslookup",
        "An NS record that points to the domain name of the CloudFront distribution"
      ],
      "answerIndex": 1,
      "explanation": "An **alias record** to an AWS resource such as CloudFront has **no query charge** and is an A/AAAA record that automatically resolves to edge IP addresses · A CNAME record can technically point to CloudFront (because this is not the apex), but its queries are charged as usual, so it is not the most cost-effective option · Edge location IP addresses vary by user and over time, so they cannot be hard-coded in an A record · An NS record is used for delegation, not for pointing to a distribution"
    }
  ]
};

export default topic;
