
/**
 * Provide document information
 */
export class DocumentProvider {

    getElementById(elementId: string ): HTMLElement | null {
        return document.getElementById(elementId);
    }

    dispatchEvent(e: Event): boolean {
        return document.dispatchEvent(e);
    }

    elementsFromPoint(x: number, y: number): Element[] {
        return document.elementsFromPoint(x, y);
    }

    // TODO: Add any other document functions that may be needed.
}