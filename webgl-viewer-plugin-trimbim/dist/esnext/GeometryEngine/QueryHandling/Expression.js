export class LogicalNode {
    constructor(expressions) {
        this.expressions = expressions;
        this.children = [];
    }
    getIds() {
        return this.expressions[0].entityIds;
    }
}
export class AndWrapper extends LogicalNode {
    constructor(expressions) {
        super();
        this.expressions = expressions;
    }
    getIds() {
        const iterator = this.expressions.values();
        const firstExpression = iterator.next().value;
        if (!firstExpression)
            return new Set();
        const entityIds = firstExpression.entityIds;
        for (const expression of iterator) {
            for (const id of entityIds) {
                if (!expression.entityIds.has(id)) {
                    entityIds.delete(id);
                }
            }
        }
        return entityIds;
    }
}
export class OrWrapper extends LogicalNode {
    constructor(expressions) {
        super();
        this.expressions = expressions;
    }
    getIds() {
        const result = new Set();
        for (const expression of this.expressions) {
            for (const id of expression.entityIds) {
                result.add(id);
            }
        }
        return result;
    }
}
export class Expression {
    constructor({ token, operation, isSelector, wrapperOperation }) {
        this.token = token;
        this.operations = operation ? [operation] : [];
        this.isSelector = !!isSelector;
        this.isOperation = !isSelector;
        this.isLogical = !!wrapperOperation;
        if (this.isSelector) {
            const [setName, propertyName] = token.split(".");
            this.setName = setName;
            this.propertyName = propertyName;
        }
        if (this.isLogical) {
            this.wrapperOperation = wrapperOperation;
        }
        this.entityIds = new Set();
    }
    addOperations(operation) {
        this.operations.push(...operation);
    }
    combineOperations(expressions) {
        if (!this.wrapperOperation)
            throw new Error("Error: Trying to combine without combine operation");
        const operations = [];
        for (const expression of expressions) {
            if (!expression.operations)
                throw new Error("Syntax Error, Expression without operation");
            operations.push(...expression.operations);
        }
        this.operations = [this.wrapperOperation(operations)];
    }
    combineExpressions(children) {
        if (this.isSelector) {
            for (const child of children) {
                if (child.isOperation) {
                    this.addOperations(child.operations);
                }
            }
        }
        else if (this.isOperation) {
            if (this.isLogical) {
                this.combineOperations(children);
            }
        }
    }
}
//# sourceMappingURL=Expression.js.map