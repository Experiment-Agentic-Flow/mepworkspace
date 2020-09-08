import { Operation, wrapperOperation } from "./Parser";
export interface IExpressionConstructor {
    token: string;
    operation?: Operation;
    isSelector?: boolean;
    wrapperOperation?: wrapperOperation;
    reducerSelector?: string;
    reducerName?: string;
}
export declare class LogicalNode {
    expressions?: Expression[];
    children: LogicalNode[];
    constructor(expressions?: Expression[]);
    getIds(): Set<number>;
}
export declare class AndWrapper extends LogicalNode {
    expressions?: Expression[];
    children: LogicalNode[];
    constructor(expressions?: Expression[]);
    getIds(): Set<number>;
}
export declare class OrWrapper extends LogicalNode {
    expressions: Expression[];
    children: LogicalNode[];
    constructor(expressions: Expression[]);
    getIds(): Set<number>;
}
export declare class Expression {
    propertyName: string;
    setName: string;
    parent: number;
    wrapperOperation: wrapperOperation;
    token: string;
    operations?: Operation[];
    isSelector: boolean;
    isOperation: boolean;
    isLogical: boolean;
    entityIds: Set<number>;
    type?: number;
    constructor({ token, operation, isSelector, wrapperOperation }: IExpressionConstructor);
    addOperations(operation: Operation[]): void;
    combineOperations(expressions: Expression[]): void;
    combineExpressions(children: Expression[]): void;
}
