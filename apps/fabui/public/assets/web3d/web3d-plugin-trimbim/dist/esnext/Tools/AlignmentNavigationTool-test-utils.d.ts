import { Page } from 'puppeteer';
import { Vector2, Vector3 } from 'three';
import { AlignmentNavigationStatusChangedEvent } from './AlignmentNavigationTool.js';
declare global {
    interface Window {
        getLastReceivedEvent: (eventType: string) => AlignmentNavigationStatusChangedEvent | null;
        getReceivedEventsCount: (eventType: string) => number;
        intersections: number;
    }
}
export declare const sendMouseEvent: (page: Page, event: string, position: Vector2, ctrlKey: boolean, button?: "left" | "right" | "middle" | null) => Promise<void>;
export declare const sendMouseMoveEvent: (page: Page, position: Vector2, ctrlKey: boolean, button?: "left" | "right" | "middle") => Promise<void>;
export declare const sendMouseWheelEvent: (page: Page, deltaY: number, ctrlKey: boolean, position?: Vector2) => Promise<void>;
export declare const sendMouseClickEvent: (page: Page, position: Vector2, ctrlKey: boolean, button: "left" | "right" | "middle") => Promise<void>;
export declare const sendDragAndDropEvent: (page: Page, startPosition: Vector2, displacement: Vector2, button: "left" | "right" | "middle") => Promise<void>;
export declare const expectIntersectionsCalculated: (page: Page, action: () => Promise<void>) => Promise<void>;
export declare const expectNewNavigationEndEvent: (page: Page, action: () => Promise<void>, actionDescription?: string) => Promise<void>;
export declare const waitForRender: (page: Page) => Promise<void>;
export declare const getLastReceivedEvent: (page: Page, eventType: string) => Promise<CustomEvent | null>;
export declare const getWorldToScreen: (page: Page) => Promise<(point: Vector3) => Vector2>;
