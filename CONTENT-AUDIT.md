# Content Audit — Oct 2026

An audit of this site's coverage against **Stephane Maarek's DVA-C02 course** and the **official AWS DVA-C02 in-scope service list**, with a record of what was missing and how each gap was closed.

- **Date:** 2026-10-04
- **Result:** 28 → **29 topics**, 603 → **665 quiz questions**, 16 files changed. `npm run build` passes; a structural check (topic/section numbering, unique section ids, every `answerIndex` within its options) found 0 problems.
- **Related:** [DVA-SERVICE-SCOPE.md](DVA-SERVICE-SCOPE.md) has the official in-scope / out-of-scope service list.

---

## 1. How the audit was done

1. **Official scope:** fetched the live [DVA-C02 in-scope services page](https://docs.aws.amazon.com/aws-certification/latest/developer-associate-02/dva-02-in-scope-services.html) and compared it with `DVA-SERVICE-SCOPE.md`. They matched.
2. **Course order:** compared `src/content/index.ts` / `scripts/topic-meta.mjs` against the course's section order.
3. **Content coverage:** searched every `src/content/topics/*.ts` file for ~200 exam concepts (API names, feature names, limits), with alternate spellings and Thai wording, and read the surrounding text for anything that came back thin.
4. **Stale facts:** spot-checked limits and service names that AWS changed after the content was generated, and verified each one against AWS docs before editing.

**Limit of this audit:** the "Stephane's course" side comes from the course syllabus as known, not from the videos or slides. The course is updated often, so a lecture added recently could still be missing.

---

## 2. What was missing at first

### 2a. A whole course section: "Advanced Identity"

In the course this section sits between *Other Serverless* and *Security & Encryption*. The site had no equivalent:

| Concept | Before |
|---|---|
| STS `DecodeAuthorizationMessage` | not present |
| `iam:PassRole` | not present |
| AWS Directory Service (Managed AD / AD Connector / Simple AD) | not present |
| Dynamic policies with `${aws:username}` | only one mention, in Cognito |
| STS APIs (`AssumeRole*`, `GetSessionToken`, `GetFederationToken`) as a group | scattered across `iam.ts`, `cli-sdk.ts`, `cognito.ts` |
| Permission boundaries | short mention in `iam.ts` only |

### 2b. Lectures missing inside existing topics

| Topic | Missing |
|---|---|
| DynamoDB | Global Tables |
| Lambda | Partial batch response (`ReportBatchItemFailures`), Code Signing |
| CloudWatch | Embedded Metric Format (EMF), Synthetics canaries, Contributor Insights |
| EventBridge | EventBridge Pipes |
| X-Ray | AWS Distro for OpenTelemetry (ADOT) |
| Kinesis | Managed Service for Apache Flink (formerly Kinesis Data Analytics); Enhanced Fan-Out existed only as one bullet |
| S3 Security | Object Lock / Glacier Vault Lock (WORM) |
| CloudFront | Field-level encryption |
| CloudFormation | `cfn-hup` helper script |

### 2c. On the official exam list but not taught

Amazon Q Developer, AWS CloudShell (both had zero mentions) and AWS WAF (only passing mentions).

### 2d. Outdated facts

| Where | Said | Actually |
|---|---|---|
| `cicd.ts` | CodeStar is a current unified CI/CD tool | Discontinued July 31, 2024 |
| `api-gateway.ts` | 29 s integration timeout is a "hard limit" | Default max; Regional/Private REST APIs can request more since June 2024 |
| `messaging.ts` + 4 other files | "Kinesis Data Firehose" | Renamed **Amazon Data Firehose** (2024) |
| `messaging.ts`, `api-gateway.ts` | SQS max message 256 KB | **1 MiB** since Aug 2025 |
| `ec2-storage.ts` | gp3 max 16,000 IOPS / 1,000 MB/s / 16 TiB | **80,000 IOPS / 2,000 MiB/s / 64 TiB** since Sep 2025 |

### 2e. Corrections to the first-pass findings

Two items first reported as missing turned out to be covered, because of a search bug (`?` is literal in `grep`'s basic regex). They were **not** re-added:
- **IAM policy evaluation logic** is fully covered in `iam.ts` ("Policy Evaluation Logic & Explicit Deny"). The new Advanced Identity topic links back to it instead of repeating it.
- **Kinesis Enhanced Fan-Out** existed as a bullet in `messaging.ts`, so it was expanded in place, not duplicated.

The first pass also said CodeCommit was closed to new customers. That is out of date: **CodeCommit returned to General Availability on Nov 24, 2025**.

---

## 3. How each gap was solved

### New topic

| File | Content | Questions |
|---|---|---|
| [advanced-identity.ts](src/content/topics/advanced-identity.ts) — **topic 26** | 11 sections: STS overview & APIs, cross-account AssumeRole, STS + MFA, DecodeAuthorizationMessage, advanced policy evaluation (IAM + S3 bucket policy unions, cross-account), policy variables, inline vs managed policies, `iam:PassRole`, permission boundaries in depth, Directory Service, exam tips | 22 |

It was registered in `src/content/index.ts` and `scripts/topic-meta.mjs`. The topics after it were renumbered: Security & Encryption 26→27, Other Services 27→28, Exam Tips 28→29.

### Additions to existing topics

| File | Added | Questions |
|---|---|---|
| [dynamodb.ts](src/content/topics/dynamodb.ts) | Section "Global Tables (Multi-Region)": multi-active, last-writer-wins, version 2019 vs 2017, MRSC | 23 → 26 |
| [lambda.ts](src/content/topics/lambda.ts) | Section "Partial Batch Response & Error Handling"; section "Code Signing (AWS Signer)" | 25 → 31 |
| [monitoring.ts](src/content/topics/monitoring.ts) | Sections for EMF, Contributor Insights, Synthetics, EventBridge Pipes; ADOT note in the X-Ray section | 24 → 33 |
| [messaging.ts](src/content/topics/messaging.ts) | Shared vs Enhanced Fan-Out table; section "Managed Service for Apache Flink"; Firehose rename; SQS 1 MiB | 23 → 27 |
| [s3-security.ts](src/content/topics/s3-security.ts) | Section "Object Lock & Glacier Vault Lock" (Compliance vs Governance vs Legal Hold) | 20 → 23 |
| [cloudfront.ts](src/content/topics/cloudfront.ts) | Section "Field-Level Encryption & AWS WAF at the edge" | 22 → 24 |
| [cloudformation.ts](src/content/topics/cloudformation.ts) | `cfn-hup` and a table of all 4 helper scripts | 22 → 24 |
| [other-services.ts](src/content/topics/other-services.ts) | Sections for AWS WAF, Amazon Q Developer, AWS CloudShell | 20 → 29 |
| [cicd.ts](src/content/topics/cicd.ts) | CodeStar marked discontinued; CodeCommit history (closed 2024, GA again Nov 2025); CodeConnections | 24 → 25 |
| [api-gateway.ts](src/content/topics/api-gateway.ts) | 29 s reworded as a default max, with the June 2024 quota-increase change | 22 → 23 |
| [ec2-storage.ts](src/content/topics/ec2-storage.ts) | New gp3 limits; one question rewritten because gp3 can now reach 50,000 IOPS | 23 (1 rewritten) |
| `exam-tips.ts`, `vpc.ts` | Firehose rename only | unchanged |

**Questions changed because a new fact made the old answer wrong:**
- `ec2-storage.ts`: the "50,000 IOPS" question is now "100,000 IOPS", and the answer is io2 Block Express.
- `messaging.ts`: the "1 MB message is too large for SQS" question now uses 5 MB.
- `cicd.ts`: the question whose answer was CodeStar now asks what to use instead.

Where a limit changed, the content gives the **new** value and keeps a note of the old one, because exam question pools can lag behind AWS.

### Docs updated

- [CLAUDE.md](CLAUDE.md): topic and question counts, a warning not to re-run `write-topics.mjs`, and a new "Content accuracy conventions" section.
- [DVA-SERVICE-SCOPE.md](DVA-SERVICE-SCOPE.md): CodeCommit status corrected, and the "under-covered" list replaced with where each service is now covered.
- [README.md](README.md): topic and question counts.

---

## 4. Sources for changed facts

| Fact | Source |
|---|---|
| In-scope service list | https://docs.aws.amazon.com/aws-certification/latest/developer-associate-02/dva-02-in-scope-services.html |
| SQS 1 MiB (Aug 4, 2025) | https://aws.amazon.com/about-aws/whats-new/2025/08/amazon-sqs-max-payload-size-1mib/ |
| SNS still 256 KiB | https://docs.aws.amazon.com/general/latest/gr/sns.html |
| gp3 80,000 IOPS / 2,000 MiB/s / 64 TiB (Sep 26, 2025) | https://aws.amazon.com/about-aws/whats-new/2025/09/amazon-ebs-size-provisioned-performance-gp3-volumes/ |
| API Gateway timeout > 29 s (June 2024) | "Amazon API Gateway integration timeout limit increase beyond 29 seconds" announcement; API Gateway REST and HTTP API quota pages |
| CodeCommit back to GA (Nov 24, 2025) | AWS DevOps Blog, "AWS CodeCommit returns to General Availability" |
| Stream on-failure destinations: SNS, SQS, S3, Kafka | https://docs.aws.amazon.com/lambda/latest/dg/kinesis-on-failure-destination.html |
| Code signing Warn vs Enforce (integrity failures always block) | https://docs.aws.amazon.com/lambda/latest/dg/configuration-codesigning.html |

**Not verified against an official page:** the CodeStar shutdown date (July 31, 2024). The CodeStar docs now return 404, which is consistent with a shutdown, but the exact date comes from memory.

---

## 5. Known caveats and follow-ups

- **The JSON generation pipeline is now out of date.** None of these edits are in `scripts/content.json` / `content-v2.json`. Re-running `scripts/write-topics.mjs` would delete them. The `.ts` files are the source of truth now (also noted in CLAUDE.md).
- **Not yet re-checked:** Lambda's async payload limit (256 KB), Kinesis record size, and the AWS X-Ray SDK/daemon support status. These may also have changed since the content was generated.
- **Suggested next audit:** re-fetch the in-scope list and re-run the keyword checks whenever AWS publishes a new exam guide version.

---

## 6. Round 2 — Nov 2026: cross-check against a learner's notes

- **Date:** 2026-11-18
- **Result:** 29 topics, 665 → **692** quiz questions. `npm run build` passes; the structural check (sequential section `no`, unique ids, `answerIndex` in range) found 0 problems.
- **Method:** compared every topic with [owehbeh's notes on this course](https://github.com/owehbeh/Ultimate-AWS-Certified-Developer-Associate-DVA-C02-Notes) (31 chapters, same order as the course). These are **one learner's notes, not the official syllabus** (Udemy returned 403), so treat them as a hint about what the lectures cover.

### CloudFront (the trigger for this round)

`cloudfront.ts` was reordered to follow the course chapter and grew from 11 to 14 sections (+7 questions):

| Added / expanded | Detail |
|---|---|
| Caching: Cache Key, Cache Policy, Origin Request Policy | allow-list / all-except options, managed `CachingOptimized` / `CachingDisabled`, "cache-key values are forwarded to the origin automatically" |
| TTL | how `max-age`, `s-maxage`, Min/Max TTL interact; Min TTL > 0 overrides `no-store` |
| Cache Behaviors (own section) | most specific pattern wins, Default `/*` last, `/login` signed-cookie use case |
| Pricing & Price Classes, Real-Time Logs, VPC Origin | new |

### Gaps filled in other topics

| File | Added |
|---|---|
| `dynamodb.ts` | BatchGetItem / BatchWriteItem limits; **corrected** "FilterExpression filters client-side" → it runs server-side after the read (same RCU) |
| `api-gateway.ts` | WebSocket API (route keys, `@connections`) |
| `cicd.ts` | ECS / Lambda CodeDeploy configs, manual approval permission, clock-skew error |
| `containers.ts` | ECS placement strategies / constraints, rolling-update percentages |
| `elb-asg.ts` | ASG Instance Refresh |
| `messaging.ts` | SQS batch APIs, `PurgeQueue`, Kinesis `PutRecords` / KPL / `ParallelizationFactor` / split-merge |
| `other-serverless.ts` | Step Functions Retry / Catch `ResultPath`, heartbeat |
| `security-encryption.ts` | ECC sign/verify only, `aws:SecureTransport`, KMS + S3 permissions, log-group encryption |
| `elastic-beanstalk.ts` | `cron.yaml`, LB type cannot change, X-Ray option, RDS decoupling |
| `route53.ts` | Weighted rules, geoproximity bias range |
| `lambda.ts` | ALB trigger, execution context, VPC role, `TooManyRequestsException` |

### Where our content was right and the notes were wrong or stale

Our values were kept: Lambda throttle error name, SQS 1 MiB, gp3 80,000 IOPS, `npm install -g aws-cdk`, AssumeRole up to 12 h, RDS Proxy "up to 66%", deregistration delay 0–3600 s, Spot (no bidding), CodeStar discontinued.

### Course order: Monitoring before Messaging

`monitoring` is now topic 16 and `messaging` topic 17 (they were the other way round). Every learner repo that names Stephane's course puts Monitoring first: owehbeh (chapters 19 → 20), artshishkin (uses the course's own section numbers: Section 17 Monitoring, Section 19 Lambda), peorth80 and Asienwald. `saranshbansal/learn-aws` was ignored because it does not follow Stephane's order. Updated in `src/content/index.ts`, `scripts/topic-meta.mjs` and the `no` field of both topic files.

### Exam-weighted gaps filled afterwards

| File | Added |
|---|---|
| `rds-aurora.ts` | automated backups (1–35 days, PITR) vs manual snapshots, `rds.force_ssl`, TDE |
| `dynamodb.ts` | write sharding (random vs calculated suffix), `DeleteTable` vs Scan + Delete, Streams → Kinesis, TTL must be Number |
| `api-gateway.ts` | 400 / 403 / 429 / 502 / 503 / 504 meanings |
| `advanced-identity.ts` | consolidated IAM best-practice list |

Checked against AWS docs: RDS automated backups, `rds.force_ssl` (default 1 from PostgreSQL 15), DynamoDB write sharding, IAM best practices. **Not** checked against docs: the API Gateway error-code meanings and the DynamoDB `DeleteTable` and Streams → Kinesis points.

### Minor items filled (final pass)

| File | Added |
|---|---|
| `iam.ts` | account password policy (defaults, custom options, does not cover root or access keys) |
| `ec2.ts` | On-Demand Capacity Reservations (no commitment, no discount) |
| `ec2-storage.ts` | EFS encryption (KMS, create-time only), NFS port 2049 + security groups, Regional vs One Zone |
| `other-services.ts` | Athena Federated Query |

All four were checked against docs.aws.amazon.com first.

**Correction:** the earlier gap list said `iam` was missing **CloudShell**. That was wrong — `other-services.ts` already has a full CloudShell section (plus 3 questions). It was only absent from `iam.ts`, where it does not belong.

**Decided not to add:** SES receiving email and Fault Injection Simulator (outside DVA focus).

### Still open (found, not yet added)

- `iam`: Policy Simulator. `ec2`: RI payment options, common ports.
- `rds-aurora`: RDS Proxy pool reservation. `s3` / `s3-security`: pre-signed URL default (3600 s), Intelligent-Tiering tiers.
- `cloudformation`: stack notifications. `cognito`: ALB `OnUnauthenticatedRequest`, JWT structure.
- `other-services`: Athena Federated Query, SES receiving, FIS, MSK vs Kinesis.
- The second comparison pass for `cli-sdk` → `messaging` used **keyword searches only**, so some "missing" items may already be covered.

### Needs verification before relying on it

- CLB cross-zone load balancing default, and the maximum CloudWatch dimensions per metric (30 vs 10).
- `CachingOptimized` exact TTLs (default 1 day, min 1 s) were not confirmed.
- The exact free-invalidation path count was left out on purpose.

### Docs

`AGENTS.md` was a copy of `CLAUDE.md` that differed only in the title, so it was **removed**; `CLAUDE.md` is the single agent-guidance file. `README.md` and `CLAUDE.md` counts were updated.

---

## 7. Round 3 — CloudFormation reorder and gaps (Dec 2026)

A manual review found CloudFormation's order and coverage did not match the course. The first two audit rounds had only keyword-searched this topic and never compared its internal order.

- **Template used for the order:** chapter 18 of [owehbeh's notes](https://github.com/owehbeh/Ultimate-AWS-Certified-Developer-Associate-DVA-C02-Notes) — one learner's notes, not the official syllabus (Udemy's lecture list is not retrievable).
- **Result:** `cloudformation.ts` 11 → **16** sections, 24 → **29** questions; whole site 697 questions. Build and structure check pass.

**New order:** Overview → Template → Parameters/Mappings → Intrinsic functions → Pseudo parameters → Conditions → **Rollbacks** → **Stack Notifications** → **Change Sets** → Nested/Cross stacks → StackSets → **Drift** → **Stack Policies & Termination Protection** → **Capabilities** → DeletionPolicy → cfn-init/signal.

| Added | Detail |
|---|---|
| IaC benefits | cost, productivity, separation of concerns, manual vs automated deployment |
| Rollbacks | preserve resources, `UPDATE_ROLLBACK_FAILED` + `continue-update-rollback`, rollback triggers |
| Stack Notifications | SNS topic, filtering with Lambda |
| Stack Policies | default deny once set, one per stack, vs termination protection vs DeletionPolicy |
| Capabilities | `CAPABILITY_IAM`, `CAPABILITY_NAMED_IAM`, `CAPABILITY_AUTO_EXPAND` |

Checked against docs.aws.amazon.com: capabilities, termination protection, stack failure options, `continue-update-rollback`, stack policy behaviour. **Not checked:** the `--resources-to-skip` flag name and the `CAPABILITY_AUTO_EXPAND` description.

**Lesson:** keyword hits do not prove a topic follows the course. The other topics' internal order has not been compared in the same way — only CloudFront and CloudFormation have.

---

## 8. Round 4 — validation against four independent note sets (Dec 2026)

Prompted by a manual review that found gaps and ordering problems. This round **read both sides in full** instead of keyword-searching.

**Sources (4 independent learners):** [owehbeh](https://github.com/owehbeh/Ultimate-AWS-Certified-Developer-Associate-DVA-C02-Notes) (DVA-C02), [Asienwald](https://github.com/Asienwald/AWS-Developer-Associate-Notes/tree/main/AWS%20Developer%20Associate) (DVA-C01 order), [peorth80](https://github.com/peorth80/aws-developer-associate-notes-DVA-C02) (2025), and [artshishkin](https://github.com/artshishkin/aws-certified-developer-associate) (course section numbers). `arnaudj` shares peorth80's lineage and was not counted. None is the official syllabus; Udemy's lecture list is not retrievable.

**Rule used:** a gap was added only if ≥2 note sets cover it **and** our file lacks it. Where the notes were older than AWS docs, the docs won.

**Result:** 711 questions, 29 topics, 25 files changed. Build and structure check pass.

### Added (checked against docs.aws.amazon.com first)

| Topic | Added |
|---|---|
| `cloudformation` | Round 3 (see §7) |
| `cli-sdk` | `--dry-run` (`DryRunOperation` vs `UnauthorizedOperation`), `decode-authorization-message`; sections reordered CLI → SDK → backoff → credentials chain → SigV4 |
| `ec2` | common ports, billing (per-second, 1-min minimum), burstable T-family and Unlimited mode |
| `elb-asg` | ALB dynamic port mapping, 502/503/504, custom-metric scaling flow |
| `rds-aurora` | PITR transaction logs every 5 min; read replica can be Multi-AZ |
| `route53` | health-check intervals (30 s / 10 s fast, extra cost), Traffic Flow |
| `s3` | strong read-after-write consistency (notes were outdated) |
| `s3-security` | `presign` default 3600 s, `--expires-in`, max 7 days |
| `advanced-s3` | SSE-KMS request quota, S3 Select closed to new customers, versioning for one event per write |
| `cloudfront` | S3 website endpoint is HTTP-only as an origin |
| `containers` | network modes, service vs standalone task, `ECS_ENABLE_TASK_IAM_ROLE`, Fargate ephemeral storage (20–200 GiB) |
| `elastic-beanstalk` | environment architectures, HTTPS (`securelistener-*.config`, ACM, 200 health check), packaging, custom platform vs image |
| `cicd` | CodePipeline triggers and action types, CodeDeploy components / ASG / custom config, CodeBuild in a VPC (NAT), logs |
| `monitoring` | Logs KMS (`associate-kms-key`), Unified Agent, X-Ray read/write APIs, env vars, ECS/Beanstalk integration, annotations (50/trace), CloudTrail Athena |
| `messaging` | SQS/SNS/Kinesis security, SQS + ASG, SNS publishers, **Lambda + SQS scaling numbers** (visibility ≥ 6× timeout, +300/min up to 1,250) |
| `lambda` | async retries (1 min, 2 min; 6 h), `MaximumRetryAttempts`/`MaximumEventAgeInSeconds`, stream batching window, key metrics, CloudFormation `ZipFile` vs S3 |
| `dynamodb` | security (`LeadingKeys`, KMS), backup and PITR (35 days), session-state comparison, CLI pagination |
| `api-gateway` | resource policy, Lambda authorizer TOKEN vs REQUEST (cache TTL), custom domain, stage variables in `context`, canary |
| `sam` | `sam package/deploy` = `aws cloudformation package/deploy`, `CAPABILITY_IAM`, `sam publish` |
| `cognito` | Identity Pool role trust policy (`cognito-identity.amazonaws.com`, `aud`), Lambda triggers synchronous (5 s), adaptive authentication, ALB `OnUnauthenticatedRequest` |
| `other-serverless` | AppSync MQTT over WebSocket and custom domain (ACM certificate in `us-east-1`) |
| `other-services` | SES receiving (receipt rules), ACM TLS termination at the ALB |

### Corrections to earlier claims

- **AppSync custom domain:** the notes say "put CloudFront in front". AWS now creates the CloudFront distribution itself; what must be in `us-east-1` is the ACM certificate.
- **S3 consistency:** all three note sets describe the old eventual-consistency model; S3 has been strongly consistent since Dec 2020.
- **Earlier round:** the "SQS adds 60 instances/min up to 1,000" figure from one agent report was **not** used; the docs say 300/min up to 1,250.

### Deliberately not added

LAMP stack, Cognito Sync detail (deprecated), SWF (out of scope), CodeStar and CodeCommit statements in the notes (older than our current, doc-verified text), VPN/Direct Connect "cannot reach VPC endpoints" (conflicts with our file; **needs a docs check before any change**).

### Verified after the round (docs.aws.amazon.com)

- **VPC endpoints:** interface endpoints **are** reachable from on-premises over Direct Connect and Site-to-Site VPN (S3, DynamoDB and the multi-VPC whitepaper docs say so); gateway endpoints are not. Our `vpc.ts` was right and the notes' "VPN/DX cannot access VPC endpoints" is wrong. **No change made.**
- **Lambda authorizer cache TTL:** default 300 s, maximum 3600 s, 0 disables caching. Matches `api-gateway.ts`.
- **`dynamodb:LeadingKeys`:** confirmed. The docs require the `ForAllValues` modifier and the key name is plural; **added to `dynamodb.ts`**.
- **CodeDeploy:** the "deploy to the previously failed instances first" behaviour is confirmed (CodeDeploy starts with the group's unhealthy instances).
- **X-Ray on ECS:** the docs show the daemon as a container in the task definition (UDP 2000, `AWS_XRAY_DAEMON_ADDRESS`), consistent with our text.

### Quiz answer positions rebalanced

Before: `answerIndex` 0/1/2/3 = 108 / **460** / 123 / 20 (65% of old questions had the correct answer in position 2).
After: 173 / 183 / 177 / 178. The option order was permuted deterministically per question (hash of file + stem).
Checked for all 711 questions: stem and explanation unchanged, option set unchanged, the correct option text is still the one marked correct, no other topic content changed. Three questions in `exam-tips.ts` mention "ทุกข้อ" / "A" in their wording, but none refers to option positions, so none was broken by the shuffle.

### Still open / unverified

- **Order not compared inside:** only CloudFront, CloudFormation and `cli-sdk` were reordered. Other topics matched the majority or deviated slightly (CI/CD puts CodePipeline after CodeDeploy; the notes put it first). Left as is.
- **EC2 unlimited defaults:** confirmed (T3, T3a, T4g launch as `unlimited`; T2 does not). Not checked: the exact CodeDeploy custom-config wording.
- Everything here still rests on one-learner notes plus AWS docs, not on Udemy's real lecture list.

---

## Round 5 — Re-order to the lecture-by-lecture outline (Dec 2026)

Every topic file was re-ordered to follow a full lecture outline of the course, and missing lectures were added. Result (before pruning, see below): 779 quiz questions; `npm run build` passes; structural check (topic/section numbering, unique ids, `answerIndex` in range) found 0 problems.

**Order change:** *Integration & Messaging* (16) now comes before *Monitoring* (17), as in the course.

**Added or split** (per topic): IAM (CloudShell, access keys/CLI setup, MFA split out); EC2 (Budgets, SSH troubleshooting, Instance Connect, Instance Roles); EBS/EFS (snapshot archive, Recycle Bin, Image Builder, EFS mount targets); ELB/ASG (sticky sessions, cross-zone, SSL split out; termination policy); RDS (Multi-AZ DB cluster, Blue/Green); Containers (ECS rolling updates, solutions architectures, ECR lifecycle/replication); Beanstalk (version lifecycle, Beanstalk & CloudFormation, cloning/migrations, `sqsd`/`cron.yaml`); CloudFormation (create/update/delete, YAML crash course, Service Role, custom resources); Messaging (SQS access policy); Monitoring (Live Tail, agents, metric filters, EventBridge multi-account, X-Ray instrumentation/sampling/APIs/Beanstalk/ECS, CloudTrail–EventBridge, CloudTrail vs CloudWatch vs X-Ray); Lambda (ALB, event/context, monitoring, EFS, dependencies, CloudFormation, CodeDeploy, Function URL, best practices); DynamoDB (API names, CLI pagination, S3 export/import); API Gateway (OpenAPI, monitoring/logging/tracing, architecture); SAM (multiple environments); Cognito (ALB authentication expanded); Step Functions (Activity Tasks); Security (Encryption SDK CLI, KMS & Lambda, S3 Bucket Key, CFN dynamic references, Logs encryption, CodeBuild security, Nitro Enclaves).

**Facts changed (verified against docs.aws.amazon.com):**

| Where | Said | Now |
|---|---|---|
| `lambda.ts` | Max timeout 900 s (15 min) | 1,800 s (30 min); old value noted, quiz fixed |
| `security-encryption.ts` | Old KMS request quotas | 10,000 req/s default shared (20,000 / 100,000 in some regions), adjustable |
| `s3-security.ts` | Object Lambda current | Existing customers only since 7 Nov 2025 |
| `monitoring.ts` | X-Ray SDK/daemon current | Maintenance mode since 25 Feb 2026; OpenTelemetry recommended |

**Course vs. outline:** Termination Protection is merged into the Stack Policy section and Mappings into Parameters in `cloudformation.ts`. Global Tables (not in the outline) stays in `dynamodb.ts`. WAF, Amazon Q Developer and CloudShell stay at the end of `other-services.ts` because they are on the official in-scope list.

**Written from memory, not confirmed against docs (re-check before relying on them):**
- IAM/EC2/ELB: ALB/NLB/GWLB/CLB cross-zone defaults and charges; "2 access keys per user"; Instance Refresh defaults (90% min healthy); sticky-session cookie range (1 s–7 days); AWS CLI v2 install details; Instance Connect details beyond the 60-second key.
- DynamoDB/API Gateway/CI-CD/CDK: Streams IAM permission names; DynamoDB encryption key types; `--page-size` default 1000; CodeDeploy `register-on-premises-instance`; API Gateway execution-log group name; `cdk watch` hotswap note.
- Monitoring/Lambda: X-Ray on ECS (sidecar, UDP 2000); legacy Logs agent; `CloudWatchAgentServerPolicy` / `CloudWatchAgentAdminPolicy` names.
- Beanstalk/ECS/CFN: Beanstalk stack/logical names (`awseb-e-…-stack`, `AWSEBAutoScalingGroup`); cloning keeps the same load balancer type (inference); `ECS_ENABLE_TASK_IAM_ROLE`.
- Other: ACM EventBridge expiry-warning event.

### Round 5b — Pruning of out-of-outline content, then partial restore (Dec 2026)

Sections not in the lecture outline were removed, then checked against two independent learner-note sets (owehbeh, peorth80) and the official exam guide PDF (v1.3, read in full, 16 pages) plus the live in-scope list. The exam guide was the deciding source for what to bring back. **Result: 29 topics, 733 quiz questions; build and structural check pass.**

**Removed from `cloudformation.ts`** (on the user's instruction): Stacks & Nested Stacks, Change Sets, Drift Detection, Stack Notifications, cfn helper scripts (cfn-init/signal/hup, CreationPolicy, WaitCondition) and the 9 quiz questions about them.

**Removed, not in the outline and not in the exam guide or in-scope list** (0 hits in both): App Runner, Contributor Insights, EventBridge Pipes, Image Builder (as its own item), Lambda Code Signing, S3 Object Lock / Glacier Vault Lock, DynamoDB Global Tables, EC2 Placement Groups, Elastic IP & ENI, SAM Accelerate & SAR, RDS Multi-AZ DB Cluster & Blue/Green, CodeGuru & CodeStar (discontinued), Cognito Sync (deprecated), IAM Permission Boundaries (duplicate of Advanced Identity), Advanced Identity "IAM Security Best Practices" (duplicate of IAM), EC2 IMDS and AMI summaries (duplicates of CLI/SDK and EC2 Data Management), and Beanstalk "extras" (its only content was the `aws:elasticbeanstalk:xray` / `XRayEnabled: true` option, which already exists in `monitoring.ts`, so nothing was lost).

**Kept on purpose (user decisions):** EBS/AMI **Recycle Bin** (in `ec2-storage.ts`) and **Global Accelerator** (2 sections in `cloudfront.ts`, restored with its 4 quiz questions). Neither is in the outline, exam guide or in-scope list.

**Restored because the exam guide or in-scope list names them:**

| Item | Source that names it |
|---|---|
| AWS WAF | in-scope list + exam guide technology list |
| Amazon Q Developer | in-scope list |
| AWS CloudShell (in Other Services, alongside the IAM section) | in-scope list + exam guide |
| **AWS Copilot** (restored without App Runner) | exam guide, Containers list, and twice in Domain 3 deployment task statements |
| Common HTTP error codes (API Gateway 4XX/5XX) | exam guide Domain 4 |

**Corrections to earlier statements in this audit:** Copilot was described as outside DVA scope. The exam guide lists it, so that was wrong, and `DVA-SERVICE-SCOPE.md` was missing it. Code Signing and Object Lock were assumed to be in the exam guide; a full-text search found neither. The in-scope list and exam guide are both marked non-exhaustive, so absence is not proof the exam never asks.

**Facts from the learner-note comparison** (course coverage, not AWS truth): CodeStar, CodeGuru, Copilot, SAR and Cognito Sync *are* in the course notes, and the course was not checked for the rest. Those items were still removed or kept per the rules above.

---

## Round 6 — Re-applying items after the merge with Round 5 (Dec 2026)

Local `main` had an unpushed commit (`8ccb90c`, kept on branch `backup/local-main-8ccb90c`) that conflicted with Rounds 5/5b on `origin/main`. Round 5 is the newer, outline-based structure, so the work was rebased onto it on branch `content/dva-merge-main`: the merge was aborted, and only items the outline version lacked were re-applied (additions only — no origin content removed or reordered).

| Topic | Re-applied | Checked against |
|---|---|---|
| `api-gateway` | integration `type` values `AWS_PROXY`, `AWS`, `HTTP_PROXY`, `HTTP`, `MOCK` (+1 question) | API Gateway "Choose an integration type" |
| `other-serverless` | AppSync authorization type values and field directives | AppSync "Configuring authorization" |
| `messaging` | `CreateQueue` `MessageRetentionPeriod` (60 s – 14 days, default 4 days), `FifoQueue`; `DeleteQueue` 60 s rule (+1 question) | SQS API reference |
| `sam` | `SQSPollerPolicy` | SAM policy template list |
| `elastic-beanstalk` | X-Ray daemon via `XRayEnabled` or `.ebextensions/xray-daemon.config` | Beanstalk "Configuring X-Ray debugging" |
| `lambda` | account concurrency is shared per Region, so one function can throttle others; reserve up to unreserved − 100 (+1 question) | Lambda "Understanding scaling", "Configuring reserved concurrency" |

Not re-applied because Round 5 already covers them: X-Ray write/read APIs (`monitoring` → `xray-instrumentation`), Lambda X-Ray tracing and env vars (`lambda-monitoring-xray`). Not re-applied because Round 5 deliberately removed or reordered them: the Monitoring-before-Messaging order, CloudFormation Change Sets / Drift / Nested Stacks / Stack Notifications.

`CLAUDE.md` was updated so the ordering rule points at the lecture outline; learner notes are now described as a gap check only.

Result: 29 topics, 740 questions; `npm run build` passes; structural check 0 problems. Note: `cli-sdk.ts`, `route53.ts` and `s3.ts` contain trailing commas, so they are valid TypeScript but not strict JSON — scripts that `JSON.parse` the topic objects must use a JS evaluator instead (already the case on `origin/main`).

---

## Round 7 — Exam-style question sets (Dec 2026)

**Problem:** the existing 740 questions were much easier than the real exam. Measured: the correct answer was the longest option in 67% of questions (up to 95% in some topics, so "pick the longest" scored well), only 18% of stems were scenario-length, and distractors were often obviously wrong.

**Change:** every topic except `exam-tips` now has a second set, `examQuestions` (693 questions), next to the unchanged basic set. The quiz shows a **พื้นฐาน / แนวข้อสอบจริง** switch (answers kept per set; the choice is remembered in `localStorage`).

| Measure (exam-style set) | Basic set | Exam-style set |
|---|---|---|
| Correct answer is the strictly longest option | 67% | 17% |
| Correct length ÷ average distractor length | ~2.1× (Lambda) | 0.97× |
| Stems ≥ 140 characters (scenario) | 18% | 98% |
| Answer positions A/B/C/D | skewed | 173 / 176 / 174 / 170 |

**How it was written:** Lambda was a hand-written pilot (40 questions, facts checked against Lambda docs). The other 26 topics were drafted by parallel agents from each topic's lesson text and had to pass `.exam-work/lint.mjs` (stem length, explanation length, option-length balance, duplicates, count). The agents did **not** browse AWS docs; they used only facts stated in the lesson.

**Spot-checked against docs.aws.amazon.com afterwards:** all 5 DynamoDB RCU/WCU calculations (arithmetic re-derived), S3 per-prefix request rates, VPC reserved IPs per subnet (5), SQS delay queue range, S3 object-tag limit (10), NAT Gateway bandwidth (5 → 100 Gbps), API Gateway integration timeout > 29 s (Regional/private REST, June 2024), Elastic Beanstalk pricing (no extra charge).

**Corrections found by the spot-check:**
- **S3 GET/HEAD rate changed:** AWS raised it to **11,000 requests/s per partitioned prefix** (from 5,500) in Nov 2026. Updated in `advanced-s3.ts` (lesson, basic question and exam set), with the old value kept as "เดิม 5,500" because exam pools lag.
- **Removed one Elastic Beanstalk exam question** (single-container Docker / `Dockerrun.aws.json` v1 vs `docker-compose.yml`): the current Docker platform on AL2023 supports Docker Compose directly, so the "correct" answer was out of date.

**Not verified:** most of the remaining 690 exam questions were checked only by the linter and by the lesson text they were drawn from. A fact that is wrong in a lesson is wrong in its exam set too. Multiple-response ("Choose TWO") questions are not supported yet.

---

## Round 8 — Fixing wrong choices, mobile overflow, three difficulty levels (Dec 2026)

**Wrong choices.** A full read of all 693 exam questions found 29 defects: choices copied from neighbouring questions (s3 #8/#10/#11, advanced-s3 #13, security-encryption #21/#23–26, cognito #12/#19, rds-aurora #12/#20/#22), questions with two defensible answers, and outdated facts. Facts corrected on docs.aws.amazon.com: Kinesis record max 10 MiB (was 1 MB), KMS on-demand rotation for imported key material, SNS FIFO topic → SQS standard queue allowed (Sep 2023), NLB dynamic port mapping. `lint.mjs` now also rejects two stems with the same correct answer and a correct option absent from the explanation.

**Mobile zoom-out.** 34 of 59 pages were wider than a 375px screen (long unbroken tokens such as `CodeDeployDefault.LambdaCanary10Percent5Minutes`), so mobile browsers zoomed out. Fixed in `globals.css` (overflow-wrap + clip) and the search input is 16px (iOS zooms on smaller). Re-tested at 375px: 0 of 88 page/level combinations overflow.

**Three levels.** The quiz now has พื้นฐาน (original 740), ระดับกลาง (`midQuestions`, 693: the previous exam-style set, revised) and แนวข้อสอบจริง (`examQuestions`, 693: rewritten with 3–5 sentence scenarios, plausible one-condition distractors, no answer-leaking stems).

**Review of the hardest set.** Three reviewers read all 693 questions and checked claims on docs; fixes included: Elastic Beanstalk Custom Platform is retired; S3 Inventory has no user metadata (S3 Metadata tables do); `Fn::Map` does not exist; CloudFront has an optional Anycast static IP; Route 53 geoproximity records no longer require Traffic Flow; Lambda max timeout is 30 minutes; Function URLs need both InvokeFunctionUrl and InvokeFunction (Oct 2025); S3 server access logs can go to CloudWatch Logs (a reviewer claimed otherwise; docs checked and the question kept).

**Mid set.** Re-reviewed per topic (235 of 693 questions edited). **Not verified:** several claims were only reviewed from lesson text or memory (see agent notes: Lambda@Edge cache behaviour, CloudFront OAC/KMS, Cognito threat-protection naming, SNS 1 MiB size, EB AL2 retirement date). Multiple-response ("Choose TWO") questions are still not supported. Mobile test used headless Chrome, not a real iPhone.

---

## Round 9 — Gap check against the course slides (Dec 2026)

**Method.** The course slides (908 pages, `AWS Certified Developer Slides v46.pdf`, personal use only, not committed) were split into 30 chapters and compared with each topic file by four read-only agents. The first reports were produced by keyword search and contained false "missing" items (e.g. `aws:SecureTransport`, `States.Permissions`, `ECS_ENABLE_TASK_IAM_ROLE` were already in the site), so every item was re-checked against the topic file before anything was added. Nothing was copied from the slides; additions were written from AWS docs.

**Added (about 85 items across 29 topics, each fact checked on docs.aws.amazon.com).** Highlights: `sam sync`/SAM Accelerate; CloudFormation parameter types, constraints and StackSets delegated administrator; S3 minimum billable size and Intelligent-Tiering tiers; DynamoDB table classes, Global Tables, DynamoDB Local; Lambda execution-role managed policies and RIE; Route 53 extra record types and health-check details; SNS quotas and Kinesis on-demand scaling; a new first section in `iam.ts` covering Region/AZ/Edge Location and global vs regional services (the course's Getting Started chapter).

**Stale facts corrected (docs win over the slides):**
- S3 maximum object size is **50 TB** (was 5 TB; What's New 2 Dec 2025). Updated in `s3.ts` and in the three quiz questions that cited 5 TB.
- Aurora cluster volume max is **256 TiB** on newer engine versions (Aurora MySQL 3.10+, PostgreSQL 17.5+/16.9+/15.13+), 128 TiB on older ones.
- SNS standard topic: 12,500,000 subscriptions, 100,000 topics; message size 256 KiB default, up to 1 MiB.

**Slide facts that are older than the site (site kept):** Lambda max timeout (slides 15 min, now 30), S3 GET per prefix (5,500, now 11,000), MFA devices per user (1, now 8), KMS shared quota numbers, STS session lifetime, Kinesis record size (1 MB, now 10 MiB), EC2 Instance Connect OS list.

**Left out on purpose:** AWS history/market share, pricing diagrams, customer examples, hardware MFA brand names, certification-path slides, and items that could not be verified on docs (listed in the agent reports: EC2 per-OS billing granularity, EFS Elastic throughput figures, EFS One Zone-IA details, EC2 discount percentages).

**Not verified / caveats:** the "choose a Region" criteria (compliance, latency, service availability, pricing) come from the course and common AWS guidance, not a specific docs page. The slides cover only what is shown on slides, not what the instructor says in the videos. No new quiz questions were written for the added content yet.

---

## Round 10 — Update to DVA-C03 and simplify pass (Dec 2026)

**Trigger.** Course slides v47 (869 pages) target the new exam **DVA-C03** (registration opened 27 Oct 2026; DVA-C02 last day 30 Nov 2026). The user chose to retarget the site to DVA-C03.

**Exam guide facts (read from the official PDF).** Domains: Development 30%, Security 26%, Testing and Deployment 22%, Troubleshooting and Optimization 22%. 50 scored + 15 unscored questions, multiple choice and multiple response, passing score 720. New Task 2.3 (AI security). New in scope: Bedrock, Bedrock AgentCore, Amazon Quick, Kiro, Amazon Data Firehose, AWS PrivateLink.

**Added.** Two new chapters (`generative-ai`, `ai-assisted-dev`) with 15 basic, 15 mid (Thai) and 15 exam (English) questions each; v47 additions in existing chapters (Firehose, PrivateLink, ECR tagging/lifecycle, Dockerfiles, EKS manifests, mock APIs/test events, AppConfig/SSM/Secrets for environment config, PII masking in logs, SSH keys/certificates, Amplify branches). `exam-tips` updated to the C03 format and weights; "DVA-C02" renamed to "DVA-C03" across lesson text.

**Simplify pass.** Text blocks over 260 characters fell from 202 (6.2%) to about 30 (0.7%); over 220 from 415 to 78. Long paragraphs were split into a lead sentence plus short bullets; no numbers or `code` tokens were removed (checked per file by agents; not re-diffed by hand).

**Not verified / caveats.** Left out because they could not be verified on docs: guardrail ARN IAM format, AgentCore PrivateLink service name, guardrail trace field names, Amazon Q `/review` and Q CLI. Per-file agent additions in existing chapters were checked for structure and build only, not line by line. Basic and mid sets of the new chapters often have the correct option as the longest. No new questions yet for the v47 additions in old chapters. **The quiz UI supports a single correct answer only**, but DVA-C03 has multiple-response questions.
