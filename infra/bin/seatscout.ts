import { App } from "aws-cdk-lib";
import { DataStack } from "../lib/data-stack.js";

const app = new App();
const env = {
  account: process.env.CDK_DEFAULT_ACCOUNT,
  region: process.env.CDK_DEFAULT_REGION ?? "us-east-2",
};

for (const stage of ["dev", "prod"] as const) {
  new DataStack(app, `SeatScout-${stage}-Data`, { stage, env });
}
