// This is a simple helper to better manage setting focus on an id programatically under Angular
// Add this helper to a component, and then add a call to this.focusHelper.setFocusOnPendingId() to your 
// ngAfterViewChecked() handler.  When you want to set focus to an id, call this.focusHelper.requestFocusOnId(someid)
// and next time Angular calls ngAfterViewChecked the focus will get set.  This is more reliable than doing a setTimeout.
// Note that there is only one pending id that will receive focus, so if you call requestFocusOnId() on multiple ids, the
// last id that is requested will get the focus, which makes sense.

export class FocusHelper {
    private _pendingFocusId: string;

    constructor() {
        this._pendingFocusId = ""; 
    }

    public setFocusOnPendingId(): boolean {
        let focusWasSet = false;
        if (this._pendingFocusId) {
            const id = this._pendingFocusId;
            this._pendingFocusId = "";
            const element = document.getElementById(id);
            if (element) {
                element.focus();
                focusWasSet = true;
            }
        }

        return focusWasSet;
    }

    get pendingFocusId(): string {
        return this._pendingFocusId;
    }


    public requestFocusOnId(id: string): string {
        const previousPendingId = this._pendingFocusId;
        this._pendingFocusId = id;

        return previousPendingId;
    }
}