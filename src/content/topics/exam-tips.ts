import type { Topic } from "../types";

const topic: Topic = {
  "slug": "exam-tips",
  "no": "31",
  "title": "Exam Tips & Strategy",
  "subtitle": "Exam format, domains & test-taking strategy",
  "category": "other",
  "icon": "GraduationCap",
  "summary": "รูปแบบข้อสอบ DVA-C03, น้ำหนัก domains, กลยุทธ์ทำข้อสอบ และหัวข้อออกบ่อย",
  "readMin": 10,
  "sections": [
    {
      "id": "exam-format-overview",
      "no": "01",
      "title": "รูปแบบข้อสอบ DVA-C03 (Exam Format)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ข้อสอบ **AWS Certified Developer - Associate (DVA-C03)** เป็นข้อสอบระดับ Associate ที่เน้นการพัฒนา deploy และ maintain application บน AWS"
        },
        {
          "type": "bulletList",
          "items": [
            "ต้องเข้าใจ **กติกาและรูปแบบ** ให้แม่นก่อนสอบจริง",
            "เพราะการบริหารเวลาและความเข้าใจโครงสร้างข้อสอบมีผลต่อคะแนนโดยตรง"
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "**จำนวนข้อ: 65 ข้อ** แบ่งเป็น **50 ข้อที่คิดคะแนน (scored)** และ **15 ข้อ unscored (pretest)** ที่ AWS ใช้ทดลองคุณภาพคำถาม",
            "**เวลา: 130 นาที** เฉลี่ยประมาณ **~2 นาที/ข้อ**",
            "**คะแนนผ่าน: 720/1000** (scaled score ไม่ใช่เปอร์เซ็นต์ตรง)",
            "**ประเภทคำถาม:** Multiple choice (เลือก 1 จาก 4) และ Multiple response (เลือก 2 ขึ้นไปตามที่โจทย์ระบุ)",
            "**ภาษา:** มีให้เลือกหลายภาษา รวมภาษาอังกฤษ ญี่ปุ่น เกาหลี และอื่นๆ",
            "**ค่าสอบ:** 150 USD (ราคาอาจเปลี่ยนตามภูมิภาค)",
            "**DVA-C03 เป็นเวอร์ชันปัจจุบัน:** เปิดให้ลงทะเบียน 27 ต.ค. 2026 ส่วน DVA-C02 สอบได้ถึงวันสุดท้าย 30 พ.ย. 2026",
            "**ของใหม่ใน DVA-C03:** Amazon Bedrock, Bedrock AgentCore, Amazon Quick, Kiro, Amazon Data Firehose และ AWS PrivateLink (ดูบท Generative AI และ AI-Assisted Development) พร้อม Task 2.3 เรื่องความปลอดภัยของ AI"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "AWS แทรกคำถามทดสอบ (pretest items) ไว้เพื่อเก็บสถิติก่อนนำไปใช้คิดคะแนนจริงในอนาคต **ผู้สอบไม่สามารถรู้ได้ว่าข้อไหนคิดคะแนน** จึงต้องตั้งใจทำให้ดีทุกข้อเสมอ",
          "title": "ทำไมมี unscored 15 ข้อ?"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "คำถามแบบ (Choose TWO) หรือ (Choose THREE) ต้องเลือกให้ **ครบและถูกทุกตัว** ถึงจะได้คะแนน หากเลือกเกิน ขาด หรือมีตัวผิดปน จะ **ไม่ได้คะแนนเลย** อย่ามองข้ามจำนวนที่โจทย์ระบุ",
          "title": "กับดัก: Multiple response ไม่มี partial credit"
        }
      ]
    },
    {
      "id": "exam-domains",
      "no": "02",
      "title": "Exam Domains และน้ำหนัก (Domains & Weighting)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ข้อสอบ DVA-C03 แบ่งเป็น **4 domains** แต่ละ domain มีน้ำหนักต่างกัน การเข้าใจน้ำหนักช่วยจัดลำดับการทบทวน ควรลงแรงกับ domain ที่มีน้ำหนักมากก่อน โดยเฉพาะ **Domain 1 ที่ครอบคลุม 30%**"
        },
        {
          "type": "comparison",
          "headers": [
            "Domain",
            "ชื่อ",
            "น้ำหนัก",
            "เนื้อหาหลัก"
          ],
          "rows": [
            [
              "1",
              "Development with AWS Services",
              "**30%**",
              "Lambda, DynamoDB, API Gateway, SQS/SNS, S3, Step Functions, Amazon Bedrock (Generative AI), Kiro"
            ],
            [
              "2",
              "Security",
              "**26%**",
              "IAM, STS, KMS, Cognito, Secrets Manager, encryption, ความปลอดภัยของ AI workloads (Task 2.3)"
            ],
            [
              "3",
              "Testing and Deployment",
              "**22%**",
              "CI/CD (CodePipeline/Build/Deploy), CloudFormation, SAM, Beanstalk, การทดสอบ"
            ],
            [
              "4",
              "Troubleshooting and Optimization",
              "**22%**",
              "CloudWatch, X-Ray, logging, performance tuning, caching"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ให้น้ำหนักการอ่านตาม % ของ domain แต่ **อย่าทิ้ง Domain 4 (22%)** เพราะข้อ Troubleshooting มักเป็น scenario-based ที่ต้องเข้าใจ X-Ray, CloudWatch Logs Insights และ error code ของ services ซึ่งทำคะแนนได้ง่ายถ้าเตรียมตัว",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "paragraph",
          "text": "สังเกตว่า Domain 1 + Domain 2 รวมกันคือ **56%** ของข้อสอบ ดังนั้น **Lambda, DynamoDB, API Gateway, IAM, KMS** คือกลุ่มบริการที่ต้องแม่นที่สุด"
        }
      ]
    },
    {
      "id": "frequent-topics",
      "no": "03",
      "title": "หัวข้อที่ออกบ่อย (High-Yield Topics)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "จากประสบการณ์คอร์ส Stephane Maarek และ exam ตัวจริง มีกลุ่มบริการที่ **ออกบ่อยและถามลึก** ควรทบทวน detail และ limits ให้แม่น"
        },
        {
          "type": "subCard",
          "title": "Lambda",
          "desc": "Cold start vs Provisioned Concurrency, Reserved Concurrency, Lambda Layers, environment variables (limit 4KB), timeout สูงสุด 15 นาที, /tmp storage, destinations, DLQ, versions & aliases"
        },
        {
          "type": "subCard",
          "title": "DynamoDB",
          "desc": "RCU/WCU capacity modes (provisioned vs on-demand), LSI vs GSI, DynamoDB Streams, TTL, DAX (caching), conditional writes, optimistic locking, BatchGetItem/BatchWriteItem, eventual vs strong consistency"
        },
        {
          "type": "subCard",
          "title": "API Gateway",
          "desc": "REST vs HTTP vs WebSocket API, stages & deployment, caching, throttling/usage plans, Lambda/IAM/Cognito authorizers, integration types (proxy vs non-proxy)"
        },
        {
          "type": "subCard",
          "title": "IAM / STS",
          "desc": "Roles vs Users, AssumeRole, cross-account access, identity federation, policy evaluation (explicit deny ชนะเสมอ), instance profiles, Cognito Identity Pools"
        },
        {
          "type": "subCard",
          "title": "KMS",
          "desc": "Symmetric vs asymmetric keys, envelope encryption, key policies, automatic rotation, CloudTrail audit, การเลือกใช้กับ S3/EBS/RDS"
        },
        {
          "type": "subCard",
          "title": "CI/CD & IaC",
          "desc": "CodeCommit/Build/Deploy/Pipeline, buildspec.yml, appspec.yml, deployment strategies, CloudFormation intrinsic functions, SAM, nested stacks, change sets"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "โจทย์ที่เน้น **least operational overhead** หรือ **fully managed** มักชี้ไปที่ serverless services (Lambda, DynamoDB, Fargate, API Gateway) มากกว่าการ manage EC2 เอง — ใช้ keyword นี้ช่วยตัดตัวเลือก",
          "title": "Tips: ระวังคำว่า fully managed / serverless"
        }
      ]
    },
    {
      "id": "test-taking-strategy",
      "no": "04",
      "title": "กลยุทธ์ทำข้อสอบ (Test-Taking Strategy)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "การสอบ AWS ไม่ได้วัดแค่ความรู้ แต่วัด **การอ่านโจทย์และตัดสินใจภายใต้เวลาจำกัด** กลยุทธ์ที่ดีช่วยเพิ่มคะแนนได้แม้ในข้อที่ไม่มั่นใจ"
        },
        {
          "type": "heading",
          "text": "ขั้นตอนการตอบแต่ละข้อ"
        },
        {
          "type": "bulletList",
          "items": [
            "**อ่านโจทย์หา keyword/qualifier:** เช่น most cost-effective, least latency, real-time, highly available, most secure, minimal code change",
            "**ระบุสิ่งที่โจทย์ถามจริง** (requirement หลัก) ก่อนดูตัวเลือก",
            "**ใช้ elimination** ตัดตัวเลือกที่ผิดชัดเจน (เช่น ขัดหลัก security หรือไม่มีบริการนั้นจริง) ออกก่อน",
            "**ระวัง distractor** ตัวเลือกที่ฟังดูถูกแต่ไม่ตรง requirement หรือถูกแต่ไม่ใช่ best answer",
            "**เลือกคำตอบที่ตรงที่สุด** เมื่อหลายข้อ \"ทำได้\" ให้เลือกข้อที่ AWS แนะนำ (best practice)"
          ]
        },
        {
          "type": "heading",
          "text": "การบริหารเวลา"
        },
        {
          "type": "bulletList",
          "items": [
            "เฉลี่ย **~2 นาที/ข้อ** หากข้อไหนใช้เกิน 2-3 นาที ให้ **flag for review** แล้วไปต่อ",
            "ทำรอบแรกให้จบทุกข้อก่อน แล้วค่อยกลับมาที่ข้อ flag",
            "เหลือเวลา ~10-15 นาทีท้าย ใช้ทบทวนข้อที่ flag และตรวจว่า **ตอบครบทุกข้อ**"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ข้อสอบ AWS **ไม่หักคะแนนเมื่อตอบผิด (no negative marking)** ดังนั้น **ต้องตอบทุกข้อ** แม้ต้องเดา — การปล่อยว่างคือการเสียโอกาสได้คะแนนฟรี",
          "title": "Tips: ไม่มี penalty สำหรับการตอบผิด"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "AWS ชอบใส่ตัวเลือกที่ **ทำงานได้จริงทั้งคู่** แต่ข้อหนึ่ง over-engineered/แพง/ปลอดภัยน้อยกว่า ให้กลับไปดู qualifier ในโจทย์ (เช่น least cost) เพื่อตัดสิน — best answer ไม่ใช่แค่ correct answer",
          "title": "กับดัก: โจทย์มักมี 2 คำตอบที่ \"ถูก\""
        }
      ]
    },
    {
      "id": "common-traps",
      "no": "05",
      "title": "กับดักข้อสอบที่พบบ่อย (Common Distractors)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "การจำคู่บริการที่ **สับสนกันบ่อย** จะช่วยให้ตัด distractor ได้เร็ว ต่อไปนี้คือคู่ที่ข้อสอบ DVA-C03 ชอบนำมาหลอก"
        },
        {
          "type": "comparison",
          "headers": [
            "บริการ A",
            "บริการ B",
            "จุดต่างที่ต้องจำ"
          ],
          "rows": [
            [
              "SQS",
              "SNS",
              "SQS = queue (pull, 1 consumer/message); SNS = pub/sub (push, fan-out หลาย subscriber)"
            ],
            [
              "Secrets Manager",
              "Parameter Store",
              "Secrets Manager มี **automatic rotation** ในตัว; Parameter Store Standard ไม่มี (ฟรีกว่า)"
            ],
            [
              "buildspec.yml",
              "appspec.yml",
              "buildspec = **CodeBuild**; appspec = **CodeDeploy** (lifecycle hooks)"
            ],
            [
              "Reserved Concurrency",
              "Provisioned Concurrency",
              "Reserved = จำกัด/การันตีจำนวน concurrent; Provisioned = pre-warm แก้ **cold start**"
            ],
            [
              "LSI",
              "GSI",
              "LSI = sort key ใหม่, สร้างพร้อมตารางเท่านั้น; GSI = key ใหม่ทั้งหมด, สร้างได้ทุกเมื่อ, capacity แยก"
            ],
            [
              "STS",
              "IAM",
              "STS = **temporary** credentials (AssumeRole); IAM = identity & permission ถาวร"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ตัวเลือกที่ให้ **hardcode access key/secret key** ลงในโค้ดหรือ environment variable มัก **ผิดเสมอ** ในข้อ security คำตอบที่ถูกคือใช้ **IAM Role** (สำหรับ EC2/Lambda/ECS) หรือ temporary credentials ผ่าน STS",
          "title": "กับดัก: hardcode credentials"
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "ลำดับ: **Explicit Deny > Allow > Implicit Deny (default)** หากมี explicit deny ที่ใดที่หนึ่ง จะ override allow ทั้งหมดเสมอ — ข้อสอบชอบถาม scenario ที่มี policy ขัดกัน",
          "title": "จำหลัก IAM policy evaluation"
        }
      ]
    },
    {
      "id": "code-config-examples",
      "no": "06",
      "title": "ตัวอย่าง Config/Code ที่ต้องอ่านออก",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ข้อสอบมักแสดง **snippet ของ config หรือ policy** แล้วถามว่าทำอะไร หรือผิดตรงไหน ควรอ่าน structure ของไฟล์เหล่านี้ออก"
        },
        {
          "type": "heading",
          "text": "appspec.yml (CodeDeploy - EC2/On-premises)"
        },
        {
          "type": "code",
          "text": "version: 0.0\nos: linux\nfiles:\n  - source: /\n    destination: /var/www/html\nhooks:\n  BeforeInstall:\n    - location: scripts/install_deps.sh\n      timeout: 300\n      runas: root\n  ApplicationStart:\n    - location: scripts/start_server.sh\n      timeout: 300",
          "lang": "yaml"
        },
        {
          "type": "heading",
          "text": "buildspec.yml (CodeBuild)"
        },
        {
          "type": "code",
          "text": "version: 0.2\nphases:\n  install:\n    runtime-versions:\n      nodejs: 18\n  pre_build:\n    commands:\n      - npm install\n  build:\n    commands:\n      - npm run build\n  post_build:\n    commands:\n      - echo Build completed\nartifacts:\n  files:\n    - '**/*'\n  base-directory: dist",
          "lang": "yaml"
        },
        {
          "type": "heading",
          "text": "SAM template (serverless)"
        },
        {
          "type": "code",
          "text": "AWSTemplateFormatVersion: '2010-09-09'\nTransform: AWS::Serverless-2016-10-31\nResources:\n  MyFunction:\n    Type: AWS::Serverless::Function\n    Properties:\n      Handler: app.handler\n      Runtime: python3.12\n      MemorySize: 256\n      Timeout: 10\n      Events:\n        Api:\n          Type: Api\n          Properties:\n            Path: /hello\n            Method: get",
          "lang": "yaml"
        },
        {
          "type": "heading",
          "text": "IAM policy (least privilege ตัวอย่าง S3 read)"
        },
        {
          "type": "code",
          "text": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Effect\": \"Allow\",\n      \"Action\": [\"s3:GetObject\"],\n      \"Resource\": \"arn:aws:s3:::my-bucket/*\"\n    }\n  ]\n}",
          "lang": "json"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "หาก template มี **Transform: AWS::Serverless-2016-10-31** แสดงว่าเป็น **SAM template** ข้อสอบชอบถามว่าบรรทัดไหนทำให้ไฟล์เป็น SAM — คำตอบคือบรรทัด Transform นี้เอง",
          "title": "Tips: จำ Transform ของ SAM"
        }
      ]
    },
    {
      "id": "registration-after-exam",
      "no": "07",
      "title": "การลงทะเบียนสอบ & หลังสอบ (Registration & After)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "เมื่อพร้อมสอบ ให้จัดการเรื่อง logistics ให้เรียบร้อยเพื่อไม่ให้กระทบสมาธิวันสอบจริง"
        },
        {
          "type": "heading",
          "text": "การลงทะเบียน"
        },
        {
          "type": "bulletList",
          "items": [
            "ลงทะเบียนผ่าน **AWS Certification account** (Certification portal)",
            "Delivery provider คือ **Pearson VUE** เลือกได้ทั้ง **online proctored** (สอบที่บ้าน) หรือ **test center** (ศูนย์สอบ)",
            "Online proctored ต้องเตรียม **ห้องที่เงียบ โต๊ะโล่ง ID ยืนยันตัวตน** และ webcam",
            "สามารถขอ **accommodation** (เช่นเวลาเพิ่มสำหรับ non-native English) ได้ก่อนจองสอบ"
          ]
        },
        {
          "type": "heading",
          "text": "หลังสอบ"
        },
        {
          "type": "bulletList",
          "items": [
            "หลังกด submit จะเห็นสถานะ **pass/fail เบื้องต้น** ที่หน้าจอ",
            "**Score report อย่างเป็นทางการ** มาทีหลังใน AWS Certification account (ภายใน **5 วันทำการ** หลังสอบเสร็จ ตามนโยบาย AWS Certification) พร้อม section-level feedback ว่า domain ไหน meet/needs improvement",
            "ผ่านแล้วได้ **digital badge** (ผ่าน Credly) และสิทธิ์ส่วนลด exam ถัดไป (เคยมี 50% retake/discount voucher)",
            "Certification มีอายุ **3 ปี** ต้อง recertify ก่อนหมดอายุ",
            "ถ้าสอบไม่ผ่าน ต้องรอ **14 วัน (calendar days)** ก่อนสอบใหม่ ไม่จำกัดจำนวนครั้ง แต่ต้องจ่ายค่าสอบเต็มทุกครั้ง; สอบผ่านแล้วสอบข้อสอบเวอร์ชันเดิมซ้ำไม่ได้ภายใน 2 ปี"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "AWS **ไม่เปิดเผยว่าตอบผิดข้อไหน** score report ให้แค่ภาพรวมแต่ละ domain ว่า meet competencies หรือไม่ ใช้เป็น feedback กว้างๆ เท่านั้น",
          "title": "ไม่มีเฉลยรายข้อ"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "หากสอบแบบ online ให้รัน **system test ของ Pearson VUE** ล่วงหน้า และเตรียม internet สำรอง ปัญหา technical วันสอบเป็นสาเหตุยอดฮิตที่ทำให้เสียสมาธิหรือถูกยกเลิก",
          "title": "Tips สำหรับการสอบ: เช็ก system ก่อนวัน online proctored"
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "ข้อสอบ DVA-C03 มีคำถามทั้งหมด 65 ข้อ แต่มีกี่ข้อที่ถูกนำมาคิดคะแนนจริง?",
      "options": [
        "50 ข้อ (อีก 15 ข้อเป็น unscored)",
        "65 ข้อทั้งหมด",
        "40 ข้อ",
        "60 ข้อ"
      ],
      "answerIndex": 0,
      "explanation": "ข้อสอบ 65 ข้อ มี 50 ข้อที่คิดคะแนน (scored) และ 15 ข้อที่เป็น unscored/pretest questions ซึ่ง AWS ใช้ทดสอบคุณภาพคำถามในอนาคต ผู้สอบจะไม่รู้ว่าข้อไหนคิดคะแนน จึงต้องตั้งใจทำทุกข้อ"
    },
    {
      "q": "คะแนนผ่าน (passing score) ของ DVA-C03 คือเท่าไรจากสเกล 100-1000?",
      "options": [
        "700",
        "750",
        "720",
        "800"
      ],
      "answerIndex": 2,
      "explanation": "คะแนนผ่านคือ 720 จากสเกล 100-1000 โดยใช้ scaled scoring ไม่ใช่เปอร์เซ็นต์ตรงๆ เพราะคำถามแต่ละชุดมีความยากต่างกัน AWS จึงปรับ (scaled) ให้ยุติธรรม"
    },
    {
      "q": "Domain ใดมีน้ำหนักมากที่สุดในข้อสอบ DVA-C03?",
      "options": [
        "Domain 2: Security (26%)",
        "Domain 3: Testing and Deployment (22%)",
        "Domain 4: Troubleshooting and Optimization (22%)",
        "Domain 1: Development with AWS Services (30%)"
      ],
      "answerIndex": 3,
      "explanation": "Domain 1 Development with AWS Services มีน้ำหนัก 30% มากที่สุด ครอบคลุม Lambda, DynamoDB, API Gateway, SQS/SNS การพัฒนา application โดยตรง รองลงมาคือ Security 26%, Testing and Deployment 22% และ Troubleshooting and Optimization 22%"
    },
    {
      "q": "เวลาในการทำข้อสอบ DVA-C03 คือเท่าไร?",
      "options": [
        "90 นาที",
        "120 นาที",
        "180 นาที",
        "130 นาที"
      ],
      "answerIndex": 3,
      "explanation": "เวลาสอบคือ 130 นาที สำหรับ 65 ข้อ เฉลี่ยประมาณ 2 นาทีต่อข้อ จึงควรบริหารเวลาให้ดี ไม่ติดอยู่กับข้อยากนานเกินไป ให้ flag for review ไว้ก่อน"
    },
    {
      "q": "คำถามแบบ multiple response ในข้อสอบ AWS โดยทั่วไปต้องเลือกคำตอบอย่างไร?",
      "options": [
        "เลือก 1 คำตอบที่ถูกที่สุด",
        "เลือก 2 หรือมากกว่า ตามที่โจทย์ระบุจำนวน (เช่น Choose TWO)",
        "เลือกทุกข้อที่เกี่ยวข้องโดยไม่จำกัดจำนวน",
        "ห้ามมีในข้อสอบ DVA-C03"
      ],
      "answerIndex": 1,
      "explanation": "Multiple response จะระบุชัดเจนว่าให้เลือกกี่ข้อ เช่น (Choose TWO) หรือ (Choose THREE) ต้องเลือกให้ครบตามจำนวน หากเลือกผิดจำนวนหรือมีข้อผิดปนจะไม่ได้คะแนนข้อนั้น (ไม่มี partial credit)"
    },
    {
      "q": "กลยุทธ์ที่ดีที่สุดเมื่อเจอคำถามที่ยาวและซับซ้อนในข้อสอบคืออะไร?",
      "options": [
        "อ่านตัวเลือกก่อนแล้วค่อยอ่านโจทย์",
        "มองหา keyword ในโจทย์ (เช่น least cost, most secure, real-time) แล้วตัดตัวเลือกที่ผิดออก",
        "เดาทันทีเพื่อประหยัดเวลา",
        "ข้ามไปทำข้ออื่นทั้งหมดก่อน"
      ],
      "answerIndex": 1,
      "explanation": "กลยุทธ์ที่ดีคือมองหา keyword/qualifier ในโจทย์ เช่น most cost-effective, least operational overhead, real-time, fully managed แล้วใช้เทคนิค elimination ตัดตัวเลือกที่ผิดชัดเจนออกก่อน เพิ่มโอกาสตอบถูกแม้ไม่แน่ใจ 100%"
    },
    {
      "q": "ผู้สมัครต้องการ deploy Lambda function โดยมี dependencies ขนาดใหญ่ (เช่น library 200MB) วิธีที่เหมาะสมที่สุดคือ?",
      "options": [
        "เพิ่ม memory ของ Lambda เป็น 10GB",
        "Hardcode library ลงใน environment variables",
        "ใช้ Lambda Layers เพื่อแยก dependencies ออกจาก function code",
        "ใช้ EC2 แทน Lambda"
      ],
      "answerIndex": 2,
      "explanation": "Lambda Layers ใช้แยก dependencies/libraries ออกจาก code หลัก ทำให้ deployment package เล็กลง และแชร์ layer ข้าม function ได้ ส่วน memory ไม่เกี่ยวกับขนาด dependencies และ environment variables มีลิมิตขนาดเล็ก (4KB)"
    },
    {
      "q": "ใน DynamoDB ความแตกต่างหลักระหว่าง LSI และ GSI คืออะไร?",
      "options": [
        "LSI สร้างได้หลังตารางถูกสร้าง ส่วน GSI ต้องสร้างพร้อมตาราง",
        "ทั้งคู่เหมือนกันทุกประการ",
        "GSI รองรับเฉพาะ strong consistency",
        "LSI ใช้ partition key เดิมแต่เปลี่ยน sort key และต้องสร้างพร้อมตาราง ส่วน GSI ใช้ key ใหม่และสร้างได้ทุกเมื่อ"
      ],
      "answerIndex": 3,
      "explanation": "LSI (Local Secondary Index) ใช้ partition key เดียวกับตารางหลักแต่เปลี่ยน sort key และต้องสร้างพร้อมตอนสร้างตารางเท่านั้น แชร์ capacity กับตารางหลัก ส่วน GSI (Global Secondary Index) มี partition/sort key ใหม่ได้ สร้าง/ลบได้ทุกเมื่อ มี capacity แยกของตัวเอง และรองรับเฉพาะ eventual consistency"
    },
    {
      "q": "Application ต้องการ decouple components และรับประกันว่า message ถูกประมวลผลตามลำดับ (ordering) แบบ exactly-once ควรใช้บริการใด?",
      "options": [
        "SQS FIFO Queue",
        "SQS Standard Queue",
        "SNS Standard Topic",
        "Amazon Data Firehose"
      ],
      "answerIndex": 0,
      "explanation": "SQS FIFO Queue รับประกัน ordering (First-In-First-Out) และ exactly-once processing ส่วน SQS Standard เป็น best-effort ordering และ at-least-once delivery (อาจมี duplicate) SNS เป็น pub/sub ไม่ใช่ queue สำหรับ ordered processing"
    },
    {
      "q": "เมื่อ EC2 instance ต้องการเข้าถึง S3 bucket แนวปฏิบัติด้านความปลอดภัยที่ดีที่สุดคืออะไร?",
      "options": [
        "Hardcode access key และ secret key ลงในโค้ด",
        "เก็บ credentials ใน environment variables",
        "สร้าง IAM user และแชร์ credentials ผ่าน S3",
        "ใช้ IAM Role attached กับ EC2 instance"
      ],
      "answerIndex": 3,
      "explanation": "แนวปฏิบัติที่ดีที่สุดคือใช้ IAM Role ผูกกับ EC2 instance ซึ่งให้ temporary credentials ผ่าน instance metadata และ rotate อัตโนมัติ ไม่ต้อง hardcode key ใดๆ การ hardcode หรือเก็บ key ในโค้ด/env เป็นกับดักข้อสอบที่ผิดด้านความปลอดภัยเสมอ"
    },
    {
      "q": "ใน CodeDeploy ไฟล์ใดใช้กำหนด lifecycle hooks และวิธี deploy application?",
      "options": [
        "buildspec.yml",
        "template.yaml",
        "Dockerfile",
        "appspec.yml"
      ],
      "answerIndex": 3,
      "explanation": "appspec.yml (หรือ appspec.json) เป็นไฟล์ของ CodeDeploy ที่กำหนดว่า deploy ไฟล์ไปที่ไหน และ lifecycle event hooks เช่น BeforeInstall, AfterInstall, ApplicationStart ส่วน buildspec.yml เป็นของ CodeBuild และ template.yaml เป็นของ SAM/CloudFormation"
    },
    {
      "q": "ไฟล์ buildspec.yml ใช้กับบริการใด?",
      "options": [
        "CodeBuild",
        "CodeDeploy",
        "CloudFormation",
        "Elastic Beanstalk"
      ],
      "answerIndex": 0,
      "explanation": "buildspec.yml เป็น build specification ของ CodeBuild กำหนด phases (install, pre_build, build, post_build) และ artifacts ที่จะ output ส่วน appspec.yml เป็นของ CodeDeploy เป็นกับดักข้อสอบที่ต้องแยกให้ออก"
    },
    {
      "q": "ต้องการเข้ารหัส (encrypt) ข้อมูลที่อ่อนไหวและจัดการ key อย่างปลอดภัยพร้อม audit ผ่าน CloudTrail ควรใช้บริการใด?",
      "options": [
        "S3 bucket policy",
        "IAM policy",
        "AWS KMS",
        "AWS WAF"
      ],
      "answerIndex": 2,
      "explanation": "AWS KMS (Key Management Service) จัดการ encryption keys แบบ centralized รองรับ envelope encryption, key rotation และทุกการเรียกใช้ key ถูก log ผ่าน CloudTrail เพื่อ audit ได้ ส่วน IAM/bucket policy ควบคุม access ไม่ใช่ encryption โดยตรง"
    },
    {
      "q": "AWS STS ใช้สำหรับอะไรในบริบทของ IAM?",
      "options": [
        "จัดเก็บไฟล์แบบ object storage",
        "ออก temporary security credentials เช่นผ่าน AssumeRole",
        "Monitor metrics ของ application",
        "Build container images"
      ],
      "answerIndex": 1,
      "explanation": "AWS STS (Security Token Service) ออก temporary, limited-privilege credentials ผ่าน operations เช่น AssumeRole, AssumeRoleWithWebIdentity (สำหรับ federated/Cognito), GetSessionToken ใช้สำหรับ cross-account access และ identity federation"
    },
    {
      "q": "ใน SAM template ค่า Transform ที่ต้องระบุที่ส่วนบนสุดคืออะไร?",
      "options": [
        "AWS::Serverless::Function",
        "AWS::CloudFormation::Stack",
        "AWS::Serverless-2016-10-31",
        "SAM::2020"
      ],
      "answerIndex": 2,
      "explanation": "SAM template ต้องมีบรรทัด Transform: AWS::Serverless-2016-10-31 เพื่อบอก CloudFormation ว่าให้ expand SAM shorthand resources (เช่น AWS::Serverless::Function) เป็น CloudFormation resources เต็มรูปแบบ หากขาดบรรทัดนี้ template จะไม่ทำงานเป็น SAM"
    },
    {
      "q": "ต้องการ deploy application เวอร์ชันใหม่บน EC2 โดยลด downtime และสามารถ rollback เร็วที่สุด ควรใช้ deployment strategy ใด?",
      "options": [
        "In-place deployment",
        "Blue/Green deployment",
        "Manual deployment",
        "Rolling with single batch"
      ],
      "answerIndex": 1,
      "explanation": "Blue/Green deployment สร้าง environment ใหม่ (green) ขนานกับของเดิม (blue) เมื่อทดสอบผ่านจึงสลับ traffic ทำให้ downtime ต่ำและ rollback ได้ทันทีโดยสลับกลับไป blue ส่วน in-place แทนที่ของเดิมโดยตรง rollback ช้ากว่าและเสี่ยง downtime"
    },
    {
      "q": "API Gateway ต้องการ cache ผลลัพธ์เพื่อลด load ที่ backend และลด latency ควรใช้ feature ใด?",
      "options": [
        "Lambda Authorizer",
        "API Gateway Caching (stage-level cache)",
        "Usage Plans",
        "CORS configuration"
      ],
      "answerIndex": 1,
      "explanation": "API Gateway มี caching ระดับ stage ที่เก็บ response ตาม TTL ลดจำนวน request ที่ส่งไป backend และลด latency ส่วน Usage Plans ใช้ควบคุม throttling/quota ต่อ API key และ Lambda Authorizer ใช้ทำ authentication ไม่ใช่ cache"
    },
    {
      "q": "หลังจากทำข้อสอบเสร็จและกด submit ผู้สอบจะได้รับผลอย่างไร?",
      "options": [
        "เห็นผล pass/fail เบื้องต้น แต่ score report อย่างเป็นทางการมาทีหลังผ่าน AWS Certification account",
        "เห็นคะแนนละเอียดทุกข้อทันทีว่าข้อไหนถูกผิด",
        "ต้องรอ 30 วันถึงจะรู้ผล",
        "ต้องสอบใหม่เพื่อดูคะแนน"
      ],
      "answerIndex": 0,
      "explanation": "โดยทั่วไปหลัง submit จะเห็นสถานะ pass/fail เบื้องต้น และ AWS จะส่งผลอย่างเป็นทางการ (พร้อม score และ section feedback ว่า domain ไหนแข็ง/อ่อน) ผ่าน AWS Certification account ภายในไม่กี่วัน ไม่มีการเฉลยรายข้อว่าตอบผิดข้อไหน"
    },
    {
      "q": "ผู้สมัครสอบ DVA-C03 ปัจจุบันลงทะเบียนสอบผ่านผู้ให้บริการ delivery รายใด?",
      "options": [
        "เฉพาะที่ AWS office",
        "Coursera",
        "เฉพาะ PSI เท่านั้น",
        "Pearson VUE (รวม online proctored และ test center)"
      ],
      "answerIndex": 3,
      "explanation": "ปัจจุบัน AWS Certification ลงทะเบียนผ่าน AWS Certification account ซึ่งใช้ Pearson VUE เป็น delivery provider รองรับทั้ง online proctored exam (สอบที่บ้าน) และ test center (เดิม PSI เคยเป็นอีกตัวเลือก แต่ AWS ได้รวมไปใช้ Pearson VUE)"
    },
    {
      "q": "เมื่อไม่แน่ใจคำตอบและใกล้หมดเวลา กลยุทธ์ใดเหมาะสมที่สุด?",
      "options": [
        "ใช้ flag for review และต้องตอบทุกข้อก่อนหมดเวลาเพราะไม่มีการหักคะแนนผิด",
        "ปล่อยข้อนั้นว่างไว้",
        "ตอบ A ทุกข้อที่ไม่รู้",
        "ออกจากห้องสอบ"
      ],
      "answerIndex": 0,
      "explanation": "ข้อสอบ AWS ไม่มี penalty สำหรับการตอบผิด (no negative marking) จึงควรตอบทุกข้อแม้เดา และใช้ feature flag for review เพื่อ mark ข้อที่ไม่แน่ใจไว้กลับมาดูภายหลัง การปล่อยว่างคือเสียโอกาสได้คะแนนฟรี"
    },
    {
      "q": "Domain ที่เกี่ยวกับการ debug error, วิเคราะห์ logs ด้วย CloudWatch และ X-Ray จัดอยู่ใน domain ใด?",
      "options": [
        "Domain 4: Troubleshooting and Optimization",
        "Domain 1: Development",
        "Domain 2: Security",
        "Domain 3: Testing and Deployment"
      ],
      "answerIndex": 0,
      "explanation": "Domain 4 Troubleshooting and Optimization (22%) ครอบคลุมการ debug, root cause analysis, การใช้ CloudWatch Logs/Metrics, X-Ray สำหรับ tracing และการ optimize performance ของ application"
    },
    {
      "q": "ใน Lambda การลด cold start สำหรับ function ที่ต้องการ latency ต่ำคงที่ ควรใช้ feature ใด?",
      "options": [
        "Reserved Concurrency",
        "Lambda Layers",
        "Dead Letter Queue",
        "Provisioned Concurrency"
      ],
      "answerIndex": 3,
      "explanation": "Provisioned Concurrency เตรียม execution environment ไว้ล่วงหน้า (pre-warmed) ทำให้ไม่มี cold start เหมาะกับ latency-sensitive application ส่วน Reserved Concurrency เป็นการ จำกัด/การันตีจำนวน concurrent executions ไม่ได้แก้ cold start โดยตรง"
    },
    {
      "q": "ต้องการเก็บ database credentials อย่างปลอดภัยและ rotate อัตโนมัติ ควรใช้บริการใด?",
      "options": [
        "AWS Secrets Manager",
        "Systems Manager Parameter Store (Standard)",
        "S3 bucket แบบ encrypted",
        "DynamoDB table"
      ],
      "answerIndex": 0,
      "explanation": "AWS Secrets Manager ออกแบบมาเก็บ secrets เช่น DB credentials โดยเฉพาะ และรองรับ automatic rotation ผ่าน Lambda ในตัว ส่วน Parameter Store เก็บ config/secret ได้แต่ไม่มี built-in rotation (ต้องทำเอง) เป็นจุดที่ข้อสอบชอบถามแยกความต่าง"
    }
  ]
};

export default topic;
