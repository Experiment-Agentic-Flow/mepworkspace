
import { Directive, AfterViewInit, ElementRef, Renderer2, DoCheck } from "@angular/core"

@Directive({
    // tslint:disable-next-line: directive-selector
    selector: "[size-to-parent]"
})
export class SizeToParentDirective implements AfterViewInit, DoCheck {

    private _parent: HTMLElement;
    // public for unit test assertion
    public _lastHeight: number;
    public _lastWidth: number;

    constructor(
        private _htmlRenderer: Renderer2,
        private _hostElement: ElementRef) {

    }

    ngAfterViewInit(): void {
        this._parent = this._htmlRenderer.parentNode(this._hostElement.nativeElement);

        // Set the initial size.
        this.setHeight(this._parent.offsetHeight);
        this.setWidth(this._parent.offsetWidth);
    }

    ngDoCheck(): void {
        if (this._parent == null)
            return;

        const currentHeight = this._parent.offsetHeight;
        if (this._lastHeight !== currentHeight)
            this.setHeight(currentHeight);

        const currentWidth = this._parent.offsetWidth;
        if (this._lastWidth !== currentWidth)
            this.setWidth(currentWidth);

    }

    private setHeight(height: number): void {

        // NOTE: Right now, this does not respected the host elements margin or padding.

        // The grid content holds the div to its current size when shrinking.
        // By reseting to zero here, the div can get small and then fill the
        // appropriate space before we set the grid to the new size.
        //this._htmlRenderer.setStyle(this._hostElement.nativeElement, "height", "0");

        // Set the element to fill the size.
        this._htmlRenderer.setStyle(this._hostElement.nativeElement, "height", height + "px");

        this._lastHeight = height;
    }

    private setWidth(width: number): void {

        // NOTE: Right now, this does not respected the host elements margin or padding.

        // The grid content holds the div to its current size when shrinking.
        // By reseting to zero here, the div can get small and then fill the
        // appropriate space before we set the grid to the new size.
        //this._htmlRenderer.setStyle(this._hostElement.nativeElement, "width", "0");

        // Set the element to fill the size.
        this._htmlRenderer.setStyle(this._hostElement.nativeElement, "width", width + "px");

        this._lastWidth = width;
    }
}
