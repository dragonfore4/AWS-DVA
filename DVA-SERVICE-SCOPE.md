# DVA-C03 Service Scope Reference (DVA-C02 baseline + C03 changes)


> **DVA-C03 update (Dec 2026).** The tables below are the DVA-C02 lists. Exam guide for **DVA-C03** (50 scored + 15 unscored questions; domains 30/26/22/22; passing score 720) adds to scope: **Amazon Bedrock, Amazon Bedrock AgentCore, Amazon Quick, Kiro, Amazon Data Firehose, AWS PrivateLink**. Out of scope for C03: model selection, prompt engineering, RAG design, AI governance framework design, SageMaker AI. The site covers the new services in the chapters Generative AI for Developers and AI-Assisted Development with Kiro. Task 2.3 (AI security: access, private connectivity, no training on your data, input/output filtering, prompt injection, agent tool safety, logging sensitive data) is in the Security domain.
Which AWS services are **in scope**, **out of scope**, and which the course/this site still teaches but are now **deprecated or removed from scope**.

- **Source:** Official AWS Certified Developer – Associate exam guide, **Version 1.3 (DVA-C02)**.
  - In-scope: <https://docs.aws.amazon.com/aws-certification/latest/developer-associate-02/dva-02-in-scope-services.html>
  - Out-of-scope: <https://docs.aws.amazon.com/aws-certification/latest/developer-associate-02/dva-02-out-of-scope-services.html>
- **Retrieved:** 2026-06-09; in-scope list re-checked 2026-10-04 (unchanged); exam guide PDF re-read in full 2026-12-06 (adds AWS Copilot to Containers). The official lists are non-exhaustive and change over time — re-check before relying on this.
- This site follows Stephane Maarek's course ordering, which predates some of AWS's 2024 service deprecations. The **"Still taught here but deprecated"** section below is the gap that matters most.

---

## ✅ In scope (official, current)

Grouped exactly as AWS groups them.

| Category | Services |
|---|---|
| **Analytics** | Amazon Athena, Amazon Kinesis, Amazon OpenSearch Service |
| **Application Integration** | AWS AppSync, Amazon EventBridge, Amazon SNS, Amazon SQS, AWS Step Functions |
| **Compute** | Amazon EC2, AWS Elastic Beanstalk, AWS Lambda |
| **Containers** | Amazon ECR, Amazon ECS, Amazon EKS, **AWS Copilot** (exam guide technology list only; not on the online in-scope page) |
| **Database** | Amazon Aurora, Amazon DynamoDB, Amazon ElastiCache, Amazon RDS |
| **Developer Tools** | AWS Amplify, AWS CloudShell, AWS CodeArtifact, AWS CodeBuild, AWS CodeDeploy, AWS CodePipeline, AWS X-Ray, **Amazon Q Developer** |
| **Management & Governance** | AWS AppConfig, AWS CDK, AWS CloudFormation, AWS CloudTrail, Amazon CloudWatch, AWS CLI, AWS Systems Manager |
| **Networking & Content Delivery** | Amazon API Gateway, Amazon CloudFront, Elastic Load Balancing, Amazon Route 53, Amazon VPC |
| **Security, Identity & Compliance** | Amazon Cognito, AWS IAM, AWS KMS, AWS Secrets Manager, AWS STS, AWS WAF |
| **Storage** | Amazon EBS, Amazon EFS, Amazon S3 |

---

## ⚠️ Still taught here but DEPRECATED / removed from the in-scope list

These appear in the course (and in this site's content) but are **no longer in AWS's in-scope Developer Tools list**. AWS closed them to new customers in 2024. Treat them as low-priority / historical for the current exam.

| Service | Where on this site | Status |
|---|---|---|
| **AWS CodeCommit** | [cicd.ts](src/content/topics/cicd.ts) (topic 21) | Closed to new customers July 2024, then **returned to General Availability on Nov 24, 2025**. Still not on the in-scope list; CI/CD questions now mostly use GitHub/GitLab/Bitbucket via **AWS CodeConnections** + CodeBuild/CodeDeploy/CodePipeline. |
| **AWS Cloud9** | mentioned in CLI/dev tooling | Closed to **new** customers (~July 2024). Not in scope. |
| **AWS CodeStar** | [cicd.ts](src/content/topics/cicd.ts) — now marked discontinued | Service discontinued (July 31, 2024). Not in scope. (CodeStar *Connections* was renamed CodeConnections and is still active.) |
| **Amazon CodeWhisperer** | [other-services.ts](src/content/topics/other-services.ts) (as Q Developer) | **Rebranded to Amazon Q Developer** (2024). Q Developer *is* in scope; the old name is not. |

> The course's **AWS SAM** topic ([sam.ts](src/content/topics/sam.ts), topic 22) is **not named explicitly** in the in-scope list, but SAM is a CloudFormation transform and serverless deployment is squarely in scope — keep it.

---

## 🆕 In scope but barely taught in the course

The Maarek course barely touches these. **As of Oct 2026 the site covers all of them** (see [CONTENT-AUDIT.md](CONTENT-AUDIT.md)):

| Service | Where on this site |
|---|---|
| Amazon Q Developer | [other-services.ts](src/content/topics/other-services.ts) — added Oct 2026 |
| AWS CloudShell | [other-services.ts](src/content/topics/other-services.ts) — added Oct 2026 |
| AWS WAF | [other-services.ts](src/content/topics/other-services.ts) (full section) + [cloudfront.ts](src/content/topics/cloudfront.ts) — added Oct 2026 |
| AWS STS | [advanced-identity.ts](src/content/topics/advanced-identity.ts) (topic 26) — added Oct 2026 |
| AWS CodeArtifact | [cicd.ts](src/content/topics/cicd.ts) — already covered |
| AWS AppConfig, Amazon Athena, Amazon OpenSearch Service | [other-services.ts](src/content/topics/other-services.ts) — already covered |

---

## ❌ Out of scope (official)

Won't be tested; safe to skip.

| Category | Services |
|---|---|
| **Analytics** | Amazon QuickSight |
| **Business Applications** | Amazon Chime, Amazon Connect, Amazon WorkMail |
| **End User Computing** | Amazon AppStream 2.0, Amazon WorkSpaces |
| **Game Tech** | Amazon GameLift |
| **Machine Learning** | Amazon Polly, Amazon Rekognition |
| **Management & Governance** | AWS Managed Services (AMS) |
| **Media Services** | Amazon Elastic Transcoder |
| **Migration & Transfer** | AWS Application Discovery Service, AWS Application Migration Service |
| **Security, Identity & Compliance** | AWS Shield Advanced, AWS Shield Standard |
| **Storage** | AWS Snow Family, AWS Storage Gateway |

---

## Exam facts (v1.3)

- 65 questions total (50 scored + 15 unscored). Pass = **720 / 1000**.
- Domains: **D1 Development with AWS Services 32%** · **D2 Security 26%** · **D3 Deployment 24%** · **D4 Troubleshooting & Optimization 18%**.
