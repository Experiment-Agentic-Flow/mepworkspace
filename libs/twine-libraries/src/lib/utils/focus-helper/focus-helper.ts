// This is a simple helper to better manage setting focus on an id programatically under Angular
// Add this helper to a component, and then add a call to this.focusHelper.setFocusOnPendingId() to your 
// ngAfterViewChecked() handler.  When you want to set focus to an id, call this.focusHelper.requestFocusOnId(someid)
// and next time Angular calls ngAfterViewChecked the focus will get set.  This is more reliable than doing a setTimeout.
// Note that there is only one pending id that will recieve focus, so if you call requestFocusOnId() on multiple ids, the
// last id that is requested will get the focus, which makes sense.

export class FocusHelper {
    private _pendingFocusId: string;

    public setFocusOnPendingId() {
        if (this._pendingFocusId) {
            let id = this._pendingFocusId;
            this._pendingFocusId = "";
            const element = document.getElementById(id);
            if (element)
                element.focus();
        }
    }

    public requestFocusOnId(id: string) {
        this._pendingFocusId = id;
    }
}