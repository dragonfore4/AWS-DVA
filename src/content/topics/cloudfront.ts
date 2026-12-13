import type { Topic } from "../types";

const topic: Topic = {
  "slug": "cloudfront",
  "no": "12",
  "title": "CloudFront",
  "subtitle": "CDN, edge compute & smart routing",
  "category": "networking",
  "icon": "Globe",
  "summary": "CloudFront CDN, caching (cache key/policy), OAC/OAI, VPC origin, signed URL/cookies, price class, Lambda@Edge และ Global Accelerator",
  "readMin": 13,
  "sections": [
    {
      "id": "cloudfront-overview",
      "no": "01",
      "title": "CloudFront คืออะไร & Edge Locations",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon CloudFront** คือ **Content Delivery Network (CDN)** ของ AWS ที่ช่วย **cache เนื้อหา** ไว้ที่จุดใกล้ผู้ใช้ทั่วโลก ทำให้ **read latency** ต่ำลงและเพิ่มประสบการณ์ผู้ใช้ ปัจจุบัน CloudFront มี **edge locations** มากกว่า **200+ จุด** ทั่วโลก"
        },
        {
          "type": "paragraph",
          "text": "หลักการทำงาน: ผู้ใช้ขอเนื้อหา -> request ไปยัง **edge location** ที่ใกล้ที่สุด -> ถ้ามีใน cache (cache hit) ส่งกลับทันที -> ถ้าไม่มี (cache miss) edge จะดึงจาก **origin** มา cache ไว้แล้วส่งกลับ"
        },
        {
          "type": "bulletList",
          "items": [
            "**DDoS protection** ในตัว (ผสานกับ AWS Shield และ AWS WAF)",
            "ช่วย **ลด load** ที่ origin เพราะ cache ที่ edge",
            "รองรับ **HTTPS** และ custom SSL certificate",
            "ต่างจาก **S3 Cross-Region Replication**: CloudFront cache แบบ global มี TTL ส่วน CRR replicate ถาวรในไม่กี่ region"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "CloudFront มีสองชั้น: **Edge Locations** (200+ จุด, ใกล้ผู้ใช้ที่สุด, รัน CloudFront Functions) และ **Regional Edge Caches** (ใหญ่กว่า, cache นานกว่า, รัน Lambda@Edge) ช่วยเพิ่ม cache hit ก่อนถึง origin",
          "title": "Edge Location vs Regional Edge Cache"
        }
      ]
    },
    {
      "id": "origins",
      "no": "02",
      "title": "Origins: S3 + OAC/OAI และ Custom Origin",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Origin** คือแหล่งเนื้อหาต้นทางที่ CloudFront ดึงมา cache โดย CloudFront รองรับ origin ได้หลายประเภท ทั้ง static content จาก S3 และ dynamic content จาก HTTP backend"
        },
        {
          "type": "subCard",
          "title": "S3 bucket (เป็น origin)",
          "desc": "ใช้สำหรับ **distribute static files** และ cache ที่ edge ใช้คู่กับ **Origin Access Control (OAC)** หรือ **OAI** เพื่อให้เข้าถึง S3 ผ่าน CloudFront เท่านั้น CloudFront ยังใช้ upload ไป S3 ได้ด้วย"
        },
        {
          "type": "subCard",
          "title": "Custom Origin (HTTP)",
          "desc": "เช่น **Application Load Balancer**, **EC2 instance**, **S3 static website endpoint**, **API Gateway**, หรือ HTTP backend อื่นๆ ใช้สำหรับ dynamic content"
        },
        {
          "type": "heading",
          "text": "OAC vs OAI (สำคัญมาก)"
        },
        {
          "type": "heading",
          "text": "ALB / EC2 เป็น Origin: ต้อง public หรือใช้ VPC Origin"
        },
        {
          "type": "bulletList",
          "items": [
            "**EC2 เป็น origin (แบบดั้งเดิม)**: instance ต้องเป็น **public** และ Security Group ต้อง **อนุญาต IP ของ CloudFront edge locations** (AWS เผยแพร่ list ของ IP range ไว้)",
            "**ALB เป็น origin (แบบดั้งเดิม)**: **ALB ต้องเป็น public** และ SG ของ ALB ต้องอนุญาต IP ของ edge locations ส่วน **EC2 หลัง ALB เป็น private ได้** (SG ของ EC2 อนุญาตเฉพาะ SG ของ ALB)",
            "**VPC Origin** (ใหม่): ให้ CloudFront ส่ง traffic ไปยัง **ALB / NLB / EC2 ที่อยู่ใน private subnet** ผ่านการเชื่อมต่อ private โดยตรง ทำให้ CloudFront เป็น **จุดเข้าเดียว** ไม่ต้องเปิด origin เป็น public ข้อจำกัด: ใช้ **Gateway Load Balancer** ไม่ได้ และ NLB ที่มี TLS listener ใช้ไม่ได้"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "โจทย์: \"ต้องการให้ ALB/EC2 **ไม่เปิด public** แต่ผู้ใช้เข้าผ่าน CloudFront ได้\" -> **CloudFront VPC Origin** ส่วนแบบเก่าคือ ALB public + จำกัด SG ให้รับเฉพาะ IP range ของ CloudFront"
        },
        {
          "type": "paragraph",
          "text": "**Origin Access Control (OAC)** คือวิธี **ใหม่ที่ AWS แนะนำ** ในปัจจุบัน ทดแทน **Origin Access Identity (OAI)** ซึ่งเป็น legacy ทั้งคู่มีเป้าหมายเดียวกันคือล็อก S3 ให้เข้าถึงได้ผ่าน CloudFront เท่านั้น โดยใช้ **S3 bucket policy** อนุญาตเฉพาะ CloudFront"
        },
        {
          "type": "comparison",
          "headers": [
            "ประเด็น",
            "OAC (แนะนำ)",
            "OAI (legacy)"
          ],
          "rows": [
            [
              "สถานะ",
              "ใหม่ AWS แนะนำ",
              "เก่า ยังใช้ได้"
            ],
            [
              "SSE-KMS encryption",
              "รองรับเต็มที่",
              "ไม่รองรับ"
            ],
            [
              "HTTP methods",
              "รองรับ PUT/POST/DELETE",
              "จำกัด GET/HEAD เป็นหลัก"
            ],
            [
              "AWS Regions",
              "ทุก region รวม opt-in",
              "บาง region ใหม่ไม่รองรับ"
            ]
          ]
        },
        {
          "type": "code",
          "text": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [{\n    \"Sid\": \"AllowCloudFrontServicePrincipal\",\n    \"Effect\": \"Allow\",\n    \"Principal\": { \"Service\": \"cloudfront.amazonaws.com\" },\n    \"Action\": \"s3:GetObject\",\n    \"Resource\": \"arn:aws:s3:::my-bucket/*\",\n    \"Condition\": {\n      \"StringEquals\": {\n        \"AWS:SourceArn\": \"arn:aws:cloudfront::111122223333:distribution/EDFDVBD6EXAMPLE\"\n      }\n    }\n  }]\n}",
          "lang": "json"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์ถาม \"AWS recommended way\" ให้ S3 เข้าถึงผ่าน CloudFront เท่านั้น -> ตอบ **OAC** ถ้าโจทย์มี **SSE-KMS** -> ต้องเป็น OAC เพราะ OAI ไม่รองรับ KMS",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "bulletList",
          "items": [
            "**S3 static website endpoint** ไม่รองรับ HTTPS ฝั่ง origin จึงเป็น **custom origin ที่ CloudFront ติดต่อด้วย HTTP เท่านั้น** (ถ้าต้องการ HTTPS ระหว่าง CloudFront กับ S3 ให้ใช้ **S3 REST endpoint + OAC**)"
          ]
        }
      ]
    },
    {
      "id": "caching-policies",
      "no": "03",
      "title": "Caching: Cache Key, Cache Policy & Origin Request Policy",
      "blocks": [
        {
          "type": "paragraph",
          "text": "แต่ละ **Edge Location** มี cache ของตัวเอง และ CloudFront ใช้ **Cache Key** ระบุ object ใน cache ทุกชิ้น เป้าหมายคือ **เพิ่ม Cache Hit Ratio** (สัดส่วน request ที่ตอบจาก cache) เพื่อลด load ที่ origin และลด latency"
        },
        {
          "type": "heading",
          "text": "Cache Key"
        },
        {
          "type": "paragraph",
          "text": "**Cache Key** คือ unique identifier ของ object ใน cache โดย **default** = **hostname + resource portion ของ URL** (path) จะใส่ **HTTP headers, cookies, query strings** เพิ่มเข้า cache key หรือไม่ ก็กำหนดผ่าน **Cache Policy**"
        },
        {
          "type": "paragraph",
          "text": "ตัวอย่าง: ถ้าเว็บให้เนื้อหาต่างกันตามภาษา (`Accept-Language`) ต้องเพิ่ม header นั้นเข้า cache key ไม่อย่างนั้นผู้ใช้ทุกภาษาจะได้ object เดียวกันที่ถูก cache ไว้"
        },
        {
          "type": "heading",
          "text": "Cache Policy"
        },
        {
          "type": "paragraph",
          "text": "**Cache Policy** ผูกกับ **cache behavior** และกำหนด 3 เรื่อง: (1) อะไรอยู่ใน **cache key** (2) **TTL** (3) การ cache แบบ **compression** (gzip / Brotli)"
        },
        {
          "type": "comparison",
          "headers": [
            "องค์ประกอบ",
            "ตัวเลือกที่กำหนดได้"
          ],
          "rows": [
            [
              "HTTP Headers",
              "None / Allowlist (ระบุชื่อ header)"
            ],
            [
              "Cookies",
              "None / Allowlist / Include All-Except / All"
            ],
            [
              "Query Strings",
              "None / Allowlist / Include All-Except / All"
            ],
            [
              "TTL",
              "Minimum / Default / Maximum (0 วินาที ถึง 1 ปี) และ origin ปรับรายไฟล์ได้ด้วย `Cache-Control` หรือ `Expires`"
            ]
          ]
        },
        {
          "type": "subCard",
          "title": "Managed Cache Policies ที่ควรรู้",
          "desc": "**CachingOptimized** (แนะนำสำหรับ S3): ไม่ใส่ header/cookie/query string ใน cache key, เปิด compression, default TTL 1 วัน, max 1 ปี  |  **CachingDisabled**: TTL ทั้งหมด = 0 ไม่ cache เลย เหมาะกับ dynamic content / API"
        },
        {
          "type": "heading",
          "text": "Origin Request Policy"
        },
        {
          "type": "paragraph",
          "text": "**Origin Request Policy** ระบุค่าที่จะ **ส่งไปยัง origin โดยไม่เอาไปใส่ใน cache key** (headers, cookies, query strings) ใช้เมื่อ origin ต้องการข้อมูลเพิ่ม เช่น `User-Agent` หรือ `Authorization` เพื่อ analytics/logic แต่เราไม่อยากให้ cache แตกเป็นหลายเวอร์ชัน นอกจากนี้ยัง **เพิ่ม CloudFront headers** (เช่น `CloudFront-Viewer-Country`) ส่งไป origin ได้ Managed policy ที่พบบ่อย: **AllViewer** (ส่งทุก header/cookie/query string ของ viewer ไป origin)"
        },
        {
          "type": "bulletList",
          "items": [
            "**ทุก header, cookie, query string ที่อยู่ใน Cache Key ถูกส่งไป origin อัตโนมัติ** (ไม่ต้องใส่ซ้ำใน Origin Request Policy)",
            "**Cache Policy** = อะไรทำให้ object \"ต่างกัน\" (cache key) + TTL",
            "**Origin Request Policy** = อะไรที่ origin \"ต้องการรู้\" แต่ไม่ควรทำให้ cache แตก"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ: Cache Hit Ratio",
          "body": "ยิ่งใส่ headers/cookies/query strings เข้า **Cache Key** มาก ยิ่งแยก cache เป็นหลายเวอร์ชัน -> **hit ratio ลดลง** ตัวเลือก **All** (ทุก cookie/query string) คือแบบที่ hit ratio แย่ที่สุด ควรใส่ **เฉพาะที่ทำให้ response ต่างกันจริง** ๆ ถ้า origin ต้องการค่าอื่นเพิ่ม ให้ส่งผ่าน **Origin Request Policy** แทน"
        }
      ]
    },
    {
      "id": "ttl-invalidation",
      "no": "04",
      "title": "TTL & Cache Invalidation",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**TTL (Time To Live)** กำหนดว่า object จะอยู่ใน cache นานเท่าใดก่อนต้องไป validate กับ origin origin ควบคุม TTL ได้ผ่าน header **Cache-Control: max-age** หรือ **Expires**"
        },
        {
          "type": "subCard",
          "title": "Minimum / Maximum / Default TTL",
          "desc": "**Minimum TTL** (default 0): ค่าต่ำสุดที่บังคับ **Maximum TTL** (default 31536000 วิ = 1 ปี): ค่าสูงสุดที่อนุญาต **Default TTL** (default 86400 วิ = 1 วัน): ใช้เมื่อ origin ไม่ส่ง Cache-Control header"
        },
        {
          "type": "heading",
          "text": "Origin headers vs Min/Max TTL"
        },
        {
          "type": "bulletList",
          "items": [
            "origin ส่ง `Cache-Control: max-age=N` (หรือ `Expires`) -> CloudFront ใช้ **N** แต่ถูก **บีบให้อยู่ระหว่าง Min TTL และ Max TTL** (ถ้า N < Min -> ใช้ Min, ถ้า N > Max -> ใช้ Max)",
            "`Cache-Control: s-maxage` ใช้กำหนดเวลา cache **ที่ CloudFront** ส่วน `max-age` ใช้กับ **browser** (ถ้าส่งทั้งคู่ CloudFront ใช้ s-maxage)",
            "origin ไม่ส่ง header เลย -> ใช้ **Default TTL**",
            "ถ้า **Min TTL > 0** CloudFront จะ cache อย่างน้อยเท่า Min TTL **แม้ origin ส่ง `no-cache` / `no-store` / `private`** (managed policy CachingOptimized มี Min TTL = 1 วินาที)"
          ]
        },
        {
          "type": "heading",
          "text": "Cache Invalidation"
        },
        {
          "type": "paragraph",
          "text": "เมื่อ deploy เนื้อหาใหม่แต่ผู้ใช้ยังเห็นของเก่าใน cache สามารถสร้าง **Invalidation** เพื่อบังคับลบ object ออกจาก edge ได้ทันที โดยไม่ต้องรอ TTL หมด สามารถ invalidate ทั้งหมดด้วย `/*` หรือเฉพาะ path เช่น `/images/*`"
        },
        {
          "type": "code",
          "text": "# Invalidate ทั้ง distribution\naws cloudfront create-invalidation \\\n  --distribution-id EDFDVBD6EXAMPLE \\\n  --paths \"/*\"\n\n# Invalidate เฉพาะบาง path\naws cloudfront create-invalidation \\\n  --distribution-id EDFDVBD6EXAMPLE \\\n  --paths \"/images/*\" \"/index.html\"",
          "lang": "bash"
        },
        {
          "type": "bulletList",
          "items": [
            "Invalidate ได้ทั้ง path เฉพาะ (`/images/*`) และทั้งหมด (`/*`)",
            "หลัง invalidate CloudFront ต้องดึงจาก origin ใหม่ในครั้งถัดไป",
            "**ค่าใช้จ่าย**: AWS ให้ invalidation path ฟรีจำนวนหนึ่งต่อเดือน เกินนั้นคิดต่อ path จึงนิยมใช้ **versioned file name** แทน"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์ว่า \"deploy แล้วผู้ใช้ยังเห็นไฟล์เก่า ต้องการเห็นใหม่ทันที\" -> ตอบ **CloudFront Invalidation** อีกเทคนิคที่นิยมคือ **versioned file name** (เช่น app.v2.js) ซึ่งไม่ต้อง invalidate เลย",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "cache-behaviors",
      "no": "05",
      "title": "Cache Behaviors",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Cache Behavior** ใช้ตั้งค่า (origin, cache policy, signed URL, Lambda@Edge ฯลฯ) ต่างกันตาม **URL path pattern** เช่น `/images/*` ไป S3, `/api/*` ไป ALB, และ `/*` เป็น **Default Cache Behavior**"
        },
        {
          "type": "bulletList",
          "items": [
            "CloudFront เลือก behavior ที่ **path pattern ตรงและเฉพาะเจาะจงที่สุด** ตามลำดับที่ตั้ง",
            "**Default (`*`) behavior ถูกประมวลผลเป็นอันสุดท้ายเสมอ** และมีได้อันเดียว",
            "**แยก static ออกจาก dynamic**: static (S3) ใช้ cache policy ที่ cache นาน, dynamic (ALB/EC2) ใช้ CachingDisabled หรือ cache key ที่เหมาะสม เพื่อ **maximize cache hit**"
          ]
        },
        {
          "type": "subCard",
          "title": "Use case: หน้า Sign-in + Signed Cookies",
          "desc": "behavior `/login` -> ส่งไป app ที่ **สร้าง Signed Cookie** ให้ผู้ใช้  |  behavior default `/*` -> ตั้งให้ **รับเฉพาะ request ที่มี Signed Cookie** (เนื้อหา premium)"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "\"ส่ง path ต่างกันไป origin ต่างกัน\" หรือ \"ตั้ง cache/TTL ต่างกันตาม path\" -> **Cache Behaviors**"
        }
      ]
    },
    {
      "id": "geo-https",
      "no": "06",
      "title": "Geo Restriction & HTTPS/SSL",
      "blocks": [
        {
          "type": "heading",
          "text": "Geo Restriction"
        },
        {
          "type": "paragraph",
          "text": "**Geo Restriction** จำกัดการเข้าถึงตาม **ประเทศ** ได้ที่ระดับ distribution มีสองแบบ: **Allowlist** (อนุญาตเฉพาะประเทศที่ระบุ) และ **Blocklist** (บล็อกประเทศที่ระบุ) ใช้ **third-party GeoIP database** ในการระบุประเทศ เหมาะกับเรื่อง copyright/compliance"
        },
        {
          "type": "heading",
          "text": "HTTPS / SSL"
        },
        {
          "type": "bulletList",
          "items": [
            "**Viewer Protocol Policy**: บังคับ HTTPS เช่น Redirect HTTP to HTTPS หรือ HTTPS Only",
            "**Origin Protocol Policy**: กำหนดวิธีคุยกับ origin (HTTP only / HTTPS only / Match Viewer)",
            "ใช้ **custom SSL certificate** ผ่าน **ACM** สำหรับ custom domain"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "CloudFront เป็น **global service** ดังนั้น **ACM certificate** สำหรับ custom domain **ต้อง provision ที่ region us-east-1 (N. Virginia) เท่านั้น** ไม่ว่า origin จะอยู่ region ไหน certificate ที่ region อื่นจะไม่ขึ้นให้เลือก นี่ออกสอบบ่อยมาก",
          "title": "กับดักข้อสอบ: ACM ต้องอยู่ us-east-1"
        }
      ]
    },
    {
      "id": "signed-url-cookies",
      "no": "07",
      "title": "Signed URLs vs Signed Cookies",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ทั้ง **Signed URL** และ **Signed Cookies** ใช้ให้สิทธิ์เข้าถึงเนื้อหาแบบ **restricted/premium content** โดยกำหนด policy เช่น **expiration**, **IP range**, **trusted signers** ได้ ทั้งคู่ sign ด้วย private key ของ **trusted key group** (วิธีแนะนำ)"
        },
        {
          "type": "comparison",
          "headers": [
            "ประเด็น",
            "Signed URL",
            "Signed Cookies"
          ],
          "rows": [
            [
              "ขอบเขต",
              "1 URL = 1 ไฟล์",
              "หลายไฟล์พร้อมกัน"
            ],
            [
              "เปลี่ยน URL?",
              "ต้องสร้าง URL ใหม่ต่อไฟล์",
              "ไม่ต้องเปลี่ยน URL"
            ],
            [
              "เหมาะกับ",
              "ดาวน์โหลดไฟล์เดี่ยว",
              "streaming หลาย segment"
            ],
            [
              "ฝั่ง client",
              "ใช้ใน RTMP/legacy ได้",
              "ต้องรองรับ cookies"
            ]
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "**Signed URL** = ให้สิทธิ์ **individual file** (one file = one URL)",
            "**Signed Cookies** = ให้สิทธิ์ **multiple files** โดยไม่ต้องเปลี่ยน URL แต่ละไฟล์",
            "**Trusted Key Group** (แนะนำ) สร้างและหมุน key ได้โดยไม่ต้องใช้ root account ต่างจาก legacy **CloudFront Key Pair** ที่ต้องใช้ root"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "อย่าสับสน! **CloudFront Signed URL** ให้สิทธิ์ผ่าน edge ครอบคลุมทุก origin และ leverage caching ส่วน **S3 Pre-signed URL** ใช้ IAM identity ของผู้สร้างและเข้าถึง S3 โดยตรงเท่านั้น ถ้าโจทย์มี CloudFront อยู่ในภาพ ให้เลือก CloudFront Signed URL",
          "title": "กับดัก: Signed URL ของ CloudFront vs S3 Pre-signed URL"
        }
      ]
    },
    {
      "id": "pricing-price-class",
      "no": "08",
      "title": "Pricing & Price Classes",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ค่าใช้จ่ายของ CloudFront **ต่างกันตามพื้นที่ (edge location region)** คุณลดต้นทุนได้โดยเลือก **Price Class** เพื่อจำกัดว่าจะใช้ edge ในกลุ่มภูมิภาคใด แลกกับ performance"
        },
        {
          "type": "comparison",
          "headers": [
            "Price Class",
            "ครอบคลุม",
            "ผลลัพธ์"
          ],
          "rows": [
            [
              "**Price Class All**",
              "ทุก region",
              "performance ดีที่สุด / แพงที่สุด"
            ],
            [
              "**Price Class 200**",
              "ส่วนใหญ่ (ตัด region ที่แพงที่สุดออก)",
              "สมดุล"
            ],
            [
              "**Price Class 100**",
              "เฉพาะ region ที่ถูกที่สุด",
              "ถูกที่สุด / latency ผู้ใช้บางพื้นที่สูงขึ้น"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "\"ลดค่า CloudFront โดยยอมรับ latency สูงขึ้นสำหรับผู้ใช้บางภูมิภาค\" -> เลือก **Price Class 100 หรือ 200**"
        }
      ]
    },
    {
      "id": "origin-groups-failover",
      "no": "09",
      "title": "Origin Groups & High Availability",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Origin Group** ใช้เพิ่ม **high availability** ด้วยการทำ **origin failover** ประกอบด้วย **primary origin** และ **secondary origin** เมื่อ primary ตอบ status code ที่กำหนดไว้ CloudFront จะ failover ไป secondary อัตโนมัติ"
        },
        {
          "type": "bulletList",
          "items": [
            "**Failover status codes** ที่กำหนดได้ เช่น **500, 502, 503, 504** (server errors) และ **403, 404, 416** (บางกรณี)",
            "ใช้คู่กับ **S3 + S3 (cross-region)** หรือ **EC2/ALB** เพื่อ resilience",
            "ทำงานร่วมกับ CloudFront caching ได้ปกติ"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "รูปแบบที่นิยม: primary = S3 bucket ใน region A, secondary = S3 bucket ใน region B (replicate ด้วย **S3 Cross-Region Replication**) ทำให้ static content มี HA แบบ multi-region ผ่าน CloudFront",
          "title": "Origin Group + S3 CRR"
        }
      ]
    },
    {
      "id": "field-level-encryption",
      "no": "10",
      "title": "Field-Level Encryption & AWS WAF ที่ Edge",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Field-Level Encryption** ช่วยปกป้องข้อมูลอ่อนไหว (เช่น เลขบัตรเครดิต, เลขบัตรประชาชน) ที่ผู้ใช้ส่งมาใน **HTTP POST form** โดย CloudFront จะ **เข้ารหัสเฉพาะ field ที่กำหนดตั้งแต่ที่ edge location** ใกล้ผู้ใช้ ก่อนส่งต่อไปยัง origin ทำให้ข้อมูลถูกเข้ารหัสตลอดทาง stack ของ application ไม่ใช่แค่ระหว่างทาง (HTTPS) อย่างเดียว"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ **asymmetric encryption**: อัปโหลด **public key** ไว้ที่ CloudFront เพื่อเข้ารหัส และเก็บ **private key** ไว้ที่ application ฝั่ง origin เท่านั้นเพื่อถอดรหัส",
            "เข้ารหัสได้ **สูงสุด 10 fields** ต่อ POST request",
            "ข้อมูลยังเป็น ciphertext เมื่อผ่าน service ระหว่างทาง เช่น **ALB, web server, log, cache** — มีเพียง component ที่ถือ private key (เช่น payment service) ที่อ่าน plaintext ได้",
            "ทำงานเพิ่มเติมบน HTTPS (HTTPS ป้องกันระหว่างทาง ส่วน field-level encryption ป้องกันข้อมูลภายใน backend ด้วย)",
            "ตั้งค่า: เพิ่ม **public key** -> สร้าง **field-level encryption profile** (ระบุชื่อ field ที่จะเข้ารหัส + public key) -> สร้าง **field-level encryption configuration** (map content type ของ request กับ profile) -> ผูก configuration กับ **cache behavior** ของ distribution"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "Keyword: \"ข้อมูลบัตรเครดิตต้อง **ไม่ถูกเห็นเป็น plaintext** โดย web server/ALB/log ระหว่างทาง มีเพียง payment microservice ที่อ่านได้\" -> **CloudFront Field-Level Encryption** (public key ที่ edge, private key ที่ origin) อย่าสับสนกับ HTTPS (ป้องกันแค่ in-transit แล้วถูกถอดรหัสที่ ALB/web server) หรือ KMS (เข้ารหัสข้อมูลที่จัดเก็บ ไม่ใช่ form field ที่ edge)"
        },
        {
          "type": "callout",
          "variant": "note",
          "title": "CloudFront + AWS WAF",
          "body": "CloudFront ผูกกับ **AWS WAF web ACL** ได้ เพื่อกรอง request ระดับ layer 7 **ตั้งแต่ที่ edge** ก่อนถึง origin เช่น บล็อก SQL injection / XSS, จำกัด IP, หรือทำ **rate-based rule** กัน HTTP flood (ร่วมกับ **AWS Shield** สำหรับ DDoS) — web ACL สำหรับ CloudFront เป็นแบบ global (สร้างใน us-east-1)"
        }
      ]
    },
    {
      "id": "real-time-logs",
      "no": "11",
      "title": "Real-Time Logs",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Real-Time Logs** ส่ง log ของ request ไปยัง **Amazon Kinesis Data Streams** แบบเกือบ real-time เพื่อ **monitor, analyze และ take action** ตามประสิทธิภาพของ CDN (ต่างจาก standard logs ที่ส่งไป S3 แบบหน่วงเวลา)"
        },
        {
          "type": "bulletList",
          "items": [
            "**Sampling Rate**: เลือก **เปอร์เซ็นต์ (1–100)** ของ request ที่จะส่ง log เพื่อคุมต้นทุน",
            "เลือก **fields** ที่ต้องการ และเลือกใช้เฉพาะ **cache behavior (path pattern)** ที่สนใจได้",
            "ต้องมี **IAM role** ให้ CloudFront เขียนลง Kinesis data stream ได้",
            "ปลายทางต่อได้ เช่น Kinesis Data Firehose / Lambda เพื่อส่งต่อไป S3, OpenSearch ฯลฯ"
          ]
        }
      ]
    },
    {
      "id": "edge-compute",
      "no": "12",
      "title": "Lambda@Edge vs CloudFront Functions",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ทั้งสองคือ **edge compute** ที่รันโค้ดใกล้ผู้ใช้เพื่อปรับแต่ง request/response แต่ต่างกันมากในเรื่อง scale, ความสามารถ และจุดที่ทำงาน"
        },
        {
          "type": "subCard",
          "title": "CloudFront Functions",
          "desc": "เขียนด้วย **JavaScript (ECMAScript)** รันที่ **Edge Locations** (200+ จุด) มี **sub-millisecond startup**, scale ถึง **ล้าน req/sec**, memory จำกัดมาก (~2MB), **ไม่มี network/file access** ทำงานได้แค่ **viewer request/response** เหมาะงานเบา"
        },
        {
          "type": "subCard",
          "title": "Lambda@Edge",
          "desc": "เขียนด้วย **Node.js หรือ Python** รันที่ **Regional Edge Caches** scale ถึงพันๆ req/sec มี memory/เวลามากกว่า **มี network access** ใช้ third-party libraries ได้ ทำงานได้ทั้ง **4 จุด** เหมาะงานซับซ้อน"
        },
        {
          "type": "comparison",
          "headers": [
            "ประเด็น",
            "CloudFront Functions",
            "Lambda@Edge"
          ],
          "rows": [
            [
              "ภาษา",
              "JavaScript เท่านั้น",
              "Node.js, Python"
            ],
            [
              "รันที่",
              "Edge Locations",
              "Regional Edge Caches"
            ],
            [
              "Trigger points",
              "viewer req/res (2)",
              "ทั้ง 4 จุด"
            ],
            [
              "Network access",
              "ไม่มี",
              "มี"
            ],
            [
              "Scale",
              "ล้าน req/sec",
              "พันๆ req/sec"
            ],
            [
              "Use case",
              "header/URL rewrite, JWT, redirect",
              "render dynamic, call API, A/B test"
            ]
          ]
        },
        {
          "type": "code",
          "text": "// CloudFront Function: redirect และ add security header (viewer response)\nfunction handler(event) {\n  var response = event.response;\n  var headers = response.headers;\n  headers['strict-transport-security'] = {\n    value: 'max-age=63072000; includeSubdomains; preload'\n  };\n  headers['x-content-type-options'] = { value: 'nosniff' };\n  return response;\n}",
          "lang": "javascript"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "คำสำคัญ: **header manipulation, URL rewrite/redirect, JWT validation, cache key normalization, high scale ถูก latency ต่ำสุด** -> **CloudFront Functions** ส่วน **ต้อง network access, call DynamoDB/API, นาน, Python, ทำที่ origin request/response** -> **Lambda@Edge**",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "global-accelerator",
      "no": "13",
      "title": "AWS Global Accelerator",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS Global Accelerator** ช่วยเพิ่ม performance และ availability ของ application โดย route traffic ผ่าน **AWS global network** ไปยัง endpoint ที่ใกล้ที่สุด จุดเด่นคือให้ **2 static anycast IP addresses** เป็น entry point คงที่"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ **anycast IP**: ผู้ใช้ถูก route ไป **edge location ที่ใกล้ที่สุด** แล้ววิ่งผ่าน AWS backbone",
            "**ไม่ cache** เนื้อหา (ต่างจาก CloudFront) เป็นเพียง network proxy",
            "รองรับ **TCP และ UDP** เหมาะกับ non-HTTP เช่น **gaming, IoT, VoIP**",
            "มี **health check + automatic failover** ไป healthy endpoint ภายในไม่กี่วินาที",
            "endpoint ได้แก่ **ALB, NLB, EC2, Elastic IP**"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "องค์กรที่ต้อง **whitelist IP บน firewall** ของลูกค้าจะชอบ Global Accelerator เพราะให้ 2 static IP คงที่ ไม่ต้องอัปเดต whitelist เมื่อ scale ส่วน CloudFront ใช้ DNS name ไม่มี static IP ตายตัว",
          "title": "ทำไม static IP ถึงสำคัญ"
        }
      ]
    },
    {
      "id": "cf-vs-ga",
      "no": "14",
      "title": "CloudFront vs Global Accelerator (สรุปเปรียบเทียบ)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "นี่คือคู่เปรียบเทียบที่ **ออกสอบบ่อยที่สุด** ของหัวข้อนี้ ทั้งคู่ใช้ **AWS edge network** เหมือนกันแต่จุดประสงค์ต่างกันสิ้นเชิง"
        },
        {
          "type": "comparison",
          "headers": [
            "ประเด็น",
            "CloudFront",
            "Global Accelerator"
          ],
          "rows": [
            [
              "ประเภท",
              "CDN (caching)",
              "Network proxy (no cache)"
            ],
            [
              "Caching",
              "cache ที่ edge",
              "ไม่ cache เลย"
            ],
            [
              "Protocol",
              "HTTP/HTTPS",
              "TCP/UDP (รวม HTTP)"
            ],
            [
              "IP",
              "DNS name",
              "2 static anycast IP"
            ],
            [
              "Use case",
              "static/dynamic web content",
              "gaming, IoT, VoIP, static IP, non-HTTP"
            ],
            [
              "Content served",
              "ที่ edge",
              "route ไป origin/endpoint"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "คำสำคัญ: **cache content, web/HTTP, static website, media (HLS/DASH)** -> **CloudFront** คำสำคัญ: **UDP/TCP non-HTTP, gaming, static IP whitelist, ไม่ cache, regional failover เร็ว** -> **Global Accelerator** ถ้าโจทย์ \"serve cacheable web content fast\" เลือก CloudFront เสมอ",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "bulletList",
          "items": [
            "ทั้งคู่ได้ประโยชน์จาก **AWS global private network** (latency ต่ำ, เสถียร)",
            "ทั้งคู่มี **DDoS protection** ผ่าน AWS Shield",
            "CloudFront เน้น **content caching**; Global Accelerator เน้น **smart routing + static IP**"
          ]
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "บริษัทใช้ S3 bucket เป็น origin ของ CloudFront และต้องการให้ผู้ใช้เข้าถึงไฟล์ผ่าน CloudFront เท่านั้น ไม่สามารถเข้า S3 โดยตรงได้ วิธีใดที่ AWS แนะนำในปัจจุบัน?",
      "options": [
        "ใช้ Origin Access Identity (OAI)",
        "ใช้ Origin Access Control (OAC)",
        "เปิด Public Access บน S3 bucket",
        "ใช้ Signed URL ทุก request"
      ],
      "answerIndex": 1,
      "explanation": "AWS แนะนำ Origin Access Control (OAC) เป็นวิธีใหม่ที่ทดแทน OAI เพราะรองรับ SSE-KMS, ทุก region, และ HTTP methods เช่น POST/PUT ได้ครบ ส่วน OAI เป็น legacy ที่ยังใช้งานได้แต่ไม่แนะนำสำหรับงานใหม่ การเปิด Public Access จะทำให้เข้าถึง S3 โดยตรงได้ ผิดวัตถุประสงค์"
    },
    {
      "q": "ต้องการให้ผู้ใช้แต่ละคนเข้าถึงไฟล์เดียวใน CloudFront โดยจำกัดเวลาและ IP ควรใช้อะไร?",
      "options": [
        "Signed Cookies",
        "Geo Restriction",
        "Signed URL",
        "OAC"
      ],
      "answerIndex": 2,
      "explanation": "Signed URL ใช้สำหรับให้สิทธิ์เข้าถึง individual file (one file = one URL) และสามารถกำหนด policy เช่น expiration, IP range, trusted signers ได้ ส่วน Signed Cookies เหมาะกับการให้สิทธิ์ multiple files พร้อมกันโดยไม่ต้องเปลี่ยน URL"
    },
    {
      "q": "แอปต้องการแก้ไข HTTP response header ทุก request ด้วย latency ต่ำที่สุดและไม่ต้องเข้าถึง network หรือไฟล์ระบบ ควรใช้อะไร?",
      "options": [
        "CloudFront Functions",
        "Lambda@Edge",
        "API Gateway",
        "Step Functions"
      ],
      "answerIndex": 0,
      "explanation": "CloudFront Functions เหมาะกับงานเบาๆ เช่น header manipulation, URL rewrite/redirect, JWT validation ทำงานที่ Edge Locations (218+ จุด) มี sub-millisecond startup และราคาถูกกว่า ส่วน Lambda@Edge ทำงานที่ Regional Edge Caches เหมาะกับงานที่ต้องการ network access หรือ longer execution"
    },
    {
      "q": "ข้อใดคือความแตกต่างหลักระหว่าง CloudFront Functions และ Lambda@Edge?",
      "options": [
        "CloudFront Functions รองรับ Python ส่วน Lambda@Edge รองรับเฉพาะ Node.js",
        "ทั้งคู่ทำงานเหมือนกันทุกประการ",
        "CloudFront Functions ทำงานเฉพาะ viewer request/response ส่วน Lambda@Edge ทำงานได้ทั้ง 4 จุด",
        "Lambda@Edge ทำงานเร็วกว่า CloudFront Functions"
      ],
      "answerIndex": 2,
      "explanation": "CloudFront Functions ทำงานได้เฉพาะ viewer request และ viewer response เท่านั้น ส่วน Lambda@Edge ทำงานได้ทั้ง 4 จุด: viewer request, origin request, origin response, viewer response นอกจากนี้ CloudFront Functions เขียนด้วย JavaScript (ECMAScript) ส่วน Lambda@Edge รองรับ Node.js และ Python"
    },
    {
      "q": "ต้องการให้บริการเฉพาะผู้ใช้ในประเทศไทยและบล็อกประเทศอื่นบน CloudFront ควรใช้ฟีเจอร์ใด?",
      "options": [
        "CloudFront Geo Restriction (allowlist)",
        "WAF IP set เท่านั้น",
        "S3 Bucket Policy",
        "Route 53 Geolocation routing"
      ],
      "answerIndex": 0,
      "explanation": "CloudFront Geo Restriction ใช้ allowlist/blocklist ตามประเทศได้โดยตรงที่ระดับ distribution ใช้ third-party GeoIP database แม้ Route 53 Geolocation จะ route ตามตำแหน่งได้แต่ไม่ได้บล็อก และเป็นคนละ layer"
    },
    {
      "q": "Origin Group ใน CloudFront ใช้สำหรับอะไร?",
      "options": [
        "ทำ origin failover เมื่อ primary origin ล้มเหลว",
        "เพิ่มความเร็ว cache",
        "แบ่ง load balance แบบ round robin",
        "บีบอัดไฟล์อัตโนมัติ"
      ],
      "answerIndex": 0,
      "explanation": "Origin Group ประกอบด้วย primary origin และ secondary origin เมื่อ primary ตอบ status code ที่กำหนด (เช่น 500, 502, 503, 504, 403, 404) CloudFront จะ failover ไป secondary origin อัตโนมัติ ช่วยเพิ่ม high availability"
    },
    {
      "q": "หลังจาก deploy เนื้อหาใหม่ขึ้น origin แต่ผู้ใช้ยังเห็นไฟล์เก่าเพราะ cache ยังไม่หมดอายุ ต้องการให้เห็นเวอร์ชันใหม่ทันที ควรทำอย่างไร?",
      "options": [
        "รอจน TTL หมดอายุ",
        "ลบ distribution แล้วสร้างใหม่",
        "สร้าง CloudFront Invalidation เช่น /*",
        "เปลี่ยน SSL certificate"
      ],
      "answerIndex": 2,
      "explanation": "CloudFront Invalidation บังคับให้ลบ cached object ออกจาก edge locations ทันที เช่น invalidate path /* หรือ /images/* ทำให้ครั้งต่อไป CloudFront ต้องดึงจาก origin ใหม่ การรอ TTL หมดอายุก็ได้แต่ช้า ส่วนการลบ distribution เป็นวิธีที่เกินจำเป็น"
    },
    {
      "q": "Cache Key ใน CloudFront คืออะไร?",
      "options": [
        "SSL certificate ที่ใช้เข้ารหัส",
        "Origin Access Control token",
        "ค่าที่ระบุ uniquely แต่ละ object ใน cache โดย default เป็น hostname + resource path + query string",
        "TTL value"
      ],
      "answerIndex": 2,
      "explanation": "Cache Key คือ unique identifier ของ object ใน cache โดย default ประกอบด้วย hostname และ resource portion ของ URL สามารถเพิ่ม HTTP headers, cookies, query strings เข้าไปใน cache key ได้ผ่าน Cache Policy การเพิ่มมากเกินไปจะลด cache hit ratio"
    },
    {
      "q": "ค่า TTL ใน CloudFront ถูกควบคุมอย่างไรเมื่อ origin ไม่ส่ง Cache-Control header?",
      "options": [
        "ใช้ Maximum TTL เสมอ",
        "ไม่ cache เลย",
        "ใช้ Default TTL (ค่า default คือ 86400 วินาที = 1 วัน)",
        "cache ตลอดไป"
      ],
      "answerIndex": 2,
      "explanation": "ถ้า origin ไม่ส่ง Cache-Control หรือ Expires header CloudFront จะใช้ Default TTL ซึ่งค่า default คือ 86400 วินาที (1 วัน) ส่วน Minimum/Maximum TTL ใช้ override ค่าที่ origin ส่งมา (Minimum TTL default = 0, Maximum TTL default = 31536000 วินาที)"
    },
    {
      "q": "แอปวิดีโอสตรีมมิ่งต้องการให้ผู้ใช้ที่ subscribe เข้าถึงไฟล์วิดีโอหลายไฟล์ในโฟลเดอร์เดียวกันได้โดยไม่ต้อง sign แต่ละ URL ควรใช้อะไร?",
      "options": [
        "Signed URL ต่อไฟล์",
        "Signed Cookies",
        "Public bucket",
        "OAI"
      ],
      "answerIndex": 1,
      "explanation": "Signed Cookies เหมาะกับการให้สิทธิ์เข้าถึง multiple files พร้อมกัน โดยไม่ต้องเปลี่ยน URL ของแต่ละไฟล์ เหมาะกับ streaming ที่มีหลาย segment ส่วน Signed URL ต้อง sign ทีละไฟล์ซึ่งไม่สะดวกเมื่อมีไฟล์จำนวนมาก"
    },
    {
      "q": "เปรียบเทียบ CloudFront กับ S3 Cross-Region Replication ข้อใดถูกต้อง?",
      "options": [
        "CloudFront ใช้สำหรับ replicate ข้อมูลถาวรไปหลาย region",
        "ทั้งคู่ทำหน้าที่เหมือนกัน",
        "CloudFront cache เนื้อหา global มี TTL หมดอายุ ส่วน S3 CRR replicate ไฟล์แบบถาวรใน region ที่กำหนด เหมาะกับ low-latency ในไม่กี่ region",
        "S3 CRR เป็น CDN"
      ],
      "answerIndex": 2,
      "explanation": "CloudFront เป็น CDN ใช้ edge locations ทั่วโลก (200+ จุด) cache เนื้อหาและหมดอายุตาม TTL เหมาะกับ static content ที่เข้าถึงทั่วโลก ส่วน S3 CRR เป็นการ replicate ไฟล์แบบถาวร (no TTL) ไปยัง region ที่เลือกไม่กี่ region เหมาะกับ dynamic content และ low-latency เฉพาะ region นั้นๆ"
    },
    {
      "q": "ต้องการใช้ HTTPS กับ CloudFront โดยใช้ custom domain เช่น www.example.com ต้อง provision ACM certificate ที่ region ใด?",
      "options": [
        "us-east-1 (N. Virginia)",
        "region เดียวกับ origin",
        "ap-southeast-1",
        "region ใดก็ได้"
      ],
      "answerIndex": 0,
      "explanation": "CloudFront ต้องการ ACM certificate ที่ provision ใน region us-east-1 (N. Virginia) เท่านั้น เพราะ CloudFront เป็น global service นี่เป็นกับดักข้อสอบที่พบบ่อย certificate ที่อยู่ region อื่นจะไม่ปรากฏให้เลือกใน CloudFront"
    },
    {
      "q": "Lambda@Edge สามารถทำงานที่จุดใดบ้างใน CloudFront request lifecycle?",
      "options": [
        "viewer request เท่านั้น",
        "origin request เท่านั้น",
        "viewer response เท่านั้น",
        "viewer request, origin request, origin response, viewer response"
      ],
      "answerIndex": 3,
      "explanation": "Lambda@Edge ทำงานได้ทั้ง 4 จุด: viewer request (หลัง CloudFront รับ request), origin request (ก่อนส่งไป origin), origin response (หลังได้จาก origin), viewer response (ก่อนส่งกลับ viewer) ทำให้ยืดหยุ่นกว่า CloudFront Functions ที่ทำได้แค่ viewer request/response"
    },
    {
      "q": "การเพิ่ม query strings และ headers จำนวนมากเข้าไปใน Cache Key มีผลอย่างไร?",
      "options": [
        "เพิ่ม cache hit ratio",
        "ไม่มีผล",
        "ทำให้ TTL เพิ่มขึ้น",
        "ลด cache hit ratio เพราะแยก cache มากขึ้น"
      ],
      "answerIndex": 3,
      "explanation": "ยิ่งเพิ่มองค์ประกอบใน Cache Key มาก ยิ่งทำให้ object ถูกแยก cache เป็นหลายเวอร์ชัน ส่งผลให้ cache hit ratio ลดลง และต้องดึงจาก origin บ่อยขึ้น จึงควรใส่เฉพาะที่จำเป็นต่อการตอบสนองที่แตกต่างกันจริง"
    },
    {
      "q": "CloudFront รองรับ origin ประเภทใดได้บ้าง?",
      "options": [
        "เฉพาะ S3",
        "S3, Application Load Balancer, EC2, custom HTTP backend, API Gateway",
        "เฉพาะ EC2",
        "เฉพาะ Lambda"
      ],
      "answerIndex": 1,
      "explanation": "CloudFront รองรับ origin หลายประเภท: S3 bucket (static content + OAC), custom origin ผ่าน HTTP เช่น Application Load Balancer, EC2 instance, S3 website endpoint, หรือ HTTP backend อื่นๆ ทำให้ยืดหยุ่นทั้ง static และ dynamic content"
    },
    {
      "q": "CloudFront Functions มีขีดจำกัด memory และ execution อย่างไรเมื่อเทียบกับ Lambda@Edge?",
      "options": [
        "มากกว่า Lambda@Edge",
        "ไม่มีขีดจำกัด",
        "เท่ากับ Lambda ปกติ",
        "จำกัดมาก (~2MB memory, sub-ms, ไม่มี network access) เหมาะ high-scale งานเบา"
      ],
      "answerIndex": 3,
      "explanation": "CloudFront Functions ออกแบบสำหรับงานเบา high-scale มาก (millions req/sec) มี memory จำกัดมาก (~2MB), execution sub-millisecond, ไม่มี network/file system access ส่วน Lambda@Edge มี memory และเวลามากกว่า รองรับ network access และ third-party libraries จึงเหมาะกับงานที่ซับซ้อนกว่า"
    },
    {
      "q": "ต้องการป้องกัน hotlinking และให้สิทธิ์เข้าถึงเนื้อหาเฉพาะช่วงเวลาที่กำหนด CloudFront Signed URL ใช้ key อะไรในการ sign?",
      "options": [
        "IAM access key",
        "S3 bucket key",
        "CloudFront key pair / trusted key group private key",
        "ACM certificate"
      ],
      "answerIndex": 2,
      "explanation": "CloudFront Signed URL ถูก sign ด้วย private key ของ trusted key group (วิธีแนะนำ) หรือ CloudFront key pair (legacy ที่ต้องใช้ root account) CloudFront ตรวจสอบด้วย public key ที่ตั้งไว้ ไม่เกี่ยวกับ IAM access key หรือ S3 bucket key"
    },
    {
      "q": "distribution แบบใดของ CloudFront เหมาะกับการ stream วิดีโอและ static website ในปัจจุบัน?",
      "options": [
        "RTMP distribution",
        "ทั้งสองยังใช้ได้เท่ากัน",
        "ไม่มี distribution type",
        "Web distribution (เพราะ RTMP ถูก deprecated)"
      ],
      "answerIndex": 3,
      "explanation": "ปัจจุบัน CloudFront ใช้ Web distribution สำหรับทุกกรณีรวมถึง media streaming ผ่าน HTTP-based protocols เช่น HLS, DASH ส่วน RTMP distribution (Adobe Flash) ถูก deprecated ไปแล้ว นี่เป็นจุดที่คอร์สเก่าอาจกล่าวถึงแต่ปัจจุบันไม่ใช้แล้ว"
    },
    {
      "q": "เว็บ e-commerce ใช้ CloudFront -> ALB -> web tier -> payment microservice ทีม security ต้องการให้เลขบัตรเครดิตในฟอร์ม checkout (POST) ถูกเข้ารหัสตั้งแต่ใกล้ผู้ใช้ และมีเพียง payment microservice เท่านั้นที่ถอดรหัสได้ ALB, web tier และ log ต้องไม่เห็น plaintext ควรใช้อะไร",
      "options": [
        "บังคับ Viewer Protocol Policy เป็น HTTPS Only",
        "เข้ารหัสข้อมูลด้วย SSE-KMS ที่ origin",
        "CloudFront Field-Level Encryption โดยใช้ public key ที่ CloudFront และเก็บ private key ไว้ที่ payment microservice",
        "ใช้ Lambda@Edge เรียก KMS Encrypt ทุก request"
      ],
      "answerIndex": 2,
      "explanation": "**Field-Level Encryption** เข้ารหัส field ที่กำหนด (สูงสุด 10 fields) ที่ edge ด้วย public key แบบ asymmetric มีเพียงผู้ถือ private key ที่ถอดรหัสได้ ข้อมูลจึงเป็น ciphertext ผ่าน ALB/web tier/log HTTPS ป้องกันแค่ in-transit และ TLS ถูก terminate ที่ CloudFront/ALB ทำให้ web tier เห็น plaintext; SSE-KMS เข้ารหัสข้อมูล at rest ไม่ใช่ form field ระหว่างทาง; Lambda@Edge + KMS ซับซ้อน มี latency/cost สูง และไม่ใช่ฟีเจอร์ที่ออกแบบมาเพื่อสิ่งนี้"
    },
    {
      "q": "นักพัฒนาต้องการตั้งค่า CloudFront Field-Level Encryption สำหรับ field 'ssn' ใน POST request ไปยัง path /apply/* ข้อใดคือลำดับการตั้งค่าที่ถูกต้อง",
      "options": [
        "อัปโหลด public key -> สร้าง field-level encryption profile (ระบุ field) -> สร้าง field-level encryption configuration -> ผูกกับ cache behavior ของ /apply/*",
        "สร้าง KMS key -> เปิด SSE-KMS บน origin bucket -> ผูกกับ origin access control",
        "อัปโหลด private key ไปที่ CloudFront -> ผูกกับ origin -> origin ใช้ public key ถอดรหัส",
        "สร้าง signed URL ด้วย trusted key group -> ส่ง ssn ใน query string"
      ],
      "answerIndex": 0,
      "explanation": "ขั้นตอนคือเพิ่ม **public key** ใน CloudFront, สร้าง **profile** ระบุ field ที่จะเข้ารหัสและ key ที่ใช้, สร้าง **configuration** map content type กับ profile แล้วผูกกับ **cache behavior** ของ path นั้น ข้อที่สลับ key ผิดเพราะ CloudFront ใช้ public key เข้ารหัส ส่วน private key ต้องอยู่ที่ origin เท่านั้น; KMS/SSE-KMS และ Signed URL ไม่เกี่ยวกับการเข้ารหัส form field"
    },
    {
      "q": "เว็บไซต์เสิร์ฟเนื้อหาต่างกันตามภาษา (header Accept-Language) แต่ผู้ใช้ทุกภาษาได้หน้าเดียวกันจาก CloudFront ควรแก้อย่างไร?",
      "options": [
        "เพิ่ม header Accept-Language เข้า Cache Key ผ่าน Cache Policy",
        "ใส่ Accept-Language ใน Origin Request Policy อย่างเดียว",
        "เพิ่ม Maximum TTL",
        "สร้าง Invalidation ทุกชั่วโมง"
      ],
      "answerIndex": 0,
      "explanation": "ถ้า object ต้องต่างกันตามค่า header ค่านั้นต้องอยู่ใน **Cache Key** (Cache Policy) Origin Request Policy ส่งค่าไป origin ได้ แต่ **ไม่ได้แยก cache** จึงยังได้หน้าเดิม ส่วน TTL/Invalidation ไม่เกี่ยวกับการแยก cache"
    },
    {
      "q": "ทีมต้องการส่ง header User-Agent ไปให้ origin ทำ analytics โดยไม่ให้ cache hit ratio ลดลง ควรใช้อะไร?",
      "options": [
        "ใช้ Origin Request Policy ที่ส่ง User-Agent",
        "เพิ่ม User-Agent เข้า Cache Policy",
        "ใช้ Cache Policy แบบ All",
        "ปิด caching ด้วย CachingDisabled"
      ],
      "answerIndex": 0,
      "explanation": "**Origin Request Policy** ส่งค่าไป origin **โดยไม่ใส่ใน cache key** จึงไม่ทำให้ cache แตกเป็นหลายเวอร์ชัน ส่วนการใส่ใน Cache Policy จะเพิ่มความหลากหลายของ cache key และลด hit ratio"
    },
    {
      "q": "ข้อใดถูกต้องเกี่ยวกับ headers/cookies/query strings ที่อยู่ใน Cache Key?",
      "options": [
        "ต้องใส่ซ้ำใน Origin Request Policy ถึงจะส่งไป origin",
        "ไม่ถูกส่งไป origin เลย",
        "ส่งไป origin เฉพาะตอน cache hit",
        "ถูกส่งไป origin อัตโนมัติ"
      ],
      "answerIndex": 3,
      "explanation": "ค่าทุกอย่างที่อยู่ใน **Cache Key** จะถูกรวมใน request ที่ส่งไป origin **โดยอัตโนมัติ** Origin Request Policy ใช้เพิ่มค่า *นอกเหนือ* จาก cache key เท่านั้น"
    },
    {
      "q": "บริษัทต้องการลดค่า CloudFront และยอมรับ latency ที่สูงขึ้นสำหรับผู้ใช้ในบางภูมิภาค ควรทำอย่างไร?",
      "options": [
        "ใช้ Price Class All",
        "เปิด Real-Time Logs",
        "เลือก Price Class 100 หรือ 200",
        "ใช้ Geo Restriction แบบ Allowlist"
      ],
      "answerIndex": 2,
      "explanation": "**Price Class** จำกัดกลุ่ม edge location ที่ใช้ Price Class 100 ถูกที่สุด (เฉพาะ region ราคาต่ำ) และ 200 ตัด region แพงที่สุด ส่วน All = performance ดีที่สุดแต่แพงที่สุด"
    },
    {
      "q": "ต้องการวิเคราะห์ request ของ CloudFront แบบเกือบ real-time และเลือกเก็บเพียง 20% ของ request เพื่อลดต้นทุน ควรใช้อะไร?",
      "options": [
        "Standard logging ไป S3",
        "Real-Time Logs ไป Kinesis Data Streams พร้อม sampling rate 20",
        "CloudTrail data events",
        "VPC Flow Logs"
      ],
      "answerIndex": 1,
      "explanation": "**CloudFront Real-Time Logs** ส่ง log ไป **Kinesis Data Streams** และกำหนด **sampling rate (1–100%)** ได้ Standard logs ไป S3 แบบหน่วงเวลา ส่วน CloudTrail/VPC Flow Logs ไม่ใช่ log ของ request ที่ edge"
    },
    {
      "q": "ต้องการให้ ALB อยู่ใน private subnet (ไม่ public) แต่ผู้ใช้เข้าถึงผ่าน CloudFront ได้ ควรใช้อะไร?",
      "options": [
        "CloudFront VPC Origin",
        "Origin Access Control (OAC)",
        "Signed URL",
        "Origin Group"
      ],
      "answerIndex": 0,
      "explanation": "**VPC Origin** ให้ CloudFront เข้าถึง ALB/NLB/EC2 ใน **private subnet** ผ่านการเชื่อมต่อ private ส่วน OAC ใช้กับ S3 origin ไม่ใช่ ALB"
    },
    {
      "q": "Cache Policy ตั้ง Minimum TTL = 60 วินาที แต่ origin ส่ง Cache-Control: no-store CloudFront จะทำอย่างไร?",
      "options": [
        "ไม่ cache เลย",
        "ใช้ Maximum TTL",
        "ส่ง error 502",
        "cache อย่างน้อย 60 วินาที"
      ],
      "answerIndex": 3,
      "explanation": "ถ้า **Minimum TTL > 0** CloudFront จะ cache อย่างน้อยเท่า Minimum TTL **แม้ origin ส่ง no-cache / no-store / private** ถ้าต้องการให้เคารพ no-store ต้องตั้ง Minimum TTL = 0"
    },
    {
      "q": "AWS Global Accelerator ต่างจาก CloudFront อย่างไร?",
      "options": [
        "Global Accelerator ไม่ cache เหมาะกับ TCP/UDP non-HTTP ส่วน CloudFront cache เนื้อหา HTTP/HTTPS",
        "Global Accelerator cache เนื้อหา ส่วน CloudFront ไม่ cache",
        "ทั้งคู่ cache เนื้อหาเหมือนกัน",
        "Global Accelerator ใช้ได้กับ HTTP เท่านั้น"
      ],
      "answerIndex": 0,
      "explanation": "Global Accelerator ไม่ cache อะไรเลย แต่ proxy traffic ผ่าน AWS global network ไปยัง application เหมาะกับ non-HTTP เช่น TCP/UDP, gaming, IoT, VoIP หรือ HTTP ที่ต้องการ static IP ส่วน CloudFront เป็น CDN ที่ cache เนื้อหาที่ edge เหมาะกับ HTTP/HTTPS content delivery"
    },
    {
      "q": "จุดเด่นของ AWS Global Accelerator ในเรื่อง IP address คืออะไร?",
      "options": [
        "ให้ dynamic IP เปลี่ยนทุกชั่วโมง",
        "ไม่มี IP สาธารณะ",
        "ให้ 2 static anycast IP addresses",
        "ใช้ IP ของ origin โดยตรง"
      ],
      "answerIndex": 2,
      "explanation": "Global Accelerator จัดเตรียม 2 static anycast IP addresses ให้ ซึ่งผู้ใช้จะถูก route ไปยัง edge location ที่ใกล้ที่สุดผ่าน AWS global network ทำให้ได้ stable entry point และ performance ที่ดีขึ้น ต่างจาก CloudFront ที่ใช้ DNS name"
    },
    {
      "q": "Global Accelerator มี health check ที่ระดับใดและทำอะไรเมื่อ endpoint ไม่ healthy?",
      "options": [
        "มี health check ที่ส่ง traffic ไป healthy endpoint ที่ใกล้ที่สุดอัตโนมัติ",
        "ไม่มี health check",
        "แค่แจ้งเตือน admin",
        "ปิด accelerator ทั้งหมด"
      ],
      "answerIndex": 0,
      "explanation": "Global Accelerator มี health checks ต่อ endpoint และทำ automatic failover โดย route traffic ไปยัง healthy endpoint ที่ใกล้ที่สุดภายในเวลาไม่กี่วินาที (น้อยกว่า 1 นาที) ช่วยเพิ่ม availability ของ application โดยไม่ต้องพึ่ง DNS TTL"
    },
    {
      "q": "เกมออนไลน์ต้องการ low latency global พร้อม UDP traffic และ static IP เพื่อ whitelist บน firewall ของลูกค้า ควรใช้บริการใด?",
      "options": [
        "AWS Global Accelerator",
        "CloudFront",
        "S3 Transfer Acceleration",
        "Route 53"
      ],
      "answerIndex": 0,
      "explanation": "Global Accelerator เหมาะกับ gaming ที่ใช้ UDP, ต้องการ static anycast IP สำหรับ whitelist บน firewall และให้ low latency ผ่าน AWS global network ส่วน CloudFront เป็น CDN สำหรับ HTTP/HTTPS caching ไม่รองรับ UDP gaming traffic"
    }
  ],
  "midQuestions": [
    {
      "q": "บริษัทเก็บรูปสินค้าใน S3 bucket และให้บริการผ่าน CloudFront ทีม security ต้องการให้ผู้ใช้เข้าถึง object ได้ **เฉพาะผ่าน CloudFront เท่านั้น** และ bucket ใช้ SSE-KMS อยู่ ควรใช้กลไกใดตามที่ AWS แนะนำ?",
      "options": [
        "Origin Access Identity (OAI) พร้อม bucket policy ที่ให้ canonical user ของ OAI นั้นอ่านได้",
        "เปิด bucket เป็น public แล้วใส่ custom header ลับที่ CloudFront ส่งไป origin",
        "Origin Access Control (OAC) พร้อม bucket policy สำหรับ cloudfront.amazonaws.com",
        "สร้าง pre-signed URL ของ S3 ให้ทุก request ที่ผ่านมาจาก CloudFront"
      ],
      "answerIndex": 2,
      "explanation": "**OAC** เป็นวิธีที่ AWS แนะนำ ทดแทน OAI และ **รองรับ SSE-KMS** โดย bucket policy อนุญาต service principal ของ CloudFront ตาม `AWS:SourceArn` ของ distribution · OAI เป็น legacy และไม่รองรับ KMS · bucket public ทำให้ใครก็เข้าตรงได้ ผิดเงื่อนไข · pre-signed URL ของ S3 ใช้สิทธิ์ IAM ผู้สร้าง ไม่ได้ล็อกให้ผ่าน CloudFront เท่านั้น"
    },
    {
      "q": "ทีมต้องการให้ ALB ที่อยู่ใน **private subnet** รับ traffic จาก CloudFront ได้โดย ALB ไม่เปิดเป็น public และให้ CloudFront เป็นจุดเข้าเพียงจุดเดียว ทีมไม่อยากดูแลการ whitelist IP range ของ edge location ควรทำอย่างไร?",
      "options": [
        "ใช้ ALB แบบ public และตั้ง Security Group ให้รับเฉพาะ IP range ของ CloudFront",
        "สร้าง Global Accelerator ชี้ไป ALB แล้วให้ CloudFront ใช้ static IP นั้นเป็น origin",
        "ติดตั้ง NAT Gateway ให้ ALB แล้วเปิดให้ CloudFront เข้าผ่าน NAT",
        "ใช้ CloudFront VPC Origin ชี้ไปที่ ALB ใน private subnet"
      ],
      "answerIndex": 3,
      "explanation": "**VPC Origin** ให้ CloudFront ส่ง traffic ไป ALB/NLB/EC2 ใน private subnet ได้โดยตรง ไม่ต้องเปิด origin เป็น public · ALB public + SG จำกัด IP ใช้ได้แต่ต้องเปิด public และดูแล IP range เอง ซึ่งโจทย์ไม่ต้องการ · Global Accelerator เป็นบริการอีกตัวและ ALB ยังต้อง public · NAT Gateway ใช้สำหรับ traffic ขาออกจาก private subnet ไม่ใช่ทางเข้า"
    },
    {
      "q": "ผู้ใช้ในหลายประเทศเรียกเว็บเดียวกันแต่ origin ส่งเนื้อหาคนละภาษาตาม header `Accept-Language` ปัจจุบันทุกคนได้หน้าภาษาเดียวกันจาก cache ทีมต้องการแก้ปัญหาโดยยังคง **cache hit ratio ให้สูงที่สุด** ควรทำอย่างไร?",
      "options": [
        "เพิ่มเฉพาะ header `Accept-Language` เข้า cache key ผ่าน cache policy",
        "ใช้ managed cache policy CachingDisabled เพื่อให้ทุก request ไปถึง origin",
        "ตั้ง cache policy ให้ใส่ headers ทั้งหมดของ viewer เข้า cache key แบบ All",
        "ส่ง `Accept-Language` ผ่าน origin request policy โดยไม่ใส่ใน cache key"
      ],
      "answerIndex": 0,
      "explanation": "เนื้อหาต่างกันตามภาษา จึงต้องใส่ **เฉพาะ header ที่ทำให้ response ต่างกัน** เข้า **cache key** ผ่าน cache policy เพื่อแยก cache ตามภาษาโดยยังมี hit ratio ดี · CachingDisabled ทำให้ hit ratio เป็นศูนย์ · ใส่ headers ทั้งหมดทำให้ cache แตกมากจน hit ratio ตก · origin request policy ส่งค่าไป origin แต่ไม่อยู่ใน cache key จึงยังได้ object เดียวกันให้ทุกภาษา"
    },
    {
      "q": "origin ของเว็บต้องการอ่านค่า `User-Agent` และ `CloudFront-Viewer-Country` เพื่อทำ analytics แต่เนื้อหาที่ตอบกลับเหมือนกันทุกคน ทีมต้องการส่งค่าเหล่านี้ไป origin โดย **ยังคง cache ได้และไม่ทำให้ cache แตกเป็นหลายเวอร์ชัน** ควรใช้อะไร?",
      "options": [
        "เพิ่ม header เหล่านั้นเข้า cache key ใน cache policy ให้ origin ได้รับค่า",
        "ตั้งค่าใน origin request policy ให้ส่ง header เหล่านั้นไป origin",
        "ใช้ managed cache policy CachingDisabled เพื่อให้ header ถูกส่งไป origin ทุก request",
        "ใช้ Lambda@Edge ที่ origin response เพื่อใส่ header ลง response กลับไปยัง viewer"
      ],
      "answerIndex": 1,
      "explanation": "**Origin Request Policy** ระบุค่า (headers/cookies/query strings และ CloudFront headers เช่น `CloudFront-Viewer-Country`) ที่ส่งไป origin **โดยไม่เข้า cache key** จึงไม่ทำให้ cache แตก · ใส่ใน cache key จะแตก cache และทำให้ hit ratio ลดลง · CachingDisabled ทำให้ไม่มีการ cache เลย ผิดเงื่อนไข · Lambda@Edge ที่ origin response ปรับ response ไม่ใช่การส่งค่าไป origin"
    },
    {
      "q": "ไฟล์ `app.js` ถูก cache ที่ edge ด้วย default TTL ตลอด 1 วัน ทีม deploy เวอร์ชันใหม่แล้วต้องการให้ผู้ใช้เห็นไฟล์ใหม่ **ทันที** โดยไม่ต้องรอ TTL หมด และไม่ต้องเปลี่ยน cache policy ควรทำอย่างไร?",
      "options": [
        "ลด Maximum TTL ของ distribution เป็น 0 แล้ว deploy ใหม่",
        "ให้ origin ส่ง Cache-Control: no-cache ในไฟล์เวอร์ชันใหม่",
        "สร้าง CloudFront invalidation สำหรับ path `/app.js` หรือ `/*`",
        "เปิด Origin Shield ใน Region ของ origin เพื่อให้ edge ดึงไฟล์ใหม่"
      ],
      "answerIndex": 2,
      "explanation": "**Invalidation** ลบ object ออกจาก edge ทันที ครั้งถัดไป CloudFront ดึงจาก origin ใหม่ ระบุได้ทั้งเฉพาะ path และ `/*` (อีกทางคือใช้ versioned file name) · การเปลี่ยน Max TTL ไม่ล้าง object ที่ cache ไปแล้วและเป็นการแก้ cache policy · header ใหม่ไม่มีผลกับสำเนาที่ edge เก็บไว้แล้วจนกว่าจะหมด TTL · Origin Shield เป็นชั้น cache เพิ่ม ไม่ได้ล้าง object"
    },
    {
      "q": "origin ส่ง `Cache-Control: max-age=60` มากับ response แต่ distribution ใช้ cache policy ที่ Minimum TTL = 300 วินาที ที่ edge CloudFront จะ cache object นี้นานเท่าใด และเพราะอะไร?",
      "options": [
        "60 วินาที เพราะ CloudFront ทำตาม `max-age` ของ origin เสมอ",
        "86400 วินาที เพราะเมื่อค่า max-age น้อยกว่า Min TTL จะใช้ Default TTL แทน",
        "0 วินาที เพราะ max-age น้อยกว่า Min TTL จึงไม่ cache เลย",
        "300 วินาที เพราะค่าจาก origin ถูกบีบให้ไม่ต่ำกว่า Minimum TTL"
      ],
      "answerIndex": 3,
      "explanation": "ค่า `max-age` ของ origin ถูก **บีบให้อยู่ระหว่าง Minimum และ Maximum TTL** ถ้าน้อยกว่า Min จะใช้ Min จึงได้ 300 วินาที · การทำตาม max-age ตรง ๆ เกิดเฉพาะเมื่ออยู่ในช่วง Min–Max · Default TTL ใช้เมื่อ origin ไม่ส่ง Cache-Control/Expires เลย ไม่ใช่กรณีนี้ · การไม่ cache เกิดเมื่อ TTL ทั้งหมดเป็น 0 เช่น CachingDisabled"
    },
    {
      "q": "เว็บอีคอมเมิร์ซมี `/images/*` เป็นไฟล์ static บน S3 และ `/api/*` เป็น dynamic บน ALB ทีมต้องการให้ path ต่างกันไปคนละ origin และใช้ cache policy คนละแบบ (static cache นาน, API ไม่ cache) ภายใน **distribution เดียว** ควรทำอย่างไร?",
      "options": [
        "สร้าง cache behavior ตาม path pattern แต่ละ path แล้วผูก origin และ cache policy ของตัวเอง",
        "สร้าง distribution สองตัวแล้วใช้ Route 53 weighted routing แยก path ไปแต่ละตัว",
        "ใช้ Origin Group ให้ S3 เป็น primary และ ALB เป็น secondary แยกตาม path ที่ต่างกัน",
        "ใช้ Lambda@Edge ที่ viewer request เขียน cache key ใหม่เพื่อเลือก origin"
      ],
      "answerIndex": 0,
      "explanation": "**Cache Behaviors** ตั้ง origin, cache policy, signed URL ฯลฯ ต่างกันตาม **path pattern** ในหนึ่ง distribution; default `*` ประมวลผลเป็นอันสุดท้ายและมีได้อันเดียว · Route 53 weighted ไม่แยกตาม path (และต้องใช้สอง distribution) · Origin Group ใช้ failover เมื่อ primary error ไม่ใช่แยกตาม path · Lambda@Edge ทำได้บางส่วนแต่ซับซ้อนเกินจำเป็นเมื่อมี behavior รองรับอยู่แล้ว"
    },
    {
      "q": "บริษัทต้องการใช้ domain `www.example.com` กับ CloudFront ผ่าน HTTPS โดย origin เป็น ALB ใน Region ap-southeast-1 ทีมขอ certificate จาก ACM ใน ap-southeast-1 แต่ไม่พบให้เลือกใน CloudFront console ควรทำอย่างไร?",
      "options": [
        "ย้าย ALB ไปอยู่ us-east-1 เพื่อให้ certificate ปรากฏในรายการ",
        "ขอหรือ import certificate ใหม่ใน ACM ที่ Region us-east-1",
        "ใช้ certificate ที่สร้างจาก IAM server certificate store ใน ap-southeast-1",
        "ตั้ง Origin Protocol Policy เป็น Match Viewer เพื่อให้ใช้ certificate ของ ALB"
      ],
      "answerIndex": 1,
      "explanation": "CloudFront เป็น global service ดังนั้น **ACM certificate ของ custom domain ต้องอยู่ที่ us-east-1** ไม่ว่า origin อยู่ Region ใด · การย้าย ALB ไม่จำเป็นเพราะ certificate ของ viewer ไม่ขึ้นกับ Region ของ origin · certificate ที่อยู่ใน Region อื่นจะไม่ถูกแสดงให้เลือก · Origin Protocol Policy ควบคุมการคุยกับ origin ไม่ใช่ certificate ฝั่ง viewer"
    },
    {
      "q": "แพลตฟอร์มวิดีโอสอนออนไลน์มีไฟล์ HLS หลายร้อยไฟล์ต่อบทเรียน ผู้ใช้ที่ชำระเงินแล้วต้องเข้าถึงทั้งหมดได้โดย **ไม่ต้องเปลี่ยน URL ของแต่ละไฟล์** และเนื้อหาอยู่หลัง CloudFront ควรใช้อะไร?",
      "options": [
        "CloudFront signed URL ที่สร้างแยกให้ทุกไฟล์ในบทเรียน",
        "S3 pre-signed URL ที่สร้างด้วย SDK ให้ทุกไฟล์ในบทเรียน",
        "CloudFront signed cookies ที่ sign ด้วย private key ของ trusted key group",
        "Origin custom header ลับที่ CloudFront ส่งไป origin พร้อมทุก request"
      ],
      "answerIndex": 2,
      "explanation": "**Signed Cookies** ให้สิทธิ์หลายไฟล์พร้อมกันโดยไม่ต้องเปลี่ยน URL แต่ละไฟล์ จึงเหมาะกับ HLS หลายร้อย segment · Signed URL ให้สิทธิ์ทีละไฟล์ ต้องสร้าง URL ใหม่ทุกไฟล์ · S3 pre-signed URL ก็ทีละ object และใช้สิทธิ์ IAM ของผู้สร้าง ไม่ใช่กลไกของ CloudFront · custom header ลับพิสูจน์ว่า request มาจาก CloudFront แต่ไม่แยกว่าผู้ชมคนไหนจ่ายเงินแล้ว"
    },
    {
      "q": "ทีมกำลังจัดการ key สำหรับ CloudFront signed URL และไม่ต้องการให้ต้องใช้ root account ในการสร้างหรือหมุน key ตามแนวปฏิบัติที่ AWS แนะนำ ควรเลือกวิธีใด?",
      "options": [
        "ใช้ CloudFront key pair ที่สร้างจาก root account แล้วเก็บ private key ไว้",
        "ใช้ IAM access key ของนักพัฒนาเป็นตัว sign URL ที่ CloudFront ตรวจสอบ",
        "ใช้ IAM role ของ backend ที่ assume ผ่าน STS เป็นตัว sign URL",
        "สร้าง public key แล้วจัดกลุ่มเป็น trusted key group ที่ผูกกับ cache behavior"
      ],
      "answerIndex": 3,
      "explanation": "**Trusted Key Group** เป็นวิธีที่แนะนำ ใช้ public key ที่อัปโหลดไว้ และสร้าง/หมุน key ได้โดยไม่ต้องใช้ root · CloudFront Key Pair เป็น legacy ที่ต้องใช้ root account · IAM access key ใช้ sign request ต่อ AWS API ไม่ใช่ signed URL ของ CloudFront · STS credentials ของ role ไม่ใช่ key ที่ CloudFront ใช้ตรวจ signed URL"
    },
    {
      "q": "แอปมีเนื้อหา premium ที่ต้องแจก URL อายุสั้นให้ผู้ใช้ และมีไฟล์ถูกเก็บบน origin หลายแบบ (S3 และ EC2) ทีมงานสับสนระหว่าง CloudFront signed URL กับ S3 pre-signed URL ข้อใดคือเหตุผลที่ถูกต้องในการเลือก CloudFront signed URL เมื่อเนื้อหาให้บริการผ่าน CloudFront?",
      "options": [
        "ใช้ได้กับทุก origin ผ่าน edge และยังได้ประโยชน์จากการ cache",
        "ใช้สิทธิ์ IAM ของผู้สร้าง URL เข้าถึง S3 โดยตรงโดยข้าม CloudFront",
        "รองรับเฉพาะ origin ที่เป็น S3 และต้องเปิด bucket เป็น public ก่อน",
        "ไม่ต้องมี key ใด ๆ เพราะ CloudFront ตรวจสิทธิ์จาก IAM ของผู้เรียก"
      ],
      "answerIndex": 0,
      "explanation": "**CloudFront Signed URL** ให้สิทธิ์ที่ edge ครอบคลุม **ทุก origin** และ leverage caching โดย sign ด้วย key ของ trusted key group · การใช้สิทธิ์ IAM ของผู้สร้าง URL เข้า S3 โดยตรงคือพฤติกรรมของ **S3 pre-signed URL** ไม่ใช่ของ CloudFront · CloudFront signed URL ไม่จำกัดแค่ S3 และไม่ต้องเปิด bucket เป็น public · ต้องมี private key sign เสมอ ไม่ได้ตรวจจาก IAM ของผู้เรียก"
    },
    {
      "q": "บริษัทสื่อมีสิทธิ์เผยแพร่ซีรีส์เฉพาะในญี่ปุ่นและเกาหลีใต้ และต้องการให้ CloudFront **ปฏิเสธ request จากประเทศอื่นทั้งหมด** โดยไม่แก้โค้ดของ origin ควรตั้งค่าอย่างไร?",
      "options": [
        "ใช้ Route 53 geolocation routing ส่งประเทศอื่นไปหน้า error บน origin",
        "เปิด CloudFront geo restriction แบบ allowlist ระบุ JP และ KR",
        "ใช้ signed cookies ที่ออกให้เฉพาะผู้ใช้ที่ IP อยู่ในญี่ปุ่นและเกาหลีใต้",
        "ตั้ง Security Group ของ origin ให้รับเฉพาะ IP range ของสองประเทศนั้น"
      ],
      "answerIndex": 1,
      "explanation": "**Geo Restriction** ที่ระดับ distribution มี allowlist/blocklist ตามประเทศ โดยไม่ต้องแก้ origin · Route 53 geolocation ควบคุมการตอบ DNS ไม่ได้บล็อกการเข้า CloudFront โดยตรง และต้องมี origin รองรับ · signed cookies ต้องเขียน logic ออกสิทธิ์เพิ่มเอง ซับซ้อนเกินจำเป็น · Security Group ของ origin เห็นแค่ IP ของ CloudFront ไม่ใช่ผู้ใช้จริง"
    },
    {
      "q": "ทีมการตลาดต้องการลดค่าใช้จ่าย CloudFront ของเว็บที่ผู้ใช้ส่วนใหญ่อยู่ในอเมริกาเหนือและยุโรป โดยยอมรับ latency ที่สูงขึ้นสำหรับผู้ใช้ในเอเชียและอเมริกาใต้ได้ ควรปรับตั้งค่าใด?",
      "options": [
        "เลือก PriceClass_All เพื่อให้ทุก edge location ช่วยกระจาย traffic ให้ถูกลง",
        "เปิด Origin Shield ที่ us-east-1 เพื่อลดค่า data transfer ของ CloudFront",
        "เลือก Price Class 100 เพื่อใช้ edge เฉพาะ region ที่ราคาถูกที่สุด",
        "ตั้ง geo restriction แบบ blocklist ที่ block เอเชียและอเมริกาใต้"
      ],
      "answerIndex": 2,
      "explanation": "ค่า CloudFront ต่างกันตาม region ของ edge; **Price Class 100/200** จำกัดการใช้ edge ในกลุ่มที่ถูกกว่า แลกกับ latency ของบางพื้นที่ ตรงกับที่โจทย์ยอมรับ · PriceClass_All ใช้ edge ทุกจุดและแพงที่สุด · Origin Shield เป็นชั้น cache เพิ่มที่คิดค่าบริการเพิ่ม ไม่ใช่ตัวคุมราคา edge · geo blocklist บล็อกผู้ใช้ทิ้ง ซึ่งไม่ใช่เจตนา (ยอมรับแค่ latency สูงขึ้น)"
    },
    {
      "q": "เว็บ static ให้บริการจาก S3 bucket ใน us-east-1 ผ่าน CloudFront ทีมต้องการให้ site ยังใช้งานได้ **เมื่อ S3 ของ Region หลักตอบ 5xx** โดยไม่ต้องเปลี่ยน URL และต้องใช้ฟีเจอร์ failover ของ CloudFront เอง มี bucket สำรองใน eu-west-1 ที่ sync ด้วย Cross-Region Replication แล้ว ควรทำอย่างไร?",
      "options": [
        "สร้าง cache behavior แยกอีกอันที่ชี้ไป bucket eu-west-1 สำหรับ path เดียวกันนี้",
        "ใช้ Global Accelerator ชี้ไป bucket ทั้งสองแล้วให้ health check สลับให้",
        "ตั้ง custom error response ให้เปลี่ยน 5xx เป็นการดึงไฟล์จาก bucket eu-west-1",
        "สร้าง Origin Group โดยให้ bucket us-east-1 เป็น primary และ eu-west-1 เป็น secondary"
      ],
      "answerIndex": 3,
      "explanation": "**Origin Group** ทำ origin failover: เมื่อ primary ตอบ status ที่กำหนด (เช่น 500, 502, 503, 504) CloudFront ไปใช้ secondary อัตโนมัติ โดยรวมกับ S3 CRR ได้ · cache behavior ที่ path เดียวกันซ้ำกันไม่สลับอัตโนมัติ · Global Accelerator รองรับ ALB/NLB/EC2/EIP ไม่ใช่ S3 bucket · custom error response แสดงหน้า error ที่กำหนด ไม่ใช่การสลับไป origin อื่น"
    },
    {
      "q": "หน้า checkout ส่งเลขบัตรเครดิตผ่าน HTTP POST ผ่าน CloudFront ไปยัง ALB และ web server ก่อนถึง payment service ฝ่าย security ต้องการให้ข้อมูลเลขบัตร **ไม่ถูกเห็นเป็น plaintext** โดย ALB, web server และ log ใด ๆ ระหว่างทาง มีเพียง payment service ที่อ่านได้ ควรใช้อะไร?",
      "options": [
        "CloudFront field-level encryption (public key ที่ edge, private key ที่ payment service)",
        "บังคับ Viewer Protocol Policy เป็น HTTPS Only และ origin protocol เป็น HTTPS Only ตลอดเส้นทาง",
        "เปิด SSE-KMS บน S3 และ DynamoDB ที่ payment service ใช้เก็บผลธุรกรรมทั้งหมด",
        "ผูก AWS WAF web ACL ที่ CloudFront เพื่อ block request ที่มีเลขบัตร"
      ],
      "answerIndex": 0,
      "explanation": "**Field-Level Encryption** เข้ารหัสเฉพาะ field ที่กำหนดตั้งแต่ edge ด้วย public key และถอดรหัสได้เฉพาะ component ที่ถือ private key (payment service) แม้ผ่าน ALB/web server/log ก็ยังเป็น ciphertext · HTTPS ป้องกันแค่ระหว่างทางและถูกถอดที่ ALB/web server · SSE-KMS เข้ารหัสข้อมูลที่เก็บ ไม่ใช่ form field ที่ edge · WAF กรอง request แต่ไม่ได้เข้ารหัสข้อมูล"
    },
    {
      "q": "ทีมต้องการ rewrite URL และเพิ่ม security header (เช่น HSTS) ให้ทุก response ของเว็บที่มี traffic หลายล้าน request ต่อวินาที โดยต้องการ **latency ต่ำสุดและต้นทุนต่ำ** และโค้ดไม่ต้องเรียกบริการภายนอก ควรเลือกอะไร?",
      "options": [
        "Lambda@Edge ที่ origin response ด้วย Node.js",
        "CloudFront Functions ที่ viewer request/response ด้วย JavaScript",
        "CloudFront response headers policy ที่ตั้ง HSTS และ rewrite URL",
        "AWS WAF custom rule ที่ใส่ header ให้ทุก response"
      ],
      "answerIndex": 1,
      "explanation": "**CloudFront Functions** รันที่ edge location มี sub-millisecond startup scale ถึงล้าน req/sec เหมาะ header manipulation, URL rewrite/redirect และ viewer request/response เท่านั้น · Lambda@Edge รันที่ regional edge cache scale ต่ำกว่าและแพงกว่า เหมาะงานที่ต้อง network access · response headers policy เพิ่ม security header ได้ แต่ rewrite URL ไม่ได้ · WAF กรอง request ไม่ได้แก้ response header ของเว็บ"
    },
    {
      "q": "ทีมต้องการให้ CloudFront เรียก DynamoDB เพื่อตรวจสอบสิทธิ์ผู้ใช้ก่อนส่งต่อ request ไป origin (ที่ origin request) โดยใช้ Python และต้องมี network access ควรเลือกอะไร?",
      "options": [
        "CloudFront Functions ที่ trigger viewer request",
        "CloudFront Functions ที่ trigger origin request พร้อมเรียก DynamoDB SDK",
        "Lambda@Edge ที่ trigger origin request",
        "Origin request policy ที่ส่ง header ผู้ใช้ไปให้ DynamoDB ตรวจสอบ"
      ],
      "answerIndex": 2,
      "explanation": "**Lambda@Edge** มี network access, ใช้ Node.js/Python ได้ และรองรับทั้ง 4 จุด (viewer/origin request/response) จึงเหมาะกับงานที่ต้องเรียก DynamoDB · CloudFront Functions ไม่มี network/file access และทำงานได้แค่ viewer request/response · origin request policy กำหนดแค่ค่าที่ส่งไป origin ไม่รันโค้ดหรือเรียก DynamoDB"
    },
    {
      "q": "เกมมือถือใช้ UDP สื่อสารกับ game server ใน ALB/NLB หลาย Region ลูกค้าองค์กรต้อง whitelist IP บน firewall และต้องการ failover ไปยัง endpoint ที่ healthy ภายในไม่กี่วินาที **โดยไม่ต้อง cache อะไร** ควรเลือกบริการใด?",
      "options": [
        "Amazon CloudFront พร้อม cache policy แบบ CachingDisabled",
        "Route 53 latency-based routing พร้อม health check",
        "Network Load Balancer ที่เปิด cross-zone load balancing",
        "AWS Global Accelerator ที่ให้ static anycast IP 2 ตัว"
      ],
      "answerIndex": 3,
      "explanation": "**Global Accelerator** ให้ **2 static anycast IP**, รองรับ TCP/UDP, route ผ่าน AWS backbone และ health check พร้อม failover ภายในไม่กี่วินาที ไม่ cache · CloudFront เน้น HTTP/HTTPS content delivery ไม่รองรับ UDP ตามโจทย์ · Route 53 ทำงานระดับ DNS ซึ่งโดน DNS cache หน่วง failover และไม่ให้ static IP · NLB รองรับ UDP แต่ cross-zone ทำงานภายใน Region เดียว ไม่ข้าม Region"
    },
    {
      "q": "ทีมมีเว็บข่าวที่ต้องแสดงภาพและวิดีโอ HLS ให้ผู้ชมทั่วโลกโหลดเร็วและลดภาระ origin แต่ผู้บริหารเข้าใจผิดว่าควรใช้ Global Accelerator แทน CloudFront เพราะ \"วิ่งผ่าน AWS backbone เหมือนกัน\" ข้อใดอธิบายเหตุผลที่ควรเลือก CloudFront ได้ถูกต้อง?",
      "options": [
        "CloudFront cache เนื้อหาที่ edge ลด load ที่ origin ส่วน Global Accelerator ไม่ cache",
        "Global Accelerator ไม่รองรับ HTTP/HTTPS traffic ไปยัง ALB จึงใช้กับเว็บไม่ได้",
        "CloudFront ใช้ AWS backbone ส่วน Global Accelerator ไม่ใช้",
        "Global Accelerator มี DDoS protection ส่วน CloudFront ไม่มี AWS Shield"
      ],
      "answerIndex": 0,
      "explanation": "สำหรับ **cacheable web content** (static, media HLS/DASH) เลือก **CloudFront** เพราะ cache ที่ edge ลด latency และ load ที่ origin · Global Accelerator เป็น network proxy ไม่ cache · Global Accelerator รองรับ TCP/UDP รวมถึง HTTP/HTTPS ไปยัง ALB ใช้ได้ แต่ไม่มีประโยชน์ด้านการ cache · ทั้งคู่ใช้ AWS global network · ทั้งคู่ได้ DDoS protection พื้นฐานจาก AWS Shield Standard"
    },
    {
      "q": "ทีม DevOps ต้องการติดตาม request ที่เข้า CloudFront แบบเกือบ real-time เพื่อวิเคราะห์ประสิทธิภาพและตอบสนองทันที โดยต้องการเลือก sampling rate และเฉพาะ cache behavior ที่สนใจเพื่อคุมต้นทุน ควรใช้อะไร?",
      "options": [
        "CloudFront standard logs ที่ส่งไป S3 bucket ปลายทาง",
        "CloudFront real-time logs ส่งไป Kinesis Data Streams",
        "CloudWatch metrics ของ distribution ที่เปิด additional metrics",
        "S3 server access logs ของ bucket ที่เป็น origin"
      ],
      "answerIndex": 1,
      "explanation": "**Real-Time Logs** ส่ง log ไป **Kinesis Data Streams** แบบเกือบ real-time เลือก sampling rate (1–100%) fields และ cache behavior ได้ (ต้องมี IAM role ให้ CloudFront เขียนลง stream) · standard logs ส่งไป S3 แบบหน่วงเวลา และไม่มีตัวเลือก sampling · CloudWatch metrics เป็นค่ารวม ไม่ใช่ log รายคำขอ · S3 access logs เห็นเฉพาะ request ที่มาถึง S3 (cache hit ที่ edge จะไม่เห็น)"
    },
    {
      "q": "ผู้ดูแลตั้ง S3 bucket เป็น origin ผ่าน **S3 static website endpoint** แล้วต้องการให้ CloudFront ติดต่อกับ origin ผ่าน HTTPS และล็อก bucket ให้เข้าได้ผ่าน CloudFront เท่านั้น แต่ทำไม่ได้ ควรแก้อย่างไร?",
      "options": [
        "คง website endpoint แล้วตั้ง Origin Protocol Policy เป็น HTTPS Only",
        "คง website endpoint แล้วเพิ่ม OAI ให้ bucket policy อนุญาต",
        "เปลี่ยนไปใช้ S3 REST endpoint เป็น origin พร้อม OAC",
        "คง website endpoint แล้วจำกัดการอ่านด้วย Referer header ลับใน bucket policy"
      ],
      "answerIndex": 2,
      "explanation": "S3 **static website endpoint** ไม่รองรับ HTTPS ฝั่ง origin จึงเป็น custom origin ที่คุยด้วย HTTP เท่านั้น ถ้าต้องการ HTTPS และล็อกการเข้าถึง ให้ใช้ **S3 REST endpoint + OAC** · ตั้ง HTTPS Only กับ website endpoint จะเชื่อมต่อไม่ได้ · OAI/OAC ใช้กับ REST endpoint ไม่ใช่ website endpoint · การจำกัดด้วย Referer ลับแม้ล็อกการเข้าถึงได้บางส่วนแต่ยังเป็น HTTP จึงไม่ตอบโจทย์ HTTPS"
    },
    {
      "q": "ทีมตั้ง Minimum TTL = 3600 วินาที ใน cache policy แล้วพบว่าหน้าบางหน้าที่ origin ส่ง `Cache-Control: no-store` ยังถูก cache ที่ edge นานหนึ่งชั่วโมง ทีมต้องการให้ CloudFront **เคารพ no-store ของ origin** สำหรับหน้าเหล่านั้น ควรทำอย่างไร?",
      "options": [
        "ตั้ง Maximum TTL เป็น 0 และคง Minimum TTL เดิมไว้ที่ 3600",
        "ตั้ง Default TTL เป็น 0 และคง Minimum TTL เดิมไว้ที่ 3600",
        "สร้าง invalidation `/*` ทุกชั่วโมงเพื่อล้างหน้าที่ถูก cache",
        "ตั้ง Minimum TTL เป็น 0 ใน cache policy ของ behavior นั้น"
      ],
      "answerIndex": 3,
      "explanation": "ถ้า **Min TTL > 0** CloudFront จะ cache อย่างน้อยเท่า Min TTL **แม้ origin ส่ง no-cache/no-store/private** ดังนั้นต้องตั้ง Min TTL = 0 จึงจะเคารพ header ของ origin · Max TTL = 0 ขัดกับ Min และไม่ใช่วิธีที่ทำให้เคารพ origin (Min ยังบังคับอยู่) · Default TTL ใช้เฉพาะเมื่อ origin ไม่ส่ง header · invalidation เป็นการแก้ปลายเหตุและเสียค่าใช้จ่ายเมื่อเกินโควต้าฟรี"
    }
  ],
  "examQuestions": [
    {
      "q": "บริษัทแฟชั่นออนไลน์เก็บรูปสินค้าใน bucket `fashion-img` ซึ่งเข้ารหัสด้วย SSE-KMS ด้วย customer managed key และให้บริการผ่าน CloudFront ปัจจุบันทีม security พบว่าผู้ใช้บางคนเรียก URL ของ S3 ตรงได้ จึงต้องการ **ล็อก bucket ให้ถูกอ่านผ่าน CloudFront เท่านั้น** ตามแนวปฏิบัติที่ AWS แนะนำในปัจจุบัน และไม่ต้องการเปลี่ยนการเข้ารหัสของ bucket ควรใช้อะไร?",
      "options": [
        "Origin Access Identity (OAI) แล้วตั้ง bucket policy อนุญาต canonical user ของ OAI พร้อมให้สิทธิ์ใช้ KMS key ในนาม OAI",
        "Origin Access Control (OAC) แล้วตั้ง bucket policy อนุญาต `cloudfront.amazonaws.com` ตาม `AWS:SourceArn` ของ distribution",
        "คง bucket เป็น public แล้วให้ CloudFront ส่ง custom header ลับไป origin และให้ bucket policy ตรวจ header นั้นก่อนอนุญาต",
        "สร้าง S3 pre-signed URL ให้ทุก request ที่ผ่านมาจาก CloudFront แล้วปิด public access ของ bucket ทั้งหมด"
      ],
      "answerIndex": 1,
      "explanation": "**OAC** เป็นวิธีที่ AWS แนะนำและทดแทน OAI โดย **รองรับ SSE-KMS** ใช้ bucket policy อนุญาต service principal ของ CloudFront ตาม `AWS:SourceArn` ของ distribution (และให้สิทธิ์ key policy แก่ CloudFront) · OAI เป็น legacy และไม่รองรับ SSE-KMS จึงอ่านไม่ได้ต่อให้ให้สิทธิ์ key · bucket public ที่ตรวจ header ลับยังเปิดช่องให้คนที่รู้ค่า header เข้าตรงได้ และขัดกับการล็อกเข้าถึง · pre-signed URL ของ S3 ไม่ใช่กลไกให้ CloudFront อ่าน origin และเพิ่มภาระสร้าง URL ทุก request"
    },
    {
      "q": "บริษัทธนาคารเปิดเว็บ internet banking บน ALB ที่อยู่ใน private subnet ของ VPC ซึ่งกำลังเตรียมใช้ CloudFront นำหน้าเพื่อกระจาย traffic และลดภาระ origin ทีม security ไม่อนุญาตให้ ALB มี public IP และไม่ต้องการดูแลการ sync รายการ IP range ของ CloudFront ใน Security Group ให้ทันสมัยตลอดเวลา แต่ต้องการให้ CloudFront เป็นทางเข้า **เพียงทางเดียว** ควรออกแบบอย่างไร?",
      "options": [
        "เปลี่ยน ALB เป็นแบบ internet-facing และตั้ง Security Group ให้รับเฉพาะ managed prefix list ของ CloudFront origin-facing",
        "สร้าง AWS Global Accelerator ชี้ไปที่ ALB แล้วตั้งให้ CloudFront ใช้ static anycast IP ของ accelerator เป็น origin",
        "ใช้ CloudFront VPC Origin ชี้ไปที่ ALB ใน private subnet โดยให้ Security Group ของ ALB อนุญาตการเชื่อมต่อจาก CloudFront",
        "สร้าง Site-to-Site VPN จาก CloudFront edge location เข้า VPC แล้วอ้างอิง private IP ของ ALB เป็น origin"
      ],
      "answerIndex": 2,
      "explanation": "**VPC Origin** ให้ CloudFront ส่ง traffic ไป ALB/NLB/EC2 ใน private subnet ได้โดยตรง จึงไม่ต้องเปิด origin เป็น public และ CloudFront เป็นจุดเข้าเดียว · ALB internet-facing + prefix list จำกัดการเข้าถึงได้ แต่ ALB ต้องมี public IP ซึ่งขัดกับเงื่อนไข · Global Accelerator ไม่ใช่ทางเข้าแบบ private ของ CloudFront origin และต้องเปิด ALB ให้เข้าถึงได้ผ่าน endpoint อื่นเพิ่มเติม · CloudFront edge ไม่ได้อยู่ใน VPC ของลูกค้าและไม่มี VPN ฝั่ง edge ให้ตั้ง จึงใช้ private IP ตรง ๆ ไม่ได้"
    },
    {
      "q": "เว็บข่าวใช้ CloudFront นำหน้า origin ที่ตอบเนื้อหาคนละภาษาตามค่า header `Accept-Language` (th, en, ja) แต่หลังเปิดใช้ CloudFront ผู้ใช้ทุกภาษากลับได้หน้าภาษาเดียวกันตามผู้เข้าชมรายแรกที่ถูก cache ไว้ ปัจจุบันใช้ managed policy `CachingOptimized` ทีมต้องการแก้ปัญหานี้โดยยัง **รักษา cache hit ratio ให้สูงที่สุดเท่าที่เป็นไปได้** ควรทำอย่างไร?",
      "options": [
        "เปลี่ยนเป็น managed policy `CachingDisabled` เพื่อให้ทุก request ไปถึง origin และได้ภาษาตรงกับผู้ใช้เสมอ",
        "สร้าง cache policy ที่ใส่ viewer headers ทั้งหมดเข้า cache key เพื่อให้ cache แยกตามผู้ใช้อย่างครบถ้วน",
        "ส่ง `Accept-Language` ไป origin ผ่าน origin request policy โดยคง cache key เดิมไว้ไม่เปลี่ยน",
        "สร้าง cache policy ที่ใส่เฉพาะ header `Accept-Language` และ normalize ค่าให้เหลือไม่กี่ภาษาเข้า cache key"
      ],
      "answerIndex": 3,
      "explanation": "เนื้อหาต่างกันตามภาษา จึงต้องใส่ **เฉพาะ header ที่ทำให้ response ต่างกัน** เข้า **cache key** ผ่าน cache policy เพื่อแยก cache ตามภาษาโดยยังมี hit ratio ดี (ควร normalize ค่า header ดิบที่หลากหลายให้เหลือไม่กี่ค่า เช่น ด้วย CloudFront Function เพื่อไม่ให้ cache แตกเป็นจำนวนมาก) · CachingDisabled ทำให้ hit ratio เป็นศูนย์ · ใส่ headers ทั้งหมดทำให้ cache แตกเป็นจำนวนมาก hit ratio ตก · origin request policy ส่งค่าไป origin แต่ไม่เข้า cache key จึงยังคง cache ตัวเดียวและปัญหาเดิมไม่หาย"
    },
    {
      "q": "แอปของบริษัทสื่อต้องการให้ origin ได้รับค่า `User-Agent` และ `CloudFront-Viewer-Country` เพื่อบันทึก analytics โดยเนื้อหาที่ตอบกลับเหมือนกันสำหรับทุกผู้ใช้ ปัจจุบัน cache hit ratio ดีมากและทีมไม่ต้องการให้ตัวเลขนี้ลดลง ต้องการส่งค่าทั้งสองไป origin ใน request ที่เป็น cache miss ควรตั้งค่าอย่างไร?",
      "options": [
        "สร้าง origin request policy ที่ส่ง header ทั้งสองไป origin และคง cache key เดิมไว้",
        "เพิ่ม header ทั้งสองเข้า cache key ใน cache policy เพื่อให้ CloudFront ส่งต่อค่าไปยัง origin ได้",
        "ใช้ Lambda@Edge ที่ viewer response เพื่อใส่ header ทั้งสองลงใน response กลับไปยังผู้ใช้ให้ origin เห็น",
        "ตั้ง origin custom headers ในค่า origin config เป็น `User-Agent` และ `CloudFront-Viewer-Country` เพื่อให้ origin ได้ค่าของผู้ใช้แต่ละราย"
      ],
      "answerIndex": 0,
      "explanation": "**Origin Request Policy** ระบุ headers/cookies/query strings (รวม CloudFront headers เช่น `CloudFront-Viewer-Country`) ที่ส่งไป origin **โดยไม่เข้า cache key** จึงไม่ทำให้ cache แตก · ใส่ใน cache key จะส่งค่าไป origin ได้ แต่ทำให้ cache แยกเป็นหลายเวอร์ชันและ hit ratio ลดลง · Lambda@Edge ที่ viewer response ทำงานหลัง origin ตอบแล้ว ไม่ได้ส่งค่าไป origin · origin custom headers เป็นค่าคงที่ที่ตั้งไว้ ไม่ใช่ค่าจริงของผู้ใช้แต่ละราย"
    },
    {
      "q": "บริษัทขายตั๋วคอนเสิร์ตให้บริการ `app.js` ผ่าน CloudFront โดย cache policy ตั้ง Default TTL 1 วัน ทีมเพิ่ง deploy เวอร์ชันใหม่ที่แก้บั๊กชำระเงินและต้องการให้ผู้ใช้ได้รับไฟล์ใหม่ **ทันที** โดยไม่รอ TTL หมด และไม่ต้องแก้ cache policy หรือเปลี่ยนชื่อไฟล์ใน HTML ที่ deploy ไปแล้ว ควรทำอย่างไร?",
      "options": [
        "ลด Maximum TTL ของ cache policy เป็น 0 แล้ว deploy ใหม่ เพื่อให้ edge ทุกแห่งทิ้งสำเนาเก่าที่ cache ไว้",
        "สร้าง CloudFront invalidation สำหรับ path `/app.js`",
        "เพิ่ม origin ตัวที่สองใน Origin Group ที่มีไฟล์ใหม่ เพื่อให้ CloudFront failover ไปดึงไฟล์เวอร์ชันล่าสุดทันที",
        "เปลี่ยน Price Class เป็น `PriceClass_All` เพื่อให้ edge location ทุกแห่งรีเฟรชไฟล์จาก origin ใหม่"
      ],
      "answerIndex": 1,
      "explanation": "**Invalidation** ลบ object ออกจาก edge ทันที ครั้งถัดไป CloudFront ดึงจาก origin ใหม่ ระบุได้ทั้งเฉพาะ path และ `/*` (อีกทางคือใช้ versioned file name ซึ่งเงื่อนไขนี้ไม่อนุญาตให้เปลี่ยนชื่อไฟล์) · การลด Max TTL มีผลกับ object ที่ cache ใหม่ ไม่ล้างสำเนาที่อยู่ใน cache แล้ว · Origin Group ทำ failover เมื่อ origin ตอบ error ไม่ได้บังคับรีเฟรชไฟล์ที่ cache ไว้ · Price Class กำหนดว่าใช้ edge กลุ่มใดเพื่อเรื่องค่าใช้จ่าย ไม่เกี่ยวกับการล้าง cache"
    },
    {
      "q": "origin ของเว็บบริษัทหนึ่งตอบ `Cache-Control: max-age=60` กลับมากับ response ของ `/promo.json` ขณะที่ distribution ใช้ cache policy ที่ Minimum TTL = 300 วินาที, Default TTL = 86400 วินาที และ Maximum TTL = 31536000 วินาที ทีมต้องการทราบว่า CloudFront จะเก็บ object นี้ไว้ที่ edge นานเท่าใด เพื่อวางแผนการอัปเดตโปรโมชัน ผลเป็นอย่างไร?",
      "options": [
        "60 วินาที เพราะ CloudFront ทำตามค่า `max-age` ที่ origin ส่งมาเสมอโดยไม่คำนึงถึง Minimum TTL",
        "86400 วินาที เพราะเมื่อ `max-age` ต่ำกว่า Minimum TTL CloudFront จะกลับไปใช้ Default TTL แทน",
        "300 วินาที เพราะค่าจาก origin ที่ต่ำกว่า Minimum TTL ถูกปรับขึ้นเป็น Minimum TTL",
        "31536000 วินาที เพราะเมื่อ `max-age` ต่ำกว่า Minimum TTL CloudFront จะเลือกใช้ Maximum TTL แทน"
      ],
      "answerIndex": 2,
      "explanation": "ค่า `max-age` จาก origin ถูก **บีบให้อยู่ระหว่าง Minimum และ Maximum TTL** ถ้าน้อยกว่า Min จะใช้ Min จึงได้ **300 วินาที** · การทำตาม max-age ตรง ๆ เกิดเฉพาะเมื่ออยู่ในช่วง Min-Max · Default TTL ใช้เฉพาะเมื่อ origin ไม่ส่ง Cache-Control/Expires เลย และ Maximum TTL เป็นเพดานบนเท่านั้น · ค่าที่ต่ำกว่า Min ไม่ได้ทำให้ไม่ cache แต่ถูกปรับขึ้นเป็น Min"
    },
    {
      "q": "แพลตฟอร์มอีคอมเมิร์ซมีรูปสินค้าอยู่ใน S3 ที่ path `/images/*` และ API สั่งซื้ออยู่หลัง ALB ที่ path `/api/*` ทีมต้องการให้ผู้ใช้เข้าถึงทุกอย่างผ่านโดเมนเดียว โดยรูปภาพ cache นานหลายวัน แต่ API ต้องไม่ถูก cache และใช้ origin คนละตัว ภายใต้ **distribution เดียว** เพื่อลดจำนวน certificate และการจัดการ ควรตั้งค่าอย่างไร?",
      "options": [
        "สร้าง distribution สองตัวแยก origin แล้วให้ผู้ใช้เรียกผ่านสอง subdomain ต่างกัน เช่น `img.` และ `api.` ของโดเมนเดียวกัน",
        "สร้าง Origin Group ที่ตั้ง S3 เป็น primary และ ALB เป็น secondary โดยแยกตาม path ที่ต่างกัน",
        "ใช้ CloudFront Function ที่ viewer request เลือก origin ตาม path ภายใต้ behavior เดียวที่ใช้ cache policy ชุดเดียว",
        "สร้าง cache behavior ตาม path pattern แต่ละแบบ แล้วผูก origin และ cache policy ของตัวเอง"
      ],
      "answerIndex": 3,
      "explanation": "**Cache Behaviors** ตั้ง origin, cache policy, signed URL ฯลฯ ต่างกันตาม **path pattern** ภายใน distribution เดียว โดย default `*` ประมวลผลเป็นอันสุดท้ายและมีได้อันเดียว · สอง distribution ขัดกับเงื่อนไข distribution เดียวและโดเมนเดียว · Origin Group เป็นกลไก failover เมื่อ primary ล้มเหลว ไม่ใช่การแยก path ตามประเภท · CloudFront Function เลือก origin ได้ที่ viewer request แต่ cache policy มีได้ชุดเดียวต่อ behavior จึงตั้งให้รูป cache นานและ API ไม่ cache แยกกันไม่ได้ และต้องเขียนโค้ดเพิ่มโดยไม่จำเป็น"
    },
    {
      "q": "บริษัทค้าปลีกมี ALB อยู่ใน ap-southeast-1 และต้องการใช้โดเมน `www.example.com` ผ่าน HTTPS บน CloudFront ทีมขอ certificate จาก AWS Certificate Manager ใน ap-southeast-1 ให้โดเมนนี้แล้ว (สถานะ Issued) แต่เมื่อตั้งค่า alternate domain name ใน CloudFront console ไม่พบ certificate นี้ให้เลือก ทีมไม่ต้องการย้าย ALB ควรทำอย่างไร?",
      "options": [
        "ขอหรือ import certificate ใหม่ใน ACM ที่ Region us-east-1 แล้วเลือกใน CloudFront",
        "ย้าย ALB ไปอยู่ us-east-1 เพื่อให้ certificate เดิมใน ap-southeast-1 ปรากฏเป็นตัวเลือกใน CloudFront",
        "ส่งออก certificate จาก ACM ใน ap-southeast-1 ไปอัปโหลดที่ IAM certificate store ด้วย path ทั่วไป แล้วเลือกใช้กับ CloudFront",
        "ตั้ง Origin Protocol Policy เป็น Match Viewer เพื่อให้ CloudFront ใช้ certificate ของ ALB กับผู้ชมแทน"
      ],
      "answerIndex": 0,
      "explanation": "CloudFront เป็น global service ดังนั้น **ACM certificate ของ custom domain ต้องอยู่ที่ us-east-1** ไม่ว่า origin จะอยู่ Region ใด ต้องขอ/import certificate ใหม่ที่นั่น · การย้าย ALB ไม่จำเป็นและขัดกับเงื่อนไขของทีม · ACM public certificate ส่งออกไม่ได้ · IAM certificate store ไม่ใช่ทางที่ AWS แนะนำ ต้องใช้ path `/cloudfront/` และใช้ได้เฉพาะ certificate จาก CA ภายนอก · Origin Protocol Policy ควบคุมการเชื่อมต่อไป origin ไม่ใช่ certificate ที่แสดงต่อผู้ชม"
    },
    {
      "q": "แพลตฟอร์มคอร์สออนไลน์เก็บวิดีโอสตรีมแบบ HLS ซึ่งแต่ละบทเรียนประกอบด้วยไฟล์ `.m3u8` และ segment `.ts` หลายร้อยไฟล์ที่อยู่ใต้ path เดียวกันบน CloudFront ผู้ใช้ที่ชำระเงินแล้วต้องเข้าถึงทุกไฟล์ของบทเรียนได้ **โดยไม่ต้องเปลี่ยน URL ที่ player เรียกในแต่ละไฟล์** ควรใช้อะไร?",
      "options": [
        "CloudFront signed URL ที่สร้างแยกให้ทุกไฟล์ใน playlist โดยให้ backend ส่ง URL ทีละไฟล์ให้ player",
        "CloudFront signed cookies ที่ sign ด้วย private key ของ trusted key group",
        "S3 pre-signed URL ที่สร้างด้วย SDK ให้ทุกไฟล์ในบทเรียน แล้วฝัง URL ทั้งหมดลงใน playlist",
        "Geo restriction แบบ allowlist ตามประเทศของผู้เรียนที่ชำระเงิน เพื่อให้เข้าถึงได้เฉพาะผู้ที่ซื้อคอร์ส"
      ],
      "answerIndex": 1,
      "explanation": "**Signed Cookies** ให้สิทธิ์เข้าถึงหลายไฟล์พร้อมกันโดยไม่ต้องเปลี่ยน URL ของแต่ละไฟล์ จึงเหมาะกับ HLS ที่มีหลายร้อย segment · Signed URL ต้องแนบ signature (query string) ในทุก URL ที่ player เรียก ซึ่งขัดกับเงื่อนไขไม่เปลี่ยน URL · S3 pre-signed URL ก็เป็นราย object และไม่ผ่านการให้สิทธิ์ที่ edge ของ CloudFront · Geo restriction ควบคุมตามประเทศ ไม่ได้แยกผู้ที่ชำระเงินกับไม่ชำระเงิน"
    },
    {
      "q": "ทีมความปลอดภัยของบริษัทสตรีมมิงต้องการจัดการ key สำหรับ CloudFront signed URL ตามแนวปฏิบัติที่ AWS แนะนำ โดยเงื่อนไขคือ **ผู้ดูแลที่เป็น IAM user ต้องสร้างและหมุน key ได้เอง** ไม่ต้องขอใช้ root user ของ account ทุกครั้ง และให้ผูก key กับ behavior ที่ต้องการเท่านั้น ควรเลือกวิธีใด?",
      "options": [
        "ใช้ CloudFront key pair ที่สร้างจาก root user ของ account แล้วเก็บ private key ไว้ใน Secrets Manager",
        "ใช้ IAM access key ของนักพัฒนาเป็นตัว sign URL แล้วให้ CloudFront ตรวจสอบกับ IAM ตอนผู้ใช้เปิด URL",
        "อัปโหลด public key แล้วจัดกลุ่มเป็น trusted key group ที่ผูกกับ cache behavior",
        "ใช้ KMS asymmetric key ของ account เป็นตัว sign แล้วผูก key กับ OAC ของ distribution"
      ],
      "answerIndex": 2,
      "explanation": "**Trusted Key Group** เป็นวิธีที่แนะนำ ใช้ public key ที่อัปโหลดไว้ และ IAM user ที่มีสิทธิ์สร้าง/หมุน key ได้โดยไม่ต้องใช้ root · CloudFront key pair เป็นแบบ legacy ที่ต้องสร้างด้วย root account (เก็บ private key ใน Secrets Manager ไม่เปลี่ยนข้อเท็จจริงนี้) · IAM access key ใช้ sign request ของ AWS API ไม่ใช่ signed URL ของ CloudFront · KMS key ไม่ใช่กลไก sign ของ CloudFront signed URL และ OAC ใช้ควบคุมการเข้าถึง S3 origin ไม่ใช่การตรวจ signed URL"
    },
    {
      "q": "แอปสตรีมมิงมีเนื้อหา premium อยู่ใน origin หลายแบบ ทั้ง S3 และ EC2 ที่ให้บริการผ่าน CloudFront ทีมต้องการแจก URL อายุสั้นให้ผู้ใช้ แต่สับสนระหว่าง CloudFront signed URL กับ S3 pre-signed URL ข้อใดคือเหตุผลที่ถูกต้องที่ควรเลือก CloudFront signed URL เมื่อเนื้อหาถูกให้บริการผ่าน CloudFront?",
      "options": [
        "ใช้สิทธิ์ IAM ของผู้สร้าง URL เข้าถึง S3 โดยตรงและข้ามการ cache ที่ edge ของ CloudFront",
        "รองรับเฉพาะ origin ที่เป็น S3 และต้องเปิด bucket เป็น public ก่อน CloudFront จึงตรวจ URL ได้",
        "จำกัดให้ URL มีอายุได้ไม่เกิน 1 ชั่วโมงเท่านั้น จึงเหมาะกว่า S3 pre-signed URL สำหรับเนื้อหาอายุสั้น",
        "ตรวจสิทธิ์ที่ edge ได้กับทุกประเภท origin และยังใช้ประโยชน์จาก cache ของ CloudFront ได้"
      ],
      "answerIndex": 3,
      "explanation": "**CloudFront Signed URL** ตรวจสิทธิ์ที่ edge ครอบคลุม **ทุก origin** และยังใช้ประโยชน์จาก cache โดย sign ด้วย key ใน trusted key group · พฤติกรรมใช้สิทธิ์ IAM ของผู้สร้างเข้าถึง S3 โดยตรงเป็นของ **S3 pre-signed URL** · CloudFront signed URL ไม่จำกัดเฉพาะ S3 และไม่ต้องเปิด bucket เป็น public (ใช้ร่วมกับ OAC ได้) · CloudFront signed URL ไม่มีเพดานอายุ 1 ชั่วโมง กำหนดเวลาหมดอายุเองได้ใน policy"
    },
    {
      "q": "บริษัทสื่อได้สิทธิ์เผยแพร่ซีรีส์เฉพาะในญี่ปุ่นและเกาหลีใต้ ปัจจุบันให้บริการผ่าน CloudFront โดย origin เป็น S3 ทีมกฎหมายต้องการให้ผู้ใช้จากประเทศอื่นถูกปฏิเสธที่ edge ทันที และ **ไม่ต้องแก้โค้ดหรือการตั้งค่าของ origin** ควรตั้งค่าอย่างไร?",
      "options": [
        "เปิด CloudFront geo restriction แบบ allowlist ระบุประเทศ JP และ KR",
        "ใช้ Route 53 geolocation routing ส่งประเทศอื่นไปยังหน้า error ที่เก็บบน bucket อีกใบ",
        "ออก signed cookies ให้เฉพาะผู้ใช้ที่ IP อยู่ในญี่ปุ่นและเกาหลีใต้ โดยให้ backend ตรวจ IP ก่อนออก cookie",
        "ตั้ง bucket policy ที่มี condition `aws:SourceIp` อนุญาตเฉพาะช่วง IP ของสองประเทศนั้น"
      ],
      "answerIndex": 0,
      "explanation": "**Geo Restriction** ที่ระดับ distribution มี allowlist/blocklist ตามประเทศ ทำงานที่ edge โดยไม่ต้องแก้ origin · Route 53 geolocation ควบคุมการตอบ DNS ไม่ได้บล็อกการเข้า CloudFront ที่ถูกเรียกด้วย DNS name เดิม · signed cookies ต้องเขียนโค้ด backend เพิ่มเกินจำเป็นและยังไม่ใช่การบล็อกที่ edge · bucket policy จำกัด IP ที่เข้าถึง S3 ซึ่งเป็น IP ของ CloudFront ไม่ใช่ IP ของผู้ใช้ปลายทาง"
    },
    {
      "q": "ทีมการตลาดของเว็บท่องเที่ยวสังเกตว่าผู้ใช้เกือบทั้งหมดอยู่ในอเมริกาเหนือและยุโรป ส่วนผู้ใช้จากเอเชียและอเมริกาใต้มีเพียงไม่กี่เปอร์เซ็นต์ ซึ่งยอมรับ latency ที่สูงขึ้นได้ ฝ่ายการเงินต้องการลดค่า CloudFront ลงโดยไม่ลดฟีเจอร์ของ distribution และไม่บล็อกผู้ใช้ในภูมิภาคอื่น ควรปรับตั้งค่าใด?",
      "options": [
        "เลือก `PriceClass_All` เพื่อให้ทุก edge location รองรับ traffic และได้ราคาต่อหน่วยที่ถูกลง",
        "เปลี่ยน Price Class ของ distribution เป็น Price Class 100",
        "เปิด Origin Shield ในทุก Region เพื่อลดค่าใช้จ่ายต่อหน่วยของ edge location",
        "เปิด geo restriction แบบ blocklist ระบุภูมิภาคเอเชียและอเมริกาใต้เพื่อตัด traffic ที่แพงออก"
      ],
      "answerIndex": 1,
      "explanation": "ค่า CloudFront ต่างกันตาม region ของ edge; **Price Class 100/200** จำกัดการใช้ edge เฉพาะกลุ่มที่ถูกกว่า แลกกับ latency ของบางพื้นที่ ตรงกับที่ยอมรับได้ โดยผู้ใช้ภูมิภาคอื่นยังเข้าถึงได้ผ่าน edge ที่ใกล้ที่สุดในกลุ่มที่เลือก · `PriceClass_All` ใช้ edge ทุกจุดและแพงที่สุด · Origin Shield มีค่าใช้จ่ายเพิ่มและไม่ได้ลดราคาต่อหน่วยของ edge · geo blocklist บล็อกผู้ใช้ ซึ่งขัดกับเงื่อนไขไม่บล็อกผู้ใช้ภูมิภาคอื่น"
    },
    {
      "q": "เว็บไซต์ข่าวให้บริการเนื้อหา static จาก bucket หลักใน us-east-1 ผ่าน CloudFront และมี bucket สำรองใน eu-west-1 ที่ sync ด้วย Cross-Region Replication อยู่แล้ว ทีมต้องการให้ผู้ใช้ยังเปิดเว็บได้เมื่อ S3 ใน us-east-1 ตอบ 5xx ในช่วงที่ cache miss **โดยไม่เปลี่ยน URL และให้ CloudFront สลับไปใช้ bucket สำรองเองโดยอัตโนมัติ** ควรตั้งค่าอย่างไร?",
      "options": [
        "เพิ่ม cache behavior อีกอันที่ path เดียวกันชี้ไป bucket eu-west-1 เพื่อให้ CloudFront ลองอันที่สองเมื่ออันแรกล้ม",
        "สร้าง AWS Global Accelerator ชี้ไปที่ bucket ทั้งสองใบ แล้วให้ health check สลับ endpoint ที่ใช้งานได้ให้",
        "สร้าง origin group โดยตั้ง bucket us-east-1 เป็น primary และ bucket eu-west-1 เป็น secondary ตาม status code ที่กำหนด",
        "ตั้ง Default TTL เป็น 1 ปีเพื่อให้ edge เก็บไฟล์ไว้ก่อนที่ origin หลักจะล่ม แล้วไม่ต้องไปที่ origin อีก"
      ],
      "answerIndex": 2,
      "explanation": "**Origin Group** ทำ origin failover: เมื่อ primary ตอบ status ที่กำหนด (เช่น 500, 502, 503, 504) CloudFront จะใช้ secondary อัตโนมัติ และใช้ร่วมกับ S3 CRR ได้ · cache behavior ซ้ำที่ path เดียวกันไม่มีกลไก failover (CloudFront ใช้ behavior ที่ตรงอันแรกเท่านั้น) · Global Accelerator ไม่ใช้ S3 bucket เป็น endpoint โดยตรง · TTL ยาวช่วยเฉพาะ object ที่ cache ไว้แล้วและทำให้เนื้อหาใหม่ไม่อัปเดต ไม่ใช่การ failover"
    },
    {
      "q": "หน้า checkout ของร้านค้าออนไลน์ส่งเลขบัตรเครดิตผ่าน HTTP POST ไปยัง CloudFront แล้วต่อไปยัง ALB, web server และ log ก่อนถึง payment service ซึ่งทุกช่วงใช้ HTTPS อยู่แล้ว ฝ่าย security ต้องการให้ **เลขบัตรไม่ปรากฏเป็น plaintext ใน ALB, web server หรือ log ใด ๆ** มีเพียง payment service เท่านั้นที่ถอดรหัสได้ ควรใช้อะไร?",
      "options": [
        "ตั้ง Viewer Protocol Policy เป็น HTTPS Only และ Origin Protocol Policy เป็น HTTPS Only เพื่อให้ข้อมูลเข้ารหัสตลอดทาง",
        "เปิด SSE-KMS ที่ S3 และ DynamoDB ที่ payment service ใช้เก็บผลธุรกรรม เพื่อให้เลขบัตรถูกเข้ารหัสเมื่อถูกเก็บ",
        "ผูก AWS WAF web ACL กับ distribution เพื่อบล็อก request ที่ body มีรูปแบบเลขบัตรที่ไม่ได้เข้ารหัส",
        "CloudFront field-level encryption โดยใช้ public key ที่ edge และเก็บ private key ไว้ที่ payment service"
      ],
      "answerIndex": 3,
      "explanation": "**Field-Level Encryption** เข้ารหัสเฉพาะ field ที่กำหนดตั้งแต่ edge ด้วย public key และถอดรหัสได้เฉพาะ component ที่ถือ private key (payment service) แม้ผ่าน ALB/web server/log ก็ยังเป็น ciphertext · HTTPS ป้องกัน in-transit แต่ถูกถอดรหัสที่ ALB/web server จึงยังเห็น plaintext · SSE-KMS เข้ารหัสข้อมูลที่จัดเก็บ ไม่ได้ปกป้อง field ระหว่างผ่าน stack · WAF ตรวจ/บล็อก request ไม่ได้เข้ารหัส field ให้"
    },
    {
      "q": "เว็บไซต์ที่มี traffic หลายล้าน request ต่อวินาทีต้องการให้ทุก response ที่ผ่าน CloudFront มี security header `Strict-Transport-Security` และต้อง rewrite URL เดิมบางรูปแบบให้เป็นรูปแบบใหม่ก่อนถึง cache โดยโค้ดไม่ต้องเรียก API ภายนอก ทีมต้องการ **latency ต่ำที่สุดและต้นทุนต่ำที่สุด** ควรเลือกอะไร?",
      "options": [
        "CloudFront Functions ที่ trigger viewer request และ viewer response ด้วย JavaScript",
        "Lambda@Edge ที่ trigger viewer request และ viewer response ด้วย Node.js ที่ Regional Edge Cache",
        "Lambda ธรรมดาที่อยู่หลัง API Gateway แล้วให้ CloudFront เรียกก่อนส่งต่อทุก request ไปยัง origin",
        "AWS WAF custom rule ที่เพิ่ม header และ rewrite URL ให้ทุก request ก่อนถึง cache ของ CloudFront"
      ],
      "answerIndex": 0,
      "explanation": "**CloudFront Functions** รันที่ edge location มี sub-millisecond startup scale ถึงระดับล้าน req/sec ต้นทุนต่ำ เหมาะกับ header manipulation และ URL rewrite/redirect ที่ viewer request/response · Lambda@Edge ทำได้แต่ช้ากว่า แพงกว่า และ scale ต่ำกว่าสำหรับงานเบา · Lambda หลัง API Gateway เพิ่ม hop และต้นทุนต่อ request มาก · WAF ตรวจ/บล็อก request ไม่ใช่เครื่องมือ rewrite URL หรือเพิ่ม response header"
    },
    {
      "q": "ระบบ SaaS ของบริษัทหนึ่งต้องตรวจสิทธิ์ผู้ใช้ก่อนที่ CloudFront ส่ง request ต่อไปยัง origin โดยโค้ดต้องเรียก DynamoDB เพื่ออ่านรายการ tenant ที่ผู้ใช้เข้าถึงได้ และทีมนักพัฒนาถนัด Python มากกว่า JavaScript และต้องการให้ตรรกะทำงานเฉพาะตอน cache miss เท่านั้น ควรเลือกอะไร?",
      "options": [
        "CloudFront Functions ที่ trigger viewer request แล้วเรียก DynamoDB ผ่าน SDK ใน function",
        "Lambda@Edge ที่ trigger origin request",
        "CloudFront Functions ที่ viewer request แล้วเรียก DynamoDB ผ่าน KeyValueStore",
        "Origin request policy ที่ส่ง header ผู้ใช้ไปให้ DynamoDB ตรวจสอบสิทธิ์ก่อนส่งต่อไป origin"
      ],
      "answerIndex": 1,
      "explanation": "**Lambda@Edge** มี network access, ใช้ Node.js หรือ Python ได้ และรองรับทั้ง 4 จุด (viewer request/response, origin request/response) จึงเหมาะกับงานที่ต้องเรียก DynamoDB · CloudFront Functions ไม่มี network access และรองรับเฉพาะ viewer request/response ดังนั้นเรียก DynamoDB ไม่ได้ · KeyValueStore ของ CloudFront Functions เป็นที่เก็บ key-value ขนาดเล็กใน CloudFront เอง ไม่ใช่การอ่าน DynamoDB และ function ทำงานที่ viewer ทุก request (ไม่ใช่เฉพาะ cache miss) ใช้ JavaScript เท่านั้น · origin request policy กำหนดแค่ค่าที่ส่งไป origin ไม่ใช่ตรรกะตรวจสิทธิ์"
    },
    {
      "q": "สตูดิโอเกมมือถือใช้ UDP สื่อสารกับ game server ที่อยู่หลัง NLB ใน 3 Region ลูกค้าองค์กรบางรายต้อง whitelist IP ของบริการบน firewall ของตัวเอง และทีมต้องการให้ผู้เล่นถูกส่งไปยัง endpoint ที่ healthy ที่ใกล้ที่สุดและ failover ภายในไม่กี่วินาที เกมไม่มีเนื้อหาที่ต้อง cache ควรเลือกบริการใด?",
      "options": [
        "Amazon CloudFront พร้อม cache policy แบบ `CachingDisabled` เพื่อไม่ให้ cache ข้อมูลของเกม",
        "Amazon Route 53 latency-based routing พร้อม health check ไปยัง NLB ของแต่ละ Region",
        "AWS Global Accelerator ที่ให้ static anycast IP จำนวน 2 ตัว",
        "Application Load Balancer ข้าม Region ที่เปิด cross-zone load balancing ให้กระจาย traffic ของผู้เล่น"
      ],
      "answerIndex": 2,
      "explanation": "**Global Accelerator** ให้ **2 static anycast IP**, รองรับ TCP/UDP, route ผ่าน AWS backbone และมี health check พร้อม failover ภายในไม่กี่วินาที ไม่ cache · CloudFront รองรับ Anycast static IP แบบเสริม แต่เป็น HTTP/HTTPS เท่านั้น ไม่รองรับ UDP จึงใช้กับเกมนี้ไม่ได้ · Route 53 ใช้ DNS ซึ่งไม่ให้ static IP ชุดเดียวและ failover ช้ากว่าเพราะติด TTL/cache ของ DNS · ALB เป็น Regional และไม่รองรับ UDP จึงไม่ข้าม Region"
    },
    {
      "q": "สำนักข่าวระดับโลกมีเว็บที่ต้องแสดงรูปภาพและวิดีโอ HLS ให้ผู้ชมทั่วโลกโหลดเร็ว และต้องการลดภาระที่ origin ที่เป็น S3 ผู้บริหารเสนอให้ใช้ Global Accelerator แทน CloudFront เพราะ \"ใช้ AWS backbone เหมือนกันและมี static IP\" ข้อใดอธิบายเหตุผลที่ควรเลือก CloudFront สำหรับกรณีนี้ได้ถูกต้องที่สุด?",
      "options": [
        "Global Accelerator ไม่รองรับ HTTP จึงใช้ส่งเว็บไม่ได้เลย ต่างจาก CloudFront ที่รองรับ HTTP",
        "CloudFront ให้บริการ TCP/UDP ทุกพอร์ต จึงใช้แทน Global Accelerator ได้ทุกกรณี",
        "Global Accelerator ให้ cache แบบ regional ที่ edge ได้เช่นกัน จึงลดภาระ origin ได้เท่ากับ CloudFront",
        "CloudFront cache เนื้อหาที่ edge ลด latency และภาระ origin ส่วน Global Accelerator เป็น network proxy ที่ไม่ cache"
      ],
      "answerIndex": 3,
      "explanation": "สำหรับ **cacheable web content** (static, media HLS/DASH) เลือก **CloudFront** เพราะ cache ที่ edge ลด latency และภาระ origin · Global Accelerator เป็น network proxy ไม่ cache และรองรับทั้ง TCP และ UDP (รวม HTTP) · CloudFront ไม่ได้ให้บริการ TCP/UDP ทุกพอร์ต (เน้น HTTP/HTTPS และ WebSocket) แม้จะมี Anycast static IP แบบเสริม (คิดเงินเพิ่ม) แต่ประเด็นหลักของโจทย์คือ caching · Global Accelerator ไม่มี cache ที่ edge"
    },
    {
      "q": "ทีม DevOps ของแพลตฟอร์มอีคอมเมิร์ซต้องการเฝ้าดู request ที่เข้า CloudFront แบบเกือบ real-time เพื่อตรวจจับ error rate สูงและตอบสนองในไม่กี่วินาที โดยต้องการเลือก **สัดส่วนของ request ที่เก็บ** และเฉพาะ cache behavior ที่สนใจเพื่อควบคุมต้นทุนและปริมาณข้อมูล ควรใช้อะไร?",
      "options": [
        "CloudFront real-time logs ส่งไป Kinesis Data Streams",
        "CloudFront standard logs ที่ส่งไป S3 แล้วใช้ Athena query ทุกไม่กี่นาทีเพื่อดู error rate",
        "AWS Config rule ที่ตรวจ distribution เป็นระยะเพื่อประเมินสถานะการทำงานของ request ที่เข้ามา",
        "S3 server access logs ของ bucket ที่เป็น origin เพื่อดู request ที่ CloudFront ส่งมายัง origin"
      ],
      "answerIndex": 0,
      "explanation": "**Real-Time Logs** ส่ง log ไป **Kinesis Data Streams** แบบเกือบ real-time เลือก sampling rate (1-100%), fields และ cache behavior ได้ (ต้องมี IAM role ให้ CloudFront เขียนลง stream) · standard logs ส่งไป S3 แบบหน่วงเวลา (ไม่ใช่เกือบ real-time) และไม่มี sampling ให้เลือก · AWS Config ตรวจการตั้งค่า resource ไม่ใช่ request log · S3 server access logs เห็นเฉพาะ request ที่ถึง origin (cache miss) ไม่ใช่ทุก request ที่เข้า CloudFront"
    },
    {
      "q": "ทีมโฮสต์เว็บ static บน S3 โดยเปิด static website hosting แล้วใช้ website endpoint (`bucket.s3-website-<region>.amazonaws.com`) เป็น origin ของ CloudFront ฝ่าย security ต้องการให้การเชื่อมต่อระหว่าง CloudFront กับ origin ใช้ HTTPS และ **ล็อก bucket ให้เข้าถึงผ่าน CloudFront เท่านั้น** แต่ตั้งค่าไม่สำเร็จทั้งสองข้อ ควรแก้อย่างไร?",
      "options": [
        "คง website endpoint ไว้แล้วตั้ง Origin Protocol Policy เป็น HTTPS Only เพื่อให้ CloudFront เชื่อมต่อด้วย HTTPS",
        "เปลี่ยนไปใช้ S3 REST endpoint เป็น origin และใช้ OAC พร้อม bucket policy ที่เหมาะสม",
        "คง website endpoint ไว้แล้วเพิ่ม OAI ให้ bucket policy อนุญาตเฉพาะ OAI เพื่อล็อกการเข้าถึง",
        "คง website endpoint ไว้แล้วผูก ACM certificate จาก us-east-1 กับ bucket เพื่อรองรับ HTTPS ฝั่ง origin"
      ],
      "answerIndex": 1,
      "explanation": "S3 **static website endpoint** ไม่รองรับ HTTPS ฝั่ง origin จึงเป็น custom origin ที่คุยด้วย HTTP เท่านั้น และไม่รองรับ OAC/OAI หากต้องการ HTTPS และล็อกการเข้าถึง ให้ใช้ **S3 REST endpoint + OAC** · ตั้ง HTTPS Only กับ website endpoint จะทำให้การเชื่อมต่อล้มเหลวเพราะ origin ไม่รองรับ · OAI/OAC ใช้ได้กับ REST endpoint เท่านั้น · ACM certificate ผูกกับ CloudFront distribution ไม่ใช่ bucket"
    },
    {
      "q": "ทีมแพลตฟอร์มตั้ง Minimum TTL = 3600 วินาที ใน cache policy ของ distribution เพื่อเพิ่ม cache hit ratio ต่อมาพบว่าหน้าบัญชีผู้ใช้บางหน้า ซึ่ง origin ส่ง `Cache-Control: no-store` ก็ยังถูก cache ที่ edge นานหนึ่งชั่วโมง ทำให้ผู้ใช้บางคนเห็นข้อมูลที่ไม่ใช่ปัจจุบัน ทีมต้องการให้ CloudFront **เคารพ `no-store` ของ origin** สำหรับ behavior ของหน้าเหล่านี้ ควรทำอย่างไร?",
      "options": [
        "ตั้ง Maximum TTL เป็น 0 และคง Minimum TTL เดิมไว้ที่ 3600 วินาที ใน cache policy ของ behavior นั้น",
        "ตั้ง Default TTL เป็น 0 และคง Minimum TTL เดิมไว้ที่ 3600 วินาที ใน cache policy ของ behavior นั้น",
        "ตั้ง Minimum TTL เป็น 0 ใน cache policy ของ behavior นั้น",
        "สร้าง invalidation `/*` ทุกชั่วโมงด้วยกำหนดเวลาเพื่อล้างหน้าที่ถูก cache ออกจาก edge"
      ],
      "answerIndex": 2,
      "explanation": "ถ้า **Min TTL > 0** CloudFront จะ cache อย่างน้อยเท่า Min TTL **แม้ origin ส่ง `no-cache`/`no-store`/`private`** ดังนั้นต้องตั้ง Min TTL = 0 จึงจะเคารพ header ของ origin · Max TTL = 0 ขัดกับ Min TTL ที่มากกว่า (ค่าที่ไม่สอดคล้องกัน) และ Min ยังคงบังคับ cache · Default TTL ใช้เฉพาะเมื่อ origin ไม่ส่ง Cache-Control จึงไม่เปลี่ยนพฤติกรรมเมื่อมี `no-store` · invalidation รายชั่วโมงทิ้งช่วงที่ข้อมูลเก่ายังถูกเสิร์ฟ และเสียค่าใช้จ่ายตามจำนวน path"
    }
  ]
};

export default topic;
