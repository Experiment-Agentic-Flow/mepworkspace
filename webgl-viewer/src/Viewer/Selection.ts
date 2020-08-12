import * as interfaces from "../interfaces";
import { EventDispatcher } from "./EventDispatcher";

export class Selection extends Map<string, number[]> implements interfaces.Selection {
    private listeners: Array<() => void> = [];

    startSelectionEventEmitter(eventDispatcher: EventDispatcher): void {
        this.subscribe(() => {
            const count = Array.from(this.keys())
                .reduce((c, current) => c + this.get(current).length, 0);
            eventDispatcher.selected({ count: count });
        });
    }

    setOnly(modelId: string, ids: number[]): void {
        super.clear();
        super.set(modelId, ids);
        this.callListeners();
    }

    set(modelId: string, ids: number[]): this {
        super.set(modelId, ids);
        this.callListeners();
        return this;
    }

    delete(modelId: string): boolean {
        const result = super.delete(modelId);
        this.callListeners();
        return result;
    }

    add(modelId: string, ids: number[]): void {
        ids = this.has(modelId) ? [...this.get(modelId), ...ids] : ids;
        const set = new Set(ids);

        if (this.has(modelId)) {
            const newSelection = [...set];
            super.set(modelId, newSelection);
        } else {
            super.set(modelId, [...set]);
        }
        this.callListeners();
    }

    subtract(modelId: string, ids: number[]): void {
        if (this.has(modelId)) {
            const newIds = this.get(modelId).filter(e => !ids.includes(e));
            if (newIds.length > 0) this.set(modelId, newIds);
            else this.delete(modelId);
        }
        this.callListeners();
    }

    clear(): void {
        super.clear();
        this.callListeners();
    }

    private callListeners(): void {
        this.listeners.forEach(l => l());
    }

    subscribe(listener: () => void): void {
        this.listeners.push(listener);
    }

    unsubscribe(listener: () => void): void {
        this.listeners.splice(this.listeners.indexOf(listener), 1);
    }
}
