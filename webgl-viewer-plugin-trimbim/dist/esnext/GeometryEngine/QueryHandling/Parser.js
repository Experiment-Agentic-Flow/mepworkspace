import { Expression, OrWrapper, AndWrapper, LogicalNode } from "./Expression";
function unwrapTopLevelOperators(object) {
    for (let [token, right] of Object.entries(object)) {
        token = token.startsWith("$") ? token.toUpperCase() : token;
        if (right instanceof Array) {
            switch (token) {
                case "$OR":
                    return new OrWrapper(parseArray(right));
                case "$AND":
                    return new AndWrapper(parseArray(right));
                // case "$NOT":
                default:
                    return object;
            }
        }
        else {
            return;
        }
    }
}
export function parse(object) {
    if (Object.values(object)[0] instanceof Array) {
        return unwrapTopLevelOperators(object);
    }
    else {
        return new LogicalNode(parseObject(object));
    }
}
export function parseObject(object) {
    const expressions = [];
    for (const [token, right] of Object.entries(object)) {
        const expression = parseToken(token, right);
        if (right instanceof Array) {
            const childExpressions = parseArray(right);
            expression.combineExpressions(childExpressions);
        }
        else if (isObject(right)) {
            const childExpressions = parseObject(right);
            expression.combineExpressions(childExpressions);
        }
        expressions.push(expression);
    }
    return expressions;
}
export function parseHierarchy(object) {
    let newObject = {};
    for (const key of Object.keys(object)) {
        const uppercaseKey = key.toUpperCase();
        const value = object[key];
        switch (uppercaseKey) {
            case "$UNIQUEIDENTIFIERS":
            case "$ENTITYID":
                // @ts-ignore
                newObject[uppercaseKey] = value instanceof Array ? value : [value];
                break;
            default:
                // @ts-ignore
                newObject[uppercaseKey] = value;
                break;
        }
    }
    if (!("$AND" in newObject)) {
        newObject = { $AND: [newObject] };
    }
    return newObject;
}
function parseArray(array) {
    const childExpressions = [];
    for (const item of array) {
        childExpressions.push(...parseObject(item));
    }
    return childExpressions;
}
function parseToken(token, right) {
    token = token.startsWith("$") ? token.toUpperCase() : token;
    switch (token) {
        //LOGICAL
        case "$OR":
        case "$AND":
        case "$NOT":
            return parseLogical(token, right);
        //COMPARISON
        case "$GT":
        case "$GTE":
        case "$EQ":
        case "$LT":
        case "$LTE":
            return comparison(token, right);
        //TEXT
        case "$REGEX":
        case "$TEXT":
            break;
        default:
            return parseSelector(token, right);
    }
}
function parseLogical(token, right) {
    if (right instanceof Array) {
        return new Expression({
            token,
            wrapperOperation: getLogicalWrapper(token)
        });
    }
    else {
        throw new Error("TODO");
    }
}
function getLogicalWrapper(key) {
    switch (key) {
        case "$OR":
            // @ts-ignore
            return (operations) => value => operations.reduce((prev, op) => prev || op(value), false);
        case "$AND":
            // @ts-ignore
            return (operations) => value => operations.reduce((prev, op) => prev && op(value), true);
    }
}
function parseSelector(token, right) {
    const operation = isPrimitive(right) ? parseSelectorPrimitive(right) : undefined;
    return new Expression({
        token,
        operation,
        isSelector: true
    });
}
function parseSelectorPrimitive(value) {
    // @ts-ignore
    return inputValue => inputValue === value;
}
function getComparisonFunction(key, value) {
    switch (key) {
        case "$GT":
            // @ts-ignore
            return input => input > value;
        case "$GTE":
            // @ts-ignore
            return input => input >= value;
        case "$EQ":
            // @ts-ignore
            return input => input === value;
        case "$LT":
            // @ts-ignore
            return input => input < value;
        case "$LTE":
            // @ts-ignore
            return input => input <= value;
        default:
            throw new Error(`Missing comparison operator ${key}.`);
    }
}
function comparison(token, right) {
    if (!isNaN(right) || right instanceof Date) {
        return new Expression({
            token,
            operation: getComparisonFunction(token, right)
        });
    }
    else {
        throw new Error(`Comparison operators cannot be used with ${typeof right}`);
    }
}
function isPrimitive(value) {
    return typeof value === "string" || value instanceof String || !isNaN(value);
}
function isObject(obj) {
    return obj instanceof Object && Object.keys(obj).length > 0;
}
//# sourceMappingURL=Parser.js.map