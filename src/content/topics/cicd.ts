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
          "text": "**CI/CD** คือแนวคิดที่ทำให้การ build, test, และ deploy โค้ดเป็นแบบอัตโนมัติ เพื่อปล่อยซอฟต์แวร์ได้บ่อยและปลอดภัยขึ้น"
        },
        {
          "type": "paragraph",
          "text": "ก่อนเข้าบริการแต่ละตัวของ AWS ต้องแยกให้ออกว่า **CI**, **Continuous Delivery** และ **Continuous Deployment** ต่างกันตรงไหน (**pipeline** = สายพานขั้นตอนตั้งแต่โค้ดจนถึงผู้ใช้) ข้อสอบชอบถามเชิงนิยาม ดู 3 แบบด้านล่าง"
        },
        {
          "type": "subCard",
          "title": "Continuous Integration (CI)",
          "desc": "นักพัฒนา push โค้ดเข้า code repository (เช่น CodeCommit/GitHub) บ่อยๆ แล้ว build server (เช่น **CodeBuild**) build + test โค้ดอัตโนมัติ และรายงานผล feedback กลับให้เร็ว. เป้าหมาย: หา bug เร็ว, release เร็ว, deliver บ่อย"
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
          "type": "paragraph",
          "text": "AWS มีชุดบริการ Developer Tools ที่แต่ละตัวรับหน้าที่หนึ่งขั้นของ CI/CD ตารางนี้เทียบกับเครื่องมือที่หลายคนรู้จักอยู่แล้ว:"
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
          "text": "**CodeCommit** เป็น Git repository ที่ AWS ดูแลให้ (managed)"
        },
        {
          "type": "paragraph",
          "text": "ข้อควรรู้เบื้องต้นของ CodeCommit (**KMS** = บริการจัดการ key สำหรับเข้ารหัสข้อมูล):"
        },
        {
          "type": "bulletList",
          "items": [
            "เป็น private repo, ใช้สิทธิ์ผ่าน IAM และเข้ารหัสด้วย KMS ให้อัตโนมัติ",
            "ไม่ต้องจำตัวเลข size limit ของ repo",
            "**จำไว้สอบ:** สิ่งที่ออกสอบจริงคือ **การ authenticate** และ **notifications**"
          ]
        },
        {
          "type": "heading",
          "text": "วิธี Authentication เข้า CodeCommit"
        },
        {
          "type": "paragraph",
          "text": "การ **authenticate** = พิสูจน์ตัวตนว่าเราเป็นใครก่อน git clone/push ได้ มี 2 ทางที่ใช้ได้ และมี 2 ทางที่ห้ามใช้:"
        },
        {
          "type": "bulletList",
          "items": [
            "**SSH Keys** — สร้างคู่ key บนเครื่องเรา แล้วอัปโหลด **public key** ผูกกับ IAM User (ทำในหน้า IAM). เก็บ private key ไว้กับตัวเองเท่านั้น",
            "**HTTPS** — ใช้ AWS CLI Credential helper หรือ **Git Credentials** (username/password แบบพิเศษที่ IAM สร้างให้ใช้กับ Git เท่านั้น)",
            "**ห้าม** ใช้ username/password ของ AWS Console ตรงๆ",
            "**ไม่ใช้** access keys ใน git clone โดยตรง"
          ]
        },
        {
          "type": "heading",
          "text": "Authorization & Encryption"
        },
        {
          "type": "paragraph",
          "text": "**Authorization** = กำหนดว่าคนที่ผ่านการพิสูจน์ตัวตนแล้วทำอะไรได้บ้าง ส่วน encryption คือการป้องกันข้อมูลไม่ให้อ่านออกถ้าถูกดักหรือถูกขโมย:"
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
          "text": "CodeCommit ส่ง event ได้ผ่าน **SNS / AWS Lambda / EventBridge** เมื่อมีคน push, เปิด pull request (คำขอรวมโค้ด) หรือ comment (**SNS** = ส่งแจ้งเตือน, **EventBridge** = ตัวกลางรับ event แล้วส่งต่อไปทำงานอื่น). ตัวอย่างการใช้: แจ้งเตือนเมื่อมีคนลบ branch, สั่ง build ระบบภายนอก, ช่วยป้องกัน branch หลัก"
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
          "body": "**สถานะปัจจุบัน:** CodeCommit กลับมาเป็น **General Availability** และเปิดรับลูกค้าใหม่แล้ว (ประกาศเมื่อ **24 พฤศจิกายน 2025**). เนื้อหา CodeCommit (authentication, IAM, notifications) ยังอยู่ในขอบเขต DVA-C03"
        },
        {
          "type": "heading",
          "text": "CodeConnections และประวัติของ CodeCommit"
        },
        {
          "type": "paragraph",
          "text": "ในงานจริง ทีมส่วนมากเก็บโค้ดบน GitHub/GitLab/Bitbucket จึงต้องมีตัวเชื่อมให้ pipeline ของ AWS อ่านโค้ดจากที่นั่นได้ ตัวเชื่อมนี้คือ CodeConnections:"
        },
        {
          "type": "bulletList",
          "items": [
            "**ที่ใช้จริงบ่อย:** source ของ CodePipeline มักเป็น **GitHub / GitLab / Bitbucket** ที่เชื่อมผ่าน **AWS CodeConnections** (ตัวกลางเชื่อม repo ภายนอก)",
            "CodeConnections เป็น resource ที่มี ARN ใช้ร่วมกับ CodePipeline/CodeBuild/CodeDeploy ได้ โดยไม่ต้องเก็บ token เอง",
            "ชื่อเดิมคือ **CodeStar Connections** — resource เก่าที่ใช้ namespace `codestar-connections` ยังใช้ได้",
            "**ประวัติ:** **กรกฎาคม 2024** AWS ปิด CodeCommit สำหรับ **ลูกค้าใหม่** (สร้าง repo ใหม่ไม่ได้ถ้าไม่เคยใช้มาก่อน) ส่วน **ลูกค้าเดิมยังใช้งานได้ตามปกติ**"
          ]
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
          "text": "**CodePipeline** คือเครื่องมือที่ร้อยขั้นตอน CI/CD ให้ทำงานต่อกันเป็นสายพาน (orchestrate) และดูเป็นภาพได้"
        },
        {
          "type": "paragraph",
          "text": "pipeline หนึ่งเส้นแบ่งเป็นหลาย **stage** (ด่าน) เรียงต่อกัน ถ้าด่านไหนไม่ผ่าน ด่านถัดไปจะไม่ทำงาน:"
        },
        {
          "type": "bulletList",
          "items": [
            "ลำดับหลัก: **Source → Build → Test → Deploy** (เพิ่ม stage อื่นเองได้)",
            "ทำหน้าที่เชื่อม CodeCommit, CodeBuild, CodeDeploy เข้าด้วยกัน"
          ]
        },
        {
          "type": "heading",
          "text": "องค์ประกอบหลัก"
        },
        {
          "type": "paragraph",
          "text": "pipeline ประกอบด้วย 4 ส่วนนี้ (**action** = งานหนึ่งอย่างใน stage เช่น สั่ง build, **S3** = บริการเก็บไฟล์ของ AWS):"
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
          "body": "**แก้ปัญหา pipeline:** ถ้า pipeline ทำงาน fail ให้ตรวจ CloudWatch Events/EventBridge และ IAM Role/Service Role ของ CodePipeline ก่อน (service role = IAM role ที่ให้ CodePipeline ไปเรียก service อื่นแทนเรา) อาการที่ข้อสอบชอบถามมี 2 แบบ: (1) stage ไม่ trigger เมื่อ push code คำตอบมักเป็น EventBridge rule ไม่ใช่ periodic polling (2) pipeline ทำบาง action ไม่ได้ มักเป็น permission ใน service role",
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
          "type": "paragraph",
          "text": "**Trigger** = สิ่งที่ทำให้ pipeline เริ่มรัน มี 3 วิธี ซึ่งข้อสอบถามว่าวิธีไหนแนะนำ:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Events (EventBridge / connection)**: **แนะนำ** ตรวจจับการเปลี่ยนแปลงทันที  |  **Webhooks**: สำหรับ GitHub/Bitbucket/GitLab ผ่าน connection  |  **Polling**: ไม่แนะนำ (ใช้กับ S3/CodeCommit แบบเดิม)"
          ]
        },
        {
          "type": "heading",
          "text": "Trigger filters และ Execution modes (pipeline แบบ V2)"
        },
        {
          "type": "paragraph",
          "text": "pipeline แบบ V2 (รุ่นใหม่) ให้เลือกได้ละเอียดว่า push แบบไหนจึงจะรัน ช่วยไม่ให้รันเปลืองเมื่อแก้แค่ไฟล์เอกสาร (**Git tag** = ป้ายชื่อเวอร์ชันที่ติดบน commit):"
        },
        {
          "type": "bulletList",
          "items": [
            "pipeline แบบ **V2** ตั้ง trigger ได้ว่าจะเริ่มเมื่อไร: **push** (เลือก branch, file path หรือ Git tag) หรือ **pull request** (เลือก branch, file path)",
            "ชื่อ branch ใช้ wildcard ได้ เช่น `release/*` หรือ `v*` — filter เดียวครอบคลุม v1, v2, v3.1 ได้หมด",
            "**file path filter** เป็นเงื่อนไขเพิ่มจาก branch filter: ต้องตรง **ทั้งคู่** pipeline ถึงเริ่ม. ตัวอย่าง: filter `main` + `src/**` — push `src/app.js` เข้า main = รัน, แต่ push `docs/guide.md` เข้า main = ไม่รัน",
            "ถ้า exclude กับ include ตรงพร้อมกัน **exclude ชนะ**"
          ]
        },
        {
          "type": "heading",
          "text": "Execution mode"
        },
        {
          "type": "paragraph",
          "text": "**Execution mode** คือสิ่งที่เกิดเมื่อมี run (การรัน pipeline หนึ่งรอบ) ใหม่เข้ามาขณะ stage ยังไม่ว่าง มี 3 แบบ:"
        },
        {
          "type": "bulletList",
          "items": [
            "**SUPERSEDED** (default) = run ใหม่สุดที่รอแทนที่ run ที่รออยู่",
            "**QUEUED** = เข้าคิวรันตามลำดับ",
            "**PARALLEL** = รันพร้อมกันทุก run",
            "**QUEUED และ PARALLEL ต้องใช้ pipeline V2**"
          ]
        },
        {
          "type": "heading",
          "text": "Action types"
        },
        {
          "type": "paragraph",
          "text": "แต่ละ stage ใส่ action ได้หลายชนิด รายการนี้บอกว่าแต่ละ stage เลือกใช้บริการอะไรได้บ้าง:"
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
          "type": "paragraph",
          "text": "เมื่อ pipeline มีปัญหา มี 2 ที่ให้ไปดู (**CloudTrail** = บริการที่บันทึกว่าใครเรียก API อะไรเมื่อไร):"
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
          "text": "**CodeBuild** เป็น build service ที่ AWS ดูแลให้ — compile โค้ด, รัน test, สร้าง artifacts"
        },
        {
          "type": "paragraph",
          "text": "ข้อดีของ CodeBuild คือไม่ต้องตั้ง build server เอง และสั่งงานด้วยไฟล์ที่เราเขียน:"
        },
        {
          "type": "bulletList",
          "items": [
            "ไม่ต้องดูแล build server เอง และจ่ายตามนาทีที่ใช้",
            "Source มาจาก CodeCommit/S3/GitHub/Bitbucket",
            "คำสั่ง build เขียนไว้ในไฟล์ **buildspec.yml** ที่ **root ของ source code** (หรือใส่ inline ใน console ก็ได้)"
          ]
        },
        {
          "type": "heading",
          "text": "Phases ใน buildspec.yml (ต้องจำลำดับ)"
        },
        {
          "type": "paragraph",
          "text": "**buildspec.yml** = ไฟล์ YAML ที่บอก CodeBuild ว่าต้องรันคำสั่งอะไรเป็นลำดับ แบ่งเป็น phase (ช่วง) ลำดับรันคือ install → pre_build → build → post_build ส่วน env, artifacts, cache เป็นหัวข้อตั้งค่าที่ไม่ใช่ phase:"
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
          "type": "paragraph",
          "text": "ใน section `env` ของ buildspec ดึงค่าได้ 3 แหล่ง แยกตามความลับของข้อมูล:"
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
          "type": "paragraph",
          "text": "**Cache** = เก็บของที่โหลดมาแล้วไว้ใช้ซ้ำเพื่อให้ build เร็วขึ้น **VPC** = เครือข่ายส่วนตัวของเราใน AWS ข้อควรรู้ของทั้งสองและการ debug แบบ local:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Local Build** — ทำได้โดยติดตั้ง **CodeBuild Agent** บนเครื่อง (รันใน Docker) เพื่อ debug buildspec ลึกๆ ก่อน push",
            "CodeBuild สามารถรันใน **VPC** เพื่อเข้าถึง resource ส่วนตัว (RDS, ElastiCache, internal service)",
            "Caching เก็บได้ที่ **S3** (เช่น dependencies) หรือ **local cache** เพื่อลดเวลา build",
            "**S3 cache**: เก็บชุดเดียว ทุก build ใช้ร่วมกันได้ (กำหนด path ใน `cache` ของ buildspec)",
            "**Local cache**: เก็บบนเครื่อง build เครื่องเดียว ไม่แชร์ข้ามเครื่อง มี 3 mode คือ source cache, Docker layer cache, custom cache",
            "หนึ่ง project เลือกใช้ cache ได้ **ชนิดเดียว** (S3 หรือ local)",
            "Build environment เป็น Docker — ใช้ image ของ AWS หรือ custom image ของเราเองจาก ECR ได้"
          ]
        },
        {
          "type": "heading",
          "text": "Test Reports & Code Coverage Reports"
        },
        {
          "type": "paragraph",
          "text": "CodeBuild สรุปผล test ให้ดูได้เองถ้าเราชี้ไฟล์ผลลัพธ์ให้ ไม่ต้องเปิด log หาเอง:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Test report** บอกว่า test ตัวไหนผ่าน/ไม่ผ่านใน build — รองรับไฟล์ผลลัพธ์ เช่น JUnit XML, NUnit XML, TestNG XML, Cucumber JSON",
            "**Code coverage report** บอกว่า test รันโค้ดของเราไปกี่ % — รองรับ JaCoCo XML, Cobertura XML, Clover XML, LCOV, SimpleCov JSON",
            "กำหนดใน section **`reports`** ของ buildspec โดยบอก path ไฟล์และ `file-format` (เช่น `JUNITXML`, `JACOCOXML`) แล้ว CodeBuild สร้าง report group ให้เอง",
            "report เก็บไว้ดูได้ **30 วัน** — ถ้าอยากเก็บนานกว่านั้นให้ตั้ง export ไป **S3**"
          ]
        },
        {
          "type": "code",
          "text": "reports:\n  unit-tests:\n    files:\n      - \"reports/junit.xml\"\n    file-format: \"JUNITXML\"\n  coverage:\n    files:\n      - \"reports/jacoco.xml\"\n    file-format: \"JACOCOXML\"",
          "lang": "yaml"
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
          "type": "heading",
          "text": "CodeBuild ใน VPC, Logs และการแจ้งเตือน"
        },
        {
          "type": "paragraph",
          "text": "ถ้า build ต้องเข้าถึงฐานข้อมูลส่วนตัว ต้องตั้งให้รันใน VPC (**NAT gateway** = ตัวให้เครื่องใน subnet ส่วนตัวออก internet ได้ทางเดียว, **PrivateLink** = ทางเชื่อมส่วนตัวไปยัง service ของ AWS):"
        },
        {
          "type": "bulletList",
          "items": [
            "**CodeBuild ใน VPC**: default build รัน **นอก VPC** จึงเข้า RDS/ElastiCache ใน private subnet ไม่ได้",
            "วิธีแก้: ตั้ง VPC config (VPC, subnet, security group)",
            "เลือก **private subnet** ที่มี **NAT gateway** เพื่อให้ build ออก internet ได้ (internet gateway ใช้แทน NAT ไม่ได้)",
            "ถ้าไม่อยากให้ traffic ออก internet ใช้ **interface VPC endpoint (AWS PrivateLink)** ของ CodeBuild ได้",
            "**Logs**: ส่งไป **CloudWatch Logs** และ/หรือ **S3**",
            "**Artifacts** ใน S3 เข้ารหัสด้วย **KMS**",
            "build ล้มเหลวแจ้งได้ผ่าน **EventBridge** หรือ **CloudWatch alarm**"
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
          "text": "**CodeDeploy** deploy application ให้อัตโนมัติไปยัง **EC2, on-premises, AWS Lambda และ ECS**"
        },
        {
          "type": "paragraph",
          "text": "**On-premises** = เซิร์ฟเวอร์ของเราเองนอก AWS **CodeDeploy Agent** = โปรแกรมเล็กที่รันบนเครื่องเพื่อรับคำสั่ง deploy จาก CodeDeploy:"
        },
        {
          "type": "bulletList",
          "items": [
            "EC2/on-prem ต้องติดตั้ง **CodeDeploy Agent** (Lambda/ECS ไม่ต้อง)",
            "ไฟล์ที่บอกว่าจะ deploy อย่างไรคือ **appspec.yml** ซึ่งเนื้อหาต่างกันตามชนิด compute"
          ]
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
          "type": "paragraph",
          "text": "**Deployment configuration** = กติกาว่าจะ deploy ทีละกี่เครื่อง หรือสลับ traffic เร็วแค่ไหน ยิ่งค่อยๆ ทำยิ่งปลอดภัยแต่ช้า:"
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
          "body": "appspec.yml ของ Lambda/ECS ระบุ resource (function หรือ task definition) และ hooks คนละชุดกับ EC2 (**hook** = จุดที่เราแทรก script/function ให้รันในแต่ละขั้นของการ deploy) รายการ hook ของแต่ละแบบอยู่ด้านล่าง",
          "title": "appspec สำหรับ Lambda / ECS"
        },
        {
          "type": "heading",
          "text": "Hooks ของ Lambda และ ECS"
        },
        {
          "type": "bulletList",
          "items": [
            "**Lambda** มี BeforeAllowTraffic และ AfterAllowTraffic",
            "**ECS** มี BeforeInstall, AfterInstall, AfterAllowTestTraffic, BeforeAllowTraffic, AfterAllowTraffic",
            "hooks ของ EC2 (เช่น ApplicationStart) ใช้กับ Lambda/ECS ไม่ได้",
            "hook ของ Lambda/ECS คือ **Lambda function** ที่ถูกเรียกครั้งเดียวต่อ deployment (ใช้ตรวจ health แล้ว fail เพื่อ rollback ได้)"
          ]
        },
        {
          "type": "heading",
          "text": "รูปแบบไฟล์ appspec และ Deployment group"
        },
        {
          "type": "paragraph",
          "text": "appspec ต้องวางและเขียนให้ถูกรูปแบบตามชนิด compute ไม่เช่นนั้น deployment fail ส่วน deployment group บอกว่าจะ deploy ไปที่ไหน:"
        },
        {
          "type": "bulletList",
          "items": [
            "**EC2/on-prem**: ไฟล์ต้องชื่อ **`appspec.yml`** (YAML) และอยู่ที่ **root ของ revision/source** ไม่เช่นนั้น deployment fail. ใช้ section `files` + `hooks`",
            "**Lambda/ECS**: ใช้ YAML หรือ JSON ก็ได้ ใช้ section `Resources` + `Hooks`",
            "**On-premises**: ต้องลง CodeDeploy agent และ **register instance** ด้วย `aws deploy register-on-premises-instance`",
            "**Deployment group** = เป้าหมายที่จะ deploy + วิธี deploy (service role, deployment configuration, load balancer, alarm + auto rollback)",
            "เลือกเป้าหมายด้วย **tag** ของ EC2 หรือ Auto Scaling group ได้",
            "หนึ่ง application มีได้หลาย group เช่น dev, prod"
          ]
        },
        {
          "type": "heading",
          "text": "Rollback"
        },
        {
          "type": "paragraph",
          "text": "**Rollback** = ย้อนกลับไปเวอร์ชันก่อนหน้าเมื่อ deploy พัง:"
        },
        {
          "type": "bulletList",
          "items": [
            "Rollback เกิดได้ทั้ง **อัตโนมัติ** (เมื่อ deployment fail หรือ CloudWatch Alarm trigger) หรือ **manual**",
            "CodeDeploy rollback = เอา revision ที่ดีล่าสุด (last known good) ไป deploy ใหม่เป็น deployment ใหม่ ไม่ใช่การ restore snapshot"
          ]
        },
        {
          "type": "heading",
          "text": "CodeDeploy กับ ECS/Lambda และข้อควรรู้อื่น"
        },
        {
          "type": "paragraph",
          "text": "**Blue/green** = รันเวอร์ชันใหม่ (green) คู่กับเวอร์ชันเดิม (blue) แล้วค่อยย้าย traffic ไป ส่วน alias ของ Lambda = ชื่อชี้ไปยัง version ที่เลือก ข้อควรรู้เพิ่มเติมที่ออกสอบ:"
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
          "body": "**จำไว้สอบ:** Canary/Linear ใช้กับ Lambda และ ECS (traffic shifting). HalfAtATime/OneAtATime/AllAtOnce ใช้กับ EC2/On-prem",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "paragraph",
          "text": "โจทย์ hook ที่ออกสอบบ่อย (รายละเอียดแต่ละ hook อยู่ในหัวข้อถัดไป):"
        },
        {
          "type": "bulletList",
          "items": [
            "โจทย์ถามว่า script ตรวจ health หลัง deploy ใส่ที่ hook ไหน = ValidateService",
            "โจทย์ถามว่า backup ก่อนติดตั้ง = BeforeInstall"
          ]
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
          "text": "**Lifecycle hook** = ขั้นตอนที่ CodeDeploy รันตามลำดับบนแต่ละ instance ซึ่งเรากำหนด script ให้รันในแต่ละขั้นได้ ลำดับ hooks สำคัญมาก: **ApplicationStop → DownloadBundle → BeforeInstall → Install → AfterInstall → ApplicationStart → ValidateService**"
        },
        {
          "type": "bulletList",
          "items": [
            "**DownloadBundle** และ **Install** เป็น step ที่ CodeDeploy agent ทำเอง เราเขียน script ใส่ hooks อื่นได้",
            "ถ้ามี Load Balancer จะมี hook เพิ่มสำหรับถอด instance ออกจาก LB ก่อน deploy: **BeforeBlockTraffic / BlockTraffic / AfterBlockTraffic**",
            "และ hook สำหรับใส่กลับหลัง deploy: **BeforeAllowTraffic / AllowTraffic / AfterAllowTraffic**",
            "**BlockTraffic และ AllowTraffic** agent ทำเอง ใส่ script ไม่ได้"
          ]
        },
        {
          "type": "paragraph",
          "text": "hook ที่เราใส่ script เองบ่อยที่สุด 4 ตัว และใช้ทำอะไร:"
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
          "type": "paragraph",
          "text": "ตัวอย่าง appspec.yml ของ EC2 ที่ผูก script เข้ากับ hook ต่างๆ (`files` บอกว่าคัดลอกไฟล์ไปไหน):"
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
          "type": "paragraph",
          "text": "**ASG** (Auto Scaling Group = กลุ่ม EC2 ที่เพิ่ม/ลดเครื่องอัตโนมัติ) ทำให้เครื่องใหม่เกิดได้ตลอด CodeDeploy จึงต้องรู้จักและ deploy ให้เครื่องใหม่ด้วย องค์ประกอบและพฤติกรรมมีดังนี้ (**instance profile** = IAM role ที่ผูกกับ EC2):"
        },
        {
          "type": "bulletList",
          "items": [
            "**องค์ประกอบ**: application, **deployment group** (เลือก instance ด้วย tag หรือ ASG), **deployment configuration**, **revision** (appspec + code), **IAM service role** (ให้ CodeDeploy เรียก API) และ **instance profile** (ให้ agent อ่าน S3)",
            "**CodeDeploy agent** บน instance เป็นฝ่าย **poll** หา deployment และดึง revision จาก S3/GitHub",
            "ติดตั้ง/อัปเดต agent อัตโนมัติได้ผ่าน **AWS Systems Manager** (Distributor package ตั้ง schedule ติดตั้งเวอร์ชันใหม่ได้) — agent ต้องมีบน instance ก่อน CodeDeploy จะ deploy ได้",
            "**Custom config** เช่น `minimum healthy hosts = 75%` และถ้า instance ล้มเหลว deploy ครั้งถัดไปจะทำ **instance ที่ล้มเหลวก่อน**",
            "**ผูกกับ ASG**: instance ใหม่ที่ ASG เปิดจะถูก deploy อัตโนมัติ  |  **blue/green** จะสร้าง **ASG ใหม่** และ **ต้องมี Load Balancer**",
            "ใน hook script ใช้ตัวแปร **`DEPLOYMENT_GROUP_NAME`** ได้"
          ]
        },
        {
          "type": "heading",
          "text": "ASG lifecycle hooks และ Blue/green บน EC2"
        },
        {
          "type": "paragraph",
          "text": "**Auto Scaling lifecycle hook** = จุดที่ ASG หยุดรอก่อนเครื่องเข้า/ออกจากการให้บริการ (ไม่ใช่ hook ใน appspec) CodeDeploy ใช้จุดนี้ deploy ให้เครื่องใหม่ก่อนรับ traffic:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Auto Scaling lifecycle hooks**: CodeDeploy ติดตั้งให้เองใน ASG",
            "**launch hook** (เปิดตลอด): deploy revision ให้ instance ใหม่ขณะอยู่สถานะ `Pending:Wait` **ก่อนเข้า InService**. ถ้า deploy ล้มเหลวจะ **ABANDON** คือ ASG ยุติ instance นั้นแล้วเปิดตัวใหม่",
            "**termination hook** (optional): รัน lifecycle events เช่น `ApplicationStop` ก่อน instance ถูก terminate",
            "**In-place + ELB**: CodeDeploy จะ **deregister instance ออกจาก load balancer** ระหว่าง deploy แล้ว register กลับหลัง ValidateService",
            "**Blue/green บน EC2**: เลือกได้ว่าจะ **copy ASG** (สร้าง ASG ใหม่จากของเดิม) หรือ **provision instances เอง**",
            "การสลับ traffic ทำที่ **load balancer**. ตั้งได้ว่าจะ **terminate instances เดิมหลังรอกี่นาที**"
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
          "text": "**CodeArtifact** เป็น artifact/package repository แบบ managed สำหรับเก็บและแชร์ **software dependencies**"
        },
        {
          "type": "paragraph",
          "text": "**Dependency** = ไลบรารีภายนอกที่โค้ดเราต้องใช้ ปกติโหลดจาก internet ซึ่ง CodeArtifact ช่วยเก็บไว้ใน repository ของเราเอง (**package manager** = เครื่องมือติดตั้ง package เช่น npm, pip):"
        },
        {
          "type": "bulletList",
          "items": [
            "ทำงานร่วมกับ package manager มาตรฐาน: **npm, Maven/Gradle, pip, NuGet, yarn, twine** ฯลฯ",
            "ช่วยให้ทีมไม่ต้องตั้ง Nexus/Artifactory เอง"
          ]
        },
        {
          "type": "heading",
          "text": "Proxy, สิทธิ์ และโครงสร้าง domain/repository"
        },
        {
          "type": "paragraph",
          "text": "รายการด้านล่างอธิบายวิธีตั้งค่า การควบคุมสิทธิ์ และกติกาของ **domain** (ที่รวม repository ขององค์กร) ที่ข้อสอบชอบถาม:"
        },
        {
          "type": "bulletList",
          "items": [
            "สามารถตั้งเป็น **proxy ของ public repository** (เช่น npmjs, PyPI, Maven Central) — เมื่อขอ package ที่ไม่มี จะดึงจาก upstream มา cache ไว้",
            "ควบคุมสิทธิ์ด้วย **IAM** และ **resource policies (domain/repository policy)**",
            "โครงสร้าง: **domain** เป็นที่รวม **repository** หลายตัว. AWS แนะนำให้มี production domain เดียวให้ทั้งองค์กรแชร์ package",
            "กติกาของ domain: ชื่อ repository ซ้ำข้าม domain ได้ แต่ซ้ำใน domain เดียวไม่ได้ | สร้าง repository โดยไม่มี domain ไม่ได้ | ย้าย repository ข้าม domain ไม่ได้",
            "**Resource policy ระดับ repository**: principal หนึ่ง **อ่านได้ทุก package หรือไม่ได้เลย** (`codeartifact:ReadFromRepository` ใช้กับ repository เท่านั้น ระบุ ARN ของ package แยกไม่ได้)",
            "ข้าม account: ถ้า domain เป็นของอีก account ต้องระบุ **domain owner ID** คู่กับชื่อ domain ทั้งใน CLI และ console",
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
      "q": "An online retailer uses AWS CodePipeline to pull code from the main branch, build it with AWS CodeBuild, and deploy it to a staging environment with AWS CodeDeploy on every merge. The compliance team requires that a build that has passed staging be confirmed by one team lead before it is released to production. Staging must continue to deploy automatically on every commit. How should the company modify the pipeline to meet these requirements **with the LEAST change to the pipeline structure**?",
      "options": [
        "Configure an AWS CodeCommit approval rule template that requires a pull request approver before changes are merged into the main branch that the pipeline uses as its source",
        "Add an Amazon CloudWatch alarm on the staging stage so that the pipeline stops on error, and have the team lead retry the stage before promoting to production",
        "Add a manual approval action as the first action of the production stage, which is the Continuous Delivery pattern",
        "Add a Lambda invoke action that checks the staging test report and automatically passes the build to the production stage when all criteria are met"
      ],
      "answerIndex": 2,
      "explanation": "Adding a **manual approval action** before the production stage is the core of Continuous Delivery: build, test, and staging deployment stay automatic, but a human must approve the release to production · A CodeCommit approval rule forces approval on the pull request before the merge, which would also delay staging because the pipeline starts from main and is not tied to a build that has already passed staging · Retrying a stage applies to a failed stage, not to an approval gate for a successful build, and an alarm does not create a standard approval point · A Lambda action that decides on its own is Continuous Deployment because no human approves, so it violates the compliance requirement"
    },
    {
      "q": "A new developer at a fintech company uses Windows and a Git GUI client that only provides username and password fields for HTTPS remotes and does not support the AWS CLI credential helper. The company prohibits use of the root user and prohibits distributing access keys to developers. Access to AWS CodeCommit must be tied to an individual IAM user identity so that it can be audited later. What should the developer enter in the username and password fields to clone the repository?",
      "options": [
        "The same username and password that the IAM user uses to sign in to the AWS Management Console, with MFA enabled on the account",
        "The access key ID as the username and the secret access key as the password, for an IAM user restricted to CodeCommit access only",
        "Temporary credentials from `aws sts get-session-token`, using the access key ID as the username and the session token as the password",
        "HTTPS Git credentials generated from the security credentials page of that developer's own IAM user"
      ],
      "answerIndex": 3,
      "explanation": "CodeCommit supports **HTTPS Git credentials** (a username and password that AWS generates and ties to an IAM user), which fits a Git client with only username and password fields and still identifies the user · The Console password cannot be used with Git, even with MFA enabled · Access keys are not a mechanism that CodeCommit accepts over HTTPS basic authentication, even when permissions are restricted, and they violate the ban on distributing access keys · An STS session token is used through a credential helper, not entered directly as a password in a Git client that does not support helpers"
    },
    {
      "q": "A company has two AWS accounts: shared-services, which hosts the AWS CodeCommit repository for a platform library, and product-a, whose development team must clone from and push to that repository. The security team prohibits creating duplicate IAM users across accounts and prohibits sharing credentials between accounts. How should access be configured to comply with the policy?",
      "options": [
        "Create an IAM role in the shared-services account that trusts the product-a account, and have users assume the role through AWS STS",
        "Attach a repository resource policy to the CodeCommit repository that names the product-a account as principal and allows GitPull and GitPush directly",
        "Create one IAM user per team in the shared-services account and issue HTTPS Git credentials that the product-a team stores in AWS Secrets Manager",
        "Set up repository replication to a CodeCommit repository in the product-a account using Amazon EventBridge and AWS Lambda to push every commit across accounts"
      ],
      "answerIndex": 0,
      "explanation": "Cross-account access to CodeCommit is done through an **IAM role and STS AssumeRole** in the account that owns the repository: product-a users switch to the role and use temporary permissions without sharing long-term credentials · CodeCommit has no resource-based policy that can name a principal in another account directly · Creating IAM users in the owner account and distributing Git credentials is the credential sharing that is prohibited · Replicating the repository with Lambda adds operational work and creates two sources of truth, and it does not solve the permission to push back"
    },
    {
      "q": "A startup stores its code on GitHub and uses AWS CodePipeline to build and deploy to Amazon ECS on every push to the main branch. The security team found that the existing pipeline uses a personal access token that belongs to one developer, which expires and can easily leak. The team wants the source action to connect to GitHub without storing or rotating anyone's personal token, and to trigger on push. What should the team change the pipeline source to?",
      "options": [
        "A GitHub webhook that invokes a Lambda function to start the pipeline, storing a service account token in AWS Secrets Manager and rotating it every 30 days",
        "A source action that uses AWS CodeConnections (formerly CodeStar Connections) linked to the organization's GitHub App",
        "A CodeCommit repository mirrored from GitHub by a CodeBuild project that Amazon EventBridge Scheduler runs every 5 minutes",
        "An S3 source action where GitHub Actions uploads a zip of the main branch to a bucket on every push, using a CI IAM user"
      ],
      "answerIndex": 1,
      "explanation": "**CodeConnections** (formerly CodeStar Connections) is a resource with an ARN that is linked to a GitHub App and can be used as a CodePipeline source without storing a personal access token, and it supports triggering on push · A webhook with Lambda and Secrets Manager still requires the team to manage a token and code, which is unnecessary overhead · Mirroring to CodeCommit adds a second repository and a delay based on the schedule · An S3 source requires GitHub Actions to hold IAM credentials, which only moves the secret problem elsewhere"
    },
    {
      "q": "A team uses AWS CodePipeline with an AWS CodeCommit repository. The pipeline was created through the old console and its source action is still configured for periodic polling. Users notice that after a push they sometimes wait several minutes for the pipeline to start. The team wants the pipeline to start immediately when a new commit arrives, using the mechanism that AWS recommends and without maintaining additional compute. What should the team do?",
      "options": [
        "Configure a CodeCommit repository trigger that sends to an SNS topic with a Lambda function subscribed to call `StartPipelineExecution` on every push",
        "Add a client-side Git hook that runs `aws codepipeline start-pipeline-execution` from each developer's machine after a successful push",
        "Create an Amazon EventBridge rule that matches repository change events, set the pipeline as the target, and disable polling",
        "Create a CodeBuild project that EventBridge Scheduler invokes every minute to check the latest commit and start the pipeline when it finds a change"
      ],
      "answerIndex": 2,
      "explanation": "The recommended approach is an **EventBridge rule** that matches CodeCommit events with CodePipeline as the target, so the pipeline starts immediately and no additional compute is needed · A repository trigger with SNS and Lambda works but adds a Lambda function to maintain, which conflicts with the requirement · A client-side Git hook depends on every developer's machine and does not guarantee that every push triggers the pipeline · A scheduled CodeBuild project is just a new form of polling that costs money and still has a delay"
    },
    {
      "q": "A team's pipeline (CodeCommit, CodeBuild, and CodeDeploy to an EC2 Auto Scaling group) has worked normally for months. It started failing at the Deploy stage after an administrator changed the inline policies of several roles yesterday. The console error says the provided role does not have permission to perform `codedeploy:GetApplicationRevision` and `codedeploy:CreateDeployment`, and neither buildspec.yml nor appspec.yml was modified. Where should the team check and fix first?",
      "options": [
        "The CodeDeploy service role, to see whether the `AWSCodeDeployRole` policy is still attached so it can access the Auto Scaling group and load balancer",
        "The EC2 instance profile for the instances in the ASG, to see whether it can still read the revision artifact from the S3 bucket that the pipeline uses",
        "The CodeBuild service role, to see whether it can still write artifacts to the S3 bucket and use the pipeline's KMS key as before",
        "The CodePipeline service role, to see whether it still allows the CodeDeploy actions that the Deploy stage calls"
      ],
      "answerIndex": 3,
      "explanation": "The message says the caller of `codedeploy:CreateDeployment` and `GetApplicationRevision` is not authorized, and these are APIs that **CodePipeline calls on its own behalf**, so the fix belongs in the **CodePipeline service role** · The CodeDeploy service role lets CodeDeploy call ASG and ELB, and its errors would appear during a deployment, not when the pipeline starts the deployment · The instance profile lets the agent on EC2 read from S3, which fails inside a deployment, not at the CodeDeploy API · The CodeBuild role relates to the Build stage, which has already passed"
    },
    {
      "q": "A company has pipelines named `orders-prod` and `orders-dev` in the same account. An administrator wants a senior developer to be able to view pipeline state and approve or reject the manual approval action of `orders-prod` only. The developer must not be able to edit any pipeline, start an execution, or approve any other pipeline. How should the administrator write the IAM policy to follow **least privilege**?",
      "options": [
        "Allow `GetPipelineState`, `GetPipelineExecution`, `GetPipeline`, and `PutApprovalResult` only on the ARN of orders-prod and its approval action",
        "Attach the managed policy `AWSCodePipelineApproverAccess` to the user, because it is designed for approvers and already includes PutApprovalResult",
        "Allow `codepipeline:GetPipeline` and `codepipeline:PutApprovalResult` on `Resource: *` with a condition that limits access to the office IP range",
        "Allow `codepipeline:GetPipelineState` and `codepipeline:StartPipelineExecution` on the orders-prod pipeline so the developer can re-run it for testing"
      ],
      "answerIndex": 0,
      "explanation": "An approver who needs to see state must have `GetPipelineState`, `GetPipelineExecution`, `GetPipeline`, and `PutApprovalResult`, and least privilege means limiting the **resource ARN** to `orders-prod` only (at the pipeline or action level) · The managed policy `AWSCodePipelineApproverAccess` works but grants permissions on every pipeline in the account, which exceeds the required scope · `Resource: *` with an IP condition still allows approving `orders-dev` and other pipelines · `StartPipelineExecution` is not an approval permission and lets the user start pipeline runs, which the scenario prohibits"
    },
    {
      "q": "A team is writing a `buildspec.yml` for CodeBuild that builds a Docker image from a Dockerfile whose base image comes from a private Amazon ECR repository. The build fails with the error `no basic auth credentials` at the `docker build` step, even though the service role already has `ecr:GetAuthorizationToken`. The buildspec places the command `aws ecr get-login-password | docker login ...` in the `post_build` phase together with `docker push`, and privileged mode is already enabled on the project. How should the team fix this?",
      "options": [
        "Add `ecr:BatchGetImage` and `ecr:GetDownloadUrlForLayer` to the CodeBuild service role because the role still cannot read the base image",
        "Move the ECR login command to the pre_build phase so that it finishes before the build phase that runs docker build",
        "Declare the login command as a value under `env/variables` named `ECR_LOGIN` so that CodeBuild runs it automatically before all other phases",
        "Enable privileged mode and change the build environment image to the latest `aws/codebuild/standard` version that includes a Docker daemon"
      ],
      "answerIndex": 1,
      "explanation": "Phases run in the order install → pre_build → build → post_build, so the login must be in **pre_build** to run before `docker build` in the build phase, while the push belongs in post_build · The permissions `ecr:BatchGetImage` and `GetDownloadUrlForLayer` relate to pulling layers, and the error shown means the client is not authenticated, not that an API call was denied · `env/variables` holds string values only and does not execute commands · Privileged mode is already enabled, and the Docker daemon is running well enough to reach the base image pull, so it is not the cause"
    },
    {
      "q": "A team's integration tests in CodeBuild must connect to a PostgreSQL database whose password is stored as a secret named `prod/db` (key `password`) in AWS Secrets Manager and is rotated automatically every 30 days. The CodeBuild service role already has `secretsmanager:GetSecretValue`. The team wants to reference this value in `buildspec.yml` without the actual value appearing in the file or in logs, and so that every build always gets the latest password. How should they write it?",
      "options": [
        "Use `env/parameter-store` pointing to a SecureString `/ci/db/password` created by copying the secret value, and run a Lambda function to sync it every 30 days",
        "Use `env/variables` with the dynamic reference `{{resolve:secretsmanager:prod/db:SecretString:password}}` so that CodeBuild expands the value before the run",
        "Use `env/secrets-manager` to define the variable `DB_PASSWORD: prod/db:password` so that CodeBuild retrieves the value when the build starts",
        "Have the `pre_build` phase run `aws secretsmanager get-secret-value` and write the result to a variable with `echo` before passing it to the test command"
      ],
      "answerIndex": 2,
      "explanation": "buildspec supports an **`env/secrets-manager`** section in the form `variable: secret-id:json-key`, and CodeBuild retrieves the latest value at build start and masks it in logs, which suits a rotating secret · A parameter-store copy needs a custom sync Lambda, adds overhead, and the value can become stale · The dynamic reference `{{resolve:...}}` is a CloudFormation feature, not a buildspec feature · Echoing the output of get-secret-value risks exposing the password in logs and is a manual approach that bypasses the mechanism CodeBuild provides"
    },
    {
      "q": "A team's large Java project uses CodeBuild to build every commit, and a build takes 12 minutes, of which 8 minutes are spent downloading Maven dependencies from Maven Central every time because the container is created fresh for each build. The team wants to reduce build time while still using Maven and the same compute type, **at the LOWEST additional cost**. What should they do?",
      "options": [
        "Set up a CodeArtifact repository with Maven Central as an upstream and change `settings.xml` so builds pull dependencies from that repository instead",
        "Change the compute type to `BUILD_GENERAL1_LARGE` so the build gets twice the CPU and network bandwidth it has now",
        "List the `.m2` folder in the `artifacts` section so that the next build pulls those files back from S3 before the install phase starts",
        "Enable caching in the CodeBuild project and set `cache.paths` in the buildspec to cover the `.m2` folder"
      ],
      "answerIndex": 3,
      "explanation": "A **cache** (S3 or local custom cache) with `cache.paths` for `.m2` means the next build does not download the dependencies again and adds no new service, so it is the cheapest option · CodeArtifact helps somewhat, but a fresh container still downloads everything each time, it adds request and storage charges, and it requires editing settings.xml · A larger compute type costs more and does not remove the repeated downloads · The `artifacts` section is the output of a build and is not restored into the next build, so it is not a caching mechanism"
    },
    {
      "q": "A team's CodeBuild project runs integration tests against an Amazon RDS database in a private subnet and must download dependencies from the npm registry on the internet. The team configured the VPC settings of the project with a private subnet and a security group that can reach RDS. The tests that connect to RDS pass, but the build hangs and times out at the `npm install` step. How should the team fix the network so that the build can reach npm **without exposing RDS to the internet**?",
      "options": [
        "Have the private subnet's route table send 0.0.0.0/0 to a NAT gateway that is in a public subnet",
        "Move CodeBuild to a public subnet and let the build's network interface receive a public IP automatically through the subnet setting",
        "Add a gateway VPC endpoint for Amazon S3 and an interface endpoint for CodeBuild in the existing private subnet so the build can reach npm",
        "Have the private subnet's route table send 0.0.0.0/0 directly to an internet gateway, and restrict inbound traffic with the build's security group"
      ],
      "answerIndex": 0,
      "explanation": "A build that runs in a VPC uses an ENI in the selected subnet that **has no public IP**, so it must be placed in a **private subnet that routes out through a NAT gateway** to reach the internet while RDS stays reachable internally · A CodeBuild ENI in a public subnet does not get a public IP even if auto-assign is enabled, so the internet gateway does not help · VPC endpoints for S3 and CodeBuild do not provide a path to the external npm registry · Routing a private subnet to an internet gateway does not work because there is no public IP to perform address translation"
    },
    {
      "q": "A company's developers need to modify a `buildspec.yml` that builds an image and runs a complex test suite. Each time they change it, they must push and wait for the pipeline to start before they learn that a command is wrong, which wastes time and consumes build minutes on every attempt. The team wants to **test and debug the buildspec steps on their own machines** before pushing, simulating the CodeBuild environment as closely as possible. What should they do?",
      "options": [
        "Use `aws codebuild start-build --buildspec-override` to submit the modified buildspec without committing it to the repository each time",
        "Install the CodeBuild agent on a machine that has Docker and run the buildspec build in a local container",
        "Install the CodeDeploy agent on the machine and run `codedeploy-local` to test the steps from the files modified locally",
        "Use `sam local invoke` with a CodeBuild image to run the buildspec commands the same way CodeBuild runs them on AWS"
      ],
      "answerIndex": 1,
      "explanation": "The **CodeBuild agent** runs a build in Docker locally using CodeBuild images, so it simulates the environment and lets you debug the buildspec before pushing without consuming build minutes · `start-build --buildspec-override` avoids the commit but still runs on AWS, so it costs build minutes and wait time · `codedeploy-local` tests deployment steps from an appspec, not a build from a buildspec · `sam local invoke` emulates Lambda and does not run CodeBuild build phases"
    },
    {
      "q": "A team's CodeBuild project fails with the error `YAML_FILE_ERROR: stat ... buildspec.yml: no such file`. The team placed the file at `ci/buildspec.yml` in the same repository as the code because they want to separate CI files from the application code, and the repository is also used by other projects, so they do not want to move or copy the file. How should they fix this?",
      "options": [
        "Put `cd ci` as the first line of the `install` phase so CodeBuild reads the buildspec from the correct folder before running the later phases",
        "Set `base-directory: ci` in the `artifacts` section of the buildspec so CodeBuild looks for the command file and output in that folder",
        "Set the project's buildspec path to `ci/buildspec.yml`, or define the buildspec content inline in the project",
        "Rename the file to `appspec.yml` and place it in `ci/`, because CodeBuild searches for appspec files in every subfolder of the source"
      ],
      "answerIndex": 2,
      "explanation": "The default is `buildspec.yml` at the **root** of the source, and if it is elsewhere you must specify the **buildspec path** in the project or use an inline buildspec · `cd ci` in the install phase cannot work because CodeBuild must read the buildspec before running any command · `base-directory` in artifacts sets the folder of output files, not the location of the buildspec · `appspec.yml` is a CodeDeploy file and CodeBuild does not use it in place of a buildspec"
    },
    {
      "q": "A company runs a web application on an EC2 Auto Scaling group behind an Application Load Balancer and deploys with CodeDeploy. During the holiday season the application has high traffic 24 hours a day. The team wants to deploy a new version without affecting users and to be able to **roll back immediately by switching traffic back to the original fleet** without redeploying. The company can accept temporarily higher EC2 costs during the deployment. Which deployment type should the team choose?",
      "options": [
        "An in-place deployment with `CodeDeployDefault.OneAtATime`, deregistering instances from the load balancer during the deployment",
        "An in-place deployment with `CodeDeployDefault.HalfAtATime`, setting minimum healthy hosts to 50% of the fleet",
        "An in-place deployment to the whole group at once, with automatic rollback enabled when a CloudWatch alarm detects errors",
        "A blue/green deployment in which CodeDeploy creates a new ASG and switches traffic at the load balancer"
      ],
      "answerIndex": 3,
      "explanation": "**Blue/green** creates a new ASG (green) and switches traffic at the load balancer, so rollback is immediate by switching back to the original fleet, at the cost of temporarily higher spend · In-place OneAtATime and HalfAtATime reduce impact but modify the existing instances, and rolling back means redeploying the previous revision, not switching traffic · In-place with automatic rollback is still a redeployment, and deploying to the whole group may leave insufficient capacity during the deployment"
    },
    {
      "q": "A team has an application on 20 EC2 instances in an ASG behind an ALB, deployed with CodeDeploy using in-place deployments. The budget does not allow extra instances, so blue/green is not possible. Management wants the service to lose as little capacity as possible during a deployment, and wants the deployment to stop after the first few instances if the new revision has a problem, even if the deployment takes the longest. Which deployment configuration should the team choose?",
      "options": [
        "`CodeDeployDefault.OneAtATime`",
        "`CodeDeployDefault.HalfAtATime`",
        "`CodeDeployDefault.AllAtOnce`",
        "A custom configuration that sets minimum healthy hosts to 50% of the fleet"
      ],
      "answerIndex": 0,
      "explanation": "**OneAtATime** deploys to one instance at a time, so nearly full capacity remains, and if the new revision has a problem the deployment stops after the first few instances, at the cost of the longest duration · HalfAtATime works on 50% at a time, which removes half of the fleet's capacity and has a wider blast radius · AllAtOnce is the fastest but touches every instance at once and is the riskiest · A custom configuration with 50% minimum healthy hosts behaves like HalfAtATime, so it does not meet the capacity goal"
    },
    {
      "q": "A team uses CodeDeploy to deploy a Lambda function that processes orders through an alias named `live`. A previous release had a bug that only became visible a few minutes after release, so the team wants to shift 10% of traffic to the new version first, wait 5 minutes while watching CloudWatch alarms, and then shift the remaining 90% all at once if no alarm fires. Which deployment configuration should the team choose?",
      "options": [
        "`CodeDeployDefault.LambdaCanary10Percent10Minutes`",
        "`CodeDeployDefault.LambdaCanary10Percent5Minutes`",
        "`CodeDeployDefault.LambdaLinear10PercentEvery3Minutes`",
        "`CodeDeployDefault.ECSCanary10Percent5Minutes`"
      ],
      "answerIndex": 1,
      "explanation": "Canary shifts traffic in two steps: **10%, then wait 5 minutes, then the remaining 90% at once**, which matches `LambdaCanary10Percent5Minutes` · `LambdaCanary10Percent10Minutes` is also a canary but waits 10 minutes, which does not match the 5-minute requirement · Linear shifts 10% at a time in repeated intervals, not 90% at once · `ECSCanary...` is an ECS configuration and cannot be used with Lambda"
    },
    {
      "q": "A team wants to deploy a new version of a Lambda function that is invoked by Amazon API Gateway, using CodeDeploy traffic shifting. Traffic to the new version must increase in steps of 10% of total traffic, and must reach 100% in about 30 minutes so the team has time to review metrics at each step. Which deployment configuration should the team choose?",
      "options": [
        "`CodeDeployDefault.LambdaLinear10PercentEvery10Minutes`",
        "`CodeDeployDefault.LambdaLinear10PercentEvery2Minutes`",
        "`CodeDeployDefault.LambdaLinear10PercentEvery3Minutes`",
        "`CodeDeployDefault.LambdaCanary10Percent30Minutes`"
      ],
      "answerIndex": 2,
      "explanation": "Linear10PercentEvery**3**Minutes adds 10% every 3 minutes, so it reaches 100% in about 27 minutes, which matches the \"about 30 minutes\" requirement · Every10Minutes takes about 90 minutes, which is too slow for the time frame · Every2Minutes finishes in 18 minutes, which is faster than the team wants for observing metrics · Canary10Percent30Minutes shifts 10%, waits 30 minutes, and then shifts the rest all at once, which is not a gradual step-by-step increase"
    },
    {
      "q": "A team's application on EC2 needs two scripts in `appspec.yml`. The first must back up the existing config files on the machine after the CodeDeploy agent has downloaded the revision but before the new files are copied over. The second must call a health check endpoint to confirm that the application is serving requests after the service has started. In which hooks should the team place the two scripts, respectively?",
      "options": [
        "AfterInstall for the backup and ValidateService for the health check",
        "BeforeInstall for the backup and ApplicationStart for the health check",
        "ApplicationStop for the backup and AfterInstall for the health check",
        "BeforeInstall for the backup and ValidateService for the health check"
      ],
      "answerIndex": 3,
      "explanation": "The EC2 hook order is ApplicationStop → DownloadBundle → **BeforeInstall** → Install → AfterInstall → ApplicationStart → **ValidateService**, so a backup before the new files are copied must be in BeforeInstall and the health check in ValidateService · A backup in AfterInstall is too late because the original files have already been overwritten · A health check in ApplicationStart runs while the service is being started and may not be ready yet · ApplicationStop runs before the new revision is downloaded, and AfterInstall runs before the service starts, so it cannot check health"
    },
    {
      "q": "A team deploys an application to EC2 with CodeDeploy, and every deployment fails before reaching the ApplicationStart step. The agent log says that no appspec file was found in the revision zip. The team finds that the pipeline packages everything in the zip under a `deploy/` folder, including `appspec.yml` and the scripts. How should the team fix this to meet the CodeDeploy requirements for EC2?",
      "options": [
        "Package the revision so that `appspec.yml` is at the root of the bundle and not nested in a subfolder",
        "Set `source: /deploy` in the `files` section of appspec.yml so the agent starts copying files from the deploy folder in the revision",
        "Specify the path `deploy/appspec.yml` in an appspec location field of the deployment group so the agent finds the file there",
        "Change the file to `appspec.json` with equivalent content, because CodeDeploy for EC2 finds JSON appspec files in subfolders"
      ],
      "answerIndex": 0,
      "explanation": "For EC2/on-premises, the file must be named **`appspec.yml` and be at the root of the revision**, otherwise the deployment fails · `source` in the `files` section specifies which files to copy, but the agent must be able to read the appspec first, so it does not help · A deployment group has no field for the appspec path · EC2 requires YAML, so switching to JSON is incorrect (JSON is supported for Lambda/ECS), and the file would still be in a subfolder"
    },
    {
      "q": "A team uses CodeDeploy for blue/green deployments of an Amazon ECS service on Fargate, with an ALB that has a separate production listener and test listener. Before production traffic is shifted to the new task set, an integration test suite must call the new tasks through the test listener, and the deployment must roll back immediately if the tests fail. Which hook in the ECS appspec should the team assign to the Lambda function that runs the tests?",
      "options": [
        "AfterInstall",
        "AfterAllowTestTraffic",
        "BeforeInstall",
        "AfterAllowTraffic"
      ],
      "answerIndex": 1,
      "explanation": "In an ECS blue/green deployment the order is BeforeInstall → AfterInstall → AllowTestTraffic → **AfterAllowTestTraffic** → BeforeAllowTraffic → AllowTraffic → AfterAllowTraffic. Tests through the test listener must run after the test listener points to the new task set, which is AfterAllowTestTraffic, and still before production traffic is switched · AfterInstall and BeforeInstall run before test traffic is sent to the new task set, so tests through the listener are not possible · AfterAllowTraffic runs after production traffic has been switched, by which point real users have already been affected"
    },
    {
      "q": "A team uses CodeDeploy with Lambda through an alias to deploy a new version of a pricing function. The team wrote another Lambda function that invokes the new function version with a test payload and checks the result. The validation must run before even 1% of real user traffic is shifted to the new version, and the deployment must fail immediately if the validation does not pass. Which hook should the team specify in the appspec?",
      "options": [
        "AfterAllowTraffic",
        "ValidateService",
        "BeforeAllowTraffic",
        "BeforeInstall"
      ],
      "answerIndex": 2,
      "explanation": "The Lambda appspec has only two hooks: **BeforeAllowTraffic** (runs before traffic is shifted to the new version, and if it fails the deployment stops) and AfterAllowTraffic · AfterAllowTraffic runs after all traffic has been shifted, so it cannot validate before real users are affected · ValidateService and BeforeInstall are EC2/on-premises hooks and cannot be used in a Lambda appspec"
    },
    {
      "q": "A team uses CodeDeploy with an EC2 Auto Scaling group behind an Application Load Balancer, using in-place deployments. The team is concerned that while each instance is stopping the application to update files, users will be sent to an instance that is not ready. The team asks what additional scripts or settings they must configure to prevent this. Which statement is correct?",
      "options": [
        "Write a script in the ApplicationStop hook that calls `aws elbv2 deregister-targets` and one in the ValidateService hook that registers the instance back, every time",
        "Switch to blue/green, because in-place deployments do not support instances behind a load balancer and may send traffic to an instance that is not ready",
        "Set the target group's deregistration delay to 0 seconds so that the ALB stops sending traffic to the instance as soon as the deployment starts",
        "Just enable the load balancer in the deployment group; CodeDeploy deregisters and registers the instance itself, with no script needed"
      ],
      "answerIndex": 3,
      "explanation": "When a load balancer or target group is specified in the deployment group, CodeDeploy **deregisters the instance from the load balancer during the deployment and registers it back after ValidateService** automatically, with no script · Writing deregister and register steps by hand duplicates what CodeDeploy already does and risks conflicting with the agent's own steps · In-place deployments support instances behind an ELB, so moving to blue/green is not necessary · Setting the deregistration delay to 0 cuts off in-flight connections and is not what makes a deployment safe"
    },
    {
      "q": "A team associates a CodeDeploy deployment group with the Auto Scaling group of a web service. At midday a scale-out event launches 6 new instances, which must receive the latest application revision before the ALB sends them traffic, and the team does not want to start a deployment manually when a scale-out happens. Which statement correctly describes the mechanism that produces this result?",
      "options": [
        "CodeDeploy installs a launch lifecycle hook on the ASG and deploys to new instances while they are in Pending:Wait, before they move to InService",
        "The ASG uses instance refresh to copy code from the healthiest existing instance onto the new instances before they register with the ALB",
        "The CodeDeploy agent in the AMI pulls the latest revision from S3 by itself every time it boots, with no lifecycle hook or deployment involved",
        "CodeDeploy schedules the next deployment of the deployment group, and the new instances receive the latest code along with all other instances"
      ],
      "answerIndex": 0,
      "explanation": "When a deployment group is associated with an ASG, CodeDeploy installs a **launch lifecycle hook** in the ASG itself. New instances wait in the `Pending:Wait` state until CodeDeploy finishes deploying the latest revision and then move to `InService` (if the deployment fails, the lifecycle action is ABANDONed and the ASG launches a replacement) · Instance refresh replaces instances based on the launch template and does not copy code between machines · The agent does not pull a revision by itself at boot · CodeDeploy has no scheduled deployments, and waiting for the next deployment would put new instances into service with old code"
    },
    {
      "q": "A team configured automatic rollback on a CodeDeploy deployment group for EC2 to trigger when a deployment fails or when a CloudWatch alarm enters the ALARM state during a deployment. One night an alarm fired while revision v42 was being deployed. An administrator who has never used CodeDeploy asks what this rollback does to the fleet. Which explanation is correct?",
      "options": [
        "CodeDeploy restores the EBS snapshot of each instance taken before the deployment started and then reboots those instances",
        "CodeDeploy redeploys the most recent successfully deployed revision (last known good) as a new deployment",
        "CodeDeploy rolls back the ASG's CloudFormation stack to the previous template and replaces all instances with the original settings",
        "CodeDeploy stops the deployment immediately and leaves the already installed files as they are until an administrator manually rolls back"
      ],
      "answerIndex": 1,
      "explanation": "A CodeDeploy rollback is a **redeployment of the last good revision as a new deployment** (automatic when a deployment fails or an alarm fires, or triggered manually), not a snapshot restore · CodeDeploy does not take instance snapshots before deploying, so there is nothing to restore · CodeDeploy does not manage the ASG's CloudFormation stack · Stopping and leaving the new files in place is the behavior when rollback is not enabled, and the team has already enabled it"
    },
    {
      "q": "A company runs the same application on EC2 in AWS and on servers in its data center. The team wants to deploy to both with CodeDeploy at the same time from a single deployment group, selecting targets by tag. The on-premises servers connect to AWS over Direct Connect and can reach the public CodeDeploy endpoint. How should the on-premises servers be prepared?",
      "options": [
        "Install the SSM Agent with a hybrid activation so the servers become managed instances, then select them in the deployment group by tag",
        "Install only the CodeDeploy agent and assign an IAM role through an instance profile so the deployment group can discover the machines by the tag set on them",
        "Install the CodeDeploy agent and register the instance with `aws deploy register-on-premises-instance`, and tag it",
        "Create an AMI from each server with VM Import/Export and launch it as an EC2 instance in a VPC so CodeDeploy can be used with that instance instead"
      ],
      "answerIndex": 2,
      "explanation": "An on-premises server needs the **CodeDeploy agent** installed and must be **registered** with `aws deploy register-on-premises-instance` (and tagged with `add-tags-to-on-premises-instances`) so that it can be selected by tag in a deployment group · An SSM hybrid activation registers a managed instance with Systems Manager and does not make the machine visible to CodeDeploy · Instance profiles work only with EC2, and on-premises machines do not have one · Importing the servers as EC2 turns the task into a workload migration, which is not the requirement"
    },
    {
      "q": "A backend team wants to keep its internal private npm and Python packages in one place. When CodeBuild requests a public package that is not yet in the repository, it should be fetched from npmjs or PyPI and cached automatically. Access must be controlled with IAM, and the company has no team to run Nexus or Artifactory servers. Which service should the team choose?",
      "options": [
        "Amazon ECR with pull through cache to public registries, storing the packages as OCI artifacts",
        "AWS Serverless Application Repository, publishing the internal packages as applications for other teams to discover and install",
        "An Amazon S3 static website behind CloudFront that mirrors packages from the public registries with a scheduled script",
        "AWS CodeArtifact with upstream repositories set to npmjs and PyPI"
      ],
      "answerIndex": 3,
      "explanation": "**CodeArtifact** is a managed package repository that supports npm, pip, Maven, and more, can proxy and cache from public registries through upstream repositories, and controls access with IAM · ECR pull through cache applies to container images, not npm/PyPI packages · The Serverless Application Repository is for sharing SAM applications, not package-manager packages · S3 with CloudFront requires writing and maintaining the mirror script, and npm/pip clients cannot fully use it because it does not implement the registry API, which is exactly the burden the scenario wants to avoid"
    },
    {
      "q": "A library team regularly publishes new package versions to an AWS CodeArtifact repository. An application team that uses this library has its own CodePipeline and wants the pipeline to start a new build automatically as soon as a new package version is published, with no one triggering it, and with the **LEAST operational overhead**. What should the team do?",
      "options": [
        "Create an Amazon EventBridge rule that matches the CodeArtifact event for a package version being published, with the pipeline as the target",
        "Enable CloudTrail data events and create a metric filter in CloudWatch Logs so an alarm invokes a Lambda function that starts the pipeline when `PublishPackageVersion` appears",
        "Set up a CodeBuild project that EventBridge Scheduler invokes every minute to call `ListPackageVersions` and start the pipeline when a new version appears",
        "Set up an S3 event notification on the bucket that CodeArtifact uses to store domain assets, invoking a Lambda function when a new object is created"
      ],
      "answerIndex": 0,
      "explanation": "CodeArtifact sends **events to EventBridge** when a new package version is published, so a rule can target CodePipeline with no code or additional compute · CloudTrail with a metric filter, alarm, and Lambda works but assembles many pieces and adds delay, so it has more overhead · A CodeBuild project that polls every minute costs build charges and requires maintaining the logic · CodeArtifact assets are stored in a location managed by AWS and the customer cannot see the bucket, so an S3 notification cannot be configured"
    }
  ]
};

export default topic;
