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
  "midQuestions": [
    {
      "q": "ทีมพัฒนาต้องการ pipeline ที่ build และ test อัตโนมัติทุก commit แล้ว deploy ขึ้น staging เองได้ แต่ policy ของบริษัทกำหนดให้ **ต้องมีหัวหน้าทีมกดอนุมัติก่อน** จึงจะขึ้น production ได้ แนวทางนี้ตรงกับข้อใด และควรเพิ่มอะไรใน CodePipeline?",
      "options": [
        "Continuous Deployment โดยเพิ่ม manual approval action ก่อน stage production",
        "Continuous Integration โดยเพิ่ม manual approval action ก่อน stage production",
        "Continuous Delivery โดยเพิ่ม canary deployment config ก่อน stage production",
        "Continuous Delivery โดยเพิ่ม manual approval action ก่อน stage production"
      ],
      "answerIndex": 3,
      "explanation": "**Continuous Delivery** = deploy อัตโนมัติแต่มี **manual approval** ก่อนขึ้น production ใช้ approval action ใน CodePipeline · Continuous Deployment คือไม่มี manual approval เลย · CI เน้น build/test เมื่อ push ไม่ครอบคลุมการ deploy · canary config เป็นวิธีปล่อย traffic ไม่ใช่การให้คนอนุมัติ"
    },
    {
      "q": "นักพัฒนาใหม่ต้อง clone repository ใน CodeCommit ผ่าน HTTPS จากเครื่องตัวเอง บริษัทห้ามแชร์ access key และห้ามใช้ root user ทีมต้องการ username และ password สำหรับ Git โดยเฉพาะที่ **ผูกกับ IAM user** ควรทำอย่างไร?",
      "options": [
        "สร้าง HTTPS Git credentials ให้ IAM user แล้วใช้ clone",
        "ใช้ username และ password ที่ใช้ sign-in AWS Management Console ของ IAM user",
        "ฝัง access key และ secret key ของ IAM user ไว้ใน URL ของ git clone",
        "สร้าง SSH key pair ให้ IAM user แล้วอัปโหลด public key เพื่อใช้ clone ผ่าน HTTPS"
      ],
      "answerIndex": 0,
      "explanation": "CodeCommit รองรับ **HTTPS Git credentials** (username/password สำหรับ Git ที่สร้างให้ IAM user) และ **SSH keys** ที่ผูกกับ IAM user (SSH ใช้กับ URL แบบ SSH เท่านั้น) · ห้ามใช้ password ของ Console ตรง ๆ · ฝัง access key ใน URL ไม่ใช่กลไกที่ออกแบบไว้และไม่ปลอดภัย · SSH key ใช้กับ HTTPS URL ไม่ได้"
    },
    {
      "q": "บัญชี prod ต้องให้ทีมใน AWS account อื่นเข้าถึง CodeCommit repository ของตน ทีม security ต้องการให้ทำ **โดยไม่แชร์ credentials ระหว่าง account** ควรทำอย่างไร?",
      "options": [
        "สร้าง IAM user ใน account เจ้าของ repo แล้วส่ง Git credentials ให้ทีมอื่นใช้ร่วมกัน",
        "สร้าง IAM role ใน account เจ้าของ repo ให้ account อื่น AssumeRole ผ่าน STS",
        "ให้ทีมอื่นใช้ SSH key เดียวกันที่ upload ไว้กับ IAM user ของ account เจ้าของ",
        "ทำ mirror repo ไปไว้ใน S3 bucket แล้วแชร์ bucket ให้ account อื่นอ่าน"
      ],
      "answerIndex": 1,
      "explanation": "Cross-account ทำผ่าน **IAM Roles + STS (AssumeRole)** ไม่ใช่การแชร์ credentials · แชร์ Git credentials หรือ SSH key คือแชร์ credentials ที่ต้องห้าม · mirror ไป S3 เพิ่มงานและไม่ใช่การเข้าถึง repo จริง"
    },
    {
      "q": "บริษัทเก็บ source code ใน GitHub และต้องการให้ CodePipeline เริ่มทำงานเมื่อมี push เข้า branch main โดย **ไม่ต้องเก็บ GitHub personal access token** ไว้เอง ควรใช้อะไรเป็น source?",
      "options": [
        "AWS CodeCommit repository ที่ mirror มาจาก GitHub ด้วย script ที่รันทุก 5 นาที",
        "S3 source action ที่ให้ทีม zip โค้ดแล้ว upload ขึ้น bucket ทุกครั้งที่ merge",
        "AWS CodeConnections (เดิมชื่อ CodeStar Connections) connection ไปยัง GitHub",
        "Jenkins source action ที่ polling GitHub ด้วย token ของผู้ดูแลระบบ"
      ],
      "answerIndex": 2,
      "explanation": "**CodeConnections** (เดิม CodeStar Connections) เป็น resource ที่มี ARN ใช้เป็น source ของ CodePipeline กับ GitHub/GitLab/Bitbucket ได้โดยไม่ต้องเก็บ token เอง · mirror ไป CodeCommit ต้องดูแล script เพิ่ม · S3 ต้อง upload เองทุกครั้ง · Jenkins polling ต้องใช้ token และไม่ใช่วิธีที่แนะนำ"
    },
    {
      "q": "CodePipeline ที่ใช้ CodeCommit เป็น source ถูกตั้งให้ตรวจ repo เป็นระยะ ทำให้หลัง push มักรอหลายนาทีกว่า pipeline จะเริ่ม ทีมต้องการให้ pipeline **เริ่มทันทีที่มี push** ตามแนวทางที่แนะนำ ควรทำอย่างไร?",
      "options": [
        "ตั้ง repository trigger ของ CodeCommit ส่งไป SNS topic แล้วให้ pipeline subscribe topic นั้น",
        "เพิ่ม Lambda ที่ถูกเรียกด้วย CloudWatch Logs subscription แล้วสั่ง start pipeline",
        "ตั้ง S3 event notification บน artifact bucket ให้ start pipeline เมื่อมีไฟล์ใหม่",
        "ใช้ EventBridge rule จับ event การ push แล้ว trigger pipeline"
      ],
      "answerIndex": 3,
      "explanation": "แนวทางที่แนะนำคือ **EventBridge** ตรวจจับ event ของ repo แล้ว trigger pipeline แบบ event-driven ทันที · SNS topic เริ่ม pipeline โดยตรงไม่ได้ (pipeline ไม่ใช่ subscriber) · Lambda จาก log subscription ซับซ้อนและไม่ตรงกับ event ของ push · artifact bucket คือที่เก็บ output ของ pipeline ไม่ใช่ source"
    },
    {
      "q": "Pipeline ที่ใช้ได้ปกติเริ่ม fail ที่ stage Deploy ซึ่งเรียก CodeDeploy ด้วย error ว่า access denied ทั้งที่ buildspec และ appspec ไม่ได้ถูกแก้ไขเลย ทีมควรตรวจอะไรเป็นอันดับแรก?",
      "options": [
        "IAM service role ของ CodePipeline ว่ามีสิทธิ์เรียก CodeDeploy ที่จำเป็นหรือไม่",
        "instance profile ของ EC2 ว่ามีสิทธิ์อ่าน S3 ที่เก็บ artifact หรือไม่",
        "ชื่อไฟล์ buildspec.yml ว่าอยู่ที่ root ของ source หรือไม่",
        "EventBridge rule ที่ trigger pipeline ว่ายังเปิดใช้งานอยู่หรือไม่"
      ],
      "answerIndex": 0,
      "explanation": "ปัญหา 'pipeline ทำบาง action ไม่ได้' มักเป็น **permission ใน service role ของ CodePipeline** · instance profile เป็นสิทธิ์ของ agent บน EC2 ไม่ใช่ตัว pipeline · buildspec เกี่ยวกับ stage Build ไม่ใช่การเรียก CodeDeploy · EventBridge rule มีผลกับการ trigger ตอนเริ่ม pipeline ซึ่งเริ่มได้แล้ว"
    },
    {
      "q": "ผู้ดูแล pipeline ต้องการให้ senior developer กด approve ได้เฉพาะ manual approval action ของ pipeline `orders-prod` ตาม **least privilege** โดยเขาไม่ต้องแก้ pipeline ควรให้สิทธิ์ใด?",
      "options": [
        "แนบ managed policy AWSCodePipeline_FullAccess ให้ senior developer บนทุก pipeline",
        "codepipeline:GetPipeline และ codepipeline:PutApprovalResult บน pipeline นั้น",
        "codepipeline:StartPipelineExecution และ codepipeline:UpdatePipeline บน pipeline นั้น",
        "codedeploy:CreateDeployment บน deployment group ของ production application"
      ],
      "answerIndex": 1,
      "explanation": "ผู้อนุมัติต้องมี **`codepipeline:GetPipeline`** และ **`codepipeline:PutApprovalResult`** บน pipeline/action นั้น · AWSCodePipeline_FullAccess เกิน least privilege และแก้ pipeline ได้ · StartPipelineExecution/UpdatePipeline ใช้เริ่มหรือแก้ pipeline ไม่ใช่การอนุมัติ · CreateDeployment ของ CodeDeploy ไม่เกี่ยวกับ approval action"
    },
    {
      "q": "Build ใน CodeBuild ต้อง login Amazon ECR, ติดตั้ง dependencies, build Docker image และ push image เมื่อ build สำเร็จ ทีมกำลังวางคำสั่งลงใน buildspec.yml ควรจัดวางแต่ละคำสั่งอย่างไรให้ถูกต้องตาม phase?",
      "options": [
        "login ECR ใน install, docker build ใน pre_build และ docker push ใน build",
        "login ECR ใน build, docker build ใน install และ docker push ใน pre_build",
        "login ECR ใน pre_build, docker build ใน build และ docker push ใน post_build",
        "login ECR ใน post_build, docker build ใน build และ docker push ใน install"
      ],
      "answerIndex": 2,
      "explanation": "ลำดับ phase: **install → pre_build → build → post_build** — login ECR/npm install อยู่ **pre_build**, `docker build` อยู่ **build**, `docker push` อยู่ **post_build** · ตัวเลือกอื่นสลับ phase ทำให้ push ก่อน build หรือ login หลัง build"
    },
    {
      "q": "ทีมเก็บรหัสผ่าน database ที่ใช้ตอน integration test ใน CodeBuild ไว้ใน Secrets Manager (มี rotation อัตโนมัติ) ต้องการอ้างค่านี้ใน buildspec.yml โดย **ไม่ให้รหัสผ่านปรากฏเป็น plaintext** ในไฟล์ ควรเขียนอย่างไร?",
      "options": [
        "ประกาศใน env/variables เป็น plaintext แล้วจำกัดสิทธิ์อ่านไฟล์ buildspec ใน repo",
        "ประกาศใน env/parameter-store โดยเก็บ secret ไว้เป็น String ธรรมดาและตั้ง rotation เอง",
        "เขียนค่าลงใน section artifacts เพื่อให้ stage ถัดไปอ่านจาก S3 ได้",
        "ประกาศใน env/secrets-manager โดยอ้าง secret id และ key ของค่าที่ต้องการ"
      ],
      "answerIndex": 3,
      "explanation": "**env/secrets-manager** ดึงค่าจาก Secrets Manager ตอน build เหมาะกับ credential ที่ **rotate อัตโนมัติ** · plaintext variables เก็บ secret ไม่ได้ · Parameter Store ใช้ได้แต่ไม่มี native rotation แบบ Secrets Manager · artifacts ใช้ระบุไฟล์ output ไม่ใช่ที่เก็บ secret"
    },
    {
      "q": "Build ของ Java project ใน CodeBuild ใช้เวลา 12 นาที โดย 8 นาทีหมดไปกับการ download Maven dependencies ซ้ำทุกครั้ง ทีมต้องการ **ลดเวลา build โดยไม่เปลี่ยน build tool** และค่าใช้จ่ายเพิ่มน้อยที่สุด ควรทำอย่างไร?",
      "options": [
        "เพิ่ม section cache ใน buildspec ให้เก็บโฟลเดอร์ .m2 ไว้ที่ S3 หรือ local cache",
        "เพิ่ม phase install ให้ download dependencies ก่อนทุกครั้งใน container ใหม่",
        "ย้าย build ไปรันบน EC2 instance ที่ดูแลเองเพื่อให้ disk ถูกใช้ซ้ำข้าม build",
        "เปลี่ยน compute type ของ CodeBuild เป็นขนาดใหญ่สุดเพื่อให้ download dependencies เร็วขึ้น"
      ],
      "answerIndex": 0,
      "explanation": "**cache** ใน buildspec เก็บ dependencies ไว้ที่ **S3** หรือ **local cache** เพื่อใช้ซ้ำใน build ถัดไป · phase install ทำงานทุก build ใน environment ใหม่ จึงไม่ลดการ download · EC2 ที่ดูแลเองเพิ่ม overhead ขัดกับ managed service · compute type ใหญ่ขึ้นเพิ่มค่าใช้จ่ายและไม่ลดจำนวน dependency ที่ต้อง download ซ้ำ"
    },
    {
      "q": "CodeBuild project ต้องรัน integration test กับ Amazon RDS ใน private subnet และต้อง download dependencies จาก internet ด้วย ทีมตั้ง VPC config แล้ว แต่ build ติดที่ขั้น download dependency ควรแก้ network อย่างไร?",
      "options": [
        "วาง build ใน private subnet ที่ route 0.0.0.0/0 ไปที่ internet gateway โดยตรง",
        "วาง build ใน private subnet ที่มี route ออกผ่าน NAT gateway",
        "ย้าย RDS ไปเป็น publicly accessible แล้วรัน CodeBuild นอก VPC ตามค่า default",
        "ตั้ง CodeBuild ให้รันใน public subnet แล้วเปิด auto-assign public IP ให้ build"
      ],
      "answerIndex": 1,
      "explanation": "CodeBuild ใน VPC ต้องใช้ **private subnet + NAT gateway** เพื่อออก internet · **ห้ามใช้ internet gateway แทน NAT** สำหรับ private subnet · เปิด RDS เป็น public ลดความปลอดภัยโดยไม่จำเป็น · build ใน public subnet ไม่ได้รับ public IP ที่ใช้ออก internet ได้"
    },
    {
      "q": "นักพัฒนาแก้ buildspec.yml หลายรอบแล้ว push ซ้ำเพื่อทดสอบทุกครั้ง ทำให้เสียเวลารอ pipeline ทีมต้องการ **debug build steps บนเครื่องของตัวเอง** ก่อน push จริง ควรทำอย่างไร?",
      "options": [
        "ใช้ aws codebuild start-build พร้อม --buildspec-override ทุกครั้งเพื่อทดสอบโดยไม่ต้อง push",
        "ติดตั้ง CodeDeploy agent บนเครื่องแล้วสั่ง deploy buildspec ในเครื่อง",
        "ติดตั้ง CodeBuild agent บนเครื่องและรัน build ใน Docker ในเครื่อง",
        "สร้าง CodeBuild project ชั่วคราวอีกตัวใน VPC ทุกครั้งที่ต้องทดสอบ"
      ],
      "answerIndex": 2,
      "explanation": "**CodeBuild agent** รันใน Docker บนเครื่อง local เพื่อ debug buildspec ก่อน push · start-build ด้วย --buildspec-override ไม่ต้อง push ก็จริง แต่ยังรันบน cloud ไม่ใช่เครื่องตัวเอง · CodeDeploy agent ใช้กับการ deploy ไม่ได้รัน buildspec · สร้าง project ชั่วคราวยังต้องรันบน cloud และเพิ่มงานเอง"
    },
    {
      "q": "CodeBuild project ล้มเหลวด้วย error ว่าไม่พบไฟล์ buildspec ทั้งที่ทีมวางไฟล์ `buildspec.yml` ไว้ในโฟลเดอร์ `ci/` ของ repository และไม่ได้ตั้งค่าอะไรเพิ่มเติมใน project ข้อใดแก้ได้ **โดยไม่ย้ายไฟล์**?",
      "options": [
        "ย้ายคำสั่งทั้งหมดไปไว้ใน env/variables ของ project แล้วลบไฟล์ buildspec ออก",
        "เพิ่ม section cache ในไฟล์ buildspec ให้ CodeBuild ค้นหาไฟล์ในโฟลเดอร์ ci",
        "เปลี่ยนชื่อไฟล์เป็น buildspec.json แล้วคงไว้ในโฟลเดอร์ ci เดิม",
        "ระบุ path ของ buildspec ใน project หรือกำหนด buildspec แบบ inline"
      ],
      "answerIndex": 3,
      "explanation": "ปกติ buildspec.yml ต้องอยู่ที่ **root ของ source** แต่ระบุ path ของไฟล์ buildspec หรือกำหนดแบบ **inline** ใน project ได้ จึงแก้โดยไม่ต้องย้ายไฟล์ · env/variables เก็บค่าตัวแปรไม่ใช่คำสั่ง build · cache ไม่เกี่ยวกับการหาไฟล์ · buildspec.json ไม่ถูกหาในโฟลเดอร์ ci โดยอัตโนมัติ (ต้องระบุ path อยู่ดี)"
    },
    {
      "q": "แอปเว็บบน EC2 ที่หลัง ELB ต้อง deploy เวอร์ชันใหม่ ทีมต้องการ **ไม่มี downtime และ rollback ได้ทันทีโดยสลับ traffic กลับ** ยอมให้ค่าใช้จ่ายสูงขึ้นชั่วคราวได้ ควรเลือก deployment type ใดของ CodeDeploy?",
      "options": [
        "Blue/green deployment ที่สร้าง ASG ใหม่แล้วสลับ traffic ที่ load balancer",
        "In-place deployment แบบ OneAtATime ที่ deploy ทับ instance เดิมทีละตัว",
        "In-place deployment แบบ AllAtOnce เพื่อลดเวลาที่ instance ไม่พร้อมให้บริการ",
        "In-place deployment แบบ HalfAtATime ที่ deploy ทีละครึ่งของ fleet"
      ],
      "answerIndex": 0,
      "explanation": "**Blue/green** สร้างชุดใหม่ (green) แล้วสลับ traffic ที่ **load balancer** rollback ง่ายโดยสลับกลับ ราคาแพงชั่วคราวเพราะรันสองชุด · in-place ทุกแบบ deploy ทับ instance เดิมจึงมีความเสี่ยง downtime/rollback ช้ากว่า แม้ OneAtATime จะปลอดภัยกว่า AllAtOnce"
    },
    {
      "q": "ทีมต้องการ deploy แอปบน EC2 fleet 20 ตัวด้วย in-place deployment โดย **ให้บริการยังพร้อมใช้งานตลอดและเสี่ยงต่ำที่สุด** แม้ต้องแลกกับเวลา deploy ที่ช้าที่สุด ควรเลือก deployment configuration ใด?",
      "options": [
        "CodeDeployDefault.AllAtOnce",
        "CodeDeployDefault.OneAtATime",
        "CodeDeployDefault.HalfAtATime",
        "CodeDeployDefault.LambdaCanary10Percent5Minutes"
      ],
      "answerIndex": 1,
      "explanation": "**OneAtATime** deploy ครั้งละ 1 instance ช้าที่สุดแต่ปลอดภัยที่สุด instance อื่นยังให้บริการอยู่ · AllAtOnce เร็วสุดแต่ downtime/ความเสี่ยงสูงสุด · HalfAtATime deploy ครั้งละ 50% จึงเสี่ยงกว่า · Canary เป็น config ของ Lambda/ECS ใช้กับ EC2 ไม่ได้"
    },
    {
      "q": "ทีมใช้ CodeDeploy deploy Lambda function โดยต้องการให้ย้าย traffic ไปยัง version ใหม่ 10% ก่อน รอ 5 นาทีเพื่อดู error แล้วค่อยย้ายส่วนที่เหลือ 90% **ในครั้งเดียว** ควรเลือก config ใด?",
      "options": [
        "CodeDeployDefault.LambdaLinear10PercentEvery3Minutes",
        "CodeDeployDefault.LambdaAllAtOnce",
        "CodeDeployDefault.LambdaCanary10Percent5Minutes",
        "CodeDeployDefault.ECSCanary10Percent5Minutes"
      ],
      "answerIndex": 2,
      "explanation": "**Canary** ย้าย traffic เป็น 2 ก้อน (10% แล้วรอ แล้วที่เหลือทั้งหมด) · **Linear** เพิ่มเท่า ๆ กันทุกช่วงเวลา จึงไม่ใช่ 90% ในครั้งเดียว · AllAtOnce ย้าย 100% ทันที · config ที่ขึ้นต้น ECS ใช้กับ ECS ไม่ใช่ Lambda"
    },
    {
      "q": "ทีมต้องการ deploy Lambda ให้ traffic ถูกย้ายเพิ่ม 10% ทุก 3 นาทีจนครบ 100% เพื่อให้มีเวลาสังเกต metric ในแต่ละช่วง ควรเลือก deployment configuration ใด?",
      "options": [
        "CodeDeployDefault.LambdaCanary10Percent5Minutes",
        "CodeDeployDefault.LambdaAllAtOnce",
        "CodeDeployDefault.ECSLinear10PercentEvery3Minutes",
        "CodeDeployDefault.LambdaLinear10PercentEvery3Minutes"
      ],
      "answerIndex": 3,
      "explanation": "**Linear** ปล่อย traffic เพิ่มเท่า ๆ กันทุกช่วงเวลา เช่น 10% ทุก 3 นาที · Canary แบ่งแค่สองก้อน ไม่ได้เพิ่มทีละขั้น · AllAtOnce ย้ายทั้งหมดทันที · config ที่ขึ้นต้น ECS ใช้กับ ECS ไม่ใช่ Lambda"
    },
    {
      "q": "appspec.yml ของ EC2 deployment มี script หลายตัว ทีมต้องการ script ที่ **backup ไฟล์เดิมก่อนที่ไฟล์ใหม่จะถูกคัดลอกลงเครื่อง** และอีกตัวที่ **เรียก health check endpoint เพื่อยืนยันว่า deploy สำเร็จ** ควรวางไว้ใน hook ใดตามลำดับ?",
      "options": [
        "backup ใน BeforeInstall และ health check ใน ValidateService",
        "backup ใน AfterInstall และ health check ใน ApplicationStart",
        "backup ใน ApplicationStop และ health check ใน AfterInstall",
        "backup ใน ValidateService และ health check ใน BeforeInstall"
      ],
      "answerIndex": 0,
      "explanation": "ลำดับ: ApplicationStop → DownloadBundle → **BeforeInstall** → Install → AfterInstall → ApplicationStart → **ValidateService** · backup ก่อนติดตั้งอยู่ BeforeInstall · health check เป็น hook สุดท้าย ValidateService · AfterInstall/ApplicationStart ทำงานหลังไฟล์ลงหรือสั่งเริ่มแอป จึงไม่ใช่จุดตรวจผลสุดท้ายและ backup ที่ AfterInstall ช้าเกินไป"
    },
    {
      "q": "Deployment บน EC2 ล้มเหลวตั้งแต่เริ่มทุกครั้ง ทีมพบว่าไฟล์ appspec.yml ถูกวางไว้ในโฟลเดอร์ `deploy/` ของ revision และ log ระบุว่าหา appspec ไม่พบ ควรแก้อย่างไรให้ถูกตามข้อกำหนดของ CodeDeploy สำหรับ EC2?",
      "options": [
        "เปลี่ยนชื่อไฟล์เป็น appspec.json แล้วเก็บไว้ในโฟลเดอร์ deploy เดิม",
        "ย้าย appspec.yml ไปไว้ที่ root ของ revision",
        "อัปโหลด appspec.yml แยกไปที่ S3 bucket แล้วอ้าง path ในหน้า deployment group",
        "เพิ่ม instance profile ให้ agent อ่านโฟลเดอร์ deploy ของ revision ได้"
      ],
      "answerIndex": 1,
      "explanation": "EC2/On-prem ต้องใช้ไฟล์ชื่อ **`appspec.yml`** ที่ **root ของ revision** ไม่เช่นนั้น deployment fail · EC2/On-prem ใช้ YAML (JSON ใช้ได้กับ Lambda/ECS) · appspec ไม่ได้อ้างจาก S3 แยก · instance profile ให้สิทธิ์ดึง bundle จาก S3 ไม่ได้ช่วยหาไฟล์ที่วางผิดที่"
    },
    {
      "q": "Deployment บน ECS แบบ blue/green ผ่าน CodeDeploy ต้องรันชุดทดสอบกับ task ชุดใหม่ผ่าน test listener **ก่อนที่ production traffic จะถูกสลับมา** ควรใช้ hook ใดใน appspec ของ ECS?",
      "options": [
        "ValidateService (hook ของ EC2)",
        "BeforeInstall",
        "AfterAllowTestTraffic",
        "AfterInstall"
      ],
      "answerIndex": 2,
      "explanation": "**AfterAllowTestTraffic** ของ ECS ทำงานหลัง traffic ถูก route ไป test listener จึงรัน validation ก่อนสลับ production traffic · BeforeInstall และ AfterInstall ทำงานก่อนที่ test traffic จะถูก route ไป task set ใหม่ · AfterAllowTraffic ทำงานหลังสลับ production traffic ไปแล้วจึงช้าเกินไป · ValidateService เป็น hook ของ EC2/On-prem ใช้กับ ECS ไม่ได้"
    },
    {
      "q": "ใน deployment ของ Lambda ผ่าน CodeDeploy ทีมต้องการรันฟังก์ชันตรวจสอบ **ก่อนที่ traffic แรกจะถูกย้าย** ไป version ใหม่ ควรใช้ hook ใดใน appspec ของ Lambda?",
      "options": [
        "AfterAllowTraffic (หลังย้าย traffic)",
        "ตั้ง CloudWatch alarm ใน deployment group เพื่อหยุด deployment ก่อน traffic แรกถูกย้าย",
        "ให้ function เวอร์ชันใหม่ตรวจสอบตัวเองใน init code ก่อนรับ request",
        "BeforeAllowTraffic (ก่อนย้าย)"
      ],
      "answerIndex": 3,
      "explanation": "Lambda มี hook **BeforeAllowTraffic** (ก่อนย้าย traffic) และ **AfterAllowTraffic** (หลังย้าย) ใน appspec · AfterAllowTraffic รันหลัง traffic ย้ายแล้ว · CloudWatch alarm เฝ้าดูระหว่าง deployment และสั่ง rollback ไม่ได้รันฟังก์ชันตรวจสอบ · init code ไม่ใช่ขั้นตอน validation ของ CodeDeploy"
    },
    {
      "q": "ทีมใช้ CodeDeploy deploy ไปยัง Auto Scaling group ที่อยู่หลัง ELB ด้วย in-place deployment ระหว่าง deploy ทีมกังวลว่าผู้ใช้จะถูกส่งไปหา instance ที่กำลังอัปเดตอยู่ ต้องตั้งค่าอะไรเพิ่มเพื่อป้องกันหรือไม่?",
      "options": [
        "ไม่ต้อง CodeDeploy จะ deregister instance ออกจาก load balancer ระหว่าง deploy แล้ว register กลับหลังเสร็จ",
        "ต้องเขียน script ใน hook ApplicationStop เพื่อ deregister instance ออกจาก load balancer เอง ก่อนเริ่ม deploy ทุกครั้ง",
        "ต้องเปลี่ยนเป็น blue/green เพราะ in-place ไม่รองรับ instance ที่อยู่หลัง ELB ที่ instance เหล่านั้น",
        "ต้องตั้ง AllAtOnce เพื่อให้ทุก instance หยุดรับ traffic พร้อมกันก่อนเริ่ม deploy"
      ],
      "answerIndex": 0,
      "explanation": "เมื่อ deployment group ผูกกับ load balancer CodeDeploy จะ **deregister instance ออกจาก LB ระหว่าง deploy** แล้ว **register กลับ** หลังเสร็จ (หลัง ValidateService) โดยอัตโนมัติ · ไม่ต้องเขียน script เอง · in-place รองรับ ELB อยู่แล้ว · AllAtOnce ทำให้ไม่มี instance ให้บริการจึงเสี่ยง downtime"
    },
    {
      "q": "ASG ที่ผูกกับ CodeDeploy scale out เพิ่ม instance ใหม่กลางวัน ทีมต้องการให้ instance ใหม่ **ได้เวอร์ชันล่าสุดของแอปก่อนเริ่มรับ traffic** โดยไม่ต้อง trigger deployment เอง ข้อใดอธิบายกลไกนี้ได้ถูกต้อง?",
      "options": [
        "CodeDeploy รอ deployment ครั้งถัดไปของทีม แล้ว instance ใหม่จะได้โค้ดล่าสุดพร้อมกัน",
        "CodeDeploy ติดตั้ง launch lifecycle hook ใน ASG และ deploy ขณะ instance อยู่ Pending:Wait ก่อนเข้า InService",
        "ASG copy โค้ดจาก instance เดิมที่ healthy ที่สุดไปให้ instance ใหม่ทันที",
        "CodeDeploy agent ที่ติดตั้งใน AMI จะ pull โค้ดล่าสุดจาก S3 เองทุกครั้งที่ instance boot"
      ],
      "answerIndex": 1,
      "explanation": "CodeDeploy ติดตั้ง **Auto Scaling lifecycle hook (launch)** ให้ ASG deploy revision ขณะ instance อยู่ **Pending:Wait ก่อน InService** ถ้าล้มเหลวจะ ABANDON และ ASG เปิดตัวใหม่ · การรอ deployment ถัดไปจะทิ้ง instance ใหม่ที่ยังเป็นเวอร์ชันเก่า · ASG ไม่ copy โค้ดข้าม instance · agent ไม่ pull เองโดยไม่มี deployment (agent poll เมื่อมี deployment)"
    },
    {
      "q": "ทีมมี CodeDeploy deployment group บน EC2 ที่เชื่อมกับ CloudWatch alarm และเปิด automatic rollback เมื่อ alarm ทำงานระหว่าง deployment ข้อใดอธิบายวิธีที่ CodeDeploy rollback ถูกต้อง?",
      "options": [
        "CodeDeploy restore EBS snapshot ของแต่ละ instance ที่ถ่ายไว้ก่อน deploy ก่อนหน้านั้นทันที",
        "CodeDeploy ย้อน CloudFormation stack ไปยังเวอร์ชัน template ก่อนหน้า",
        "CodeDeploy rollback โดย deploy revision ที่ดีล่าสุด (last known good) ใหม่อีกครั้ง",
        "CodeDeploy หยุด deployment และคงไฟล์ใหม่ที่ติดตั้งแล้วไว้ตามเดิมจนกว่าจะแก้เอง"
      ],
      "answerIndex": 2,
      "explanation": "CodeDeploy rollback = **re-deploy last known good revision** ตั้งให้เกิดอัตโนมัติเมื่อ deployment fail หรือ **CloudWatch Alarm** trigger หรือสั่ง manual ได้ · ไม่ได้ restore snapshot · ไม่เกี่ยวกับ CloudFormation stack · การคงไฟล์ใหม่ไว้ไม่ใช่การ rollback"
    },
    {
      "q": "ทีมมี on-premises server ในดาต้าเซ็นเตอร์ที่ต้อง deploy แอปด้วย CodeDeploy พร้อมกับ EC2 ใน deployment group เดียวกันโดยเลือกเป้าหมายด้วย tag ต้องเตรียม server on-prem อย่างไร?",
      "options": [
        "ติดตั้ง CodeDeploy agent อย่างเดียว เพราะ deployment group หาเครื่องด้วย tag ได้เองในเครื่อง on-prem",
        "สร้าง AMI จาก server แล้ว import เข้า EC2 ก่อนเพื่อให้ CodeDeploy deploy ได้",
        "ใช้ Systems Manager Run Command รัน appspec.yml แทนการติดตั้ง agent บน server ผ่านขั้นตอน hooks",
        "ติดตั้ง CodeDeploy agent และ register instance ด้วย aws deploy register-on-premises-instance"
      ],
      "answerIndex": 3,
      "explanation": "On-premises ต้องลง **CodeDeploy agent** และ **register instance** (`aws deploy register-on-premises-instance`) จึงเลือกด้วย tag ใน deployment group ได้ · แค่ agent ไม่พอ ต้อง register · import เป็น EC2 เปลี่ยนสถาปัตยกรรมเกินจำเป็น · Run Command ไม่รัน appspec ตามขั้นตอนของ CodeDeploy"
    },
    {
      "q": "ทีมต้องการ host private npm และ Python package ภายในองค์กร และเมื่อ build ขอ package สาธารณะที่ยังไม่มี ให้ดึงจาก npmjs หรือ PyPI มาเก็บ cache ไว้เองโดยอัตโนมัติ โดย **ไม่ต้องดูแล Nexus/Artifactory เอง** ควรใช้อะไร?",
      "options": [
        "AWS CodeArtifact ที่ตั้ง upstream ไปยัง public repository",
        "Amazon ECR ที่ตั้ง pull-through cache ไปยัง registry สาธารณะ",
        "CodeBuild project ที่เปิด local cache เพื่อเก็บ package ที่ดึงมาจาก registry สาธารณะไว้ใช้ซ้ำ",
        "AWS CodeCommit repository ที่เก็บ package เป็น source code ในแต่ละโปรเจกต์"
      ],
      "answerIndex": 0,
      "explanation": "**CodeArtifact** เป็น managed package repository รองรับ npm/pip/Maven ฯลฯ และตั้งเป็น **proxy ของ public repository** ได้ · ECR ใช้กับ container image ไม่ใช่ package ของ npm/pip · CodeBuild cache เก็บไว้ใช้ซ้ำใน project เดียวและไม่ใช่ private repository ที่แชร์ได้ · CodeCommit เป็น Git repo ไม่ใช่ package registry"
    },
    {
      "q": "เมื่อทีม library publish package เวอร์ชันใหม่ลง CodeArtifact ทีม application ต้องการให้ CodePipeline ของตน **build ใหม่อัตโนมัติ** ทันทีโดยไม่ต้องมีใครสั่ง ควรทำอย่างไร?",
      "options": [
        "ตั้ง SNS notification บน CodeArtifact repository ให้ start pipeline เมื่อมีการ publish package ใหม่",
        "สร้าง EventBridge rule จับ event ของ CodeArtifact เมื่อมี package version ใหม่ แล้ว trigger pipeline",
        "ตั้ง CodeBuild ให้ polling CodeArtifact ทุกนาทีแล้วเรียก StartPipelineExecution เมื่อพบเวอร์ชันใหม่",
        "ใช้ CodeCommit repository ของ library เป็น source อีกตัวของ pipeline ทีม application"
      ],
      "answerIndex": 1,
      "explanation": "CodeArtifact ส่ง event ไป **EventBridge** เมื่อมี package version ใหม่ จึงสร้าง rule trigger CodePipeline ได้ · CodeArtifact ไม่มีการตั้ง SNS notification ให้ start pipeline โดยตรง · polling ซับซ้อนและเปลือง · source จาก CodeCommit ตอบสนองต่อ push ของ repo ไม่ใช่การ publish package"
    }
  ],
  "examQuestions": [
    {
      "q": "บริษัทขายของออนไลน์ใช้ CodePipeline ที่ดึงโค้ดจาก branch main, build ด้วย CodeBuild และ deploy ไปยัง staging ผ่าน CodeDeploy ทุกครั้งที่มี merge ฝ่าย compliance กำหนดว่าบิลด์ที่ผ่าน staging แล้วต้องได้รับการยืนยันจากหัวหน้าทีมหนึ่งคนก่อนจึงจะขึ้น production ได้ ส่วน staging ต้องยังคง deploy อัตโนมัติทุก commit เหมือนเดิม ควรปรับ pipeline อย่างไรให้ตรงตามข้อกำหนดนี้ **โดยเปลี่ยนโครงสร้างน้อยที่สุด**?",
      "options": [
        "ตั้ง approval rule template ของ CodeCommit ให้ต้องมีผู้อนุมัติ pull request ก่อน merge เข้า branch main ที่ pipeline ใช้เป็น source",
        "เพิ่ม CloudWatch alarm บน stage staging ให้ pipeline หยุดทำงานเมื่อ error แล้วให้หัวหน้าทีมกด retry stage ก่อนขึ้น production",
        "เพิ่ม manual approval action เป็น action แรกของ stage production ซึ่งเป็นรูปแบบ Continuous Delivery",
        "เพิ่ม Lambda invoke action ที่ตรวจผล test report ของ staging แล้วส่งต่อไป stage production เองเมื่อผ่านเกณฑ์ทั้งหมด"
      ],
      "answerIndex": 2,
      "explanation": "การเพิ่ม **manual approval action** ก่อน stage production คือหัวใจของ Continuous Delivery: build/test/deploy staging ยังอัตโนมัติ แต่การปล่อยขึ้น production ต้องมีมนุษย์กดอนุมัติ · approval rule ของ CodeCommit บังคับให้อนุมัติที่ pull request ก่อน merge ซึ่งจะหน่วงทั้ง staging ด้วยเพราะ pipeline เริ่มจาก main และไม่ได้ผูกกับบิลด์ที่ผ่าน staging แล้ว · retry stage ใช้กับ stage ที่ fail ไม่ใช่ gate อนุมัติของบิลด์ที่สำเร็จ และ alarm ไม่ได้ทำให้เกิดจุดอนุมัติเป็นขั้นตอนมาตรฐาน · Lambda action ที่ตัดสินใจเองเป็น Continuous Deployment เพราะไม่มีมนุษย์อนุมัติ จึงผิดข้อกำหนด compliance"
    },
    {
      "q": "นักพัฒนาใหม่ของบริษัท fintech ใช้ Windows และ Git GUI client ที่มีเพียงช่องกรอก username กับ password สำหรับ remote แบบ HTTPS และไม่รองรับ credential helper ของ AWS CLI บริษัทห้ามใช้ root user และห้ามแจกจ่าย access key ให้นักพัฒนา การเข้าถึง CodeCommit ต้องผูกกับตัวตน IAM user รายบุคคลเพื่อตรวจสอบย้อนหลังได้ นักพัฒนาควรใช้อะไรในช่อง username/password เพื่อ clone repository?",
      "options": [
        "username และ password เดียวกับที่ IAM user ใช้ sign in AWS Management Console พร้อมเปิด MFA ให้บัญชีนั้น",
        "access key ID เป็น username และ secret access key เป็น password ของ IAM user ที่ถูกจำกัดสิทธิ์ให้เข้าถึงเฉพาะ CodeCommit",
        "temporary credentials จากคำสั่ง `aws sts get-session-token` โดยใช้ access key ID เป็น username และ session token เป็น password",
        "HTTPS Git credentials ที่ generate จากหน้า security credentials ของ IAM user คนนั้น"
      ],
      "answerIndex": 3,
      "explanation": "CodeCommit รองรับ **HTTPS Git credentials** (username/password ที่ AWS สร้างให้ผูกกับ IAM user) ซึ่งตรงกับ Git client ที่มีแค่ช่อง username/password และยังระบุตัวผู้ใช้ได้ · password ของ Console ใช้กับ Git ไม่ได้ ต่อให้เปิด MFA · access key/secret key ไม่ใช่กลไกที่ CodeCommit รับผ่าน HTTPS basic auth แม้จะจำกัดสิทธิ์แล้วก็ตาม และขัดข้อห้ามแจก access key · session token จาก STS ใช้ผ่าน credential helper ไม่ใช่ใส่เป็น password ตรงๆ ใน Git client ที่ไม่รองรับ helper"
    },
    {
      "q": "บริษัทมีสอง AWS account คือ shared-services ที่เก็บ CodeCommit repository ของ platform library และ account product-a ที่ทีมพัฒนาต้อง clone และ push เข้า repository นั้น ทีม security ห้ามสร้าง IAM user ซ้ำซ้อนข้าม account และห้ามแชร์ credentials ระหว่าง account ควรกำหนดการเข้าถึงอย่างไรให้ตรงตามนโยบาย?",
      "options": [
        "สร้าง IAM role ใน account shared-services ที่ trust account product-a แล้วให้ผู้ใช้ AssumeRole ผ่าน STS",
        "แนบ repository resource policy บน CodeCommit repository ที่ระบุ principal เป็น account product-a ให้ทำ GitPull และ GitPush ได้โดยตรง",
        "สร้าง IAM user ใน account shared-services หนึ่งคนต่อทีมแล้วออก HTTPS Git credentials ให้ทีม product-a เก็บไว้ใน Secrets Manager",
        "ตั้ง repository replication ไปยัง CodeCommit ใน account product-a ด้วย EventBridge และ Lambda ที่ push ทุก commit ข้าม account"
      ],
      "answerIndex": 0,
      "explanation": "การเข้าถึงข้าม account ของ CodeCommit ทำผ่าน **IAM role + STS AssumeRole** ใน account เจ้าของ repository ผู้ใช้ฝั่ง product-a สลับ role แล้วใช้สิทธิ์ชั่วคราวโดยไม่ต้องแชร์ credentials ถาวร · CodeCommit ไม่มี resource-based policy ให้ระบุ principal ต่าง account โดยตรง · IAM user ใน account เจ้าของแล้วแจก Git credentials คือการแชร์ credentials ที่ถูกห้าม · การ replicate repository ด้วย Lambda เพิ่มภาระดูแลและทำให้มีสองแหล่งความจริง ทั้งยังไม่แก้เรื่องสิทธิ์การ push กลับ"
    },
    {
      "q": "สตาร์ทอัพเก็บโค้ดบน GitHub และใช้ CodePipeline เพื่อ build และ deploy ไปยัง ECS ทุกครั้งที่มี push เข้า branch main ฝ่าย security ตรวจพบว่า pipeline เดิมใช้ personal access token ของนักพัฒนาคนหนึ่งซึ่งหมดอายุและรั่วไหลได้ง่าย ทีมต้องการให้ source action เชื่อม GitHub ได้โดยไม่ต้องเก็บหรือหมุนเวียน token ของคนเอง และตั้งค่า trigger จาก push ได้ ควรเปลี่ยน source ของ pipeline เป็นอะไร?",
      "options": [
        "GitHub webhook ที่เรียก Lambda เพื่อ start pipeline โดยเก็บ token ของ service account ไว้ใน Secrets Manager และหมุนเวียนทุก 30 วัน",
        "source action แบบ AWS CodeConnections (เดิม CodeStar Connections) ที่ผูกกับ GitHub App ของ organization",
        "CodeCommit repository ที่ mirror มาจาก GitHub ด้วย CodeBuild project ที่ถูกตั้งเวลาด้วย EventBridge Scheduler ทุก 5 นาที",
        "S3 source action ที่ GitHub Actions upload ไฟล์ zip ของ branch main ลง bucket ทุกครั้งที่ push ด้วย IAM user ของ CI"
      ],
      "answerIndex": 1,
      "explanation": "**CodeConnections** (เดิมชื่อ CodeStar Connections) เป็น resource ที่มี ARN ผูกกับ GitHub App ใช้เป็น source ของ CodePipeline ได้โดยไม่ต้องเก็บ personal access token เอง และรองรับ trigger จาก push · webhook + Lambda + Secrets Manager ยังต้องดูแล token และโค้ดเองจึงมี overhead ที่ไม่จำเป็น · mirror ไป CodeCommit เพิ่ม repository ที่สองและ delay ตามรอบเวลา · S3 source ต้องให้ฝั่ง GitHub Actions ถือ IAM credentials ซึ่งเป็นการย้ายปัญหา secret ไปที่อื่น"
    },
    {
      "q": "ทีมใช้ CodePipeline กับ CodeCommit repository ที่สร้าง pipeline ผ่าน Console เก่าและยังตั้ง source action เป็นแบบ periodic polling ผู้ใช้สังเกตว่าหลัง push บางครั้งต้องรอหลายนาทีกว่า pipeline จะเริ่ม และทีมต้องการให้ pipeline เริ่มทำงานทันทีที่มี commit ใหม่ โดยใช้กลไกที่ AWS แนะนำและไม่ต้องดูแล compute เพิ่ม ควรทำอย่างไร?",
      "options": [
        "ตั้ง repository trigger ของ CodeCommit ส่งไป SNS topic ที่มี Lambda subscribe เพื่อเรียก `StartPipelineExecution` ทุกครั้งที่ push",
        "เพิ่ม git hook ฝั่งนักพัฒนาที่เรียก `aws codepipeline start-pipeline-execution` ทุกครั้งหลัง push สำเร็จจากเครื่องของตนเอง",
        "สร้าง EventBridge rule จับ event การเปลี่ยนแปลงของ repository ให้ target เป็น pipeline และปิดการ polling",
        "สร้าง CodeBuild project ที่ถูก EventBridge Scheduler เรียกทุกนาทีเพื่อตรวจ commit ล่าสุดแล้ว start pipeline เมื่อพบการเปลี่ยนแปลง"
      ],
      "answerIndex": 2,
      "explanation": "วิธีที่แนะนำคือ **EventBridge rule** จับ event ของ CodeCommit แล้วให้ target เป็น CodePipeline จึงเริ่มทันทีและไม่ต้องมี compute เพิ่ม · repository trigger + SNS + Lambda ใช้ได้แต่เพิ่ม Lambda ที่ต้องดูแลซึ่งขัดกับเงื่อนไข · git hook ฝั่งนักพัฒนาพึ่งเครื่องของทุกคนและไม่รับประกันว่าทุก push จะ trigger · CodeBuild ที่ถูก schedule ทุกนาทีคือ polling รูปแบบใหม่ที่เสียค่าใช้จ่ายและยังมี delay"
    },
    {
      "q": "pipeline ของทีมที่ใช้งานได้ปกติมาหลายเดือน (CodeCommit, CodeBuild, CodeDeploy ไปยัง EC2 Auto Scaling group) เริ่มล้มเหลวที่ stage Deploy หลังจากผู้ดูแลคนหนึ่งเปลี่ยน inline policy ของบาง role เมื่อวาน ข้อความใน Console ระบุว่า role ที่ให้มาไม่มีสิทธิ์ทำ `codedeploy:GetApplicationRevision` และ `codedeploy:CreateDeployment` ทั้งที่ไม่มีการแก้ buildspec.yml หรือ appspec.yml ทีมควรตรวจและแก้ที่ใดก่อน?",
      "options": [
        "service role ของ CodeDeploy ว่ายังแนบ policy `AWSCodeDeployRole` เพื่อให้เข้าถึง Auto Scaling group และ load balancer ได้",
        "instance profile ของ EC2 ในกลุ่ม ASG ว่ายังอ่าน artifact จาก S3 ที่ pipeline ใช้เก็บ revision ได้หรือไม่",
        "service role ของ CodeBuild ว่ายังเขียน artifact ลง S3 bucket และใช้ KMS key ของ pipeline ได้ตามเดิมหรือไม่",
        "service role ของ CodePipeline ว่ายังอนุญาต action ของ CodeDeploy ที่ stage Deploy เรียกอยู่หรือไม่"
      ],
      "answerIndex": 3,
      "explanation": "ข้อความระบุว่าผู้เรียก `codedeploy:CreateDeployment` และ `GetApplicationRevision` ไม่มีสิทธิ์ ซึ่งเป็น API ที่ **CodePipeline เรียกในนามตัวเอง** ดังนั้นต้องแก้ **service role ของ CodePipeline** · service role ของ CodeDeploy ใช้ให้ CodeDeploy เรียก ASG/ELB ซึ่งจะแสดง error ระหว่าง deployment ไม่ใช่ตอน pipeline เริ่ม deployment · instance profile ใช้ให้ agent บน EC2 อ่าน S3 ซึ่งล้มภายใน deployment ไม่ใช่ที่ API ของ CodeDeploy · role ของ CodeBuild เกี่ยวกับ stage Build ซึ่งผ่านไปแล้ว"
    },
    {
      "q": "บริษัทมี pipeline ชื่อ `orders-prod` และ `orders-dev` ใน account เดียวกัน ผู้ดูแลต้องการให้ senior developer สามารถดูสถานะ pipeline และกดอนุมัติ/ปฏิเสธ manual approval action ของ `orders-prod` ได้เท่านั้น ห้ามแก้ไข pipeline ห้าม start execution และห้ามอนุมัติ pipeline อื่น ผู้ดูแลควรเขียน IAM policy อย่างไรให้เป็น **least privilege** ที่สุด?",
      "options": [
        "อนุญาต `GetPipelineState`, `GetPipelineExecution`, `GetPipeline` และ `PutApprovalResult` เฉพาะ ARN ของ orders-prod และ action อนุมัติ",
        "แนบ managed policy `AWSCodePipelineApproverAccess` ให้ผู้ใช้ เพราะออกแบบมาสำหรับผู้อนุมัติและมี PutApprovalResult อยู่แล้ว",
        "อนุญาต `codepipeline:GetPipeline` และ `codepipeline:PutApprovalResult` บน `Resource: *` พร้อม condition ให้เฉพาะ IP ของสำนักงาน",
        "อนุญาต `codepipeline:GetPipelineState` และ `codepipeline:StartPipelineExecution` บน pipeline orders-prod เพื่อให้ทดลองรันซ้ำได้"
      ],
      "answerIndex": 0,
      "explanation": "ผู้อนุมัติที่ต้องดูสถานะต้องมี `GetPipelineState`, `GetPipelineExecution`, `GetPipeline` และ `PutApprovalResult` และ least privilege คือจำกัด **resource ARN** ให้เป็นของ `orders-prod` (ระดับ pipeline/action) เท่านั้น · managed policy `AWSCodePipelineApproverAccess` ใช้ได้จริงแต่ให้สิทธิ์ทุก pipeline ใน account จึงเกิน scope ที่ต้องการ · `Resource: *` พร้อม condition IP ยังเปิดให้อนุมัติ `orders-dev` และ pipeline อื่น · `StartPipelineExecution` ไม่ใช่สิทธิ์อนุมัติและทำให้ผู้ใช้เริ่มรัน pipeline ได้ซึ่งโจทย์ห้ามไว้"
    },
    {
      "q": "ทีมกำลังเขียน `buildspec.yml` สำหรับ CodeBuild ที่ build Docker image จาก Dockerfile ซึ่งใช้ base image จาก repository ส่วนตัวใน Amazon ECR ผลคือ build ล้มด้วย error `no basic auth credentials` ที่ขั้น `docker build` ทั้งที่ service role มี `ecr:GetAuthorizationToken` อยู่แล้ว เมื่อดู buildspec พบว่าคำสั่ง `aws ecr get-login-password | docker login ...` ถูกวางไว้ใน phase `post_build` ร่วมกับ `docker push` และ project เปิด privileged mode แล้ว ควรแก้อย่างไร?",
      "options": [
        "เพิ่ม `ecr:BatchGetImage` และ `ecr:GetDownloadUrlForLayer` ให้ service role ของ CodeBuild เพราะ role ยังอ่านภาพ base image ไม่ได้",
        "ย้ายคำสั่ง login ECR ไปไว้ใน phase pre_build เพื่อให้รันเสร็จก่อน phase build ที่ใช้ docker build",
        "ประกาศคำสั่ง login เป็นค่าในส่วน `env/variables` ชื่อ `ECR_LOGIN` เพื่อให้ CodeBuild รันก่อนทุก phase ที่เหลือโดยอัตโนมัติ",
        "เปิด privileged mode เพิ่มและเปลี่ยน image ของ build environment เป็น `aws/codebuild/standard` เวอร์ชันล่าสุดที่มี Docker daemon"
      ],
      "answerIndex": 1,
      "explanation": "phase ทำงานตามลำดับ install → pre_build → build → post_build ดังนั้น login ต้องอยู่ใน **pre_build** เพื่อรันก่อน `docker build` ใน build ส่วน push อยู่ post_build · สิทธิ์ `ecr:BatchGetImage` เกี่ยวกับการดึง layer และ error ที่เห็นคือยังไม่ authenticate ไม่ใช่ AccessDenied ต่อ API · `env/variables` เก็บเฉพาะค่า string ไม่ได้ execute คำสั่ง · privileged mode ถูกเปิดไว้แล้ว และ Docker daemon ทำงานจนถึงขั้น pull base image ได้จึงไม่ใช่สาเหตุ"
    },
    {
      "q": "ทีมทดสอบ integration ใน CodeBuild ต้องเชื่อมต่อฐานข้อมูล PostgreSQL ที่ใช้รหัสผ่านซึ่งเก็บเป็น secret ใน AWS Secrets Manager ชื่อ `prod/db` (key `password`) และถูก rotate อัตโนมัติทุก 30 วัน service role ของ CodeBuild ได้รับสิทธิ์ `secretsmanager:GetSecretValue` ไว้แล้ว ทีมต้องการอ้างค่านี้ใน `buildspec.yml` โดยไม่ให้ค่าจริงปรากฏในไฟล์หรือ log และให้ build ทุกครั้งได้รหัสผ่านล่าสุดเสมอ ควรเขียนอย่างไร?",
      "options": [
        "ใช้ `env/parameter-store` ชี้ไปยัง SecureString `/ci/db/password` ที่สร้างจากการ copy ค่า secret แล้วตั้ง Lambda sync ทุก 30 วัน",
        "ใช้ `env/variables` ที่ฝัง dynamic reference `{{resolve:secretsmanager:prod/db:SecretString:password}}` ให้ CodeBuild ขยายค่าก่อนรัน",
        "ใช้ `env/secrets-manager` กำหนดตัวแปร `DB_PASSWORD: prod/db:password` เพื่อให้ CodeBuild ดึงค่าตอนเริ่ม build",
        "ให้ phase `pre_build` รัน `aws secretsmanager get-secret-value` แล้วเขียนผลลงตัวแปรด้วย `echo` ก่อนส่งต่อให้คำสั่งทดสอบ"
      ],
      "answerIndex": 2,
      "explanation": "buildspec รองรับ section **`env/secrets-manager`** รูปแบบ `ตัวแปร: secret-id:json-key` CodeBuild จะดึงค่าล่าสุดตอนเริ่ม build และ mask ค่าใน log จึงสอดคล้องกับ secret ที่ rotate · parameter-store แบบ copy ค่ามา ต้องเขียน Lambda sync เอง เพิ่ม overhead และค่าอาจล้าสมัย · dynamic reference `{{resolve:...}}` เป็นความสามารถของ CloudFormation ไม่ใช่ buildspec · การ `echo` ค่าจาก get-secret-value เสี่ยงให้รหัสผ่านโผล่ใน log และเป็นวิธีที่ทำเองโดยไม่ต้องใช้กลไกที่ CodeBuild มีให้"
    },
    {
      "q": "โปรเจกต์ Java ขนาดใหญ่ของทีมใช้ CodeBuild ในการ build ทุก commit และ build ใช้เวลา 12 นาที โดย 8 นาทีหมดไปกับการดาวน์โหลด Maven dependencies จาก Maven Central ซ้ำทุกครั้งเพราะ container ถูกสร้างใหม่ทุก build ทีมต้องการลดเวลา build โดยยังคงใช้ Maven และ compute type เดิม โดย **เพิ่มค่าใช้จ่ายน้อยที่สุด** ควรทำอย่างไร?",
      "options": [
        "ตั้ง CodeArtifact repository ที่ใช้ Maven Central เป็น upstream แล้วแก้ `settings.xml` ให้ build ดึง dependency จาก repository นั้นแทน",
        "เปลี่ยน compute type เป็น `BUILD_GENERAL1_LARGE` เพื่อให้ CPU และ network bandwidth ของ build มากขึ้นกว่าเดิมเป็นสองเท่า",
        "ระบุโฟลเดอร์ `.m2` ใน section `artifacts` เพื่อให้ build ครั้งถัดไปดึงไฟล์เหล่านั้นกลับมาจาก S3 ก่อนเริ่ม phase install",
        "เปิด cache ใน CodeBuild project และกำหนด `cache.paths` ให้ครอบโฟลเดอร์ `.m2` ในไฟล์ buildspec"
      ],
      "answerIndex": 3,
      "explanation": "**cache** (S3 หรือ local custom cache) พร้อม `cache.paths` สำหรับ `.m2` ทำให้ build ถัดไปไม่ต้องดาวน์โหลดซ้ำและไม่เพิ่มบริการใหม่ จึงถูกที่สุด · CodeArtifact ช่วยได้ระดับหนึ่งแต่ container ใหม่ยังดาวน์โหลดทุกครั้งและคิดค่าบริการ request/storage เพิ่ม และต้องแก้ settings.xml · compute type ใหญ่ขึ้นแพงกว่าและไม่ได้ตัดการดาวน์โหลดซ้ำ · section `artifacts` คือ output ของ build ไม่ถูกคืนกลับเข้าสู่ build ถัดไป จึงไม่ใช่กลไก cache"
    },
    {
      "q": "CodeBuild project ของทีมรัน integration test กับ Amazon RDS ที่อยู่ใน private subnet และต้องดาวน์โหลด dependencies จาก npm registry บน internet ทีมตั้งค่า VPC config ให้ project โดยเลือก private subnet และ security group ที่เข้าถึง RDS ได้แล้ว test ที่ต่อ RDS ผ่าน แต่ build ค้างและ timeout ที่ขั้น `npm install` ควรแก้ network อย่างไรให้ build เข้าถึง npm ได้ โดยไม่เปิดช่องให้ internet เข้าถึง RDS?",
      "options": [
        "ให้ route table ของ private subnet ส่ง 0.0.0.0/0 ไปที่ NAT gateway ที่อยู่ใน public subnet",
        "ย้าย CodeBuild ไป public subnet และเปิดให้ network interface ของ build ได้รับ public IP อัตโนมัติผ่านการตั้งค่า subnet",
        "เพิ่ม gateway VPC endpoint สำหรับ S3 และ interface endpoint สำหรับ CodeBuild ใน private subnet เดิมเพื่อให้เข้าถึง npm ได้",
        "ให้ route table ของ private subnet ส่ง 0.0.0.0/0 ไปที่ internet gateway โดยตรงแล้วจำกัดขาเข้าด้วย security group ของ build"
      ],
      "answerIndex": 0,
      "explanation": "build ที่รันใน VPC จะใช้ ENI ใน subnet ที่เลือกโดย **ไม่มี public IP** ดังนั้นต้องวางใน **private subnet ที่ route ออกผ่าน NAT gateway** จึงออก internet ได้ขณะที่ RDS ยังเข้าถึงภายในได้ · ENI ของ CodeBuild ใน public subnet ไม่ได้ public IP แม้เปิด auto-assign ทำให้ internet gateway ไม่ช่วย · VPC endpoint ของ S3/CodeBuild ไม่ได้ให้ทางออกไปยัง npm registry ภายนอก · route ไป internet gateway จาก private subnet ใช้ไม่ได้เพราะไม่มี public IP ที่ต้องใช้แปลงที่อยู่"
    },
    {
      "q": "นักพัฒนาของบริษัทต้องแก้ `buildspec.yml` ที่ใช้ build image และรันชุดทดสอบที่ซับซ้อน และทุกครั้งที่แก้ต้อง push แล้วรอให้ pipeline เริ่มทำงานจึงจะรู้ว่าคำสั่งผิด เสียเวลานานและมีค่า build minute ทุกรอบ ทีมต้องการ **ทดสอบและ debug ขั้นตอนใน buildspec บนเครื่องของตนเอง** ก่อน push โดยจำลอง environment ของ CodeBuild ให้ใกล้เคียงที่สุด ควรทำอย่างไร?",
      "options": [
        "ใช้ `aws codebuild start-build --buildspec-override` ส่ง buildspec ที่แก้ไขแล้วโดยไม่ต้อง commit ลง repository ก่อนทุกครั้ง",
        "ติดตั้ง CodeBuild agent บนเครื่องที่มี Docker แล้วรัน build ของ buildspec ในคอนเทนเนอร์ในเครื่อง",
        "ติดตั้ง CodeDeploy agent บนเครื่องแล้วรัน `codedeploy-local` เพื่อทดสอบขั้นตอนต่างๆ จากไฟล์ที่แก้ไขในเครื่อง",
        "ใช้ `sam local invoke` กับ image ของ CodeBuild เพื่อรันคำสั่งใน buildspec แบบเดียวกับที่ CodeBuild รันบน AWS"
      ],
      "answerIndex": 1,
      "explanation": "**CodeBuild agent** รัน build ใน Docker ในเครื่องโดยใช้ image ของ CodeBuild จึงจำลอง environment ได้และ debug buildspec ได้ก่อน push โดยไม่เสียค่า build minute · `start-build --buildspec-override` ช่วยไม่ต้อง commit แต่ยังรันบน AWS จึงเสียค่า build และเวลารอ · `codedeploy-local` ทดสอบขั้นตอน deploy ตาม appspec ไม่ใช่ build ตาม buildspec · `sam local invoke` จำลอง Lambda ไม่ได้รัน build phase ของ CodeBuild"
    },
    {
      "q": "CodeBuild project ของทีมล้มเหลวด้วย error `YAML_FILE_ERROR: stat ... buildspec.yml: no such file` ทีมวางไฟล์ไว้ที่ `ci/buildspec.yml` ภายใน repository เดียวกับโค้ดเพราะต้องการแยกไฟล์ CI ออกจากโค้ดแอป และ repository นี้ถูกใช้โดย project อื่นด้วยจึงไม่ต้องการย้ายหรือคัดลอกไฟล์ ควรแก้อย่างไร?",
      "options": [
        "ใส่ `cd ci` ที่บรรทัดแรกใน phase `install` เพื่อให้ CodeBuild อ่าน buildspec จากโฟลเดอร์ที่ถูกต้องก่อนรัน phase ต่อๆ ไป",
        "ตั้ง `base-directory: ci` ใน section `artifacts` ของ buildspec ให้ CodeBuild ค้นหาไฟล์คำสั่งและ output จากโฟลเดอร์นั้น",
        "กำหนด buildspec path ของ project เป็น `ci/buildspec.yml` หรือกำหนดเนื้อหา buildspec แบบ inline ใน project",
        "เปลี่ยนชื่อไฟล์เป็น `appspec.yml` แล้ววางใน `ci/` เพราะ CodeBuild ค้นหาไฟล์ appspec ในทุกโฟลเดอร์ย่อยของ source"
      ],
      "answerIndex": 2,
      "explanation": "ค่า default คือ `buildspec.yml` ที่ **root** ของ source ถ้าอยู่ที่อื่นต้องระบุ **buildspec path** ใน project หรือใช้ buildspec แบบ inline · `cd ci` ใน install ทำไม่ได้เพราะ CodeBuild ต้องอ่าน buildspec ก่อนรันคำสั่งใดๆ · `base-directory` ใน artifacts กำหนดโฟลเดอร์ของไฟล์ output ไม่ใช่ที่อยู่ของ buildspec · `appspec.yml` เป็นไฟล์ของ CodeDeploy และ CodeBuild ไม่ได้ใช้แทน buildspec"
    },
    {
      "q": "บริษัทรันเว็บแอปบน EC2 Auto Scaling group หลัง Application Load Balancer และ deploy ด้วย CodeDeploy ช่วงเทศกาลแอปมี traffic สูงตลอด 24 ชั่วโมง ทีมต้องการ deploy เวอร์ชันใหม่โดยให้ผู้ใช้ไม่รับผลกระทบและ **สามารถย้อนกลับได้ทันทีด้วยการสลับ traffic กลับไปยังชุดเดิม** โดยไม่ต้อง deploy ซ้ำ ยอมจ่ายค่า EC2 เพิ่มชั่วคราวระหว่าง deploy ได้ ควรเลือก deployment type ใด?",
      "options": [
        "in-place deployment ด้วย config `CodeDeployDefault.OneAtATime` โดยมีการ deregister instance ออกจาก load balancer ระหว่าง deploy",
        "in-place deployment ด้วย config `CodeDeployDefault.HalfAtATime` พร้อมตั้ง minimum healthy hosts เป็น 50% ของ fleet",
        "in-place deployment ด้วยการ deploy ทับทั้งกลุ่ม แล้วเปิด automatic rollback เมื่อ CloudWatch alarm ตรวจพบข้อผิดพลาด",
        "blue/green deployment ที่ให้ CodeDeploy สร้าง ASG ชุดใหม่แล้วสลับ traffic ที่ load balancer"
      ],
      "answerIndex": 3,
      "explanation": "**blue/green** สร้าง ASG ชุดใหม่ (green) แล้วสลับ traffic ที่ load balancer ทำให้ rollback ได้ทันทีด้วยการสลับกลับไปชุดเดิม โดยยอมค่าใช้จ่ายที่เพิ่มชั่วคราว · in-place OneAtATime/HalfAtATime ลดผลกระทบแต่แก้ไฟล์บน instance เดิม การ rollback คือ redeploy revision ก่อนหน้าอีกรอบ ไม่ใช่การสลับ traffic · in-place พร้อม auto rollback ก็ยังเป็น redeploy และระหว่าง deploy ทั้งกลุ่มอาจเหลือ capacity ไม่พอ"
    },
    {
      "q": "ทีมมีแอปบน EC2 จำนวน 20 instance ใน ASG หลัง ALB ที่ deploy ด้วย CodeDeploy แบบ in-place งบประมาณไม่พอสำหรับ instance เพิ่มจึงทำ blue/green ไม่ได้ ผู้บริหารต้องการให้ระหว่าง deploy ความจุของบริการลดลงน้อยที่สุดและถ้า revision ใหม่มีปัญหาให้ deployment หยุดตั้งแต่ instance แรกๆ โดยยอมให้ deploy ใช้เวลานานที่สุดได้ ควรเลือก deployment configuration ใด?",
      "options": [
        "`CodeDeployDefault.OneAtATime`",
        "`CodeDeployDefault.HalfAtATime`",
        "`CodeDeployDefault.AllAtOnce`",
        "custom config ที่ตั้ง minimum healthy hosts เป็น 50% ของ fleet"
      ],
      "answerIndex": 0,
      "explanation": "**OneAtATime** deploy ทีละ 1 instance จึงเหลือ capacity เกือบเต็ม และหาก revision ใหม่มีปัญหา deployment จะหยุดตั้งแต่ instance แรกๆ โดยแลกกับเวลานานที่สุด · HalfAtATime ทำครั้งละ 50% ทำให้ capacity หายไปครึ่ง fleet และความเสียหายกว้างกว่า · AllAtOnce เร็วที่สุดแต่ทุก instance ถูกแตะพร้อมกัน เสี่ยงที่สุด · custom config ที่ min healthy hosts 50% ให้พฤติกรรมเทียบเท่า HalfAtATime จึงไม่ตรงตามเป้า capacity"
    },
    {
      "q": "ทีมใช้ CodeDeploy เพื่อ deploy Lambda function ที่ประมวลผลคำสั่งซื้อผ่าน alias `live` ก่อนหน้านี้ release ใหม่เคยมี bug ที่เห็นผลหลังผ่านไปไม่กี่นาที ทีมจึงต้องการให้ย้าย traffic ไปยัง version ใหม่ 10% ก่อนแล้วรอ 5 นาทีเพื่อดู CloudWatch alarm จากนั้นจึงย้ายส่วนที่เหลือทั้ง 90% ในครั้งเดียวหากไม่มี alarm ควรเลือก deployment configuration ใด?",
      "options": [
        "`CodeDeployDefault.LambdaCanary10Percent10Minutes`",
        "`CodeDeployDefault.LambdaCanary10Percent5Minutes`",
        "`CodeDeployDefault.LambdaLinear10PercentEvery3Minutes`",
        "`CodeDeployDefault.ECSCanary10Percent5Minutes`"
      ],
      "answerIndex": 1,
      "explanation": "Canary แบ่งการย้าย traffic เป็นสองก้อน: **10% แล้วรอ 5 นาทีแล้วย้ายอีก 90% ทีเดียว** ตรงกับ `LambdaCanary10Percent5Minutes` · `LambdaCanary10Percent10Minutes` เป็น canary เหมือนกันแต่รอ 10 นาทีไม่ตรงเงื่อนไข 5 นาที · Linear ย้ายทีละ 10% เป็นรอบๆ ไม่ใช่ 90% ในครั้งเดียว · `ECSCanary...` เป็น config ของ ECS ใช้กับ Lambda ไม่ได้"
    },
    {
      "q": "ทีมต้องการ deploy เวอร์ชันใหม่ของ Lambda function ที่เรียกโดย API Gateway ผ่าน CodeDeploy แบบ traffic shifting โดย traffic ไปยังเวอร์ชันใหม่ต้องเพิ่มขึ้นเป็นขั้นๆ ครั้งละ 10% ของ traffic ทั้งหมดและต้องครบ 100% ภายในประมาณ 30 นาทีเพื่อให้ทีมมีเวลาดู metric ในแต่ละขั้น ควรเลือก deployment configuration ใด?",
      "options": [
        "`CodeDeployDefault.LambdaLinear10PercentEvery10Minutes`",
        "`CodeDeployDefault.LambdaLinear10PercentEvery2Minutes`",
        "`CodeDeployDefault.LambdaLinear10PercentEvery3Minutes`",
        "`CodeDeployDefault.LambdaCanary10Percent30Minutes`"
      ],
      "answerIndex": 2,
      "explanation": "Linear10PercentEvery**3**Minutes เพิ่มทีละ 10% ทุก 3 นาที จึงครบ 100% ราว 27 นาที ตรงกับเงื่อนไข 'ประมาณ 30 นาที' · Every10Minutes ใช้เวลาราว 90 นาที ช้าเกินกรอบเวลา · Every2Minutes ครบใน 18 นาที เร็วกว่าที่ทีมต้องการเพื่อสังเกต metric · Canary10Percent30Minutes ย้าย 10% แล้วรอ 30 นาทีแล้วย้ายที่เหลือทั้งหมดในครั้งเดียว ไม่ใช่การเพิ่มเป็นขั้นๆ"
    },
    {
      "q": "แอปบน EC2 ของทีมต้องการ script สองตัวใน `appspec.yml` ตัวแรกต้องสำรองไฟล์ config เดิมในเครื่อง หลังจากที่ CodeDeploy agent ดาวน์โหลด revision มาแล้วแต่ก่อนที่จะคัดลอกไฟล์ใหม่ทับ ตัวที่สองต้องเรียก health check endpoint เพื่อยืนยันว่าแอปให้บริการได้หลังจากเริ่ม service แล้ว ควรวาง script ทั้งสองใน hook ใดตามลำดับ?",
      "options": [
        "AfterInstall สำหรับ backup และ ValidateService สำหรับ health check",
        "BeforeInstall สำหรับ backup และ ApplicationStart สำหรับ health check",
        "ApplicationStop สำหรับ backup และ AfterInstall สำหรับ health check",
        "BeforeInstall สำหรับ backup และ ValidateService สำหรับ health check"
      ],
      "answerIndex": 3,
      "explanation": "ลำดับ hook ของ EC2 คือ ApplicationStop → DownloadBundle → **BeforeInstall** → Install → AfterInstall → ApplicationStart → **ValidateService** ดังนั้น backup ก่อนคัดลอกไฟล์ใหม่ต้องเป็น BeforeInstall และ health check เป็น ValidateService · backup ใน AfterInstall ช้าเกินไปเพราะไฟล์เดิมถูกทับแล้ว · health check ใน ApplicationStart รันตอนกำลังสั่งเริ่ม service ซึ่งอาจยังไม่พร้อม · ApplicationStop รันก่อนดาวน์โหลด revision ใหม่ และ AfterInstall รันก่อนเริ่ม service จึงตรวจ health ไม่ได้"
    },
    {
      "q": "ทีม deploy แอปไปยัง EC2 ด้วย CodeDeploy และ deployment ล้มเหลวทุกครั้งก่อนเข้าสู่ขั้น ApplicationStart log ของ agent ระบุว่าไม่พบ appspec file ในไฟล์ revision zip ทีมตรวจพบว่า pipeline จัดไฟล์ทุกอย่างไว้ใน zip ภายใต้โฟลเดอร์ `deploy/` รวมถึง `appspec.yml` และ scripts ด้วย ควรแก้อย่างไรให้ตรงตามข้อกำหนดของ CodeDeploy สำหรับ EC2?",
      "options": [
        "จัด revision ให้ `appspec.yml` อยู่ที่ root ของ bundle ไม่ใช่ซ้อนอยู่ในโฟลเดอร์ย่อย",
        "ตั้ง `source: /deploy` ในส่วน `files` ของ appspec.yml เพื่อให้ agent เริ่มคัดลอกไฟล์จากโฟลเดอร์ deploy ใน revision",
        "ระบุ path `deploy/appspec.yml` ในช่อง appspec location ของ deployment group เพื่อให้ agent ค้นหาไฟล์จากที่อยู่นั้น",
        "เปลี่ยนไฟล์เป็น `appspec.json` ที่มีเนื้อหาเทียบเท่า เพราะ CodeDeploy EC2 ค้นหา appspec รูปแบบ JSON ในโฟลเดอร์ย่อยได้"
      ],
      "answerIndex": 0,
      "explanation": "สำหรับ EC2/on-premises ไฟล์ต้องชื่อ **`appspec.yml` และอยู่ที่ root ของ revision** ไม่เช่นนั้น deployment fail · `source` ใน section `files` ใช้ระบุไฟล์ที่ต้องคัดลอก แต่ agent ต้องอ่าน appspec ได้ก่อนจึงไม่ช่วย · deployment group ไม่มีช่องกำหนด path ของ appspec · EC2 ต้องใช้ YAML การเปลี่ยนเป็น JSON ไม่ถูกต้อง (JSON ใช้ได้กับ Lambda/ECS) และยังอยู่ในโฟลเดอร์ย่อยเช่นเดิม"
    },
    {
      "q": "ทีมใช้ CodeDeploy deploy บริการ ECS บน Fargate แบบ blue/green ที่มี ALB พร้อม production listener และ test listener แยกกัน ก่อนที่ production traffic จะถูกย้ายไปยัง task set ใหม่ ต้องมีชุด integration test ที่เรียกผ่าน test listener เพื่อตรวจ task ใหม่ และถ้า test ล้มเหลวให้ deployment rollback ทันที ควรกำหนด Lambda function ที่รัน test เป็น hook ใดใน appspec ของ ECS?",
      "options": [
        "AfterInstall",
        "AfterAllowTestTraffic",
        "BeforeInstall",
        "AfterAllowTraffic"
      ],
      "answerIndex": 1,
      "explanation": "ใน ECS blue/green ลำดับคือ BeforeInstall → AfterInstall → AllowTestTraffic → **AfterAllowTestTraffic** → BeforeAllowTraffic → AllowTraffic → AfterAllowTraffic ชุดทดสอบผ่าน test listener ต้องรันหลังจาก test listener ชี้ไปยัง task set ใหม่แล้ว คือ AfterAllowTestTraffic และยังก่อนที่ production traffic จะสลับ · AfterInstall และ BeforeInstall รันก่อนที่ test traffic จะถูกส่งไปยัง task set ใหม่ จึงทดสอบผ่าน listener ไม่ได้ · AfterAllowTraffic รันหลังสลับ production traffic แล้ว ถึงตอนนั้นผู้ใช้จริงได้รับผลกระทบไปแล้ว"
    },
    {
      "q": "ทีมใช้ CodeDeploy กับ Lambda ผ่าน alias เพื่อ deploy เวอร์ชันใหม่ของฟังก์ชันตัดสินราคา ทีมเขียน Lambda function อีกตัวที่เรียกฟังก์ชันเวอร์ชันใหม่ด้วย test payload เพื่อตรวจผลลัพธ์ ต้องการให้รัน validation นี้ก่อนที่ traffic ของผู้ใช้จริงจะถูกย้ายไปยังเวอร์ชันใหม่แม้แต่ 1% และถ้าตรวจไม่ผ่านให้ deployment ล้มเหลวทันที ควรกำหนดใน appspec เป็น hook ใด?",
      "options": [
        "AfterAllowTraffic",
        "ValidateService",
        "BeforeAllowTraffic",
        "BeforeInstall"
      ],
      "answerIndex": 2,
      "explanation": "appspec ของ Lambda มีเพียงสอง hook คือ **BeforeAllowTraffic** (รันก่อนย้าย traffic ไปยังเวอร์ชันใหม่ ถ้า fail จะหยุด deployment) และ AfterAllowTraffic · AfterAllowTraffic รันหลังที่ traffic ถูกย้ายครบแล้ว จึงตรวจก่อนผู้ใช้จริงไม่ได้ · ValidateService และ BeforeInstall เป็น hook ของ EC2/on-premises ที่ใช้กับ appspec ของ Lambda ไม่ได้"
    },
    {
      "q": "ทีมใช้ CodeDeploy กับ EC2 Auto Scaling group หลัง Application Load Balancer ด้วย in-place deployment และกังวลว่าระหว่างที่แต่ละ instance กำลังหยุดแอปเพื่ออัปเดตไฟล์ ผู้ใช้จะถูกส่งเข้า instance ที่ยังไม่พร้อม ทีมถามว่าต้องเขียน script หรือกำหนดค่าอะไรเพิ่มเพื่อป้องกันเรื่องนี้ ข้อใดถูกต้อง?",
      "options": [
        "ต้องเขียน script ใน hook ApplicationStop ที่เรียก `aws elbv2 deregister-targets` และ hook ValidateService ที่ register กลับทุกครั้ง",
        "ต้องเปลี่ยนเป็น blue/green เพราะ in-place ไม่รองรับ instance ที่อยู่หลัง load balancer และอาจส่ง traffic ไปหา instance ที่ยังไม่พร้อม",
        "ต้องตั้ง deregistration delay ของ target group เป็น 0 วินาที เพื่อให้ ALB หยุดส่ง traffic ไปยัง instance ทันทีที่ deploy เริ่ม",
        "เปิดใช้ load balancer ใน deployment group เท่านั้น CodeDeploy จะ deregister และ register instance เองโดยไม่ต้องเขียน script"
      ],
      "answerIndex": 3,
      "explanation": "เมื่อระบุ load balancer/target group ใน deployment group CodeDeploy จะ **deregister instance ออกจาก load balancer ระหว่าง deploy แล้ว register กลับหลัง ValidateService** โดยอัตโนมัติ ไม่ต้องเขียน script · การเขียน deregister/register ด้วยมือซ้ำซ้อนกับสิ่งที่ CodeDeploy ทำให้อยู่แล้วและเสี่ยงชนกับขั้นตอนของ agent · in-place รองรับ instance หลัง ELB ได้ จึงไม่จำเป็นต้องย้ายไป blue/green · การตั้ง deregistration delay เป็น 0 จะตัด connection ที่กำลังประมวลผลอยู่และไม่ใช่กลไกที่ทำให้ deploy ปลอดภัย"
    },
    {
      "q": "ทีมผูก CodeDeploy deployment group กับ Auto Scaling group ของบริการเว็บ ช่วงเที่ยงมี scale-out เพิ่ม instance ใหม่ขึ้นมา 6 ตัว ซึ่งต้องได้ revision ล่าสุดของแอปก่อนที่ ALB จะส่ง traffic ไปให้ และทีมไม่ต้องการสั่ง deployment ด้วยตัวเองเมื่อเกิด scale-out ข้อใดอธิบายกลไกที่ทำให้เกิดผลนี้ได้ถูกต้อง?",
      "options": [
        "CodeDeploy ติดตั้ง launch lifecycle hook ใน ASG แล้ว deploy ให้ instance ใหม่ในสถานะ Pending:Wait ก่อนเข้า InService",
        "ASG ใช้ instance refresh คัดลอกโค้ดจาก instance เดิมที่ healthy ที่สุดมาวางบน instance ใหม่ก่อนที่จะลงทะเบียนกับ ALB",
        "CodeDeploy agent ใน AMI ดึง revision ล่าสุดจาก S3 เองทุกครั้งที่ boot โดยไม่ต้องมี lifecycle hook หรือ deployment",
        "CodeDeploy ตั้ง scheduled deployment รอบถัดไปของ deployment group แล้ว instance ใหม่จะได้โค้ดล่าสุดพร้อม instance ทั้งหมด"
      ],
      "answerIndex": 0,
      "explanation": "เมื่อ deployment group ผูกกับ ASG CodeDeploy จะติดตั้ง **launch lifecycle hook** ใน ASG ให้เอง instance ใหม่จะรอในสถานะ `Pending:Wait` จน CodeDeploy deploy revision ล่าสุดเสร็จแล้วจึงเข้า `InService` (ถ้า deploy ล้มเหลวจะ ABANDON และ ASG เปิด instance ใหม่แทน) · instance refresh ใช้เปลี่ยน instance ตาม launch template ไม่ใช่การคัดลอกโค้ดข้ามเครื่อง · agent ไม่ได้ pull revision เองตอน boot · CodeDeploy ไม่มี scheduled deployment และการรอ deployment รอบถัดไปจะปล่อย instance ใหม่ให้บริการด้วยโค้ดเก่า"
    },
    {
      "q": "ทีมตั้ง automatic rollback ใน deployment group ของ CodeDeploy บน EC2 ให้ทำงานเมื่อ deployment ล้มเหลวหรือเมื่อ CloudWatch alarm เข้าสถานะ ALARM ระหว่าง deploy ในคืนหนึ่ง alarm ทำงานระหว่าง deploy revision v42 ผู้ดูแลที่ไม่เคยใช้ CodeDeploy ถามว่า rollback นี้ทำอะไรกับ fleet ข้อใดอธิบายถูกต้อง?",
      "options": [
        "CodeDeploy restore EBS snapshot ของ instance แต่ละตัวที่ถ่ายไว้ก่อน deploy เริ่ม แล้ว reboot instance เหล่านั้น",
        "CodeDeploy deploy revision ที่ deploy สำเร็จครั้งล่าสุด (last known good) ซ้ำอีกครั้งเป็น deployment ใหม่",
        "CodeDeploy ย้อน CloudFormation stack ของ ASG ไปยัง template ก่อนหน้าแล้ว replace instance ทั้งหมดด้วยค่าตามเดิม",
        "CodeDeploy หยุด deployment ทันทีและคงไฟล์ที่ถูกติดตั้งไปแล้วไว้ตามสภาพ จนกว่าผู้ดูแลจะสั่งย้อนกลับด้วยตนเอง"
      ],
      "answerIndex": 1,
      "explanation": "การ rollback ของ CodeDeploy คือการ **deploy revision ที่ดีล่าสุดซ้ำเป็น deployment ใหม่** (อัตโนมัติเมื่อ deployment fail หรือ alarm ทำงาน หรือสั่งเอง) ไม่ใช่การ restore snapshot · CodeDeploy ไม่ได้สร้าง snapshot ของ instance ก่อน deploy จึงไม่มีให้ restore · CodeDeploy ไม่ได้บริหาร CloudFormation stack ของ ASG · การหยุดและคงไฟล์ใหม่ไว้ คือพฤติกรรมเมื่อไม่ได้เปิด rollback ซึ่งทีมได้เปิดไว้แล้ว"
    },
    {
      "q": "บริษัทมีแอปเดียวกันรันบน EC2 ใน AWS และบนเซิร์ฟเวอร์ในดาต้าเซ็นเตอร์ ทีมต้องการ deploy ด้วย CodeDeploy ไปยังทั้งสองที่พร้อมกันจาก deployment group เดียวโดยเลือกเป้าหมายด้วย tag เซิร์ฟเวอร์ on-premises เชื่อมต่อ AWS ผ่าน Direct Connect และออก endpoint สาธารณะของ CodeDeploy ได้ ต้องเตรียมเซิร์ฟเวอร์ on-premises อย่างไร?",
      "options": [
        "ติดตั้ง SSM Agent พร้อม hybrid activation เพื่อให้เซิร์ฟเวอร์เป็น managed instance แล้วเลือกเป็นเป้าหมายของ deployment group ด้วย tag",
        "ติดตั้ง CodeDeploy agent อย่างเดียวและกำหนด IAM role ผ่าน instance profile เพื่อให้ deployment group ค้นเจอเครื่องด้วย tag ที่ตั้งบนเครื่อง",
        "ติดตั้ง CodeDeploy agent และ register instance ด้วย `aws deploy register-on-premises-instance` พร้อมติด tag",
        "สร้าง AMI จากเซิร์ฟเวอร์ด้วย VM Import/Export แล้วเปิดเป็น EC2 instance ใน VPC เพื่อใช้ CodeDeploy กับ instance นั้นแทน"
      ],
      "answerIndex": 2,
      "explanation": "เซิร์ฟเวอร์ on-premises ต้องติดตั้ง **CodeDeploy agent** และ **register** ด้วย `aws deploy register-on-premises-instance` (ติด tag ด้วย `add-tags-to-on-premises-instances`) จึงเลือกด้วย tag ใน deployment group ได้ · SSM hybrid activation ใช้ลงทะเบียนเป็น managed instance ของ Systems Manager ไม่ได้ทำให้ CodeDeploy มองเห็นเครื่อง · instance profile ใช้กับ EC2 เท่านั้น เครื่อง on-premises ไม่มี · การ import เป็น EC2 ย้ายปัญหาไปเป็นการย้าย workload ซึ่งไม่ใช่ความต้องการ"
    },
    {
      "q": "ทีม backend ต้องการเก็บ private npm และ Python package ที่ใช้ภายในองค์กรไว้ที่เดียว และเมื่อ CodeBuild ขอ package สาธารณะที่ยังไม่เคยมีใน repository ให้ดึงจาก npmjs หรือ PyPI มาเก็บ cache ไว้ให้โดยอัตโนมัติ ใช้ IAM ควบคุมการเข้าถึง และบริษัทไม่มีทีมที่จะดูแลเซิร์ฟเวอร์ Nexus หรือ Artifactory ควรเลือกบริการใด?",
      "options": [
        "Amazon ECR ที่เปิด pull through cache ไปยัง registry สาธารณะและเก็บ package เป็น OCI artifact",
        "AWS Serverless Application Repository ที่ publish package ภายในเป็นแอปให้ทีมอื่นค้นหาและติดตั้ง",
        "Amazon S3 static website หลัง CloudFront ที่ mirror package จาก registry สาธารณะด้วย script ที่รันตามเวลา",
        "AWS CodeArtifact ที่ตั้ง upstream repository ไปยัง npmjs และ PyPI"
      ],
      "answerIndex": 3,
      "explanation": "**CodeArtifact** เป็น managed package repository รองรับ npm, pip, Maven ฯลฯ ตั้ง upstream ไปยัง public registry เพื่อ proxy และ cache ได้ และคุมสิทธิ์ด้วย IAM · ECR pull through cache ใช้กับ container image ไม่ใช่ npm/PyPI package · Serverless Application Repository ใช้แชร์ SAM application ไม่ใช่ package ของ package manager · S3 + CloudFront ต้องเขียนและดูแล script mirror เอง และ npm/pip client ใช้ได้ไม่ครบเพราะไม่ใช่ registry API จึงเป็นภาระที่โจทย์ต้องการเลี่ยง"
    },
    {
      "q": "ทีม library publish package เวอร์ชันใหม่ลงใน CodeArtifact repository เป็นประจำ ทีม application ที่ใช้ library นี้มี CodePipeline ของตัวเอง และต้องการให้ pipeline เริ่ม build ใหม่โดยอัตโนมัติทันทีที่มี package version ใหม่ถูก publish โดยไม่ต้องมีใครสั่ง และ **ใช้ operational overhead น้อยที่สุด** ควรทำอย่างไร?",
      "options": [
        "สร้าง EventBridge rule จับ event ของ CodeArtifact ตอน package version ถูก publish ให้ target เป็น pipeline",
        "เปิด CloudTrail data events แล้วสร้าง metric filter ใน CloudWatch Logs ให้ alarm เรียก Lambda ที่ start pipeline เมื่อพบ `PublishPackageVersion`",
        "ตั้ง CodeBuild project ที่ถูก EventBridge Scheduler เรียกทุกนาทีเพื่อเรียก `ListPackageVersions` แล้ว start pipeline เมื่อพบเวอร์ชันใหม่",
        "ตั้ง S3 event notification บน bucket ที่ CodeArtifact ใช้เก็บ asset ของ domain ให้เรียก Lambda เมื่อมีออบเจ็กต์ใหม่ถูกสร้าง"
      ],
      "answerIndex": 0,
      "explanation": "CodeArtifact ส่ง **event ไป EventBridge** เมื่อมี package version ใหม่ จึงสร้าง rule ให้ target เป็น CodePipeline ได้โดยไม่ต้องมีโค้ดหรือ compute เพิ่ม · CloudTrail + metric filter + alarm + Lambda ได้ผลแต่ประกอบหลายชิ้นและมี delay จึงมี overhead มากกว่า · CodeBuild ที่ poll ทุกนาทีเสียค่า build และต้องดูแล logic เอง · asset ของ CodeArtifact ถูกเก็บในที่ที่ AWS จัดการ ลูกค้าไม่เห็น bucket จึงตั้ง S3 notification ไม่ได้"
    }
  ]
};

export default topic;
