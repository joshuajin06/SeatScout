import { App } from "aws-cdk-lib";
import { Template } from "aws-cdk-lib/assertions";
import { describe, it } from "vitest";
import { DataStack } from "../lib/data-stack.js";

describe("DataStack", () => {
  it("creates an on-demand table with TTL and a device GSI", () => {
    const t = Template.fromStack(new DataStack(new App(), "T", { stage: "dev" }));
    t.hasResourceProperties("AWS::DynamoDB::Table", {
      BillingMode: "PAY_PER_REQUEST",
      TimeToLiveSpecification: { AttributeName: "ttl", Enabled: true },
      GlobalSecondaryIndexes: [{ IndexName: "gsi1" }],
    });
  });
  it("retains prod data", () => {
    const t = Template.fromStack(new DataStack(new App(), "P", { stage: "prod" }));
    t.hasResource("AWS::DynamoDB::Table", { DeletionPolicy: "Retain" });
  });
});
