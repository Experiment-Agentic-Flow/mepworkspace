import { ElementRef, Renderer2 } from "@angular/core"
import { GridOverlayComponent, GridOverlayChildComponent } from "../GridOverlayComponent"
import { GridOverlayElement } from "../GridOverlayElement"
import { GridLocationFinder, GridOverlayElementLocationProvider, OverlayBounds } from "../GridOverlayUtilities"

/**
 * A base class for a component that exists on a grid overlay and draws itself as the visual.
 */
export abstract class GridOverlayVisualChildComponent extends GridOverlayChildComponent{

    private _overlayElement: GridOverlayElement;
    /**
     * Gets the overlay element, which is the visual representation for this component.
     */
    protected get overlayElement() {
        return this._overlayElement;
    }

    private _locationProvider: GridOverlayElementLocationProvider;

    constructor(
        private _hostElement: ElementRef,
        protected _htmlRenderer: Renderer2,
        private _showOnInitialize = true) {
        super();

        // Children should start hidden.
        this._htmlRenderer.setStyle(this._hostElement.nativeElement, "display", "none");
    }

    /**
     * Gets the element that is hosting this component.
     */
    protected get hostElement(): ElementRef {
        return this._hostElement;
    }

    /**
     * Initializes the component with the overlay that owns it.
     * @param overlay {GridOverlay} - The grid where this component should be placed.
     */
    initialize(overlay: GridOverlayComponent) {
        super.initialize(overlay);

        this._overlayElement = this.overlay.add(this._hostElement.nativeElement);
        this._overlayElement.setZIndex(this._zIndex);

        // The child has been added to the overlay, so we can remove the local
        // display: hidden style and allow the GridOverlayElement to manage.
        this._htmlRenderer.setStyle(this._hostElement.nativeElement, "display", "inline");

        // Create an internal ElementLocationProvider.
        this._locationProvider = {
            getElementLocation: (locationFinder: GridLocationFinder) => this.getElementLocation(locationFinder)
        }
        // Give it to the the element to use for setting its location.
        this._overlayElement.setLocation(this._locationProvider);

        if (this._showOnInitialize)
            this._overlayElement.show();        
    }

    /**
     * Gets the location on the grid overlay where this component's visual should be placed.
     * @param locationFinder
     */
    protected abstract getElementLocation(locationFinder: GridLocationFinder): OverlayBounds | null;
}