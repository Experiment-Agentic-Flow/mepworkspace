
import {
    Component, ComponentFactoryResolver, ComponentRef, EmbeddedViewRef,
    Renderer2, TemplateRef, Type, ViewChild, ViewContainerRef
} from "@angular/core"
import { GridOverlayElementOwner } from "./GridOverlayComponent"
import { GridOverlayElementLocationProvider } from "./GridOverlayUtilities"
import "common/extensions/ArrayExtensions"

// TODO: (ED - 121217) Create a GridOverlayVisualElement and move _setVisual to that class.  Make GridOverlayElement abstract.
/**
 * A class that represents a visual on a grid overlay.
 */
@Component({
    selector: "overlay-element",
    template: "<template #visualContainer></template>"
})
export class GridOverlayElement {

    // NOTE: The GridOverlayElement is a component which gets its own host element in the DOM.
    // When a visual is added to the element, it is added as a child so that we can use
    // the component's host element to do clipping of the visual element.
    @ViewChild("visualContainer", { read: ViewContainerRef }) _visualContainer: ViewContainerRef;

    private _owner: GridOverlayElementOwner;
    private _show: boolean;
    private _locationProvider: GridOverlayElementLocationProvider;

    constructor( 
        protected _clipContainer: ViewContainerRef,      
        protected _htmlRenderer: Renderer2) {     

        // We want the host element to hide overflow, so we can use it for clipping the visual element.
        this._htmlRenderer.setStyle(this.clipElement, "overflow", "hidden");
        this._htmlRenderer.setStyle(this.clipElement, "position", "absolute");


        // (ED - 090717) - This bit passes the event through to the child, but it doesn't quite do
        // what I want it to.  This is trying to solve the issue of elements on the overlay, that need
        // to interact with the mouse, stealing clicks from the grid.  Leaving it here for future reference.
        //var allUserEvents = [
        //    'blur', 'click', 'dblclick', 'focus', 'focusin', 'focusout', 'keydown', 'keypress', 'keyup',
        //    'mousedown', 'mouseenter', 'mouseleave', 'mousemove', 'mouseout', 'mouseover', 'mouseup', 'scroll', 'wheel'
        //];

        //allUserEvents.forEach(eType => {
        //    this._element.addEventListener(
        //        eType,
        //        () => {

        //            var mouseEvent = event as MouseEvent;
        //            if (mouseEvent == null)
        //                return;

        //            var underElement = document.elementsFromPoint(mouseEvent.clientX, mouseEvent.clientY).find(e => e !== element);
        //            if (underElement == null)
        //                return;

        //            var newEvent = new Event(event.type, event);
        //            underElement.dispatchEvent(newEvent);
        //        });
        //});
    }

    // NOTE: We use the element created for the GridOverlayComponent
    // as a clipping bounds to the actual visual element which is add
    // as a child.  When/if all browsers support clip-path style, this
    // method will no longer be needed.  At that time, maybe we can
    // look at whether or not we can just inherit from GridOverlayElement
    // instead of GridOverlayChildComponent.
    /**
     * Gets the container which is used to clip the visual element.
     */
    protected get clipElement(): HTMLElement {
        return this._clipContainer.element.nativeElement;
    }

    protected get visualElement(): Element | null {
        return (<HTMLElement>this._clipContainer.element.nativeElement).lastElementChild;
    }

    _setOwner(owner: GridOverlayElementOwner) {
        if (this._owner != null)
            throw new Error("Owner has already been set.");

        this._owner = owner;   
    }

    _setVisual(element: HTMLElement) {

        // Check the element count to see if a visual has been set.  
        // There is always 1 template element.
        if (this.clipElement.childElementCount > 1)
            throw new Error("Visual already set");

        this._htmlRenderer.appendChild(this.clipElement, element);
        this._htmlRenderer.setStyle(element, "position", "absolute"); 
    }

    setZIndex(index: number): void {
        this._htmlRenderer.setStyle(this.clipElement, "z-index", index || "auto");
    }

    /**
     * Set the provider that the element will use to place itself on the overlay.
     * @param locationProvider {ElementLocationProvider} - The location provider.
     */
    setLocation(locationProvider: GridOverlayElementLocationProvider) {
        this._locationProvider = locationProvider;
        this.update();
    }

    /**
     * Gets whether or not the visual can be drawn.
     */
    private get canDraw(): boolean {
        return this._show && this._owner != null;
    }

    /**
     * Updates the element, causing it to redraw at over the cells
     * specified by its current cell range source.
     */
    update() {

        // If this element can be drawn and the the draw succeeds, 
        // then make sure the element is displayed.
        // If the element can't be drawn or the draw fails,
        // then make sure the element is not displayed.
        const displayValue = (this.canDraw && this.tryRelocate()) ? "inline" : "none";
        this._htmlRenderer.setStyle(this.clipElement, "display", displayValue);
    }

    /**
     * Removes the element from its overlay.  After removing,
     * the element can no longer be used.
     */
    remove() {
        this._owner.remove(this);        
    }

