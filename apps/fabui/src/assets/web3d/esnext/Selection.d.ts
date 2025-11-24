import { EventDispatcher } from "./EventDispatcher.js";
export declare class Selection extends Map<string, number[]> {
    private listeners;
    startSelectionEventEmitter(eventDispatcher: EventDispatcher): void;
    setOnly(modelId: string, ids: number[], origin?: any): void;
    set(modelId: string, ids: number[], origin?: any): this;
    delete(modelId: string, origin?: any): boolean;
    add(modelId: string, ids: number[], origin?: any): void;
    subtract(modelId: string, ids: number[], origin?: any): void;
    clear(origin?: any): void;
    private callListeners;
    subscribe(listener: (origin: any) => void): void;
    unsubscribe(listener: () => void): void;
    change(callback: () => void, origin?: any): void;
}
