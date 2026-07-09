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

/**
 * Walks `rootNode`, collecting the names of `allEstimatesPage.<method>()`
 * calls that are directly reachable — i.e. not hidden inside a nested
 * function/arrow boundary, a comment, or a string literal.
 *
 * @param {import('@typescript-eslint/types').TSESTree.Node} rootNode
 * @returns {Set<string>} method names found
 */
function collectAllEstimatesPageCalls(rootNode) {
  const found = new Set();

  function visit(node) {
    if (!node || typeof node !== "object") return;

    // Stop at nested function boundaries — a call inside an inner function
    // that may never be invoked should not satisfy the guard.
    if (
      node.type === "ArrowFunctionExpression" ||
      node.type === "FunctionExpression" ||
      node.type === "FunctionDeclaration"
    ) {
      return;
    }

    if (
      node.type === "CallExpression" &&
      node.callee &&
      node.callee.type === "MemberExpression" &&
      node.callee.object &&
      node.callee.object.type === "Identifier" &&
      node.callee.object.name === "allEstimatesPage" &&
      node.callee.property &&
      node.callee.property.type === "Identifier"
    ) {
      found.add(node.callee.property.name);
    }

    for (const key of Object.keys(node)) {
      if (key === "parent") continue; // avoid ESLint circular-reference traps
      const child = node[key];
      if (Array.isArray(child)) {
        for (const item of child) {
          if (item && typeof item === "object" && item.type) visit(item);
        }
      } else if (child && typeof child === "object" && child.type) {
        visit(child);
      }
    }
  }

  visit(rootNode);
  return found;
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

        const calls = collectAllEstimatesPageCalls(fnNode.body);
        const hasGoto = calls.has("goto");
        const hasRowWait = calls.has("waitForEstimateRow");
        const hasGoToEstimate = calls.has("goToEstimate");
        const missing = !hasGoto || (!hasRowWait && !hasGoToEstimate);
        if (missing) {
          context.report({ node: fnNode, messageId: "missingNav" });
        }
      },
    };
  },
};
