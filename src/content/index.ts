import type { Topic, Category } from "./types";
import type { AccentName } from "@/lib/accent";

import iam from "./topics/iam";
import ec2 from "./topics/ec2";
import ec2Storage from "./topics/ec2-storage";
import elbAsg from "./topics/elb-asg";
import rdsAurora from "./topics/rds-aurora";
import route53 from "./topics/route53";
import vpc from "./topics/vpc";
import s3 from "./topics/s3";
import cliSdk from "./topics/cli-sdk";
import advancedS3 from "./topics/advanced-s3";
import s3Security from "./topics/s3-security";
import cloudfront from "./topics/cloudfront";
import containers from "./topics/containers";
import elasticBeanstalk from "./topics/elastic-beanstalk";
import cloudformation from "./topics/cloudformation";
import messaging from "./topics/messaging";
import monitoring from "./topics/monitoring";
import lambda from "./topics/lambda";
import dynamodb from "./topics/dynamodb";
import apiGateway from "./topics/api-gateway";
import cicd from "./topics/cicd";
import sam from "./topics/sam";
import cdk from "./topics/cdk";
import cognito from "./topics/cognito";
import otherServerless from "./topics/other-serverless";
import advancedIdentity from "./topics/advanced-identity";
import securityEncryption from "./topics/security-encryption";
import otherServices from "./topics/other-services";
import generativeAi from "./topics/generative-ai";
import aiAssistedDev from "./topics/ai-assisted-dev";
import examTips from "./topics/exam-tips";

/** Topics in Stephane Maarek course order (DVA-C03). */
export const topics: Topic[] = [
  iam,
  ec2,
  ec2Storage,
  elbAsg,
  rdsAurora,
  route53,
  vpc,
  s3,
  cliSdk,
  advancedS3,
  s3Security,
  cloudfront,
  containers,
  elasticBeanstalk,
  cloudformation,
  messaging,
  monitoring,
  lambda,
  dynamodb,
  apiGateway,
  cicd,
  sam,
  cdk,
  cognito,
  otherServerless,
  advancedIdentity,
  securityEncryption,
  otherServices,
  generativeAi,
  aiAssistedDev,
  examTips,
];

/** Category definitions for the "by category" view. */
export const CATEGORIES: Category[] = [
  { key: "foundations", label: "Foundations & Identity", icon: "ShieldCheck", accent: "rose" },
  { key: "compute", label: "Compute", icon: "Cpu", accent: "amber" },
  { key: "storage", label: "Storage", icon: "HardDrive", accent: "emerald" },
  { key: "networking", label: "Networking & Content Delivery", icon: "Globe", accent: "sky" },
  { key: "database", label: "Database", icon: "Database", accent: "violet" },
  { key: "integration", label: "Integration & Messaging", icon: "MessageSquare", accent: "cyan" },
  { key: "devtools", label: "Developer Tools & IaC", icon: "GitBranch", accent: "indigo" },
  { key: "monitoring", label: "Monitoring & Audit", icon: "Activity", accent: "teal" },
  { key: "security", label: "Security & Encryption", icon: "Lock", accent: "red" },
  { key: "other", label: "Other & Exam", icon: "Puzzle", accent: "stone" },
];

export function getTopic(slug: string): Topic | undefined {
  return topics.find((t) => t.slug === slug);
}

export function topicIndex(slug: string): number {
  return topics.findIndex((t) => t.slug === slug);
}

export function getCategory(key: string): Category | undefined {
  return CATEGORIES.find((c) => c.key === key);
}

export function categoryLabel(key: string): string {
  return getCategory(key)?.label ?? key;
}

export function topicAccent(topic: Topic): AccentName {
  return getCategory(topic.category)?.accent ?? "stone";
}

export function topicsByCategory(): { category: Category; items: Topic[] }[] {
  return CATEGORIES.map((category) => ({
    category,
    items: topics.filter((t) => t.category === category.key),
  })).filter((g) => g.items.length > 0);
}

export const totalQuestions = topics.reduce(
  (sum, t) =>
    sum + t.questions.length + (t.midQuestions?.length ?? 0) + (t.examQuestions?.length ?? 0),
  0,
);
