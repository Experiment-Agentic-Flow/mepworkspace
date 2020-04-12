import { Component, Input, AfterContentChecked, HostListener } from "@angular/core"

// Base class for combo box like components
@Component({
    template: "",
    host: {
        // Needed for positioning
        "(document:wheel)": "onWheel($event)"
    }
})
export class BaseComboComponent<TItem> implements AfterContentChecked {
    @Input() id: string;
    @Input() icon: string;
    @Input() iconIsMaterial: boolean;
    @Input() rightIcon: string;
    @Input() rightIconIsMaterial: boolean;
    @Input() placeHolder: string;
    @Input() disabled: boolean;
    @Input() fontSize: "14px";

    /** ******************Commented unused codes ****************** */
    /** 
    // TODO: title for long value like location, but be careful for those like no architects
    private _title = "";
   /**  @Input() set title(value: string) { this._title = value; }
    get title() { return this._title; }

    // TItem stuffs
    // Derived classes override these; itemsSource follows Wijmo's convention
    protected get itemsSource(): Array<TItem> { return []; }
    protected itemToString(item: TItem) { return ""; } */

    // For dropdown
    visible = false;  

    ngAfterContentChecked() {
        
        // For those hidden beneath a tab
        // if (this.divBar && this.divDropDown.offsetTop === 0)
        //     this.positionDropDown();
    } 

    

    // Mouse hovers dropdown
    // It solves a tricky problem: Clicking a suggestion resulted from typing doesn't select the suggestion.
    // When a user types, the input has focus, and clicking a suggestion div looses input's focus, hence it fires focusout event.
    // Receiving this event cleared suggestions, and hence removing the suggestion before clicking it. This flag indicates clearing should be skipped.
  /**  protected hoverRow = "";

    // Mouse hovers dropdown rows
    onRowEnter(item: TItem) {
        this.hoverRow = this.itemToString(item);
    }

    onRowLeave(item: TItem) {
        this.hoverRow = "";
    }

    onWheel(event: WheelEvent) {
        this.positionDropDown();
    }

    // Shortcuts to divs
    protected divBar: HTMLElement;
    protected divDropDown: HTMLElement;

    protected getDivs() {
        this.divDropDown = this.getDiv(`${this.id}DropDown`);
        this.divBar = this.getDiv(`${this.id}Bar`);
    }

    protected getDiv(str: string): HTMLElement {
        const div = Object.throwIfUndefined(document.getElementById(str));
        if (div == null)
            throw "Missing div with id " + str;
        return div;
    }

    protected positionDropDown() {
        this.divDropDown.style.width = this.divBar.offsetWidth + "px";
        // TODO: Pop above input in future
        this.divDropDown.style.top = (this.divBar.offsetTop + this.divBar.offsetHeight) + "px";
    }  */

    /*@HostListener("document:click", ["$event"])
    private onDocClick(event: MouseEvent) {
        if (this.visible) {
            const r0 = this.divBar.getBoundingClientRect();
            const r1 = this.divDropDown.getBoundingClientRect();
            if (r0 !== undefined && r0 !== null && r1 !== undefined && r1 !== null){
                const outside = event.clientX > r1.right ||
                event.clientX < r1.left ||
                event.clientY > r1.bottom ||
                event.clientY < r0.top;

                if (outside) {
                    this.visible = false;
                    this.clearScroll();
                }
            }
        }
    }*/

    // Keyboard scrolling
    private readonly maxScrollHeight = 5;
    private scrollHeight = this.maxScrollHeight;
    private topIndex = -1;
    public keyIndex = -1;
    private keyItem = "";

   /** rowBgColor(item: TItem) {
        const str = this.itemToString(item);
        if (this.keyItem === str)
            return "#e9e9e7";
        return (this.hoverRow === str) ? "#e2e2e7" : "white";
    }

    protected clearScroll() {
        this.keyItem = "";
        this.topIndex = this.keyIndex = -1;
        this.scrollHeight = this.itemsSource.length > this.maxScrollHeight ? this.maxScrollHeight : this.itemsSource.length;
        // Reset scroll to top
        if (this.itemsSource.length > 0) {
            const divs = this.divDropDown.getElementsByTagName("DIV");
            if (divs && divs.length > 0)
                divs[0].scrollIntoView({
                    behavior: "auto", // instance was not valid value.  Options are auto or smooth.
                    block: "start",
                    inline: "nearest"
                });
        }
    }

    protected onDownKey() {
        if (this.itemsSource.length > 0 && this.keyIndex < this.itemsSource.length - 1) {
            this.keyItem = this.itemToString(this.itemsSource[++this.keyIndex]);

            if (this.keyIndex === this.topIndex + this.scrollHeight) {
                this.topIndex++;
                // Don't call scrollIntoView() since it may scroll the whole page:
                // https://stackoverflow.com/questions/11039885/scrollintoview-causing-the-whole-page-to-move
                // Or just use bootstrap's drop down
                // Element to scroll must be div
                const target = this.divDropDown.getElementsByTagName("DIV")[this.keyIndex] as HTMLElement;
                ComboHelper.scrollIfNeeded(target, this.divDropDown);
            }
        }
    }

    protected onUpKey() {
        if (this.itemsSource.length > 0 && this.keyIndex > 0) {
            this.keyItem = this.itemToString(this.itemsSource[--this.keyIndex]);

            if (this.keyIndex < this.topIndex) {
                this.topIndex--;
                const target = this.divDropDown.getElementsByTagName("DIV")[this.keyIndex] as HTMLElement;
                ComboHelper.scrollIfNeeded(target, this.divDropDown);
            }
        }
    }  */
}

export class ComboHelper {
    static scrollIfNeeded(element, container) {
        if (element.offsetTop < container.scrollTop) {
            container.scrollTop = element.offsetTop;
        } else {
            const offsetBottom = element.offsetTop + element.offsetHeight;
            const scrollBottom = container.scrollTop + container.offsetHeight;
            if (offsetBottom > scrollBottom) {
                container.scrollTop = offsetBottom - container.offsetHeight;
            }
        }
    }
}
