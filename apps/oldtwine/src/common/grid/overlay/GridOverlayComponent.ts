import {
    ComponentFactoryResolver, ComponentRef, ElementRef, Input, Renderer2, TemplateRef, Type,
    ViewContainerRef, ContentChildren, QueryList, AfterContentInit, AfterViewInit, ViewChild, forwardRef
} from "@angular/core"
import { GridOverlayElement, GridOverlayComponentElement, GridOverlayTemplateElement } from "./GridOverlayElement"
import { GridLocationFinder, GridPanelType, OverlayBounds, GridColumn, GridRow } from "./GridOverlayUtilities"

import "common/extensions/ArrayExtensions"

/**
 * A base implementation of an overlay component for a grid.
 */
export abstract class GridOverlayComponent implements AfterViewInit, AfterContentInit {

    /**
     * A collection of overlay children that belong to this overlay.
     */
    @ContentChildren(forwardRef(() => GridOverlayChildComponent)) _overlayChildren: QueryList<GridOverlayChildComponent>;

    @ViewChild("elementContainer", { read: ViewContainerRef }) _elementContainer: ViewContainerRef;

    @Input("cellPadding") _cellPadding: number = 0;
    @Input("panelPadding") _panelPadding: number = 0;
    @Input("gridPadding") _gridPadding: number = 0;

    protected _childElementComponents = new Array<ComponentRef<GridOverlayElement>>();
    private _owner: GridOverlayElementOwner;
    private _locationFinder: GridLocationFinder;    
    private _isReady: boolean;

    constructor(
        protected _htmlRenderer: Renderer2,
        protected _hostElement: ElementRef,
        protected _componentFactoryResolver: ComponentFactoryResolver) {
        
        // Don't allow overlay elements to draw outside of the overlay.
        this._htmlRenderer.setStyle(this._hostElement.nativeElement, "overflow", "hidden");
        // Overlay should always be absolutely positioned.
        this._htmlRenderer.setStyle(this._hostElement.nativeElement, "position", "absolute");
        // Overlay should not intercept mouse actions.
        this._htmlRenderer.setStyle(this._hostElement.nativeElement, "pointer-events", "none");

        // Define the GridLocationFinder interface mapping.
        this._locationFinder = {
            getColumn: (panel: GridPanelType, columnFinder: { (column: any): boolean }): GridColumn => this.getColumn(panel, columnFinder),
            getRow: (panel: GridPanelType, rowFinder: { (row: any): boolean }): GridRow => this.getRow(panel, rowFinder),
            getColumnIndex: (panel: GridPanelType, columnFinder: { (column: any): boolean }): number | null => this.getColumnIndex(panel, columnFinder),
            getRowIndex: (panel: GridPanelType, rowFinder: { (row: any): boolean }): number | null => this.getRowIndex(panel, rowFinder),
            getCellBounds: (panel: GridPanelType, row: number, column: number): OverlayBounds | null => this.getCellBounds(panel, row, column),
            getGridBounds: (): OverlayBounds | null => this.getGridBounds(),
            getPanelBounds: (panelType: GridPanelType): OverlayBounds | null => this.getPanelBounds(panelType)
        };

        // Define the GridElementOwner interface mapping.
        this._owner = {
            locationFinder: this._locationFinder,
            remove: (oe: GridOverlayElement, e?: HTMLElement) => this.remove(oe)
        };
    }

    ngAfterViewInit() {
        if (this._elementContainer == null)
            throw new Error("Inheritors of GridOverlay must have a template element named 'elementContainer' in their component template.");
    }

    ngAfterContentInit() {
        this._overlayChildren.forEach(c => c.initialize(this));
        this._overlayChildren.changes.subscribe((value: QueryList<GridOverlayChildComponent>) => {
            value.last.initialize(this)
        });
    }

    /**
     * Turns debug mode for the overlay on or off.  When debug is on, the overlay
     * will have an alpha background to make its area visible.
     * @param value {boolean} - TRUE, make overlay area visisble; Otherwise, FALSE.
     */
    toggleOverlayDebug(value: boolean) {

        if (value)
            this._htmlRenderer.setStyle(this._hostElement.nativeElement, "background-color", "rgba(255,0,255,0.2)");
        else
            this._htmlRenderer.removeStyle(this._hostElement.nativeElement, "background-color");
    }