    /**
     * Makes the element visible on the overlay.
     */
    show() {
        // No need to show again if it already is set to show.
        if (this._show)
            return;

        this._show = true;
        this.update();
    }

    /**
     * Hides the element on the overlay.
     */
    hide() {
        this._show = false;
        this._htmlRenderer.setStyle(this.clipElement, "display", "none");
    }

    /**
     * Attempts to relocate the element using the current location source.
     * @returns {boolean} - TRUE, the element was successfully relocated; FALSE, the element is not visible on the grid.
     */
    private tryRelocate(): boolean {

        try {
            const location = this._locationProvider.getElementLocation(this._owner.locationFinder);
            if (location == null)
                return false;

            this._htmlRenderer.setStyle(this.clipElement, "top", this.convertToPixels(location.visible.topLeft.y));
            this._htmlRenderer.setStyle(this.clipElement, "left", this.convertToPixels(location.visible.topLeft.x));
            this._htmlRenderer.setStyle(this.clipElement, "height", this.convertToPixels(location.visible.height));
            this._htmlRenderer.setStyle(this.clipElement, "width", this.convertToPixels(location.visible.width));

            this._htmlRenderer.setStyle(this.visualElement, "top", this.convertToPixels(location.topLeft.y - location.visible.topLeft.y));
            this._htmlRenderer.setStyle(this.visualElement, "left", this.convertToPixels(location.topLeft.x - location.visible.topLeft.x));
            this._htmlRenderer.setStyle(this.visualElement, "height", this.convertToPixels(location.height));
            this._htmlRenderer.setStyle(this.visualElement, "width", this.convertToPixels(location.width));


            return true
        }
        catch (e) {
            // TODO: Scroll right when inserting right to last column
            console.log(`Unable to place element.  ${e}`);
            return false;
        }  
    }

    /**
     *  Converts the number to pixels or returns auto if the value is null.
     * @param value {number} - The value to convert.
     */
    private convertToPixels(value: number): string {
        return value != null ? value + "px" : "auto";
    }

    private offsetClipping(value: number, clip: number): number {
        return clip - (clip - value);
    }
}

// TODO: (ED - 110117) Need to test to see if this works.  Haven't needed it yet.
/**
 * A grid overlay element that uses a component type to create the visual.
 */
@Component({
    selector: "overlay-component-element",
    template: "<template #visualContainer></template>"
})
export class GridOverlayComponentElement<T> extends GridOverlayElement {

    private _component: ComponentRef<T>;

    constructor(
        viewContainer: ViewContainerRef,
        htmlRenderer: Renderer2,
        private _componentFactoryResolver: ComponentFactoryResolver) {
        super(viewContainer, htmlRenderer);
    }

    _setVisual(element: HTMLElement) {
        throw new Error("Invalid operation.  Visual is provided by an angular component with template (_setComponent).")
    }

    _setComponent(componentType: Type<T>) {

        if (this._component != null)
            throw new Error("Component already set.");

        const componentFactory = this._componentFactoryResolver.resolveComponentFactory(componentType);
        this._component = this._visualContainer.createComponent(componentFactory);
        this._htmlRenderer.setStyle(this._component.location.nativeElement, "position", "absolute"); 
    }

    /**
     * Gets the component for this element.
     */
    get component(): ComponentRef<T> {
        return this._component;
    }

    /**
     * Removes the element from the overlay and destroys the component.
     */
    remove() {
        this._component.destroy();
        super.remove();
    }
}

@Component({
    selector: "overlay-template-element",
    template: "<template #visualContainer></template>"
})
export class GridOverlayTemplateElement extends GridOverlayElement {

    private _embeddedView: EmbeddedViewRef<any>;

    constructor(
        viewContainer: ViewContainerRef,
        htmlRenderer: Renderer2,
        private _componentFactoryResolver: ComponentFactoryResolver) {
        super(viewContainer, htmlRenderer);
    }

    _setVisual(element: HTMLElement) {
        throw new Error("Invalid operation.  Visual is provided by a specified template reference (_setTemplate).")
    }

    _setTemplate(template: TemplateRef<any>, context?: any) {

        if (this._embeddedView != null)
            throw new Error("Template already set.");

        this._embeddedView = this._visualContainer.createEmbeddedView(template, { $implicit: context });
        // Find the first element in thew view.  That will be our visual.  Multiple top level elements are not supported.
        const visual = this._embeddedView.rootNodes.find(n => n instanceof HTMLElement);
        if (visual == null) {
            console.log("No visual found in template applied to GridOverlayTemplateElement.");
            return;
        }
        // Visual should always be positioned at absolute coordinates.
        this._htmlRenderer.setStyle(visual, "position", "absolute");
    }

    get view(): EmbeddedViewRef<any> {
        return this._embeddedView;
    }

    /**
     * Removes the element from the overlay and destroys the view.
     */
    remove() {
        this._embeddedView.destroy();
        super.remove();
    }
}