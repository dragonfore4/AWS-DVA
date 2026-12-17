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
          "text": "**Amazon CloudFront** คือ **Content Delivery Network (CDN)** ของ AWS คือเครือข่ายที่เก็บสำเนา (**cache**) ของเนื้อหาไว้ใกล้ผู้ใช้ ทำให้โหลดเร็วขึ้น (**read latency** ต่ำลง) ปัจจุบันมี **edge locations** มากกว่า **200 จุด** ทั่วโลก"
        },
        {
          "type": "paragraph",
          "text": "หลักการทำงาน 3 ขั้น: (1) ผู้ใช้ขอเนื้อหา request ไปที่ **edge location** ใกล้สุด (2) ถ้ามีใน cache (**cache hit**) ส่งกลับทันที (3) ถ้าไม่มี (**cache miss**) edge ไปดึงจาก **origin** (ต้นทาง) เก็บไว้ใน cache แล้วค่อยส่งกลับ"
        },
        {
          "type": "paragraph",
          "text": "ข้อดีอื่นๆ ของ CloudFront (**DDoS** = การโจมตีด้วย traffic ปริมาณมหาศาลให้ระบบล่ม):"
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
          "body": "CloudFront มีสองชั้น · **Edge Locations**: 200+ จุด ใกล้ผู้ใช้ที่สุด รัน CloudFront Functions · **Regional Edge Caches**: cache ใหญ่กว่าและเก็บนานกว่า รัน Lambda@Edge ชั้นนี้ช่วยเพิ่ม cache hit ก่อน request จะไปถึง origin (CloudFront Functions กับ Lambda@Edge คือโค้ดที่รันที่ edge ดูหัวข้อ 12)",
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
          "text": "ALB / EC2 เป็น Origin: ต้อง public หรือใช้ VPC Origin"
        },
        {
          "type": "paragraph",
          "text": "ถ้า origin เป็น server ของเรา (ไม่ใช่ S3) ต้องคิดว่า CloudFront จะเข้าถึงมันได้อย่างไร (**SG** = Security Group คือ firewall ของ instance/ALB, **ALB** = Application Load Balancer, **NLB** = Network Load Balancer):"
        },
        {
          "type": "bulletList",
          "items": [
            "**EC2 เป็น origin (แบบดั้งเดิม)**: instance ต้องเป็น **public** และ Security Group ต้อง **อนุญาต IP ของ CloudFront edge locations** (AWS เผยแพร่ list ของ IP range ไว้)",
            "**ALB เป็น origin (แบบดั้งเดิม)**: **ALB ต้องเป็น public** และ SG ของ ALB ต้องอนุญาต IP ของ edge locations ส่วน **EC2 หลัง ALB เป็น private ได้** (SG ของ EC2 อนุญาตเฉพาะ SG ของ ALB)",
            "**VPC Origin** (ใหม่): CloudFront ส่ง traffic ไปหา **ALB / NLB / EC2 ที่อยู่ใน private subnet** ได้โดยตรง ไม่ต้องเปิด origin เป็น public ทำให้ CloudFront เป็น **ทางเข้าเดียว**",
            "ข้อจำกัดของ VPC Origin: ใช้ **Gateway Load Balancer** ไม่ได้ และใช้ NLB ที่มี TLS listener ไม่ได้"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "โจทย์: \"ต้องการให้ ALB/EC2 **ไม่เปิด public** แต่ผู้ใช้เข้าผ่าน CloudFront ได้\" -> **CloudFront VPC Origin** ส่วนแบบเก่าคือ ALB public + จำกัด SG ให้รับเฉพาะ IP range ของ CloudFront"
        },
        {
          "type": "heading",
          "text": "OAC vs OAI (สำคัญมาก)"
        },
        {
          "type": "paragraph",
          "text": "**Origin Access Control (OAC)** คือวิธี **ใหม่ที่ AWS แนะนำ** ใช้แทน **Origin Access Identity (OAI)** ที่เป็นของเก่า ทั้งคู่ใช้ล็อก S3 origin ไม่ให้ใครเข้าตรงๆ"
        },
        {
          "type": "bulletList",
          "items": [
            "**เป้าหมายของทั้งสองอย่าง:** ให้ S3 เข้าถึงได้ผ่าน CloudFront เท่านั้น (ผู้ใช้เปิด S3 URL ตรงๆ ไม่ได้)",
            "**วิธีทำ:** เขียน **S3 bucket policy** ให้อนุญาตเฉพาะ CloudFront"
          ]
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
          "type": "paragraph",
          "text": "ข้อควรระวังเรื่อง S3 สองแบบ endpoint (REST endpoint ปกติ กับ static website endpoint):"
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
          "text": "แต่ละ **Edge Location** มี cache ของตัวเอง และ CloudFront ใช้ **Cache Key** ระบุ object ใน cache ทุกชิ้น"
        },
        {
          "type": "paragraph",
          "text": "เป้าหมายของการตั้งค่า cache คือให้ตอบจาก cache ให้ได้มากที่สุด:"
        },
        {
          "type": "bulletList",
          "items": [
            "**เป้าหมาย:** **เพิ่ม Cache Hit Ratio** (สัดส่วน request ที่ตอบจาก cache)",
            "**ผลที่ได้:** ลด load ที่ origin และลด latency"
          ]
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
          "text": "**Cache Policy** ผูกกับ **cache behavior** (กติกาที่กำหนดตาม path ดูหัวข้อ 05) และกำหนด 3 เรื่อง: (1) อะไรอยู่ใน **cache key** (2) **TTL** (Time To Live = เวลาที่เก็บใน cache ดูหัวข้อ 04) (3) การ cache แบบ **compression** (gzip / Brotli)"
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
          "text": "**Origin Request Policy** กำหนดค่า (headers, cookies, query strings) ที่จะ **ส่งไปให้ origin แต่ไม่นับเป็นส่วนของ cache key**"
        },
        {
          "type": "paragraph",
          "text": "**ใช้เมื่อ:** origin อยากรู้ข้อมูลเพิ่ม เช่น `User-Agent` สำหรับ analytics แต่ไม่อยากให้ cache แตกเป็นหลายเวอร์ชัน"
        },
        {
          "type": "paragraph",
          "text": "รายละเอียดเพิ่ม และสรุปความต่างระหว่าง Cache Policy กับ Origin Request Policy (สองตัวนี้ถูกสลับกันบ่อย):"
        },
        {
          "type": "bulletList",
          "items": [
            "ยัง **เพิ่ม CloudFront headers** (เช่น `CloudFront-Viewer-Country`) ส่งไป origin ได้ด้วย",
            "Managed policy ที่พบบ่อย: **AllViewer** (ส่งทุก header/cookie/query string ของ viewer ไป origin)",
            "**ทุก header, cookie, query string ที่อยู่ใน Cache Key ถูกส่งไป origin อัตโนมัติ** (ไม่ต้องใส่ซ้ำใน Origin Request Policy)",
            "**Cache Policy** = อะไรทำให้ object \"ต่างกัน\" (cache key) + TTL",
            "**Origin Request Policy** = อะไรที่ origin \"ต้องการรู้\" แต่ไม่ควรทำให้ cache แตก"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ: Cache Hit Ratio",
          "body": "ใส่ headers/cookies/query strings เข้า **Cache Key** มาก -> cache แตกเป็นหลายเวอร์ชัน -> **hit ratio ลดลง**"
        },
        {
          "type": "paragraph",
          "text": "วิธีหลีกเลี่ยงปัญหา hit ratio ต่ำ:"
        },
        {
          "type": "bulletList",
          "items": [
            "ตัวเลือก **All** (ทุก cookie/query string) แย่ที่สุด",
            "ใส่ **เฉพาะที่ทำให้ response ต่างกันจริง** ๆ",
            "ถ้า origin ต้องการค่าอื่นเพิ่ม ให้ส่งผ่าน **Origin Request Policy** แทน"
          ]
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
          "type": "paragraph",
          "text": "origin (เช่น S3 หรือ server ของเรา) ส่ง header บอก CloudFront ได้ว่าเก็บนานแค่ไหน แต่ CloudFront ยังต้องเคารพ Min/Max TTL ด้านบน:"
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
          "type": "paragraph",
          "text": "ข้อควรรู้เรื่อง invalidation ทั้งการใช้งานและค่าใช้จ่าย:"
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
          "type": "paragraph",
          "text": "กติกาการเลือก behavior และแนวทางแยกเนื้อหา static/dynamic:"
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
          "desc": "behavior `/login` -> ส่งไป app ที่ **สร้าง Signed Cookie** ให้ผู้ใช้  |  behavior default `/*` -> ตั้งให้ **รับเฉพาะ request ที่มี Signed Cookie** (เนื้อหา premium) — Signed Cookie อธิบายในหัวข้อ 07"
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
          "text": "**Geo Restriction** จำกัดการเข้าถึงตาม **ประเทศ** ได้ที่ระดับ distribution"
        },
        {
          "type": "paragraph",
          "text": "มี 2 โหมดให้เลือก โดยผู้ใช้ที่ถูกห้ามจะได้ response 403:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Allowlist:** อนุญาตเฉพาะประเทศที่ระบุ",
            "**Blocklist:** บล็อกประเทศที่ระบุ",
            "ใช้ **third-party GeoIP database** ในการระบุประเทศ",
            "**ใช้เมื่อ:** เรื่อง copyright/compliance"
          ]
        },
        {
          "type": "heading",
          "text": "HTTPS / SSL"
        },
        {
          "type": "paragraph",
          "text": "HTTPS มี 2 ช่วง: viewer (ผู้ใช้) กับ CloudFront และ CloudFront กับ origin แต่ละช่วงตั้งแยกกัน (**ACM** = AWS Certificate Manager บริการออก SSL certificate):"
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
          "body": "**ACM certificate** สำหรับ custom domain **ต้อง provision ที่ region us-east-1 (N. Virginia) เท่านั้น** ออกสอบบ่อยมาก",
          "title": "กับดักข้อสอบ: ACM ต้องอยู่ us-east-1"
        },
        {
          "type": "paragraph",
          "text": "ทำไมต้อง us-east-1:"
        },
        {
          "type": "bulletList",
          "items": [
            "เหตุผล: CloudFront เป็น **global service**",
            "ไม่ว่า origin จะอยู่ region ไหนก็ตาม",
            "certificate ที่ region อื่นจะไม่ขึ้นให้เลือก"
          ]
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
          "type": "paragraph",
          "text": "สรุปความต่าง และวิธีจัดการ key ที่ใช้ sign (**trusted key group** = กลุ่ม public key ที่ CloudFront เชื่อถือใช้ตรวจลายเซ็น):"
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
          "type": "paragraph",
          "text": "เลือกใช้อันไหนดี (**HLS** = รูปแบบสตรีมวิดีโอที่แบ่งเป็นไฟล์ชิ้นเล็กๆ จำนวนมาก):"
        },
        {
          "type": "bulletList",
          "items": [
            "เลือก **Signed URL** เมื่อจะจำกัดสิทธิ์ **ไฟล์เดี่ยว** (เช่น installer) หรือ client ไม่รองรับ cookie",
            "เลือก **Signed Cookie** เมื่อให้สิทธิ์ **หลายไฟล์** (เช่น ทุก segment ของวิดีโอ HLS หรือทั้งโซน subscriber) หรือไม่อยากเปลี่ยน URL เดิม",
            "ถ้า request มีทั้ง Signed URL และ Signed Cookie CloudFront ตัดสินจาก **Signed URL เท่านั้น**"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ถ้าโจทย์มี CloudFront อยู่ในภาพ ให้เลือก CloudFront Signed URL (อย่าสับสนกับ S3 Pre-signed URL ที่ใช้เข้า S3 โดยตรง ความต่างอยู่ในรายการด้านล่าง)",
          "title": "กับดัก: Signed URL ของ CloudFront vs S3 Pre-signed URL"
        },
        {
          "type": "bulletList",
          "items": [
            "**CloudFront Signed URL:** ให้สิทธิ์ผ่าน edge ครอบคลุมทุก origin และใช้ caching ได้",
            "**S3 Pre-signed URL:** ใช้ IAM identity ของผู้สร้าง และเข้าถึง S3 โดยตรงเท่านั้น"
          ]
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
          "type": "paragraph",
          "text": "ตั้งว่า status code แบบไหนจาก primary ที่ให้ถือว่าล้มเหลว:"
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
          "text": "**Field-Level Encryption** ช่วยปกป้องข้อมูลอ่อนไหว (เช่น เลขบัตรเครดิต, เลขบัตรประชาชน) ที่ผู้ใช้ส่งมาใน **HTTP POST form**"
        },
        {
          "type": "paragraph",
          "text": "HTTPS ป้องกันข้อมูลระหว่างทางเท่านั้น ส่วน Field-Level Encryption ป้องกันต่อเนื่องไปถึงใน backend:"
        },
        {
          "type": "bulletList",
          "items": [
            "CloudFront **เข้ารหัสเฉพาะ field ที่กำหนดตั้งแต่ที่ edge location** ใกล้ผู้ใช้ ก่อนส่งต่อไปยัง origin",
            "ผลคือข้อมูลถูกเข้ารหัสตลอดทาง stack ของ application ไม่ใช่แค่ระหว่างทาง (HTTPS) อย่างเดียว"
          ]
        },
        {
          "type": "heading",
          "text": "วิธีทำงานและขั้นตอนตั้งค่า"
        },
        {
          "type": "paragraph",
          "text": "ใช้ key คู่ public/private และต้องตั้งค่า 4 ขั้นตามลำดับ:"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ **asymmetric encryption**: อัปโหลด **public key** ไว้ที่ CloudFront เพื่อเข้ารหัส และเก็บ **private key** ไว้ที่ application ฝั่ง origin เท่านั้นเพื่อถอดรหัส",
            "เข้ารหัสได้ **สูงสุด 10 fields** ต่อ POST request",
            "ข้อมูลยังเป็น ciphertext (ข้อมูลที่เข้ารหัสแล้ว) เมื่อผ่าน service ระหว่างทาง เช่น **ALB, web server, log, cache**",
            "มีเพียง component ที่ถือ private key (เช่น payment service) ที่อ่าน plaintext ได้",
            "ทำงานเพิ่มเติมบน HTTPS (HTTPS ป้องกันระหว่างทาง ส่วน field-level encryption ป้องกันข้อมูลภายใน backend ด้วย)",
            "ขั้นตอนตั้งค่า (1): เพิ่ม **public key**",
            "ขั้นตอนตั้งค่า (2): สร้าง **field-level encryption profile** (ระบุชื่อ field ที่จะเข้ารหัส + public key)",
            "ขั้นตอนตั้งค่า (3): สร้าง **field-level encryption configuration** (map content type ของ request กับ profile)",
            "ขั้นตอนตั้งค่า (4): ผูก configuration กับ **cache behavior** ของ distribution"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "Keyword: \"ข้อมูลบัตรเครดิตต้อง **ไม่ถูกเห็นเป็น plaintext** โดย web server/ALB/log ระหว่างทาง มีเพียง payment microservice ที่อ่านได้\" -> **CloudFront Field-Level Encryption** (public key ที่ edge, private key ที่ origin)"
        },
        {
          "type": "paragraph",
          "text": "ตัวเลือกที่มักถูกใช้เป็นตัวหลอกในข้อสอบ:"
        },
        {
          "type": "bulletList",
          "items": [
            "ไม่ใช่ HTTPS: ป้องกันแค่ in-transit แล้วถูกถอดรหัสที่ ALB/web server",
            "ไม่ใช่ KMS: เข้ารหัสข้อมูลที่จัดเก็บ ไม่ใช่ form field ที่ edge"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "title": "CloudFront + AWS WAF",
          "body": "CloudFront ผูกกับ **AWS WAF web ACL** (WAF = web application firewall, web ACL = ชุดกฎกรองที่ผูกกับ distribution) ได้ เพื่อกรอง request ระดับ layer 7 (ระดับ HTTP) **ตั้งแต่ที่ edge** ก่อนถึง origin"
        },
        {
          "type": "bulletList",
          "items": [
            "ตัวอย่าง: บล็อก SQL injection / XSS, จำกัด IP, หรือทำ **rate-based rule** กัน HTTP flood",
            "ใช้ร่วมกับ **AWS Shield** สำหรับ DDoS",
            "web ACL สำหรับ CloudFront เป็นแบบ global (สร้างใน us-east-1)"
          ]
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
          "type": "paragraph",
          "text": "วิธีตั้งค่า Real-Time Logs (**Kinesis Data Streams** = บริการรับ data stream แบบต่อเนื่อง):"
        },
        {
          "type": "bulletList",
          "items": [
            "**Sampling Rate**: เลือก **เปอร์เซ็นต์ (1–100)** ของ request ที่จะส่ง log เพื่อคุมต้นทุน",
            "เลือก **fields** ที่ต้องการ และเลือกใช้เฉพาะ **cache behavior (path pattern)** ที่สนใจได้",
            "ต้องมี **IAM role** ให้ CloudFront เขียนลง Kinesis data stream ได้",
            "ถ้าอยากเก็บต่อ ให้ใช้ **Amazon Data Firehose** อ่านจาก stream แล้วส่งไป S3, Redshift, OpenSearch หรือบริการ log ของ third-party (หรือเขียน consumer เองก็ได้)",
            "ชื่อเดิมของ Firehose: Kinesis Data Firehose",
            "ตรวจสอบจาก docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/real-time-logs.html"
          ]
        },
        {
          "type": "heading",
          "text": "Standard logging (ทางเลือกที่ไม่ real-time)"
        },
        {
          "type": "bulletList",
          "items": [
            "**Standard logging (v2)** ส่ง access log ได้ 3 ปลายทาง: **CloudWatch Logs**, **Amazon Data Firehose** และ **Amazon S3**",
            "ไม่ต้องการ log แบบเกือบ real-time ใช้แบบนี้ได้ ส่วนถ้าต้อง monitor ทันที ให้ใช้ Real-Time Logs ข้างบน (ตรวจสอบจาก docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/standard-logging.html)"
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
          "body": "แยกให้ออกว่าโจทย์ต้องการงานเบาที่ edge หรืองานซับซ้อนที่ต้องต่อ network",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "paragraph",
          "text": "คำสำคัญในโจทย์ที่ชี้ว่าควรเลือกตัวไหน (**JWT** = token ยืนยันตัวตนรูปแบบ JSON):"
        },
        {
          "type": "bulletList",
          "items": [
            "**CloudFront Functions** · คำสำคัญ: **header manipulation, URL rewrite/redirect, JWT validation, cache key normalization, high scale ถูก latency ต่ำสุด**",
            "**Lambda@Edge** · คำสำคัญ: **ต้อง network access, call DynamoDB/API, นาน, Python, ทำที่ origin request/response**"
          ]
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
          "type": "paragraph",
          "text": "ลักษณะสำคัญของ Global Accelerator (**anycast IP** = IP เดียวกันที่ประกาศจากหลายจุดทั่วโลก ผู้ใช้ถูกพาไปจุดที่ใกล้ที่สุด):"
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
          "body": "ถ้าโจทย์ \"serve cacheable web content fast\" เลือก CloudFront เสมอ",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "paragraph",
          "text": "จำคำสำคัญของแต่ละตัว และสิ่งที่เหมือนกัน:"
        },
        {
          "type": "bulletList",
          "items": [
            "**CloudFront** · คำสำคัญ: **cache content, web/HTTP, static website, media (HLS/DASH)**",
            "**Global Accelerator** · คำสำคัญ: **UDP/TCP non-HTTP, gaming, static IP whitelist, ไม่ cache, regional failover เร็ว**"
          ]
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
      "q": "An online fashion company stores product images in the `fashion-img` bucket, which is encrypted with SSE-KMS by using a customer managed key and served through Amazon CloudFront. The security team finds that some users can call the S3 URL directly, so it wants to **lock the bucket so that it can be read only through CloudFront**, following the practice that AWS currently recommends, and without changing the bucket's encryption. What should the team use?",
      "options": [
        "Origin Access Identity (OAI), with a bucket policy that allows the OAI's canonical user and a grant to use the KMS key on behalf of the OAI",
        "Origin Access Control (OAC), with a bucket policy that allows `cloudfront.amazonaws.com` based on the distribution's `AWS:SourceArn`",
        "Keep the bucket public, have CloudFront send a secret custom header to the origin, and have the bucket policy check that header before allowing access",
        "Create an S3 pre-signed URL for every request that comes from CloudFront and turn off all public access on the bucket"
      ],
      "answerIndex": 1,
      "explanation": "**OAC** is the method AWS recommends and replaces OAI, and it **supports SSE-KMS**. Use a bucket policy that allows the CloudFront service principal based on the distribution's `AWS:SourceArn` (and grant CloudFront access in the key policy) · OAI is legacy and does not support SSE-KMS, so it cannot read the objects even if it is granted key permissions · A public bucket that checks a secret header still lets anyone who knows the header value access it directly and contradicts locking down access · An S3 pre-signed URL is not a mechanism for CloudFront to read the origin and adds the burden of generating a URL for every request"
    },
    {
      "q": "A bank runs an internet banking website on an ALB in a private subnet of a VPC and is preparing to put CloudFront in front of it to distribute traffic and reduce the load on the origin. The security team does not allow the ALB to have a public IP address and does not want to keep the CloudFront IP range list in a security group synchronized at all times, but it wants CloudFront to be the **only** entry point. How should the team design this?",
      "options": [
        "Change the ALB to internet-facing and configure its security group to accept only the CloudFront origin-facing managed prefix list",
        "Create an AWS Global Accelerator that points to the ALB and have CloudFront use the accelerator's static anycast IP addresses as the origin",
        "Use a CloudFront VPC Origin that points to the ALB in the private subnet, with the ALB's security group allowing connections from CloudFront",
        "Create a Site-to-Site VPN from CloudFront edge locations into the VPC and reference the ALB's private IP address as the origin"
      ],
      "answerIndex": 2,
      "explanation": "A **VPC Origin** lets CloudFront send traffic directly to an ALB, NLB, or EC2 instance in a private subnet, so the origin does not need to be public and CloudFront is the single entry point · An internet-facing ALB with a prefix list restricts access, but the ALB must have a public IP, which violates the requirement · Global Accelerator is not a private entry path for a CloudFront origin and would require the ALB to be reachable through another endpoint · CloudFront edge locations are not in the customer's VPC and there is no edge-side VPN to configure, so a private IP cannot be used directly"
    },
    {
      "q": "A news website uses CloudFront in front of an origin that returns content in different languages based on the `Accept-Language` header (th, en, ja). After CloudFront was enabled, users of every language receive the page in the same language as the first visitor whose response was cached. The distribution currently uses the managed policy `CachingOptimized`. The team wants to fix this while **keeping the cache hit ratio as high as possible**. What should the team do?",
      "options": [
        "Switch to the managed policy `CachingDisabled` so that every request reaches the origin and always returns the user's language",
        "Create a cache policy that includes all viewer headers in the cache key so that the cache is fully separated per user",
        "Send `Accept-Language` to the origin through an origin request policy while leaving the existing cache key unchanged",
        "Create a cache policy that includes only the `Accept-Language` header in the cache key, with its values normalized to a few languages"
      ],
      "answerIndex": 3,
      "explanation": "The content differs by language, so include **only the headers that make the response differ** in the **cache key** through a cache policy to separate the cache by language while keeping a good hit ratio (normalize the varied raw header values to a few values, for example with a CloudFront Function, so that the cache does not fragment) · CachingDisabled makes the hit ratio zero · Including all headers fragments the cache heavily and lowers the hit ratio · An origin request policy sends values to the origin but does not add them to the cache key, so there is still a single cached copy and the original problem remains"
    },
    {
      "q": "A media company's application needs the origin to receive the `User-Agent` and `CloudFront-Viewer-Country` values for analytics logging, while the response content is identical for all users. The cache hit ratio is currently very good and the team does not want it to drop. The team wants to send both values to the origin on cache-miss requests. How should the team configure this?",
      "options": [
        "Create an origin request policy that sends both headers to the origin and keep the existing cache key",
        "Add both headers to the cache key in a cache policy so that CloudFront forwards the values to the origin",
        "Use Lambda@Edge on the viewer response to add both headers to the response back to the user so that the origin can see them",
        "Set origin custom headers in the origin configuration to `User-Agent` and `CloudFront-Viewer-Country` so that the origin receives each user's values"
      ],
      "answerIndex": 0,
      "explanation": "An **origin request policy** specifies the headers, cookies, and query strings (including CloudFront headers such as `CloudFront-Viewer-Country`) that are sent to the origin **without adding them to the cache key**, so the cache does not fragment · Adding them to the cache key sends the values to the origin but splits the cache into many versions and lowers the hit ratio · Lambda@Edge on the viewer response runs after the origin has already responded and does not send values to the origin · Origin custom headers are fixed values that are configured in advance and are not the real values of each user"
    },
    {
      "q": "A concert ticketing company serves `app.js` through CloudFront with a cache policy that sets the Default TTL to 1 day. The team has just deployed a new version that fixes a payment bug and wants users to receive the new file **immediately**, without waiting for the TTL to expire, and without changing the cache policy or renaming the file in the HTML that has already been deployed. What should the team do?",
      "options": [
        "Reduce the Maximum TTL of the cache policy to 0 and redeploy so that every edge location discards its cached copy of the old file",
        "Create a CloudFront invalidation for the path `/app.js`",
        "Add a second origin to an origin group that contains the new file so that CloudFront fails over to fetch the latest version immediately",
        "Change the price class to `PriceClass_All` so that every edge location refreshes the file from the origin"
      ],
      "answerIndex": 1,
      "explanation": "An **invalidation** removes the object from the edge immediately, and CloudFront fetches it from the origin again on the next request. You can specify a single path or `/*` (the alternative is to use versioned file names, which this scenario does not allow) · Reducing the Max TTL affects newly cached objects and does not clear copies that are already cached · An origin group fails over when the origin returns an error and does not force a refresh of cached files · Price class determines which group of edge locations is used, for cost purposes, and has nothing to do with clearing the cache"
    },
    {
      "q": "A company website's origin returns `Cache-Control: max-age=60` with the response for `/promo.json`, while the distribution uses a cache policy with Minimum TTL = 300 seconds, Default TTL = 86400 seconds, and Maximum TTL = 31536000 seconds. The team wants to know how long CloudFront will keep this object at the edge so that it can plan promotion updates. What is the result?",
      "options": [
        "60 seconds, because CloudFront always follows the `max-age` value sent by the origin regardless of the Minimum TTL",
        "86400 seconds, because when `max-age` is lower than the Minimum TTL, CloudFront falls back to the Default TTL",
        "300 seconds, because a value from the origin that is lower than the Minimum TTL is raised to the Minimum TTL",
        "31536000 seconds, because when `max-age` is lower than the Minimum TTL, CloudFront uses the Maximum TTL instead"
      ],
      "answerIndex": 2,
      "explanation": "The `max-age` value from the origin is **clamped between the Minimum and Maximum TTL**. If it is less than the Min, the Min is used, so the result is **300 seconds** · Following max-age directly happens only when it falls within the Min-Max range · The Default TTL is used only when the origin sends no Cache-Control or Expires header at all, and the Maximum TTL is only an upper bound · A value below the Min does not cause the object to be uncached, but it is raised to the Min"
    },
    {
      "q": "An e-commerce platform has product images in S3 under the path `/images/*` and an order API behind an ALB under the path `/api/*`. The team wants users to reach everything through a single domain, with images cached for several days, the API never cached, and each path using a different origin, all under a **single distribution** to reduce the number of certificates and the management effort. How should the team configure this?",
      "options": [
        "Create two distributions with separate origins and have users call through two different subdomains, such as `img.` and `api.` of the same domain",
        "Create an origin group with S3 as the primary and the ALB as the secondary, separated by the different paths",
        "Use a CloudFront Function on the viewer request to select the origin by path under a single behavior that uses one cache policy",
        "Create a cache behavior for each path pattern, and associate each with its own origin and cache policy"
      ],
      "answerIndex": 3,
      "explanation": "**Cache Behaviors** let you configure different origins, cache policies, signed URLs, and more per **path pattern** within a single distribution. The default `*` behavior is evaluated last and there can be only one · Two distributions violate the single-distribution and single-domain requirement · An origin group is a failover mechanism for when the primary fails and is not a way to separate paths by type · A CloudFront Function can select an origin on the viewer request, but a behavior has only one cache policy, so you cannot cache images for a long time and not cache the API, and it would require unnecessary additional code"
    },
    {
      "q": "A retail company has an ALB in ap-southeast-1 and wants to serve the domain `www.example.com` over HTTPS on CloudFront. The team requested a certificate for this domain from AWS Certificate Manager in ap-southeast-1 (status Issued), but when configuring the alternate domain name in the CloudFront console, this certificate is not available to select. The team does not want to move the ALB. What should the team do?",
      "options": [
        "Request or import a new certificate in ACM in the us-east-1 Region and select it in CloudFront",
        "Move the ALB to us-east-1 so that the existing certificate in ap-southeast-1 appears as an option in CloudFront",
        "Export the certificate from ACM in ap-southeast-1 and upload it to the IAM certificate store with a generic path, and then use it with CloudFront",
        "Set the Origin Protocol Policy to Match Viewer so that CloudFront uses the ALB's certificate for viewers instead"
      ],
      "answerIndex": 0,
      "explanation": "CloudFront is a global service, so the **ACM certificate for a custom domain must be in us-east-1**, regardless of the Region of the origin. Request or import a new certificate there · Moving the ALB is unnecessary and contradicts the team's constraint · ACM public certificates cannot be exported · The IAM certificate store is not the method AWS recommends, requires the `/cloudfront/` path, and is usable only for certificates from an external CA · The Origin Protocol Policy controls the connection to the origin, not the certificate presented to viewers"
    },
    {
      "q": "An online course platform stores HLS video streams in which each lesson consists of a `.m3u8` file and hundreds of `.ts` segments under the same path on CloudFront. Users who have paid must be able to access every file in the lesson **without the URL that the player calls for each file being changed**. What should the platform use?",
      "options": [
        "CloudFront signed URLs generated separately for every file in the playlist, with the backend sending each URL to the player one at a time",
        "CloudFront signed cookies signed with the private key of a trusted key group",
        "S3 pre-signed URLs generated with the SDK for every file in the lesson, with all of the URLs embedded in the playlist",
        "A geo restriction allowlist by the country of paying learners so that only people who bought the course can access it"
      ],
      "answerIndex": 1,
      "explanation": "**Signed Cookies** grant access to multiple files at once without changing the URL of each file, which suits HLS with hundreds of segments · A signed URL must attach a signature (query string) to every URL the player calls, which violates the requirement not to change URLs · S3 pre-signed URLs are also per object and do not go through authorization at the CloudFront edge · Geo restriction controls access by country and does not distinguish paying from non-paying users"
    },
    {
      "q": "A streaming company's security team wants to manage keys for CloudFront signed URLs according to the practice that AWS recommends. The requirement is that **an administrator who is an IAM user must be able to create and rotate keys without needing the account's root user each time**, and the keys should be associated only with the behaviors that need them. Which method should the team choose?",
      "options": [
        "Use a CloudFront key pair created by the account's root user and store the private key in AWS Secrets Manager",
        "Use a developer's IAM access key to sign the URL and have CloudFront validate with IAM when a user opens the URL",
        "Upload a public key and group it into a trusted key group that is associated with a cache behavior",
        "Use an account's KMS asymmetric key to sign and associate the key with the distribution's OAC"
      ],
      "answerIndex": 2,
      "explanation": "A **Trusted Key Group** is the recommended method. It uses an uploaded public key, and an IAM user with the right permissions can create and rotate keys without root · A CloudFront key pair is legacy and must be created with the root account (storing the private key in Secrets Manager does not change this) · An IAM access key signs AWS API requests, not CloudFront signed URLs · A KMS key is not the signing mechanism for CloudFront signed URLs, and OAC controls access to an S3 origin and does not validate signed URLs"
    },
    {
      "q": "A streaming application serves premium content from several kinds of origins, including S3 and EC2, through CloudFront. The team wants to hand out short-lived URLs to users but is confused about CloudFront signed URLs versus S3 pre-signed URLs. Which is the correct reason to choose CloudFront signed URLs when content is served through CloudFront?",
      "options": [
        "They use the IAM permissions of the URL creator to access S3 directly and bypass CloudFront's edge cache",
        "They support only S3 origins and require the bucket to be public before CloudFront can validate the URL",
        "They limit URL lifetime to at most 1 hour, which makes them better than S3 pre-signed URLs for short-lived content",
        "They validate permissions at the edge for every type of origin and still benefit from the CloudFront cache"
      ],
      "answerIndex": 3,
      "explanation": "**CloudFront Signed URLs** validate permissions at the edge for **every origin** and still benefit from caching, and they are signed with a key in a trusted key group · Using the creator's IAM permissions to access S3 directly is the behavior of **S3 pre-signed URLs** · CloudFront signed URLs are not limited to S3 and do not require a public bucket (they can be used with OAC) · CloudFront signed URLs have no 1-hour cap, and you set the expiration yourself in the policy"
    },
    {
      "q": "A media company has rights to publish a series only in Japan and South Korea. It currently serves the series through CloudFront with an S3 origin. The legal team wants users from other countries to be denied at the edge immediately, **without changing any code or origin configuration**. How should the team configure this?",
      "options": [
        "Enable CloudFront geo restriction with an allowlist that specifies the countries JP and KR",
        "Use Route 53 geolocation routing to send other countries to an error page stored in another bucket",
        "Issue signed cookies only to users whose IP addresses are in Japan and South Korea, with the backend checking the IP before issuing a cookie",
        "Configure a bucket policy with an `aws:SourceIp` condition that allows only the IP ranges of those two countries"
      ],
      "answerIndex": 0,
      "explanation": "**Geo Restriction** at the distribution level provides a country allowlist or blocklist that works at the edge without changing the origin · Route 53 geolocation controls DNS responses and does not block access to CloudFront when it is called by its existing DNS name · Signed cookies require additional backend code, which is unnecessary, and are still not a block at the edge · A bucket policy restricts the IPs that reach S3, which are CloudFront's IPs and not the end users' IPs"
    },
    {
      "q": "A travel website's marketing team observes that almost all users are in North America and Europe, while users from Asia and South America make up only a few percent and can accept higher latency. The finance team wants to reduce CloudFront costs without reducing the distribution's features and without blocking users in other regions. Which setting should the team change?",
      "options": [
        "Choose `PriceClass_All` so that every edge location serves traffic and gets a lower unit price",
        "Change the distribution's price class to Price Class 100",
        "Enable Origin Shield in every Region to reduce the unit cost of edge locations",
        "Enable a geo restriction blocklist that specifies Asia and South America to cut out the expensive traffic"
      ],
      "answerIndex": 1,
      "explanation": "CloudFront pricing differs by edge location region. **Price Class 100/200** restricts use to the cheaper groups of edge locations in exchange for higher latency in some areas, which the team can accept, and users in other regions can still reach the content through the nearest edge location in the selected group · `PriceClass_All` uses every edge location and is the most expensive · Origin Shield adds cost and does not reduce the edge location unit price · A geo blocklist blocks users, which violates the requirement not to block users in other regions"
    },
    {
      "q": "A news website serves static content from a primary bucket in us-east-1 through CloudFront, and it has a backup bucket in eu-west-1 that is already synchronized with Cross-Region Replication. The team wants users to keep reaching the site when S3 in us-east-1 returns 5xx errors on a cache miss, **without changing the URL and with CloudFront switching to the backup bucket automatically**. How should the team configure this?",
      "options": [
        "Add another cache behavior for the same path that points to the eu-west-1 bucket so that CloudFront tries the second one when the first fails",
        "Create an AWS Global Accelerator that points to both buckets and have health checks switch to the working endpoint",
        "Create an origin group with the us-east-1 bucket as the primary and the eu-west-1 bucket as the secondary, based on the specified status codes",
        "Set the Default TTL to 1 year so that the edge keeps files before the primary origin goes down and never needs to go back to the origin"
      ],
      "answerIndex": 2,
      "explanation": "An **Origin Group** provides origin failover: when the primary returns a specified status (such as 500, 502, 503, or 504), CloudFront automatically uses the secondary, and it can be combined with S3 CRR · A duplicate cache behavior for the same path has no failover mechanism (CloudFront uses only the first matching behavior) · Global Accelerator does not use an S3 bucket directly as an endpoint · A long TTL helps only for objects that are already cached and prevents new content from updating, and it is not a failover"
    },
    {
      "q": "An online store's checkout page sends credit card numbers by HTTP POST to CloudFront, and then to an ALB, a web server, and logs before reaching a payment service. Every hop already uses HTTPS. The security team wants the **card number to never appear as plaintext in the ALB, the web server, or any log**, and only the payment service should be able to decrypt it. What should the team use?",
      "options": [
        "Set the Viewer Protocol Policy to HTTPS Only and the Origin Protocol Policy to HTTPS Only so that data is encrypted end to end",
        "Enable SSE-KMS on the S3 and DynamoDB resources that the payment service uses to store transaction results so that card numbers are encrypted when stored",
        "Associate an AWS WAF web ACL with the distribution to block requests whose body contains an unencrypted card number pattern",
        "CloudFront field-level encryption, using a public key at the edge and keeping the private key in the payment service"
      ],
      "answerIndex": 3,
      "explanation": "**Field-Level Encryption** encrypts only the specified fields at the edge with a public key, and only the component that holds the private key (the payment service) can decrypt them, so the data remains ciphertext even as it passes through the ALB, web server, and logs · HTTPS protects data in transit but is decrypted at the ALB and web server, which would still see plaintext · SSE-KMS encrypts stored data and does not protect the field while it passes through the stack · WAF inspects and blocks requests and does not encrypt fields"
    },
    {
      "q": "A website that handles millions of requests per second needs every response that passes through CloudFront to include the `Strict-Transport-Security` security header, and it must rewrite certain legacy URL patterns to a new format before they reach the cache. The code does not need to call external APIs. The team wants the **LOWEST latency and LOWEST cost**. What should the team choose?",
      "options": [
        "CloudFront Functions triggered on viewer request and viewer response, written in JavaScript",
        "Lambda@Edge triggered on viewer request and viewer response, written in Node.js and running at the Regional Edge Cache",
        "A regular Lambda function behind API Gateway that CloudFront calls before forwarding every request to the origin",
        "An AWS WAF custom rule that adds the header and rewrites the URL for every request before it reaches the CloudFront cache"
      ],
      "answerIndex": 0,
      "explanation": "**CloudFront Functions** run at the edge location with sub-millisecond startup, scale to millions of requests per second, cost less, and suit header manipulation and URL rewrites or redirects on viewer request and viewer response · Lambda@Edge can do this but is slower, more expensive, and scales lower for lightweight tasks · A Lambda function behind API Gateway adds a hop and a much higher cost per request · WAF inspects and blocks requests and is not a tool for rewriting URLs or adding response headers"
    },
    {
      "q": "A company's SaaS system must authorize users before CloudFront forwards a request to the origin. The code must call DynamoDB to read the list of tenants that the user can access. The development team is more comfortable with Python than JavaScript, and the logic should run only on a cache miss. What should the team choose?",
      "options": [
        "CloudFront Functions triggered on viewer request that call DynamoDB through the SDK inside the function",
        "Lambda@Edge triggered on origin request",
        "CloudFront Functions on viewer request that call DynamoDB through KeyValueStore",
        "An origin request policy that sends the user headers to DynamoDB to check permissions before forwarding to the origin"
      ],
      "answerIndex": 1,
      "explanation": "**Lambda@Edge** has network access, can use Node.js or Python, and supports all 4 trigger points (viewer request and response, origin request and response), so it suits work that must call DynamoDB · CloudFront Functions have no network access and support only viewer request and response, so they cannot call DynamoDB · The KeyValueStore of CloudFront Functions is a small key-value store within CloudFront itself and is not a way to read DynamoDB, and the function runs on every viewer request (not only cache misses) and supports only JavaScript · An origin request policy only defines the values sent to the origin and is not authorization logic"
    },
    {
      "q": "A mobile game studio uses UDP to communicate with game servers behind NLBs in 3 Regions. Some enterprise customers must allowlist the service's IP addresses on their own firewalls, and the team wants players to be routed to the nearest healthy endpoint with failover in a few seconds. The game has no content that needs caching. Which service should the team choose?",
      "options": [
        "Amazon CloudFront with a `CachingDisabled` cache policy so that game data is not cached",
        "Amazon Route 53 latency-based routing with health checks to the NLB in each Region",
        "AWS Global Accelerator, which provides 2 static anycast IP addresses",
        "A cross-Region Application Load Balancer with cross-zone load balancing enabled to distribute player traffic"
      ],
      "answerIndex": 2,
      "explanation": "**Global Accelerator** provides **2 static anycast IP addresses**, supports TCP and UDP, routes over the AWS backbone, and has health checks with failover in seconds and no caching · CloudFront supports static anycast IPs as an add-on but handles only HTTP/HTTPS and does not support UDP, so it cannot be used for this game · Route 53 uses DNS, which does not provide a single set of static IPs and fails over more slowly because of DNS TTLs and caching · An ALB is Regional and does not support UDP, so it does not span Regions"
    },
    {
      "q": "A global news organization has a website that must show images and HLS video to viewers around the world quickly and wants to reduce the load on its S3 origin. An executive suggests using Global Accelerator instead of CloudFront because \"it uses the AWS backbone as well and has static IPs.\" Which statement BEST explains why CloudFront should be chosen for this case?",
      "options": [
        "Global Accelerator does not support HTTP, so it cannot serve websites at all, unlike CloudFront, which supports HTTP",
        "CloudFront serves TCP and UDP on every port, so it can replace Global Accelerator in every case",
        "Global Accelerator also provides regional caching at the edge, so it reduces origin load as much as CloudFront does",
        "CloudFront caches content at the edge, which reduces latency and origin load, while Global Accelerator is a network proxy that does not cache"
      ],
      "answerIndex": 3,
      "explanation": "For **cacheable web content** (static files, HLS/DASH media), choose **CloudFront** because caching at the edge reduces latency and origin load · Global Accelerator is a network proxy that does not cache and supports both TCP and UDP (including HTTP) · CloudFront does not serve TCP/UDP on every port (it focuses on HTTP/HTTPS and WebSocket), and although it offers an optional Anycast static IP (at additional cost), the main point of the question is caching · Global Accelerator has no cache at the edge"
    },
    {
      "q": "A DevOps team at an e-commerce platform wants to monitor requests that reach CloudFront in near real time to detect high error rates and respond within seconds. The team wants to choose the **sampling percentage of requests** and only the cache behaviors of interest, to control cost and data volume. What should the team use?",
      "options": [
        "CloudFront real-time logs sent to Kinesis Data Streams",
        "CloudFront standard logs sent to S3, with Athena queries every few minutes to check the error rate",
        "An AWS Config rule that periodically checks the distribution to assess the state of incoming requests",
        "S3 server access logs of the origin bucket to see the requests that CloudFront sends to the origin"
      ],
      "answerIndex": 0,
      "explanation": "**Real-Time Logs** send logs to **Kinesis Data Streams** in near real time, and you can choose the sampling rate (1-100%), the fields, and the cache behaviors (an IAM role that lets CloudFront write to the stream is required) · Standard logs are delivered to S3 with a delay (not near real time) and have no sampling option · AWS Config checks resource configuration and is not a request log · S3 server access logs show only requests that reach the origin (cache misses), not every request that reaches CloudFront"
    },
    {
      "q": "A team hosts a static website on S3 with static website hosting enabled and uses the website endpoint (`bucket.s3-website-<region>.amazonaws.com`) as the CloudFront origin. The security team wants the connection between CloudFront and the origin to use HTTPS and wants to **lock the bucket so that it can be accessed only through CloudFront**, but the team cannot get either requirement to work. How should the team fix this?",
      "options": [
        "Keep the website endpoint and set the Origin Protocol Policy to HTTPS Only so that CloudFront connects over HTTPS",
        "Switch to using the S3 REST endpoint as the origin, and use OAC with an appropriate bucket policy",
        "Keep the website endpoint and add an OAI with a bucket policy that allows only the OAI to lock down access",
        "Keep the website endpoint and associate an ACM certificate from us-east-1 with the bucket to support HTTPS on the origin side"
      ],
      "answerIndex": 1,
      "explanation": "The S3 **static website endpoint** does not support HTTPS on the origin side, so it is a custom origin that communicates only over HTTP, and it does not support OAC or OAI. To get HTTPS and locked-down access, use the **S3 REST endpoint with OAC** · Setting HTTPS Only on the website endpoint would make connections fail because the origin does not support it · OAI and OAC work only with the REST endpoint · An ACM certificate is associated with a CloudFront distribution, not a bucket"
    },
    {
      "q": "A platform team sets the Minimum TTL to 3600 seconds in a distribution's cache policy to increase the cache hit ratio. Later, the team finds that some user account pages, for which the origin sends `Cache-Control: no-store`, are still cached at the edge for one hour, causing some users to see stale data. The team wants CloudFront to **honor the origin's `no-store`** for the behavior that serves these pages. What should the team do?",
      "options": [
        "Set the Maximum TTL to 0 and keep the existing Minimum TTL at 3600 seconds in the cache policy for that behavior",
        "Set the Default TTL to 0 and keep the existing Minimum TTL at 3600 seconds in the cache policy for that behavior",
        "Set the Minimum TTL to 0 in the cache policy for that behavior",
        "Create a scheduled invalidation of `/*` every hour to clear the cached pages from the edge"
      ],
      "answerIndex": 2,
      "explanation": "If the **Min TTL is greater than 0**, CloudFront caches for at least the Min TTL **even if the origin sends `no-cache`, `no-store`, or `private`**, so the Min TTL must be 0 for CloudFront to honor the origin's headers · A Max TTL of 0 conflicts with the larger Min TTL (inconsistent values), and the Min still forces caching · The Default TTL is used only when the origin sends no Cache-Control, so it does not change the behavior when `no-store` is present · An hourly invalidation leaves windows in which stale data is still served and incurs charges per path"
    }
  ]
};

export default topic;