    /**
     * Adds an HTML element to the overlay.
     * @param element {HTMLElement} - The element to add.
     * @returns {GridOverlayElement} - An overlay element that represents the added element and can be used to manipulate it.
     */
    add(element: HTMLElement): GridOverlayElement {
        const overlayElement = this.addByType(GridOverlayElement);
        overlayElement._setOwner(this._owner);
        overlayElement._setVisual(element);
        return overlayElement;     
    }

    // TODO: Need to test to see if this works.  Haven't needed it yet.
    /**
     * Adds a component type to the overlay.
     * @param componentType {Type<T>} - The type of componenet to add.
     * @returns {GridOverlayElement} - An overlay element that represents the added element and can be used to manipulate it.
     */
    addComponent<T>(componentType: Type<T>): GridOverlayComponentElement<T> {        
        const overlayElement = this.addByType(GridOverlayComponentElement);
        overlayElement._setOwner(this._owner);
        overlayElement._setComponent(componentType);
        return overlayElement as GridOverlayComponentElement<T>;
    }

    /**
     * Adds a template to the overlay.
     * @param template {TemplateRef<T>} - The template to add.
     * @param context {T} - The context to associate with the template [optional].
     * @returns {GridOverlayElement} - An overlay element that represents the added element and can be used to manipulate it.
     */
    addTemplate(template: TemplateRef<any>, context?: any): GridOverlayTemplateElement {
        const overlayElement = this.addByType(GridOverlayTemplateElement);
        overlayElement._setOwner(this._owner);
        overlayElement._setTemplate(template, context);
        return overlayElement;
    }

    /**
     * Creates an instance of the specified GridOverlayType.
     * @param componentType {Type<T>} - The type of GridOverlayType to create.
     * @returns {T} - The newly created instance of a GridOverlayType.
     */
    private addByType<T extends GridOverlayElement>(componentType: Type<T>): T {
        const componentFactory = this._componentFactoryResolver.resolveComponentFactory(componentType);
        const component = this._elementContainer.createComponent(componentFactory);
        this._childElementComponents.push(component);

        return component.instance;
    }

    // See GridLocationFinder definition.    
    protected abstract getColumn(panel: GridPanelType, columnFinder: { (column: any): boolean }): any;

    // See GridLocationFinder definition. 
    protected abstract getRow(panel: GridPanelType, rowFinder: { (row: any): boolean }): any;

    // See GridLocationFinder definition.    
    protected abstract getColumnIndex(panel: GridPanelType, columnFinder: { (column: any): boolean }): number | null;

    // See GridLocationFinder definition. 
    protected abstract getRowIndex(panel: GridPanelType, rowFinder: { (row: any): boolean }): number | null;

    // See GridLocationFinder definition. 
    protected abstract getCellBounds(panel: GridPanelType, row: number, column: number): OverlayBounds | null;

    // See GridLocationFinder definition. 
    protected abstract getGridBounds(): OverlayBounds | null;

    // See GridLocationFinder definition.
    protected abstract getPanelBounds(panelType: GridPanelType): OverlayBounds | null;

    // See GridElementOwner definition.
    private remove(oe: GridOverlayElement) {

        let index = -1;
        const componentRef = this._childElementComponents.find((v, i) => {
            index = i;
            return v.instance === oe;
        });

        if (componentRef == null)
            return;

        this._childElementComponents.splice(index, 1);
        componentRef.destroy();
    }
}

/**
 * Defines the members that an owner of a grid overlay element should provided.
 */
export interface GridOverlayElementOwner {
    /**
     * Gets an object that can we used to find a location on the grid overlay.
     */
    readonly locationFinder: GridLocationFinder;

    /**
     * Removes the provided grid element and its HTML element from the grid overlay.
     */
    remove(overlayElement: GridOverlayElement, element?: HTMLElement): void;
}

// NOTE: Any component that extends this interface should always include
// a provider to make sure the the type resolves to GridOverlayChildComponent
// so that the parent GridOverlay can find the child.  To do that, include:
// providers: [{ provide: GridOverlayChildComponent, useExisting: forwardRef(() => InheritingComponentTypeHere) }
export abstract class GridOverlayChildComponent {

    /**
     * Sets the z-index at which to place any visuals for the child.
     */
    // NOTE: It is up to the implementer of this class to respect the z-index value.
    @Input("z-index") _zIndex: number;

    private _overlay: GridOverlayComponent;
    /**
     * Gets the overlay that owns this component.
     */
    protected get overlay() {
        return this._overlay;
    }

    initialize(overlay: GridOverlayComponent) {
        if (this._overlay != null)
            throw new Error(`${this.constructor.name} is already associated with an overlay.`)

        this._overlay = overlay;
    }
}