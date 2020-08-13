import * as interfaces from "../interfaces";
import { EventDispatcher } from "./EventDispatcher";
export declare class Selection extends Map<string, number[]> implements interfaces.Selection {
    private listeners;
    startSelectionEventEmitter(eventDispatcher: EventDispatcher): void;
    setOnly(modelId: string, ids: number[]): void;
    set(modelId: string, ids: number[]): this;
    delete(modelId: string): boolean;
    add(modelId: string, ids: number[]): void;
    subtract(modelId: string, ids: number[]): void;
    clear(): void;
    private callListeners;
    subscribe(listener: () => void): void;
    unsubscribe(listener: () => void): void;
}
