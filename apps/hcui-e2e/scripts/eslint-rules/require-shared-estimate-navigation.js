/**
 * Local guardrail for hcui-e2e specs:
 * If a test callback destructures `sharedTakeoffEstimate` or
 * `sharedDrawingTakeoffEstimate`, require baseline navigation calls.
 */

"use strict";

function isTestCall(node) {
  if (!node || node.type !== "CallExpression") return false;
  const callee = node.callee;
  if (callee.type === "Identifier") return callee.name === "test";
  if (
    callee.type === "MemberExpression" &&
    callee.object &&
    callee.object.type === "Identifier" &&
    callee.object.name === "test" &&
    callee.property &&
    callee.property.type === "Identifier"
  ) {
    return ["only", "skip", "fixme", "fail", "slow"].includes(
      callee.property.name
    );
  }
  return false;
}

function hasSharedFixtureParam(fnNode) {
  if (!fnNode || !fnNode.params || fnNode.params.length === 0) return false;
  const first = fnNode.params[0];
  if (!first || first.type !== "ObjectPattern") return false;
  return first.properties.some((prop) => {
    if (!prop || prop.type !== "Property") return false;
    if (prop.key.type !== "Identifier") return false;
    return (
      prop.key.name === "sharedTakeoffEstimate" ||
      prop.key.name === "sharedDrawingTakeoffEstimate"
    );
  });
}

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Require all-estimates reset/navigation flow when shared estimate fixtures are used",
    },
    schema: [],
    messages: {
      missingNav:
        "Tests using sharedTakeoffEstimate/sharedDrawingTakeoffEstimate must call allEstimatesPage.goto() and then either allEstimatesPage.waitForEstimateRow(...) or allEstimatesPage.goToEstimate(...).",
    },
  },

  create(context) {
    const source = context.getSourceCode();

    return {
      CallExpression(node) {
        if (!isTestCall(node)) return;

        const fnNode = node.arguments.find(
          (arg) =>
            arg &&
            (arg.type === "ArrowFunctionExpression" ||
              arg.type === "FunctionExpression")
        );
        if (!fnNode || !hasSharedFixtureParam(fnNode)) return;

        const bodyText = source.getText(fnNode.body);
        const hasGoto = bodyText.includes("allEstimatesPage.goto(");
        const hasRowWait = bodyText.includes("allEstimatesPage.waitForEstimateRow(");
        const hasGoToEstimate = bodyText.includes("allEstimatesPage.goToEstimate(");
        const missing = !hasGoto || (!hasRowWait && !hasGoToEstimate);
        if (missing) {
          context.report({ node: fnNode, messageId: "missingNav" });
        }
      },
    };
  },
};
