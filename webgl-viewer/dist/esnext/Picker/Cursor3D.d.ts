import { PointerInput } from "../InputHandler";
import { Api } from "../Api";
import { IIntersection } from "./IIntersection";
import { SnapType } from "../common";
export declare class Cursor3D {
    private _api;
    private _moveSubscription;
    private intervalId;
    private faceCursor;
    private pointCursor;
    private lineCursor;
    private lineHighlight;
    private cursor;
    private renderPass;
    private isNavigating;
    snapTypes: SnapType[];
    intersection: IIntersection;
    private normal;
    private createCursors;
    private createRenderPass;
    constructor(_api: Api);
    private initNavigationIntegration;
    subscribe(onMove?: () => void): void;
    unsubscribe(): void;
    calculateIntersection(event: PointerInput): Promise<PointerInput>;
}
