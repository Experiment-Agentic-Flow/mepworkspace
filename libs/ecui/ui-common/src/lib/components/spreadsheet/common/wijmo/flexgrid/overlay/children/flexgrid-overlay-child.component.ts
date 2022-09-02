// import { GridOverlayComponent, GridOverlayChildComponent } from "common/grid/overlay/GridOverlayComponent"
// import { GridOverlayVisualChildComponent } from "common/grid/overlay/children/GridOverlayVisualChildComponent"
// import { FlexGridOverlayComponent } from "../FlexGridOverlayComponent"
// import { FlexGrid } from "@grapecity/wijmo.grid"

// /**
//  * A base class for overlay components that require a FlexGrid.
//  */
// export abstract class FlexGridOverlayChildComponent extends GridOverlayChildComponent {
    
//     private _flexGrid: FlexGrid;
//     protected get flexGrid(): FlexGrid {
//         return this._flexGrid;
//     }

//     initialize(overlay: GridOverlayComponent) {

//         // Check to make sure this component is a child of a FlexGridOverlayComponent.
//         // This component requires a reference to the FlexGrid to work.
//         const flexGridOverlay = <FlexGridOverlayComponent>overlay;
//         if (flexGridOverlay == null)
//             throw new Error(`${this.constructor.name} must be a child of a FlexGridOverlayComponent`);

//         // Save the FlexGrid for use later.
//         this._flexGrid = flexGridOverlay.flexGrid;
//         // Run the base class' initialize method.
//         super.initialize(overlay);
//     }
// }

// /**
//  * A base class for overlay components that require a FlexGrid and draws itself as the visual.
//  */
// export abstract class FlexGridOverlayVisualChildComponent extends GridOverlayVisualChildComponent {

//     private _flexGrid: FlexGrid;
//     protected get flexGrid(): FlexGrid {
//         return this._flexGrid;
//     }

//     initialize(overlay: GridOverlayComponent) {

//         // Check to make sure this component is a child of a FlexGridOverlayComponent.
//         // This component requires a reference to the FlexGrid to work.
//         const flexGridOverlay = <FlexGridOverlayComponent>overlay;
//         if (flexGridOverlay == null)
//             throw new Error(`${this.constructor.name} must be a child of a FlexGridOverlayComponent`);

//         // Save the FlexGrid for use later.
//         this._flexGrid = flexGridOverlay.flexGrid;
//         // Run the base class' initialize method.
//         super.initialize(overlay);
//     }
// }