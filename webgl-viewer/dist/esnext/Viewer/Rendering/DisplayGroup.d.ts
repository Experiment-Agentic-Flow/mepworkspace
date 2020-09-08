export interface DisplayGroup {
    start: number;
    count: number;
}
export declare const mergeGroups: (input: DisplayGroup[]) => DisplayGroup[];
export declare const subtractGroups: (ranges: DisplayGroup[], subtracts: DisplayGroup[]) => DisplayGroup[];
