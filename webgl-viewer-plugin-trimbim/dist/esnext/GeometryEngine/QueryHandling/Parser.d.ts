import { Expression, LogicalNode } from "./Expression";
import { HierarchyType } from "../../interfaces";
export declare type Operation = (value: any) => boolean;
export declare type wrapperOperation = (operations: Operation[]) => (value: any) => boolean;
export interface HierarchyQuery {
    $ENTITYID: number[];
    $SCOPE: "Descendants" | "DescendantsAndSelf" | "Root";
    $HIERARCHYTYPE: HierarchyType;
    $UNIQUEIDENTIFIERS: string[];
    result?: number[];
}
export declare function parse(object: any): LogicalNode;
export declare function parseObject(object: any): Expression[];
export declare function parseHierarchy(object: any): {};
