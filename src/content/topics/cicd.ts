import type { Topic } from "../types";

const topic: Topic = {
  "slug": "cicd",
  "no": "21",
  "title": "AWS CICD",
  "subtitle": "AWS Developer Tools & CI/CD Pipeline",
  "category": "devtools",
  "icon": "GitBranch",
  "summary": "CodeCommit, CodeBuild (buildspec), CodeDeploy (appspec/lifecycle hooks), CodePipeline, CodeArtifact, CodeGuru",
  "readMin": 11,
  "sections": [
    {
      "id": "cicd-concepts",
      "no": "01",
      "title": "แนวคิด CI/CD (Continuous Integration / Delivery / Deployment)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**CI/CD** คือแนวคิดที่ทำให้การ build, test, และ deploy โค้ดเป็นแบบอัตโนมัติ เพื่อปล่อยซอฟต์แวร์ได้บ่อยและปลอดภัยขึ้น ก่อนจะเข้าบริการแต่ละตัวของ AWS ต้องแยกให้ออกว่า **CI**, **Continuous Delivery**, และ **Continuous Deployment** ต่างกันตรงไหน เพราะข้อสอบชอบถามเชิงนิยาม"
        },
        {
          "type": "subCard",
          "title": "Continuous Integration (CI)",
          "desc": "นักพัฒนา push โค้ดเข้า code repository (เช่น CodeCommit/GitHub) บ่อยๆ จากนั้น build server (เช่น **CodeBuild**) จะ build + test โค้ดอัตโนมัติ แล้วรายงานผล feedback กลับให้เร็ว เป้าหมายคือ หา bug เร็ว, release เร็ว, deliver บ่อย"
        },
        {
          "type": "subCard",
          "title": "Continuous Delivery",
          "desc": "ทำให้ซอฟต์แวร์ release ออกได้ \"บ่อยและเชื่อถือได้\" โดยทำ deployment ให้เป็นอัตโนมัติ แต่ขั้นตอน push สู่ production ยังต้องมี **manual approval** (มนุษย์กดอนุมัติ)"
        },
        {
          "type": "subCard",
          "title": "Continuous Deployment",
          "desc": "ทุกอย่างอัตโนมัติเต็มรูปแบบ ไปจนถึง production โดย **ไม่มี manual approval** ถ้าผ่าน test ทั้งหมด โค้ดจะ deploy ขึ้น production เอง"
        },
        {
          "type": "comparison",
          "headers": [
            "บริการ AWS",
            "หน้าที่หลัก",
            "เทียบกับเครื่องมือทั่วไป"
          ],
          "rows": [
            [
              "CodeCommit",
              "Source / Git repository (managed)",
              "GitHub / GitLab"
            ],
            [
              "CodeBuild",
              "Build & Test โค้ด",
              "Jenkins build / CircleCI"
            ],
            [
              "CodeDeploy",
              "Deploy ไปยัง EC2/Lambda/ECS/On-prem",
              "Ansible / manual deploy"
            ],
            [
              "CodePipeline",
              "Orchestrate ทุก stage เข้าด้วยกัน",
              "Jenkins Pipeline"
            ],
            [
              "CodeArtifact",
              "เก็บ & แชร์ software packages/dependencies",
              "Nexus / Artifactory"
            ],
            [
              "CodeGuru",
              "ML-powered code review & profiling",
              "SonarQube + APM"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำสูตร: Continuous Delivery = มี manual approval ก่อนขึ้น prod, Continuous Deployment = ไม่มี manual approval (อัตโนมัติเต็มถึง prod). ข้อสอบชอบสลับสองคำนี้",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "codecommit",
      "no": "02",
      "title": "CodeCommit (Git Repository & Authentication)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**CodeCommit** เป็น managed Git repository บน AWS — โค้ดเก็บใน private repos, scalable, integrate กับ IAM, และ encrypted (KMS) โดยอัตโนมัติ ไม่มี size limit ของ repo ตามที่ต้องจำเชิงตัวเลข แต่จุดที่ออกสอบจริงคือ **การ authenticate** และ **notifications**"
        },
        {
          "type": "heading",
          "text": "วิธี Authentication เข้า CodeCommit"
        },
        {
          "type": "bulletList",
          "items": [
            "**SSH Keys** — ผู้ใช้ configure SSH key ที่ผูกกับ IAM User (จัดการในหน้า IAM)",
            "**HTTPS** — ใช้ AWS CLI Credential helper หรือ **Git Credentials** (HTTPS Git credentials ที่ generate ให้ IAM User)",
            "**ห้าม** ใช้ username/password ของ AWS Console ตรงๆ และ **ไม่ใช้** access keys ในการ git clone โดยตรง"
          ]
        },
        {
          "type": "heading",
          "text": "Authorization & Encryption"
        },
        {
          "type": "bulletList",
          "items": [
            "ควบคุมสิทธิ์ด้วย **IAM Policies** (เช่น จำกัด branch ที่ push ได้ด้วย IAM condition)",
            "Encryption at rest ด้วย **AWS KMS**, in transit ด้วย HTTPS/SSH",
            "Cross-account access ทำผ่าน **IAM Roles + STS (AssumeRole)** — ไม่ใช่การแชร์ credentials"
          ]
        },
        {
          "type": "heading",
          "text": "Notifications & Integrations"
        },
        {
          "type": "paragraph",
          "text": "CodeCommit ส่ง event ได้ผ่าน **SNS / AWS Lambda / EventBridge** เช่น เมื่อมีคน push, มี pull request, หรือ comment. เคสที่ใช้ SNS/Lambda มักเป็น: ป้องกัน branch หลัก, แจ้งเตือน deletion, trigger external build."
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ถ้าโจทย์ถามว่าจะให้ user เข้าถึง CodeCommit อย่างปลอดภัย อย่าเลือกคำตอบที่ใช้ IAM access key/secret key กับ git clone หรือใช้ root user — คำตอบที่ถูกคือ Git credentials over HTTPS หรือ SSH keys associated กับ IAM user",
          "title": "กับดักข้อสอบ"
        },
        {
          "type": "callout",
          "variant": "note",
          "title": "สถานะ CodeCommit และ CodeConnections",
          "body": "**กรกฎาคม 2024** AWS ปิด CodeCommit สำหรับ **ลูกค้าใหม่** (สร้าง repo ใหม่ไม่ได้ถ้าไม่เคยใช้มาก่อน) ส่วน **ลูกค้าเดิมยังใช้งานได้ตามปกติ** ต่อมาเมื่อ **24 พฤศจิกายน 2025** AWS ประกาศให้ CodeCommit **กลับมาเป็น General Availability** และเปิดรับลูกค้าใหม่อีกครั้ง. ในทางปฏิบัติ source ที่พบบ่อยของ CodePipeline คือ **GitHub / GitLab / Bitbucket** ที่เชื่อมผ่าน **AWS CodeConnections** (เดิมชื่อ **CodeStar Connections** — resource เก่าที่ใช้ namespace `codestar-connections` ยังใช้ได้) ซึ่งเป็น resource ที่มี ARN ใช้ร่วมกับ CodePipeline/CodeBuild/CodeDeploy ได้โดยไม่ต้องเก็บ token เอง. เนื้อหา CodeCommit (authentication, IAM, notifications) ยังอยู่ในขอบเขต DVA-C02"
        }
      ]
    },
    {
      "id": "codepipeline",
      "no": "03",
      "title": "CodePipeline (Orchestration)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**CodePipeline** เป็นเครื่องมือ orchestrate workflow CI/CD แบบ visual — ร้อย stage ต่างๆ เข้าด้วยกัน: **Source → Build → Test → Deploy** (และ stage อื่นๆ ที่กำหนดเอง) เป็น backbone ที่เชื่อม CodeCommit/CodeBuild/CodeDeploy เข้าด้วยกัน"
        },
        {
          "type": "heading",
          "text": "องค์ประกอบหลัก"
        },
        {
          "type": "bulletList",
          "items": [
            "**Stages** — ขั้นตอนใน pipeline (Source, Build, Deploy ฯลฯ) แต่ละ stage มี action ได้หลายตัว (sequential/parallel)",
            "**Artifacts** — output ของแต่ละ stage ถูกเก็บใน **Amazon S3** แล้วส่งต่อเป็น input ให้ stage ถัดไป (ผ่าน artifact store ที่เป็น S3 bucket)",
            "**Manual Approval** — เพิ่ม action ประเภท approval เพื่อให้คนกดอนุมัติก่อนไป stage ถัดไป (= Continuous Delivery)",
            "**EventBridge** — trigger pipeline เมื่อมี event (เช่น push เข้า CodeCommit) เป็นวิธีที่แนะนำแทน polling"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ถ้า pipeline ทำงาน fail ให้ตรวจ CloudWatch Events/EventBridge และ IAM Role/Service Role ของ CodePipeline ก่อน. ถ้า stage ไม่ trigger เมื่อ push code คำตอบมักเป็น EventBridge rule (ไม่ใช่ periodic polling). ปัญหา 'pipeline ทำไม่ได้บาง action' มักเป็น permission ใน service role",
          "title": "กับดักข้อสอบ: pipeline หยุดที่ stage หนึ่ง"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "Artifacts ระหว่าง stage เก็บใน S3 เสมอ (ต้องให้ S3 bucket encryption/permission ถูก). ใช้ EventBridge เพื่อ start pipeline แบบ event-driven. Manual approval action เป็นกุญแจของ Continuous Delivery",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "codepipeline-triggers-actions",
      "title": "CodePipeline: Triggers, Action Types & Troubleshooting",
      "blocks": [
        {
          "type": "heading",
          "text": "วิธี trigger pipeline"
        },
        {
          "type": "bulletList",
          "items": [
            "**Events (EventBridge / connection)**: **แนะนำ** ตรวจจับการเปลี่ยนแปลงทันที  |  **Webhooks**: สำหรับ GitHub/Bitbucket/GitLab ผ่าน connection  |  **Polling**: ไม่แนะนำ (ใช้กับ S3/CodeCommit แบบเดิม)"
          ]
        },
        {
          "type": "heading",
          "text": "Action types"
        },
        {
          "type": "bulletList",
          "items": [
            "**Source**: CodeCommit, S3, ECR, GitHub/Bitbucket  |  **Build**: CodeBuild, Jenkins  |  **Test**: CodeBuild, Device Farm",
            "**Deploy**: CloudFormation, CodeDeploy, ECS, Elastic Beanstalk, S3  |  **Invoke**: Lambda, Step Functions",
            "**Manual approval**: ผู้อนุมัติต้องมี `codepipeline:GetPipeline` และ `codepipeline:PutApprovalResult` (ใส่ที่ **source stage ไม่ได้**)",
            "**CloudFormation action**: `CREATE_UPDATE`, `DELETE_ONLY` ฯลฯ ใช้ deploy stack จาก pipeline"
          ]
        },
        {
          "type": "heading",
          "text": "Troubleshooting"
        },
        {
          "type": "bulletList",
          "items": [
            "pipeline/stage/action fail จะส่ง **EventBridge event** ให้ตั้ง alarm/notification ได้  |  **CloudTrail** บันทึก API call ของ pipeline เพื่อ audit"
          ]
        }
      ],
      "no": "04"
    },
    {
      "id": "codebuild-buildspec",
      "no": "05",
      "title": "CodeBuild & buildspec.yml (จุดออกสอบหนัก)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**CodeBuild** เป็น fully managed build service — compile source, run tests, สร้าง artifacts. ไม่ต้องจัดการ build server เอง, จ่ายตามเวลาที่ใช้ (per-minute). Source มาจาก CodeCommit/S3/GitHub/Bitbucket. คำสั่ง build ถูกนิยามใน **buildspec.yml** ที่อยู่ที่ **root ของ source code** (หรือกำหนด inline ก็ได้)"
        },
        {
          "type": "heading",
          "text": "Phases ใน buildspec.yml (ต้องจำลำดับ)"
        },
        {
          "type": "bulletList",
          "items": [
            "**install** — ติดตั้ง dependencies/packages ที่ build environment ต้องใช้",
            "**pre_build** — คำสั่งก่อน build เช่น login เข้า ECR, npm install",
            "**build** — คำสั่ง build จริง เช่น mvn package, docker build",
            "**post_build** — งานหลัง build เช่น docker push, สร้าง artifact, ส่ง notification",
            "**env** — กำหนด environment variables (plaintext / parameter-store / secrets-manager)",
            "**artifacts** — ระบุไฟล์ output ที่จะส่งไปเก็บใน S3",
            "**cache** — ระบุไฟล์/โฟลเดอร์ที่จะ cache ไป S3 เพื่อ build ครั้งหน้าเร็วขึ้น"
          ]
        },
        {
          "type": "code",
          "text": "version: 0.2\n\nenv:\n  variables:\n    JAVA_HOME: \"/usr/lib/jvm/java-11\"\n  parameter-store:\n    LOGIN_PASSWORD: /CodeBuild/dockerLoginPassword   # จาก SSM Parameter Store\n  secrets-manager:\n    DB_PASSWORD: prod/db:password                    # จาก Secrets Manager\n\nphases:\n  install:\n    runtime-versions:\n      java: corretto11\n    commands:\n      - echo Installing dependencies...\n  pre_build:\n    commands:\n      - echo Logging in to Amazon ECR...\n      - aws ecr get-login-password | docker login --username AWS --password-stdin $REPO_URI\n  build:\n    commands:\n      - echo Build started\n      - mvn package\n  post_build:\n    commands:\n      - echo Build completed, pushing image...\n      - docker push $REPO_URI:latest\n\nartifacts:\n  files:\n    - target/my-app.jar\n    - appspec.yml\n  base-directory: .\n\ncache:\n  paths:\n    - '/root/.m2/**/*'",
          "lang": "yaml"
        },
        {
          "type": "heading",
          "text": "Environment Variables & Secrets"
        },
        {
          "type": "bulletList",
          "items": [
            "**variables** — ค่า plaintext (ห้ามเก็บ secret ที่นี่)",
            "**parameter-store** — ดึงค่าจาก **SSM Parameter Store**",
            "**secrets-manager** — ดึงค่าจาก **AWS Secrets Manager** (เหมาะกับ password/credential ที่ rotate)"
          ]
        },
        {
          "type": "heading",
          "text": "Local Build, VPC & Caching"
        },
        {
          "type": "bulletList",
          "items": [
            "**Local Build** — ทำได้โดยติดตั้ง **CodeBuild Agent** บนเครื่อง (รันใน Docker) เพื่อ debug buildspec ลึกๆ ก่อน push",
            "CodeBuild สามารถรันใน **VPC** เพื่อเข้าถึง resource ส่วนตัว (RDS, ElastiCache, internal service)",
            "Caching เก็บได้ที่ **S3** (เช่น dependencies) หรือ **local cache** เพื่อลดเวลา build",
            "Build environment เป็น Docker — ใช้ image ของ AWS หรือ custom image ของเราเองจาก ECR ได้"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ถ้าโจทย์ให้เก็บ DB password/API key สำหรับใช้ตอน build อย่าเลือก plaintext variables ใน buildspec — เลือก parameter-store (SSM) หรือ secrets-manager. ถ้าต้องการ rotation อัตโนมัติ ตอบ Secrets Manager",
          "title": "กับดักข้อสอบ (env vars vs secrets)"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำว่า buildspec.yml ต้องอยู่ที่ root ของ source. ถ้า build ช้าเพราะ download dependencies ทุกครั้ง คำตอบคือเพิ่ม cache (S3/local). ถ้า build ต้องเข้าถึง RDS ภายใน VPC ต้อง configure ให้ CodeBuild รันใน VPC",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "bulletList",
          "items": [
            "**CodeBuild ใน VPC**: default build รัน **นอก VPC** ถ้าต้องเข้าถึง RDS/ElastiCache ใน private subnet ต้องตั้ง VPC config และเลือก **private subnet** + **NAT gateway** (เพื่อออก internet) ห้ามใช้ internet gateway แทน NAT",
            "**Logs**: ส่งไป **CloudWatch Logs** และ/หรือ **S3**  |  **Artifacts** ใน S3 เข้ารหัสด้วย **KMS**  |  ความล้มเหลวแจ้งผ่าน **EventBridge/alarm**"
          ]
        }
      ]
    },
    {
      "id": "codedeploy-appspec",
      "no": "06",
      "title": "CodeDeploy: appspec.yml, Deployment Types & Configs",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**CodeDeploy** ทำหน้าที่ deploy application อัตโนมัติไปยัง **EC2, on-premises, AWS Lambda, และ ECS** ต้องติดตั้ง **CodeDeploy Agent** บน EC2/on-prem (ไม่ต้องสำหรับ Lambda/ECS). ไฟล์คุม deploy คือ **appspec.yml** — ตำแหน่งและเนื้อหาขึ้นกับ compute platform"
        },
        {
          "type": "heading",
          "text": "Deployment Type: In-place vs Blue/Green"
        },
        {
          "type": "comparison",
          "headers": [
            "หัวข้อ",
            "In-place",
            "Blue/Green"
          ],
          "rows": [
            [
              "วิธีทำ",
              "deploy ทับ instances เดิม",
              "สร้างชุดใหม่ (green) แล้วสลับ traffic"
            ],
            [
              "รองรับ platform",
              "EC2/On-prem เท่านั้น",
              "EC2 (ผ่าน ASG/ELB), Lambda, ECS"
            ],
            [
              "Downtime/ความเสี่ยง",
              "มีโอกาส downtime ระหว่าง deploy",
              "ลด downtime, rollback ง่าย (สลับกลับ)"
            ],
            [
              "ค่าใช้จ่าย",
              "ถูกกว่า (ไม่เพิ่ม instance)",
              "แพงกว่าชั่วคราว (รันสองชุด)"
            ]
          ]
        },
        {
          "type": "heading",
          "text": "Deployment Configurations (ความเร็วในการกระจาย traffic)"
        },
        {
          "type": "bulletList",
          "items": [
            "**AllAtOnce** — deploy ทุก instance พร้อมกัน เร็วสุด แต่ downtime สูง เสี่ยงสุด",
            "**HalfAtATime** — ครั้งละ 50% ของ instances",
            "**OneAtATime** — ครั้งละ 1 instance ช้าสุด แต่ปลอดภัยสุด",
            "**Canary** (Lambda/ECS) — ปล่อย traffic เป็น 2 ก้อน เช่น Canary10Percent5Minutes (10% ก่อน รอ 5 นาที แล้วปล่อยที่เหลือ)",
            "**Linear** (Lambda/ECS) — ปล่อย traffic เพิ่มเท่าๆ กันทุกช่วงเวลา เช่น Linear10PercentEvery3Minutes",
            "**AllAtOnce** สำหรับ Lambda/ECS = สลับทั้งหมดทันที"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "สำหรับ Lambda/ECS, appspec.yml ใช้ระบุ resource (function/task definition) และ hooks ต่างกัน เช่น Lambda มี BeforeAllowTraffic, AfterAllowTraffic; ECS มี BeforeInstall, AfterInstall, AfterAllowTestTraffic, BeforeAllowTraffic, AfterAllowTraffic. EC2 hooks (BeforeInstall/ApplicationStart) ใช้ไม่ได้กับ Lambda/ECS",
          "title": "appspec สำหรับ Lambda / ECS"
        },
        {
          "type": "bulletList",
          "items": [
            "**EC2/on-prem**: ไฟล์ต้องชื่อ **`appspec.yml`** (YAML) และอยู่ที่ **root ของ revision/source** ไม่เช่นนั้น deployment fail (ใช้ section `files` + `hooks`) | **Lambda/ECS**: ใช้ YAML หรือ JSON ก็ได้ (`Resources` + `Hooks`)",
            "**On-premises**: ต้องลง CodeDeploy agent และ **register instance** (`aws deploy register-on-premises-instance`) | **Deployment group** ระบุเป้าหมายด้วย **tag** ได้"
          ]
        },
        {
          "type": "heading",
          "text": "Rollback"
        },
        {
          "type": "bulletList",
          "items": [
            "Rollback เกิดได้ทั้ง **อัตโนมัติ** (เมื่อ deployment fail หรือ CloudWatch Alarm trigger) หรือ **manual**",
            "CodeDeploy rollback = deploy revision ที่ดี \"ก่อนหน้า\" ใหม่อีกครั้ง (re-deploy last known good) ไม่ใช่การ restore snapshot"
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "**CodeDeploy กับ ECS** ทำ **blue/green เท่านั้น** (ไม่มี in-place) config สำเร็จรูป เช่น `ECSLinear10PercentEvery3Minutes`, `ECSCanary10Percent5Minutes`, `ECSAllAtOnce`",
            "**CodeDeploy กับ Lambda** (เปลี่ยน traffic ระหว่าง version ผ่าน alias) เช่น `LambdaLinear10PercentEvery3Minutes`, `LambdaCanary10Percent5Minutes`, `LambdaAllAtOnce`",
            "**CodePipeline Manual Approval**: หยุด pipeline รอคนอนุมัติ ผู้อนุมัติต้องมีสิทธิ์ **codepipeline:PutApprovalResult**",
            "**CodeDeploy agent** บน EC2 ต้องมี instance profile ที่อ่าน **S3** (ดึง bundle) ได้",
            "error **InvalidSignatureException – Signature expired** มักเกิดจาก **นาฬิกา instance คลาดเคลื่อน (clock skew)**"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "Canary/Linear ใช้กับ Lambda และ ECS (traffic shifting). HalfAtATime/OneAtATime/AllAtOnce ใช้กับ EC2/On-prem. ถ้าโจทย์ถามว่า script ตรวจ health หลัง deploy ใส่ที่ hook ไหน = ValidateService. ถ้า backup ก่อนติดตั้ง = BeforeInstall",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "codedeploy-ec2-asg",
      "no": "07",
      "title": "CodeDeploy for EC2 & Auto Scaling Group (Lifecycle Hooks)",
      "blocks": [
        {
          "type": "heading",
          "text": "Lifecycle Hooks สำหรับ EC2/On-prem (ออกสอบบ่อยที่สุด)"
        },
        {
          "type": "paragraph",
          "text": "ลำดับ hooks สำคัญมาก: **ApplicationStop → DownloadBundle → BeforeInstall → Install → AfterInstall → ApplicationStart → ValidateService**. หมายเหตุ: **DownloadBundle** และ **Install** เป็น step ที่ CodeDeploy agent ทำเอง เราเขียน script ใส่ hooks อื่นได้"
        },
        {
          "type": "bulletList",
          "items": [
            "**BeforeInstall** — งานก่อนติดตั้ง เช่น backup ไฟล์เดิม, decrypt files",
            "**AfterInstall** — งานหลังไฟล์ลงแล้ว เช่น config, set permission",
            "**ApplicationStart** — สั่งเริ่ม service/แอป",
            "**ValidateService** — ตรวจว่า deploy สำเร็จ/health check (hook สุดท้าย)"
          ]
        },
        {
          "type": "code",
          "text": "version: 0.0\nos: linux\nfiles:\n  - source: /\n    destination: /var/www/html/\nhooks:\n  BeforeInstall:\n    - location: scripts/backup.sh\n      timeout: 300\n      runas: root\n  AfterInstall:\n    - location: scripts/configure.sh\n      timeout: 180\n      runas: root\n  ApplicationStart:\n    - location: scripts/start_server.sh\n      timeout: 60\n      runas: root\n  ValidateService:\n    - location: scripts/health_check.sh\n      timeout: 60\n      runas: root",
          "lang": "yaml"
        },
        {
          "type": "heading",
          "text": "CodeDeploy บน EC2 / ASG"
        },
        {
          "type": "bulletList",
          "items": [
            "**องค์ประกอบ**: application, **deployment group** (เลือก instance ด้วย tag หรือ ASG), **deployment configuration**, **revision** (appspec + code), **IAM service role** (ให้ CodeDeploy เรียก API) และ **instance profile** (ให้ agent อ่าน S3)",
            "**CodeDeploy agent** บน instance เป็นฝ่าย **poll** หา deployment และดึง revision จาก S3/GitHub",
            "**Custom config** เช่น `minimum healthy hosts = 75%` และถ้า instance ล้มเหลว deploy ครั้งถัดไปจะทำ **instance ที่ล้มเหลวก่อน**",
            "**ผูกกับ ASG**: instance ใหม่ที่ ASG เปิดจะถูก deploy อัตโนมัติ  |  **blue/green** จะสร้าง **ASG ใหม่** และ **ต้องมี Load Balancer**",
            "ใน hook script ใช้ตัวแปร **`DEPLOYMENT_GROUP_NAME`** ได้"
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "**Auto Scaling lifecycle hooks**: CodeDeploy ติดตั้งให้เองใน ASG — **launch hook** (เปิดตลอด) deploy revision ให้ instance ใหม่ขณะอยู่ `Pending:Wait` **ก่อนเข้า InService** ถ้า deploy ล้มเหลวจะ **ABANDON** (ASG ยุติ instance แล้วเปิดใหม่) | **termination hook** (optional) รัน lifecycle events เช่น `ApplicationStop` ก่อน instance ถูก terminate",
            "**In-place + ELB**: CodeDeploy จะ **deregister instance ออกจาก load balancer** ระหว่าง deploy แล้ว register กลับหลัง ValidateService",
            "**Blue/green บน EC2**: เลือก **copy ASG** หรือ **manually provision instances** | traffic เปลี่ยนที่ **load balancer** | มีตัวเลือกให้ **terminate instances เดิมหลังรอตามเวลา**"
          ]
        }
      ]
    },
    {
      "id": "codeartifact",
      "no": "08",
      "title": "CodeArtifact (Package Management)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**CodeArtifact** เป็น artifact/package repository แบบ managed สำหรับเก็บและแชร์ **software dependencies** ทำงานร่วมกับ package manager มาตรฐาน: **npm, Maven/Gradle, pip, NuGet, yarn, twine** ฯลฯ ช่วยให้ทีมไม่ต้องตั้ง Nexus/Artifactory เอง"
        },
        {
          "type": "bulletList",
          "items": [
            "สามารถตั้งเป็น **proxy ของ public repository** (เช่น npmjs, PyPI, Maven Central) — เมื่อขอ package ที่ไม่มี จะดึงจาก upstream มา cache ไว้",
            "ควบคุมสิทธิ์ด้วย **IAM** และ **resource policies (domain/repository policy)**",
            "Integrate กับ **CodeBuild** เพื่อดึง dependency ภายในขั้น build อย่างปลอดภัย",
            "**EventBridge** สามารถ trigger เมื่อมี package version ใหม่ถูก publish (เช่น trigger pipeline ให้ build ใหม่)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์พูดถึงการ host/แชร์ dependencies ภายในองค์กร, proxy ของ public package registry, หรือเก็บ private npm/pip/Maven packages = CodeArtifact. ถ้าเป็น container image = Amazon ECR (ไม่ใช่ CodeArtifact)",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "ทีมพัฒนาต้องการให้ทุก commit ที่ผ่าน automated test ถูก deploy ขึ้น production โดยอัตโนมัติ ไม่มีการกดอนุมัติโดยมนุษย์ แนวทางนี้เรียกว่าอะไร?",
      "options": [
        "Continuous Integration",
        "Continuous Deployment",
        "Continuous Delivery",
        "Continuous Monitoring"
      ],
      "answerIndex": 1,
      "explanation": "Continuous Deployment คือการ deploy ถึง production อัตโนมัติเต็มรูปแบบโดยไม่มี manual approval. ถ้ามี manual approval ก่อนขึ้น prod จะเป็น Continuous Delivery. CI เน้นแค่ build/test เมื่อ push code."
    },
    {
      "q": "นักพัฒนาต้องการ clone repository ใน CodeCommit ผ่าน HTTPS อย่างปลอดภัยโดยผูกกับ IAM user วิธีใดเหมาะสมที่สุด?",
      "options": [
        "สร้าง Git credentials (HTTPS) สำหรับ IAM user",
        "ใช้ AWS root account username/password",
        "ฝัง access key/secret key ใน URL ของ git clone",
        "ใช้ EC2 instance metadata token"
      ],
      "answerIndex": 0,
      "explanation": "CodeCommit รองรับ HTTPS Git credentials ที่ generate ให้กับ IAM user (หรือ SSH keys). ไม่ควรใช้ root account และไม่ฝัง access key/secret ใน URL โดยตรง ซึ่งไม่ปลอดภัยและไม่ใช่กลไกที่ออกแบบไว้."
    },
    {
      "q": "ใน buildspec.yml นักพัฒนาต้องการ login เข้า Amazon ECR ก่อน build Docker image ควรวางคำสั่งนี้ใน phase ใด?",
      "options": [
        "pre_build",
        "post_build",
        "build",
        "install"
      ],
      "answerIndex": 0,
      "explanation": "pre_build เป็น phase สำหรับคำสั่งก่อน build เช่น login ECR, npm install. ตัว build จริง (docker build) อยู่ใน build, และ docker push มักอยู่ post_build."
    },
    {
      "q": "บริษัทต้องการเก็บ database password ที่ใช้ตอน build ใน CodeBuild โดยรองรับการ rotate อัตโนมัติ ควรอ้างอิงค่าใน buildspec.yml จากแหล่งใด?",
      "options": [
        "env/variables (plaintext)",
        "env/parameter-store",
        "artifacts/files",
        "env/secrets-manager"
      ],
      "answerIndex": 3,
      "explanation": "Secrets Manager เหมาะกับ credential ที่ต้อง rotate อัตโนมัติ และอ้างอิงผ่าน env/secrets-manager ใน buildspec. SSM Parameter Store ใช้ได้แต่ไม่ทำ native rotation แบบ Secrets Manager. ห้ามเก็บใน plaintext variables."
    },
    {
      "q": "การ build ใน CodeBuild ช้ามากเพราะต้อง download Maven dependencies ใหม่ทุกครั้ง ควรทำอย่างไรเพื่อลดเวลา build?",
      "options": [
        "กำหนด cache (เช่น S3) สำหรับโฟลเดอร์ .m2 ใน buildspec",
        "เพิ่มขนาด instance ของ CodeBuild เป็นสองเท่า",
        "เปลี่ยนไปใช้ AllAtOnce deployment config",
        "ย้าย source ไปไว้ใน CodeArtifact"
      ],
      "answerIndex": 0,
      "explanation": "การกำหนด cache ใน buildspec (เช่น path /root/.m2) ให้เก็บ dependencies ไว้บน S3/local ช่วยให้ build ครั้งถัดไปไม่ต้อง download ใหม่. การเพิ่ม instance ไม่ได้แก้สาเหตุ download ซ้ำ และ deployment config ไม่เกี่ยวกับ build."
    },
    {
      "q": "build ของ CodeBuild ต้องเชื่อมต่อกับ RDS database ที่อยู่ใน private subnet ของ VPC จะ configure อย่างไร?",
      "options": [
        "ใช้ buildspec phase install เพื่อเปิด public IP ให้ RDS",
        "ใช้ CodeDeploy agent เชื่อมต่อ RDS แทน",
        "ตั้งค่าให้ CodeBuild project รันภายใน VPC โดยระบุ subnets และ security groups",
        "ตั้ง RDS เป็น publicly accessible เท่านั้น"
      ],
      "answerIndex": 2,
      "explanation": "CodeBuild สามารถ configure ให้รันภายใน VPC โดยระบุ VPC ID, subnets, และ security groups เพื่อเข้าถึง resource ส่วนตัวเช่น RDS, ElastiCache ได้. ไม่ควรเปิด RDS เป็น public เพื่อความปลอดภัย."
    },
    {
      "q": "ใน appspec.yml สำหรับ EC2 นักพัฒนาต้องการรัน script ตรวจ health check หลังจากแอปเริ่มทำงานแล้ว เพื่อยืนยันว่า deploy สำเร็จ ควรใส่ใน lifecycle hook ใด?",
      "options": [
        "ValidateService",
        "BeforeInstall",
        "AfterInstall",
        "ApplicationStart"
      ],
      "answerIndex": 0,
      "explanation": "ValidateService เป็น hook สุดท้ายสำหรับตรวจสอบว่า deployment สำเร็จ/แอปทำงานถูกต้อง. ApplicationStart ใช้สั่งเริ่ม service, AfterInstall ใช้ config หลังไฟล์ลง, BeforeInstall ใช้ backup ก่อนติดตั้ง."
    },
    {
      "q": "บริษัทต้องการ deploy แอปบน EC2 โดยลดความเสี่ยง downtime และสามารถ rollback ได้ทันทีโดยสลับ traffic กลับ deployment type ใดเหมาะสม?",
      "options": [
        "In-place deployment",
        "Rolling with additional batch บน Elastic Beanstalk",
        "Blue/Green deployment",
        "AllAtOnce in-place"
      ],
      "answerIndex": 2,
      "explanation": "Blue/Green deployment สร้าง environment ใหม่ (green) แล้วสลับ traffic ทำให้ลด downtime และ rollback ง่ายโดยสลับกลับไป blue. In-place deploy ทับ instance เดิมจึงเสี่ยง downtime และ rollback ช้ากว่า."
    },
    {
      "q": "ทีมต้องการ deploy Lambda function เวอร์ชันใหม่โดยปล่อย traffic 10% ก่อน รอ 5 นาที แล้วค่อยปล่อยที่เหลือทั้งหมด ควรใช้ deployment configuration ใด?",
      "options": [
        "Linear10PercentEvery3Minutes",
        "HalfAtATime",
        "Canary10Percent5Minutes",
        "AllAtOnce"
      ],
      "answerIndex": 2,
      "explanation": "Canary แบ่งการปล่อย traffic เป็น 2 ก้อน คือปล่อยเปอร์เซ็นต์แรก รอช่วงเวลาหนึ่ง แล้วปล่อยที่เหลือทั้งหมด เช่น Canary10Percent5Minutes. Linear ปล่อยเพิ่มเท่าๆ กันหลายรอบ. HalfAtATime/AllAtOnce เป็น config ของ EC2."
    },
    {
      "q": "Deployment บน EC2 ต้องการความปลอดภัยสูงสุด ยอมให้ deploy ช้าได้ โดย deploy ทีละ instance เพื่อให้ service ยังคงพร้อมใช้งานเสมอ ควรเลือก deployment config ใด?",
      "options": [
        "AllAtOnce",
        "HalfAtATime",
        "OneAtATime",
        "Canary10Percent10Minutes"
      ],
      "answerIndex": 2,
      "explanation": "OneAtATime deploy ทีละ 1 instance ช้าที่สุดแต่ปลอดภัยที่สุด เพราะ instance อื่นยังให้บริการได้. AllAtOnce เร็วสุดแต่เสี่ยง downtime, Canary ใช้กับ Lambda/ECS."
    },
    {
      "q": "ใน CodePipeline artifacts ที่ส่งต่อระหว่าง stage ถูกจัดเก็บที่ใด?",
      "options": [
        "Amazon EFS",
        "Amazon S3 bucket (artifact store)",
        "CodeArtifact repository",
        "Instance store ของ build server"
      ],
      "answerIndex": 1,
      "explanation": "CodePipeline เก็บ output artifacts ของแต่ละ stage ใน Amazon S3 bucket (artifact store) แล้วส่งต่อเป็น input ให้ stage ถัดไป. CodeArtifact ใช้สำหรับ package dependencies ไม่ใช่ pipeline artifacts."
    },
    {
      "q": "ต้องการให้ CodePipeline เริ่มทำงานทันทีเมื่อมีการ push code เข้า CodeCommit แทนการ poll เป็นระยะ ควรใช้บริการใด?",
      "options": [
        "Amazon EventBridge rule",
        "AWS Config rule",
        "AWS CloudTrail digest",
        "S3 lifecycle policy"
      ],
      "answerIndex": 0,
      "explanation": "วิธีที่แนะนำคือใช้ Amazon EventBridge (CloudWatch Events) rule ตรวจจับ event การ push แล้ว trigger pipeline แบบ event-driven ซึ่งเร็วและมีประสิทธิภาพกว่า polling."
    },
    {
      "q": "บริษัทใช้ Continuous Delivery และต้องการให้มีคนตรวจสอบก่อน deploy ขึ้น production จะเพิ่มอะไรใน CodePipeline?",
      "options": [
        "Source action เพิ่มอีกตัว",
        "Canary deployment config",
        "Manual approval action",
        "Cross-region replication"
      ],
      "answerIndex": 2,
      "explanation": "Manual approval action ใน CodePipeline ทำให้ pipeline หยุดรอให้คนกดอนุมัติก่อนไป stage ถัดไป ซึ่งเป็นหัวใจของ Continuous Delivery."
    },
    {
      "q": "องค์กรต้องการ host private npm และ pip packages ภายในและตั้งเป็น proxy ของ public registry เพื่อ cache dependencies ควรใช้บริการใด?",
      "options": [
        "Amazon ECR",
        "Amazon S3 static hosting",
        "AWS CodeArtifact",
        "AWS CodeCommit"
      ],
      "answerIndex": 2,
      "explanation": "CodeArtifact เป็น managed artifact repository รองรับ npm, pip, Maven ฯลฯ และตั้ง upstream proxy ของ public registry เพื่อ cache ได้. ECR ใช้กับ container image, CodeCommit ใช้กับ source code."
    },
    {
      "q": "ใน appspec.yml ของ deployment บน EC2 นักพัฒนาต้องการ backup ไฟล์เดิมก่อนที่ไฟล์ใหม่จะถูกติดตั้ง ควรใส่ script ใน hook ใด?",
      "options": [
        "AfterInstall",
        "BeforeInstall",
        "ValidateService",
        "ApplicationStart"
      ],
      "answerIndex": 1,
      "explanation": "BeforeInstall ทำงานก่อน step Install (ก่อนคัดลอกไฟล์ใหม่) จึงเหมาะกับการ backup ไฟล์เดิมหรือ decrypt. AfterInstall ทำงานหลังไฟล์ลงแล้ว."
    },
    {
      "q": "CodeDeploy ทำ deployment ไปยัง EC2 fleet แล้วล้มเหลว ระบบควรกลับสู่เวอร์ชันที่ทำงานได้ก่อนหน้าโดยอัตโนมัติ กลไก rollback ของ CodeDeploy ทำงานอย่างไร?",
      "options": [
        "Restore EBS snapshot ของ instance",
        "Rollback transaction ของ database",
        "Re-deploy revision ที่ดีล่าสุด (last known good) ใหม่",
        "ลบ deployment group ทั้งหมด"
      ],
      "answerIndex": 2,
      "explanation": "CodeDeploy rollback คือการ deploy revision เก่าที่ทำงานได้ (last known good) ขึ้นใหม่อีกครั้ง ไม่ใช่การ restore snapshot. สามารถตั้งให้ rollback อัตโนมัติเมื่อ deployment fail หรือ CloudWatch Alarm trigger."
    },
    {
      "q": "ก่อน push buildspec.yml ขึ้นจริง นักพัฒนาต้องการ debug และทดสอบ build steps บนเครื่อง local จะทำอย่างไร?",
      "options": [
        "ต้อง deploy ขึ้น CodePipeline เท่านั้น",
        "ใช้ CodeDeploy agent บนเครื่อง local",
        "ใช้ CodeBuild local agent (รันใน Docker)",
        "ใช้ SAM CLI sam local invoke"
      ],
      "answerIndex": 2,
      "explanation": "AWS มี CodeBuild agent ที่รันใน Docker บนเครื่อง local เพื่อทดสอบ buildspec ก่อนใช้งานจริง ช่วย debug ได้เร็วโดยไม่ต้องรันบน cloud ทุกครั้ง."
    },
    {
      "q": "deployment บน ECS แบบ Blue/Green ต้องการรัน script ทดสอบกับ task ใหม่ (green) ผ่าน test listener ก่อนสลับ production traffic ควรใช้ hook ใดใน appspec.yml ของ ECS?",
      "options": [
        "BeforeInstall",
        "ValidateService",
        "ApplicationStart",
        "AfterAllowTestTraffic"
      ],
      "answerIndex": 3,
      "explanation": "สำหรับ ECS Blue/Green, hook AfterAllowTestTraffic ทำงานหลังจาก traffic ถูก route ไปยัง test listener ใช้สำหรับ run validation ก่อน production traffic. ส่วน ValidateService/ApplicationStart เป็น hook ของ EC2/On-prem."
    },
    {
      "q": "ทีมต้องการ trigger CodePipeline ให้ build ใหม่อัตโนมัติเมื่อมี package version ใหม่ถูก publish ใน CodeArtifact จะทำอย่างไร?",
      "options": [
        "ตั้ง S3 event notification บน CodeArtifact",
        "เปิด CodeCommit trigger",
        "ใช้ EventBridge rule จับ event ของ CodeArtifact แล้ว trigger pipeline",
        "ตั้ง CloudWatch Logs subscription filter"
      ],
      "answerIndex": 2,
      "explanation": "CodeArtifact ส่ง event ไปยัง EventBridge เมื่อมี package version ใหม่ถูก publish เราจึงสร้าง EventBridge rule เพื่อ trigger CodePipeline ได้ตรงตามต้องการ."
    },
    {
      "q": "นักพัฒนาต้องการให้แต่ละ IAM user เข้าถึง CodeCommit ผ่าน SSH การ associate SSH public key ทำที่ใด?",
      "options": [
        "ในหน้า CodeCommit repository settings",
        "ใน IAM user ภายใต้ security credentials (Upload SSH public key)",
        "ใน EC2 key pairs",
        "ใน Secrets Manager"
      ],
      "answerIndex": 1,
      "explanation": "การ upload SSH public key สำหรับ CodeCommit ทำในส่วน Security Credentials ของ IAM user ซึ่ง AWS จะ generate SSH Key ID ให้ใช้ในการเชื่อมต่อ. ไม่ใช่ EC2 key pairs ซึ่งใช้กับ instance access."
    },
    {
      "q": "CodePipeline ทำงานล้มเหลวที่ Deploy stage โดยขึ้น error ว่าไม่มีสิทธิ์เรียก CodeDeploy สาเหตุที่เป็นไปได้มากที่สุดคืออะไร?",
      "options": [
        "buildspec.yml ผิด syntax",
        "S3 bucket ของ artifact ถูกลบ",
        "Lambda function timeout",
        "CodePipeline service role ขาด IAM permission ที่จำเป็น"
      ],
      "answerIndex": 3,
      "explanation": "เมื่อ pipeline ไม่มีสิทธิ์เรียกบริการปลายทาง (เช่น CodeDeploy) สาเหตุหลักคือ service role ของ CodePipeline ขาด IAM permission. ต้องเพิ่ม policy ที่อนุญาต action ของ CodeDeploy ใน role นั้น."
    },
    {
      "q": "ทีมเก็บโค้ดบน GitHub และต้องการให้ CodePipeline เริ่มทำงานอัตโนมัติเมื่อมีการ push เข้า branch main โดยไม่ต้องเก็บ GitHub personal access token ไว้เอง ควรใช้สิ่งใดเป็น source action?",
      "options": [
        "AWS CodeStar project ที่ผูกกับ GitHub",
        "AWS CodeConnections (เดิมชื่อ CodeStar Connections) connection ไปยัง GitHub",
        "Mirror repo ไปยัง S3 แล้วให้ pipeline poll ทุก 1 นาที",
        "เก็บ IAM access key ของ pipeline ไว้ใน GitHub Secrets"
      ],
      "answerIndex": 1,
      "explanation": "AWS CodeConnections (เปลี่ยนชื่อจาก CodeStar Connections) สร้าง connection resource ที่มี ARN ใช้เป็น source ของ CodePipeline สำหรับ GitHub/GitLab/Bitbucket และ trigger เมื่อมี code change ได้โดยไม่ต้องจัดการ token เอง. CodeStar project ยุติบริการแล้ว (คนละอย่างกับ CodeStar Connections), การ mirror ไป S3 แล้ว poll ซับซ้อนและช้ากว่า, และการเอา IAM access key ไปเก็บใน GitHub ไม่ได้ทำให้ CodePipeline trigger และเสี่ยงด้านความปลอดภัย."
    },
    {
      "q": "ต้องการ deploy Lambda ที่ย้าย traffic 10% ทุก 3 นาทีจนครบ 100% ควรเลือก deployment config อะไร?",
      "options": [
        "LambdaCanary10Percent5Minutes",
        "LambdaAllAtOnce",
        "ECSLinear10PercentEvery3Minutes",
        "LambdaLinear10PercentEvery3Minutes"
      ],
      "answerIndex": 3,
      "explanation": "**Linear** เพิ่ม traffic ทีละเท่า ๆ กันตามช่วงเวลา (10% ทุก 3 นาที) ส่วน **Canary** ส่งเปอร์เซ็นต์เล็กน้อยก่อน แล้วย้ายที่เหลือทีเดียว และชื่อที่ขึ้นต้น ECS ใช้กับ ECS"
    },
    {
      "q": "CodeDeploy deploy ไปยัง Auto Scaling group แบบ in-place ที่อยู่หลัง ELB ระหว่าง deploy CodeDeploy จัดการ instance กับ load balancer อย่างไร?",
      "options": [
        "ไม่ทำอะไร",
        "deregister instance ออกจาก load balancer ระหว่าง deploy แล้ว register กลับหลัง deploy",
        "ลบ load balancer ทิ้ง",
        "ย้าย instance ไป AZ อื่น"
      ],
      "answerIndex": 1,
      "explanation": "ถ้า deployment group ผูกกับ load balancer CodeDeploy จะนำ instance ออกจาก LB ระหว่าง deploy และนำกลับเมื่อเสร็จ"
    },
    {
      "q": "ไฟล์ appspec ของ CodeDeploy สำหรับ EC2/On-premises ต้องตั้งชื่อและวางไว้ที่ใด?",
      "options": [
        "ชื่อ appspec.yml วางที่ root ของ revision",
        "ชื่อใดก็ได้ วางที่ใดก็ได้ใน bundle",
        "ชื่อ appspec.json วางใน /etc",
        "วางใน S3 bucket แยกต่างหาก"
      ],
      "answerIndex": 0,
      "explanation": "EC2/On-prem ต้องใช้ appspec.yml ที่ root ของ revision มิฉะนั้น deployment fail"
    }
  ],
  "examQuestions": [
    {
      "q": "ทีมพัฒนาต้องการ pipeline ที่ build และ test อัตโนมัติทุก commit แล้ว deploy ขึ้น staging เองได้ แต่ policy ของบริษัทกำหนดให้ **ต้องมีหัวหน้าทีมกดอนุมัติก่อน** จึงจะขึ้น production ได้ แนวทางนี้ตรงกับข้อใด และควรเพิ่มอะไรใน CodePipeline?",
      "options": [
        "Continuous Deployment โดยเพิ่ม manual approval action ก่อน stage production",
        "Continuous Integration โดยเพิ่ม manual approval action ก่อน stage production",
        "Continuous Delivery โดยเพิ่ม manual approval action ก่อน stage production",
        "Continuous Delivery โดยเพิ่ม canary deployment config ก่อน stage production"
      ],
      "answerIndex": 2,
      "explanation": "**Continuous Delivery** = deploy อัตโนมัติแต่มี **manual approval** ก่อนขึ้น production ใช้ approval action ใน CodePipeline · Continuous Deployment คือไม่มี manual approval เลย · CI เน้น build/test เมื่อ push ไม่ครอบคลุมการ deploy · canary config เป็นวิธีปล่อย traffic ไม่ใช่การให้คนอนุมัติ"
    },
    {
      "q": "นักพัฒนาใหม่ต้อง clone repository ใน CodeCommit ผ่าน HTTPS จากเครื่องตัวเอง บริษัทห้ามแชร์ access key และห้ามใช้ root user ทีมต้องการวิธีที่ **ผูกกับ IAM user** และตรงตามที่ CodeCommit รองรับ ควรทำอย่างไร?",
      "options": [
        "ใช้ username และ password ที่ใช้ sign-in AWS Management Console ของ IAM user",
        "ฝัง access key และ secret key ของ IAM user ไว้ใน URL ของ git clone",
        "ใช้ credentials ของ root user ผ่าน AWS CLI credential helper ในเครื่อง",
        "สร้าง HTTPS Git credentials ให้ IAM user แล้วใช้ clone"
      ],
      "answerIndex": 3,
      "explanation": "CodeCommit รองรับ **HTTPS Git credentials** (หรือ AWS CLI credential helper) และ **SSH keys** ที่ผูกกับ IAM user · ห้ามใช้ password ของ Console ตรง ๆ · ฝัง access key ใน URL ไม่ใช่กลไกที่ออกแบบไว้และไม่ปลอดภัย · root user ผิดข้อกำหนดของโจทย์และไม่ปลอดภัย"
    },
    {
      "q": "บัญชี prod ต้องให้ทีมใน AWS account อื่นเข้าถึง CodeCommit repository ของตน ทีม security ต้องการให้ทำ **โดยไม่แชร์ credentials ระหว่าง account** ควรทำอย่างไร?",
      "options": [
        "สร้าง IAM role ใน account เจ้าของ repo ให้ account อื่น AssumeRole ผ่าน STS",
        "สร้าง IAM user ใน account เจ้าของ repo แล้วส่ง Git credentials ให้ทีมอื่นใช้ร่วมกัน",
        "ให้ทีมอื่นใช้ SSH key เดียวกันที่ upload ไว้กับ IAM user ของ account เจ้าของ",
        "ทำ mirror repo ไปไว้ใน S3 bucket แล้วแชร์ bucket ให้ account อื่นอ่าน"
      ],
      "answerIndex": 0,
      "explanation": "Cross-account ทำผ่าน **IAM Roles + STS (AssumeRole)** ไม่ใช่การแชร์ credentials · แชร์ Git credentials หรือ SSH key คือแชร์ credentials ที่ต้องห้าม · mirror ไป S3 เพิ่มงานและไม่ใช่การเข้าถึง repo จริง"
    },
    {
      "q": "บริษัทเก็บ source code ใน GitHub และต้องการให้ CodePipeline เริ่มทำงานเมื่อมี push เข้า branch main โดย **ไม่ต้องเก็บ GitHub personal access token** ไว้เอง ควรใช้อะไรเป็น source?",
      "options": [
        "AWS CodeCommit repository ที่ mirror มาจาก GitHub ด้วย script ที่รันทุก 5 นาที",
        "AWS CodeConnections (เดิมชื่อ CodeStar Connections) connection ไปยัง GitHub",
        "S3 source action ที่ให้ทีม zip โค้ดแล้ว upload ขึ้น bucket ทุกครั้งที่ merge",
        "Jenkins source action ที่ polling GitHub ด้วย token ของผู้ดูแลระบบ"
      ],
      "answerIndex": 1,
      "explanation": "**CodeConnections** (เดิม CodeStar Connections) เป็น resource ที่มี ARN ใช้เป็น source ของ CodePipeline กับ GitHub/GitLab/Bitbucket ได้โดยไม่ต้องเก็บ token เอง · mirror ไป CodeCommit ต้องดูแล script เพิ่ม · S3 ต้อง upload เองทุกครั้ง · Jenkins polling ต้องใช้ token และไม่ใช่วิธีที่แนะนำ"
    },
    {
      "q": "CodePipeline ที่ใช้ CodeCommit เป็น source ถูกตั้งให้ตรวจ repo เป็นระยะ ทำให้หลัง push มักรอหลายนาทีกว่า pipeline จะเริ่ม ทีมต้องการให้ pipeline **เริ่มทันทีที่มี push** ตามแนวทางที่แนะนำ ควรทำอย่างไร?",
      "options": [
        "ลดช่วง polling ลงเหลือทุก 10 วินาทีให้ pipeline ตรวจ repo ถี่ขึ้น",
        "เพิ่ม Lambda ที่ถูกเรียกด้วย CloudWatch Logs subscription แล้วสั่ง start pipeline",
        "ใช้ EventBridge rule จับ event การ push แล้ว trigger pipeline",
        "ตั้ง S3 event notification บน artifact bucket ให้ start pipeline เมื่อมีไฟล์ใหม่"
      ],
      "answerIndex": 2,
      "explanation": "แนวทางที่แนะนำคือ **EventBridge** ตรวจจับ event ของ repo แล้ว trigger pipeline แบบ event-driven ทันที · polling ไม่แนะนำแม้ถี่ขึ้น · Lambda จาก log subscription ซับซ้อนและไม่ตรงกับ event ของ push · artifact bucket คือที่เก็บ output ของ pipeline ไม่ใช่ source"
    },
    {
      "q": "Pipeline ที่ใช้ได้ปกติเริ่ม fail ที่ stage Deploy ซึ่งเรียก CodeDeploy ด้วย error ว่า access denied ทั้งที่ buildspec และ appspec ไม่ได้ถูกแก้ไขเลย ทีมควรตรวจอะไรเป็นอันดับแรก?",
      "options": [
        "instance profile ของ EC2 ว่ามีสิทธิ์อ่าน S3 ที่เก็บ artifact หรือไม่",
        "ชื่อไฟล์ buildspec.yml ว่าอยู่ที่ root ของ source หรือไม่",
        "EventBridge rule ที่ trigger pipeline ว่ายังเปิดใช้งานอยู่หรือไม่",
        "IAM service role ของ CodePipeline ว่ามีสิทธิ์เรียก CodeDeploy ที่จำเป็นหรือไม่"
      ],
      "answerIndex": 3,
      "explanation": "ปัญหา 'pipeline ทำบาง action ไม่ได้' มักเป็น **permission ใน service role ของ CodePipeline** · instance profile เป็นสิทธิ์ของ agent บน EC2 ไม่ใช่ตัว pipeline · buildspec เกี่ยวกับ stage Build ไม่ใช่การเรียก CodeDeploy · EventBridge rule มีผลกับการ trigger ตอนเริ่ม pipeline ซึ่งเริ่มได้แล้ว"
    },
    {
      "q": "ผู้ดูแล pipeline ต้องการให้ senior developer กด approve ได้เฉพาะ manual approval action ของ pipeline `orders-prod` ตาม **least privilege** โดยเขาไม่ต้องแก้ pipeline ควรให้สิทธิ์ใด?",
      "options": [
        "codepipeline:GetPipeline และ codepipeline:PutApprovalResult บน pipeline นั้น",
        "codepipeline:* บนทุก pipeline ใน account เพื่อไม่ให้ติดขัดเวลาอนุมัติ",
        "codepipeline:StartPipelineExecution และ codepipeline:UpdatePipeline บน pipeline นั้น",
        "codedeploy:CreateDeployment บน deployment group ของ production application"
      ],
      "answerIndex": 0,
      "explanation": "ผู้อนุมัติต้องมี **`codepipeline:GetPipeline`** และ **`codepipeline:PutApprovalResult`** · `codepipeline:*` ทุก pipeline เกิน least privilege · StartPipelineExecution/UpdatePipeline ใช้เริ่มหรือแก้ pipeline ไม่ใช่การอนุมัติ · CreateDeployment ของ CodeDeploy ไม่เกี่ยวกับ approval action"
    },
    {
      "q": "Build ใน CodeBuild ต้อง login Amazon ECR, ติดตั้ง dependencies, build Docker image และ push image เมื่อ build สำเร็จ ทีมกำลังวางคำสั่งลงใน buildspec.yml ควรจัดวางแต่ละคำสั่งอย่างไรให้ถูกต้องตาม phase?",
      "options": [
        "login ECR ใน install, docker build ใน pre_build และ docker push ใน build",
        "login ECR ใน pre_build, docker build ใน build และ docker push ใน post_build",
        "login ECR ใน build, docker build ใน install และ docker push ใน pre_build",
        "login ECR ใน post_build, docker build ใน build และ docker push ใน install"
      ],
      "answerIndex": 1,
      "explanation": "ลำดับ phase: **install → pre_build → build → post_build** — login ECR/npm install อยู่ **pre_build**, `docker build` อยู่ **build**, `docker push` อยู่ **post_build** · ตัวเลือกอื่นสลับ phase ทำให้ push ก่อน build หรือ login หลัง build"
    },
    {
      "q": "ทีมเก็บรหัสผ่าน database ที่ใช้ตอน integration test ใน CodeBuild ไว้ใน Secrets Manager (มี rotation อัตโนมัติ) ต้องการอ้างค่านี้ใน buildspec.yml โดย **ไม่ให้รหัสผ่านปรากฏเป็น plaintext** ในไฟล์ ควรเขียนอย่างไร?",
      "options": [
        "ประกาศใน env/variables เป็น plaintext แล้วจำกัดสิทธิ์อ่านไฟล์ buildspec ใน repo",
        "ประกาศใน env/parameter-store โดยเก็บ secret ไว้เป็น String ธรรมดาและตั้ง rotation เอง",
        "ประกาศใน env/secrets-manager โดยอ้าง secret id และ key ของค่าที่ต้องการ",
        "เขียนค่าลงใน section artifacts เพื่อให้ stage ถัดไปอ่านจาก S3 ได้"
      ],
      "answerIndex": 2,
      "explanation": "**env/secrets-manager** ดึงค่าจาก Secrets Manager ตอน build เหมาะกับ credential ที่ **rotate อัตโนมัติ** · plaintext variables เก็บ secret ไม่ได้ · Parameter Store ใช้ได้แต่ไม่มี native rotation แบบ Secrets Manager · artifacts ใช้ระบุไฟล์ output ไม่ใช่ที่เก็บ secret"
    },
    {
      "q": "Build ของ Java project ใน CodeBuild ใช้เวลา 12 นาที โดย 8 นาทีหมดไปกับการ download Maven dependencies ซ้ำทุกครั้ง ทีมต้องการ **ลดเวลา build โดยไม่เปลี่ยน build tool** และค่าใช้จ่ายเพิ่มน้อยที่สุด ควรทำอย่างไร?",
      "options": [
        "เพิ่ม phase install ให้ download dependencies ก่อนทุกครั้งใน container ใหม่",
        "ย้าย build ไปรันบน EC2 instance ที่ดูแลเองเพื่อให้ disk ถูกใช้ซ้ำข้าม build",
        "เพิ่ม CodeDeploy deployment group เพื่อกระจายงาน build ไปหลาย instance",
        "เพิ่ม section cache ใน buildspec ให้เก็บโฟลเดอร์ .m2 ไว้ที่ S3 หรือ local cache"
      ],
      "answerIndex": 3,
      "explanation": "**cache** ใน buildspec เก็บ dependencies ไว้ที่ **S3** หรือ **local cache** เพื่อใช้ซ้ำใน build ถัดไป · phase install ทำงานทุก build ใน environment ใหม่ จึงไม่ลดการ download · EC2 ที่ดูแลเองเพิ่ม overhead ขัดกับ managed service · CodeDeploy ใช้ deploy ไม่ใช่ build"
    },
    {
      "q": "CodeBuild project ต้องรัน integration test กับ Amazon RDS ใน private subnet และต้อง download dependencies จาก internet ด้วย ทีมตั้ง VPC config แล้ว แต่ build ติดที่ขั้น download dependency ควรแก้ network อย่างไร?",
      "options": [
        "วาง build ใน private subnet ที่มี route ออกผ่าน NAT gateway",
        "วาง build ใน private subnet ที่ route 0.0.0.0/0 ไปที่ internet gateway โดยตรง",
        "ย้าย RDS ไปเป็น publicly accessible แล้วรัน CodeBuild นอก VPC ตามค่า default",
        "ตั้ง CodeBuild ให้รันใน public subnet แล้วเปิด auto-assign public IP ให้ build"
      ],
      "answerIndex": 0,
      "explanation": "CodeBuild ใน VPC ต้องใช้ **private subnet + NAT gateway** เพื่อออก internet · **ห้ามใช้ internet gateway แทน NAT** สำหรับ private subnet · เปิด RDS เป็น public ลดความปลอดภัยโดยไม่จำเป็น · build ใน public subnet ไม่ได้รับ public IP ที่ใช้ออก internet ได้"
    },
    {
      "q": "นักพัฒนาแก้ buildspec.yml หลายรอบแล้ว push ซ้ำเพื่อทดสอบทุกครั้ง ทำให้เสียเวลารอ pipeline ทีมต้องการ **debug build steps บนเครื่องของตัวเอง** ก่อน push จริง ควรทำอย่างไร?",
      "options": [
        "ใช้ sam local invoke จำลอง CodeBuild environment ในเครื่อง",
        "ติดตั้ง CodeBuild agent บนเครื่องและรัน build ใน Docker ในเครื่อง",
        "ติดตั้ง CodeDeploy agent บนเครื่องแล้วสั่ง deploy buildspec ในเครื่อง",
        "สร้าง CodeBuild project ชั่วคราวอีกตัวใน VPC ทุกครั้งที่ต้องทดสอบ"
      ],
      "answerIndex": 1,
      "explanation": "**CodeBuild agent** รันใน Docker บนเครื่อง local เพื่อ debug buildspec ก่อน push · `sam local invoke` ใช้ทดสอบ Lambda ไม่ใช่ build · CodeDeploy agent ใช้กับการ deploy ไม่ได้รัน buildspec · สร้าง project ชั่วคราวยังต้องรันบน cloud และเพิ่มงานเอง"
    },
    {
      "q": "CodeBuild project ล้มเหลวด้วย error ว่าไม่พบไฟล์ buildspec ทั้งที่ทีมวางไฟล์ `buildspec.yml` ไว้ในโฟลเดอร์ `ci/` ของ repository และไม่ได้ตั้งค่าอะไรเพิ่มเติมใน project ข้อใดแก้ได้ **โดยไม่ย้ายไฟล์**?",
      "options": [
        "ย้ายคำสั่งทั้งหมดไปไว้ใน env/variables ของ project แล้วลบไฟล์ buildspec ออก",
        "เพิ่ม section cache ในไฟล์ buildspec ให้ CodeBuild ค้นหาไฟล์ในโฟลเดอร์ ci",
        "ระบุ path ของ buildspec ใน project หรือกำหนด buildspec แบบ inline ใน project",
        "สร้างไฟล์ appspec.yml ที่ root เพื่อให้ CodeBuild ใช้เป็นตัวแทน buildspec"
      ],
      "answerIndex": 2,
      "explanation": "ปกติ buildspec.yml ต้องอยู่ที่ **root ของ source** หรือกำหนดเป็น **inline** ได้ จึงแก้โดยระบุ path/ inline ใน project · env/variables เก็บค่าตัวแปรไม่ใช่คำสั่ง build · cache ไม่เกี่ยวกับการหาไฟล์ · appspec.yml เป็นไฟล์ของ CodeDeploy"
    },
    {
      "q": "แอปเว็บบน EC2 ที่หลัง ELB ต้อง deploy เวอร์ชันใหม่ ทีมต้องการ **ไม่มี downtime และ rollback ได้ทันทีโดยสลับ traffic กลับ** ยอมให้ค่าใช้จ่ายสูงขึ้นชั่วคราวได้ ควรเลือก deployment type ใดของ CodeDeploy?",
      "options": [
        "In-place deployment แบบ OneAtATime ที่ deploy ทับ instance เดิมทีละตัว",
        "In-place deployment แบบ AllAtOnce เพื่อลดเวลาที่ instance ไม่พร้อมให้บริการ",
        "In-place deployment แบบ HalfAtATime ที่ deploy ทีละครึ่งของ fleet",
        "Blue/green deployment ที่สร้าง ASG ใหม่แล้วสลับ traffic ที่ load balancer"
      ],
      "answerIndex": 3,
      "explanation": "**Blue/green** สร้างชุดใหม่ (green) แล้วสลับ traffic ที่ **load balancer** rollback ง่ายโดยสลับกลับ ราคาแพงชั่วคราวเพราะรันสองชุด · in-place ทุกแบบ deploy ทับ instance เดิมจึงมีความเสี่ยง downtime/rollback ช้ากว่า แม้ OneAtATime จะปลอดภัยกว่า AllAtOnce"
    },
    {
      "q": "ทีมต้องการ deploy แอปบน EC2 fleet 20 ตัวด้วย in-place deployment โดย **ให้บริการยังพร้อมใช้งานตลอดและเสี่ยงต่ำที่สุด** แม้ต้องแลกกับเวลา deploy ที่ช้าที่สุด ควรเลือก deployment configuration ใด?",
      "options": [
        "CodeDeployDefault.OneAtATime",
        "CodeDeployDefault.AllAtOnce",
        "CodeDeployDefault.HalfAtATime",
        "CodeDeployDefault.LambdaCanary10Percent5Minutes"
      ],
      "answerIndex": 0,
      "explanation": "**OneAtATime** deploy ครั้งละ 1 instance ช้าที่สุดแต่ปลอดภัยที่สุด instance อื่นยังให้บริการอยู่ · AllAtOnce เร็วสุดแต่ downtime/ความเสี่ยงสูงสุด · HalfAtATime deploy ครั้งละ 50% จึงเสี่ยงกว่า · Canary เป็น config ของ Lambda/ECS ใช้กับ EC2 ไม่ได้"
    },
    {
      "q": "ทีมใช้ CodeDeploy deploy Lambda function โดยต้องการให้ย้าย traffic ไปยัง version ใหม่ 10% ก่อน รอ 5 นาทีเพื่อดู error แล้วค่อยย้ายส่วนที่เหลือ 90% **ในครั้งเดียว** ควรเลือก config ใด?",
      "options": [
        "CodeDeployDefault.LambdaLinear10PercentEvery3Minutes",
        "CodeDeployDefault.LambdaCanary10Percent5Minutes",
        "CodeDeployDefault.LambdaAllAtOnce",
        "CodeDeployDefault.ECSCanary10Percent5Minutes"
      ],
      "answerIndex": 1,
      "explanation": "**Canary** ย้าย traffic เป็น 2 ก้อน (10% แล้วรอ แล้วที่เหลือทั้งหมด) · **Linear** เพิ่มเท่า ๆ กันทุกช่วงเวลา จึงไม่ใช่ 90% ในครั้งเดียว · AllAtOnce ย้าย 100% ทันที · config ที่ขึ้นต้น ECS ใช้กับ ECS ไม่ใช่ Lambda"
    },
    {
      "q": "ทีมต้องการ deploy Lambda ให้ traffic ถูกย้ายเพิ่ม 10% ทุก 3 นาทีจนครบ 100% เพื่อให้มีเวลาสังเกต metric ในแต่ละช่วง ควรเลือก deployment configuration ใด?",
      "options": [
        "CodeDeployDefault.LambdaCanary10Percent5Minutes",
        "CodeDeployDefault.LambdaAllAtOnce",
        "CodeDeployDefault.LambdaLinear10PercentEvery3Minutes",
        "CodeDeployDefault.ECSLinear10PercentEvery3Minutes"
      ],
      "answerIndex": 2,
      "explanation": "**Linear** ปล่อย traffic เพิ่มเท่า ๆ กันทุกช่วงเวลา เช่น 10% ทุก 3 นาที · Canary แบ่งแค่สองก้อน ไม่ได้เพิ่มทีละขั้น · AllAtOnce ย้ายทั้งหมดทันที · config ที่ขึ้นต้น ECS ใช้กับ ECS ไม่ใช่ Lambda"
    },
    {
      "q": "appspec.yml ของ EC2 deployment มี script หลายตัว ทีมต้องการ script ที่ **backup ไฟล์เดิมก่อนที่ไฟล์ใหม่จะถูกคัดลอกลงเครื่อง** และอีกตัวที่ **เรียก health check endpoint เพื่อยืนยันว่า deploy สำเร็จ** ควรวางไว้ใน hook ใดตามลำดับ?",
      "options": [
        "backup ใน AfterInstall และ health check ใน ApplicationStart",
        "backup ใน ApplicationStop และ health check ใน AfterInstall",
        "backup ใน ValidateService และ health check ใน BeforeInstall",
        "backup ใน BeforeInstall และ health check ใน ValidateService"
      ],
      "answerIndex": 3,
      "explanation": "ลำดับ: ApplicationStop → DownloadBundle → **BeforeInstall** → Install → AfterInstall → ApplicationStart → **ValidateService** · backup ก่อนติดตั้งอยู่ BeforeInstall · health check เป็น hook สุดท้าย ValidateService · AfterInstall/ApplicationStart ทำงานหลังไฟล์ลงหรือสั่งเริ่มแอป จึงไม่ใช่จุดตรวจผลสุดท้ายและ backup ที่ AfterInstall ช้าเกินไป"
    },
    {
      "q": "Deployment บน EC2 ล้มเหลวทุกครั้งที่ขั้น ApplicationStart ทีมพบว่าไฟล์ appspec.yml ถูกวางไว้ในโฟลเดอร์ `deploy/` ของ revision และ log ระบุว่าหา appspec ไม่พบ ควรแก้อย่างไรให้ถูกตามข้อกำหนดของ CodeDeploy สำหรับ EC2?",
      "options": [
        "ย้าย appspec.yml ไปไว้ที่ root ของ revision",
        "เปลี่ยนชื่อไฟล์เป็น appspec.json แล้วเก็บไว้ในโฟลเดอร์ deploy เดิม",
        "อัปโหลด appspec.yml แยกไปที่ S3 bucket แล้วอ้าง path ในหน้า deployment group",
        "เพิ่ม instance profile ให้ agent อ่านโฟลเดอร์ deploy ของ revision ได้"
      ],
      "answerIndex": 0,
      "explanation": "EC2/On-prem ต้องใช้ไฟล์ชื่อ **`appspec.yml`** ที่ **root ของ revision** ไม่เช่นนั้น deployment fail · EC2/On-prem ใช้ YAML (JSON ใช้ได้กับ Lambda/ECS) · appspec ไม่ได้อ้างจาก S3 แยก · instance profile ให้สิทธิ์ดึง bundle จาก S3 ไม่ได้ช่วยหาไฟล์ที่วางผิดที่"
    },
    {
      "q": "Deployment บน ECS แบบ blue/green ผ่าน CodeDeploy ต้องรันชุดทดสอบกับ task ชุดใหม่ผ่าน test listener **ก่อนที่ production traffic จะถูกสลับมา** ควรใช้ hook ใดใน appspec ของ ECS?",
      "options": [
        "ValidateService (hook ของ EC2)",
        "AfterAllowTestTraffic",
        "ApplicationStart (hook ของ EC2)",
        "AfterAllowTraffic (หลังสลับ)"
      ],
      "answerIndex": 1,
      "explanation": "**AfterAllowTestTraffic** ของ ECS ทำงานหลัง traffic ถูก route ไป test listener จึงรัน validation ก่อนสลับ production traffic · ValidateService และ ApplicationStart เป็น hook ของ EC2/On-prem ใช้กับ ECS ไม่ได้ · AfterAllowTraffic ทำงานหลังสลับ production traffic ไปแล้วจึงช้าเกินไป"
    },
    {
      "q": "ใน deployment ของ Lambda ผ่าน CodeDeploy ทีมต้องการรันฟังก์ชันตรวจสอบ **ก่อนที่ traffic แรกจะถูกย้าย** ไป version ใหม่ ควรใช้ hook ใดใน appspec ของ Lambda?",
      "options": [
        "AfterAllowTraffic (หลังย้าย traffic)",
        "BeforeInstall (hook ของ EC2)",
        "BeforeAllowTraffic (ก่อนย้าย)",
        "ValidateService (hook ของ EC2)"
      ],
      "answerIndex": 2,
      "explanation": "Lambda มี hook **BeforeAllowTraffic** (ก่อนย้าย traffic) และ **AfterAllowTraffic** (หลังย้าย) · AfterAllowTraffic รันหลัง traffic ย้ายแล้ว · BeforeInstall และ ValidateService เป็น hook ของ EC2 ใช้กับ Lambda/ECS ไม่ได้"
    },
    {
      "q": "ทีมใช้ CodeDeploy deploy ไปยัง Auto Scaling group ที่อยู่หลัง ELB ด้วย in-place deployment ระหว่าง deploy ทีมกังวลว่าผู้ใช้จะถูกส่งไปหา instance ที่กำลังอัปเดตอยู่ ต้องตั้งค่าอะไรเพิ่มเพื่อป้องกันหรือไม่?",
      "options": [
        "ต้องเขียน script ใน hook ApplicationStop เพื่อ deregister instance ออกจาก load balancer เอง ก่อนเริ่ม deploy ทุกครั้ง",
        "ต้องเปลี่ยนเป็น blue/green เพราะ in-place ไม่รองรับ instance ที่อยู่หลัง ELB ที่ instance เหล่านั้น",
        "ต้องตั้ง AllAtOnce เพื่อให้ทุก instance หยุดรับ traffic พร้อมกันก่อนเริ่ม deploy",
        "ไม่ต้อง CodeDeploy จะ deregister instance ออกจาก load balancer ระหว่าง deploy แล้ว register กลับหลังเสร็จ"
      ],
      "answerIndex": 3,
      "explanation": "เมื่อ deployment group ผูกกับ load balancer CodeDeploy จะ **deregister instance ออกจาก LB ระหว่าง deploy** แล้ว **register กลับ** หลังเสร็จ (หลัง ValidateService) โดยอัตโนมัติ · ไม่ต้องเขียน script เอง · in-place รองรับ ELB อยู่แล้ว · AllAtOnce ทำให้ไม่มี instance ให้บริการจึงเสี่ยง downtime"
    },
    {
      "q": "ASG ที่ผูกกับ CodeDeploy scale out เพิ่ม instance ใหม่กลางวัน ทีมต้องการให้ instance ใหม่ **ได้เวอร์ชันล่าสุดของแอปก่อนเริ่มรับ traffic** โดยไม่ต้อง trigger deployment เอง ข้อใดอธิบายกลไกนี้ได้ถูกต้อง?",
      "options": [
        "CodeDeploy ติดตั้ง launch lifecycle hook ใน ASG และ deploy ขณะ instance อยู่ Pending:Wait ก่อนเข้า InService",
        "CodeDeploy รอ deployment ครั้งถัดไปของทีม แล้ว instance ใหม่จะได้โค้ดล่าสุดพร้อมกัน ให้เหมือนกันทุกตัวเสมอ",
        "ASG copy โค้ดจาก instance เดิมที่ healthy ที่สุดมาไว้บน instance ใหม่โดยอัตโนมัติ ไปให้ instance ใหม่ทันที",
        "CodeDeploy agent ที่ติดตั้งใน AMI จะ pull โค้ดจาก S3 เองทุกครั้งที่ instance boot ของแอปให้โดยอัตโนมัติ"
      ],
      "answerIndex": 0,
      "explanation": "CodeDeploy ติดตั้ง **Auto Scaling lifecycle hook (launch)** ให้ ASG deploy revision ขณะ instance อยู่ **Pending:Wait ก่อน InService** ถ้าล้มเหลวจะ ABANDON และ ASG เปิดตัวใหม่ · การรอ deployment ถัดไปจะทิ้ง instance ใหม่ที่ยังเป็นเวอร์ชันเก่า · ASG ไม่ copy โค้ดข้าม instance · agent ไม่ pull เองโดยไม่มี deployment (agent poll เมื่อมี deployment)"
    },
    {
      "q": "ทีมมี CodeDeploy deployment group บน EC2 ที่ตั้ง minimum healthy hosts เป็น 75% เมื่อ deployment ล้มเหลวที่ instance บางตัว ทีมต้องการให้ระบบ **กลับไปใช้เวอร์ชันที่ทำงานได้เมื่อ CloudWatch alarm ทำงาน** ข้อใดอธิบายการ rollback ของ CodeDeploy ถูกต้อง?",
      "options": [
        "CodeDeploy restore EBS snapshot ของแต่ละ instance ที่ถ่ายไว้ก่อน deploy ก่อนหน้านั้นทันที",
        "CodeDeploy rollback โดย deploy revision ที่ดีล่าสุด (last known good) ใหม่อีกครั้ง",
        "CodeDeploy ย้อน CloudFormation stack ไปยังเวอร์ชัน template ก่อนหน้า",
        "CodeDeploy หยุด deployment และคงไฟล์ใหม่ที่ติดตั้งแล้วไว้ตามเดิมจนกว่าจะแก้เอง"
      ],
      "answerIndex": 1,
      "explanation": "CodeDeploy rollback = **re-deploy last known good revision** ตั้งให้เกิดอัตโนมัติเมื่อ deployment fail หรือ **CloudWatch Alarm** trigger หรือสั่ง manual ได้ · ไม่ได้ restore snapshot · ไม่เกี่ยวกับ CloudFormation stack · การคงไฟล์ใหม่ไว้ไม่ใช่การ rollback"
    },
    {
      "q": "ทีมมี on-premises server ในดาต้าเซ็นเตอร์ที่ต้อง deploy แอปด้วย CodeDeploy พร้อมกับ EC2 ใน deployment group เดียวกันโดยเลือกเป้าหมายด้วย tag ต้องเตรียม server on-prem อย่างไร?",
      "options": [
        "ติดตั้ง CodeDeploy agent อย่างเดียว เพราะ deployment group หาเครื่องด้วย tag ได้เอง ในเครื่อง on-prem",
        "สร้าง AMI จาก server แล้ว import เข้า EC2 ก่อนเพื่อให้ CodeDeploy deploy ได้",
        "ติดตั้ง CodeDeploy agent และ register instance ด้วย aws deploy register-on-premises-instance",
        "ใช้ Systems Manager Run Command รัน appspec.yml แทนการติดตั้ง agent บน server ผ่านขั้นตอน hooks"
      ],
      "answerIndex": 2,
      "explanation": "On-premises ต้องลง **CodeDeploy agent** และ **register instance** (`aws deploy register-on-premises-instance`) จึงเลือกด้วย tag ใน deployment group ได้ · แค่ agent ไม่พอ ต้อง register · import เป็น EC2 เปลี่ยนสถาปัตยกรรมเกินจำเป็น · Run Command ไม่รัน appspec ตามขั้นตอนของ CodeDeploy"
    },
    {
      "q": "ทีมต้องการ host private npm และ Python package ภายในองค์กร และเมื่อ build ขอ package สาธารณะที่ยังไม่มี ให้ดึงจาก npmjs หรือ PyPI มาเก็บ cache ไว้เองโดยอัตโนมัติ โดย **ไม่ต้องดูแล Nexus/Artifactory เอง** ควรใช้อะไร?",
      "options": [
        "Amazon ECR ที่ตั้ง pull-through cache ไปยัง registry สาธารณะ",
        "S3 bucket แบบ static website ที่ mirror package จาก registry สาธารณะ",
        "AWS CodeCommit repository ที่เก็บ package เป็น source code ในแต่ละโปรเจกต์",
        "AWS CodeArtifact ที่ตั้ง upstream ไปยัง public repository"
      ],
      "answerIndex": 3,
      "explanation": "**CodeArtifact** เป็น managed package repository รองรับ npm/pip/Maven ฯลฯ และตั้งเป็น **proxy ของ public repository** ได้ · ECR ใช้กับ container image ไม่ใช่ package ของ npm/pip · S3 static website ไม่มีโปรโตคอลของ package manager · CodeCommit เป็น Git repo ไม่ใช่ package registry"
    },
    {
      "q": "เมื่อทีม library publish package เวอร์ชันใหม่ลง CodeArtifact ทีม application ต้องการให้ CodePipeline ของตน **build ใหม่อัตโนมัติ** ทันทีโดยไม่ต้องมีใครสั่ง ควรทำอย่างไร?",
      "options": [
        "สร้าง EventBridge rule จับ event ที่ CodeArtifact ส่งเมื่อมี package version ใหม่ แล้ว trigger pipeline",
        "ตั้ง S3 event notification บน CodeArtifact domain ให้ start pipeline เมื่อมีไฟล์ใหม่ ให้ทำงานอัตโนมัติเมื่อมีการ publish",
        "ตั้ง CodeBuild ให้ polling CodeArtifact ทุกนาทีแล้วเรียก StartPipelineExecution ตามช่วงเวลาที่ตั้งไว้ในโปรเจกต์",
        "เปิด CodeCommit trigger ที่ repo ของ library ให้ start pipeline ของทีม application ของ library แล้วเรียก pipeline"
      ],
      "answerIndex": 0,
      "explanation": "CodeArtifact ส่ง event ไป **EventBridge** เมื่อมี package version ใหม่ จึงสร้าง rule trigger CodePipeline ได้ · CodeArtifact ไม่ได้ส่ง S3 event notification ให้ผู้ใช้ตั้ง · polling ซับซ้อนและเปลือง · CodeCommit trigger ตอบสนองต่อ push ของ repo ไม่ใช่การ publish package"
    }
  ]
};

export default topic;
