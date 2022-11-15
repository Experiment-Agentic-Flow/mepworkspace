// This is a simple helper to better manage setting focus on an element programatically under Angular.
// Add this helper to a component, and then add a call to this.focusHelper.setFocus() to your 
// ngAfterViewChecked() handler.  When you want to set focus to element, either using the element (if you have it) or by using the id, 
// call either 'this.focusHelper.requestFocusOnElement(someElement)' or 'this.focusHelper.requestFocusOnId(someId)'
// and next time Angular calls ngAfterViewChecked the focus will get set.  This is more reliable than doing your own setTimeout.
// Note that there is only one pending element/id that will receive focus, so if you call requestFocusOnElement/Id() on multiple
// elements / ids, the last element that is requested will get the focus, which makes sense.  If you want to set focus and also select 
// the text in an input element or textarea, you can use requestFocusAndSelectOnElemnet() or requestFocusAndSelectOnId()

export class FocusHelper {
    private _pendingFocusId: string;
    private _pendingFocusElement: HTMLElement;
    private _pendingIsSelect: boolean;
    
    constructor() {
        this._pendingFocusId = "";
        this._pendingFocusElement = undefined;
        this._pendingIsSelect = false;
    }

    // deprecated: supporting previous name, but use setFocus() instead (better name and now that we support using HtmlElement or string id)
    public setFocusOnPendingId(): void {
         this.setFocus();
    }

    public setFocus(): void {
        if (this._pendingFocusId) {
            const id = this._pendingFocusId;

            // clear out to show that  we handled this
            this._pendingFocusId = "";
            this._pendingFocusElement = undefined;

            const element = document.getElementById(id);
            this.setFocusOnElement(element);
        } else if (this._pendingFocusElement) {
            const element = this._pendingFocusElement;

            // clear out to show that  we handled this
            this._pendingFocusElement = undefined;
            this._pendingFocusId = "";

            this.setFocusOnElement(element);
        }
    }

    private setFocusOnElement(element: HTMLElement): void {
        const doSelect = this._pendingIsSelect;
        this._pendingIsSelect = false;
        if (element) {
            setTimeout(() => {
                if (doSelect) {
                    const inputElement = element;
                    if (inputElement instanceof HTMLInputElement || inputElement instanceof HTMLTextAreaElement) {
                        inputElement.setSelectionRange(0, inputElement.value.length, "forward");
                    }
                }

                if (element instanceof HTMLElement) {
                    element.focus();
                    element.scrollIntoView({block: "nearest", inline: "nearest"});
                }
            }, 0);
        }
    }

    get pendingFocusId(): string {
        return this._pendingFocusId;
    }

    get pendingFocusElement(): HTMLElement {
        return this._pendingFocusElement;
    }

    public requestFocusOnId(id: string): string {
        const previousPendingId = this._pendingFocusId;
        this._pendingFocusId = id;
        this._pendingFocusElement = undefined;
        this._pendingIsSelect = false;

        return previousPendingId;
    }

    public requestFocusAndSelectOnId(id: string): string {
        const previousPendingId = this._pendingFocusId;
        this._pendingFocusId = id;
        this._pendingFocusElement = undefined;
        this._pendingIsSelect = true;
        return previousPendingId;
    }

    public requestFocusOnElement(element: HTMLElement): HTMLElement {
        const pendingFocusElement = this._pendingFocusElement;
        this._pendingFocusId = "";
        this._pendingFocusElement = element;
        this._pendingIsSelect = false;

        return pendingFocusElement;
    }

    public requestFocusAndSelectOnElement(element: HTMLElement): HTMLElement {
        const pendingFocusElement = this._pendingFocusElement;
        this._pendingFocusId = "";
        this._pendingFocusElement = element;
        this._pendingIsSelect = true;

        return pendingFocusElement;
    }
    
    static timeoutFocus(id: string, delay: number = 0) {
        setTimeout(() => {
            const elem = document.getElementById(id) as HTMLInputElement;
            if (elem) elem.focus()
        }, delay);
    }
}