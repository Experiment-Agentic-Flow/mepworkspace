# Shared Graphical Takeoff (SGTO)

The shared graphical takeoff (SGTO) libraries offer a graphical takeoff solution shared across multiple applications (LiveCount, Estimation MEP and Estimation Construct). SGTO is primarily concerned with measurements, calculating quantities based on takeoff annotations placed on a scaled drawing. What the measurements represent in the real world is outside the scope of the shared functionality; it is up to consuming applications (Estimation MEP, etc.) to interpret the quantities to infer material and labor.

## Terminology

### Canvas

The term canvas can refer to multiple concepts:

- the interactive UI area where a drawing is rendered and annotations are manipulated
  - this is the [CanvasComponent](./feature/src/lib/components/canvas/canvas.component.ts)
- **[HTMLCanvasElement](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement)**
  - part of a browser's [canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API) from which we primarily use the 2D rendering context, [CanvasRenderingContext2D](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D)
- **[Fabric Canvas](https://fabric5.fabricjs.com/docs/fabric.Canvas.html)**
  - the [fabric library](https://github.com/fabricjs/fabric.js) provides an abstraction over HTMLCanvasElement to facilitate interactivity

Additionally, the term canvas has been used to refer to:

- the shared graphical takeoff functionality as a whole
  - additionally, product managers have used the term **2DTO Canvas** to describe the SGTO functionality being reused across LiveCount, Estimation MEP and Estimation Construct

It is best to avoid the term canvas by itself because of its ambiguity.

### Takeoff

In estimating, **takeoff** is the process of counting and measuring to determine the material and labor needed to complete a project.

**Graphical takeoff** is the takeoff process performed with digital drawings (usually PDFs) using a software application that drives the calculation of quantities (count, length, area) - i.e. not using offline copies (hard copies, printed paper).

- **_This is what SGTO implementation in this library solves for, but note that is the responsibility of consuming applications (Estimation MEP, etc.) to interpret the quantities to infer material and labor. In other words, what the measurements represent in the real world is outside the scope of the SGTO library._**

### Annotation

Annotations are 2D objects shown on top of a drawing and that persist over sessions (saved in a database). Objects that are only temporarily included in a fabric canvas are not referred to as annotations (e.g. circles shown during auto count review).

Annotations are categorized into:

- **takeoff annotations**
  - these are the count, length and area takeoff annotations which are used as measurements for an estimate
- **non-takeoff annotations**
  - these may represent a user's remarks or other sorts of annotations which are not necessarily quantifiable, not used as measurements (notes, highlights, images, etc.)
- **workspace annotations**
  - these annotations define a scale for a particular area of the drawing (they influence the quantities of contained takeoff annotations)

See [Annotation](../annotations/model/src/lib/server/annotation-domain/annotation.ts) for the full list of annotation types.

**[AnnotationGroup](../annotations/model/src/lib/server/annotation-domain/annotation-group.ts)**

- is made up of 1 or more [Annotation](../annotations/model/src/lib/server/annotation-domain/annotation.ts)s
  - an annotation is always part of a group
- annotations are primarily grouped for the purposes of a measurement (grouping all the annotations that amount to a single set of quantities)
- this is how annotations are saved and retrieved from the server
- examples
  - a length takeoff annotation group, [AnnotationGroup](../annotations/model/src/lib/server/annotation-domain/annotation-group.ts)<[LengthTakeoffAnnotation](../annotations/model/src/lib/server/annotation-domain/annotations/length-takeoff-annotation.ts)>, is made up of [LengthTakeoffCircleAnnotation](../annotations/model/src/lib/server/annotation-domain/annotations/length-takeoff-annotation.ts)s (representing the points) and [LengthTakeoffLineAnnotation](../annotations/model/src/lib/server/annotation-domain/annotations/length-takeoff-annotation.ts)s (representing the segments)
  - a note annotation group, [AnnotationGroup](../annotations/model/src/lib/server/annotation-domain/annotation-group.ts)<[NoteAnnotation](../annotations/model/src/lib/server/annotation-domain/annotations/note-annotation.ts)>, is made up of a single annotation, a [NoteAnnotation](../annotations/model/src/lib/server/annotation-domain/annotations/note-annotation.ts)

**[UngroupedAnnotation](../annotations/model/src/lib/client/ungrouped-annotation.ts)**

- is a "flat" representation of an annotation that also includes properties that are only stored at the group level (e.g. description); this representation is only used on the client side to retain properties when mapped to fabric objects

**[FabricAnnotation](./model/src/lib/fabric-objects/annotation/fabric.annotation.ts)**

- is an instance of a [fabric object](https://fabric5.fabricjs.com/docs/fabric.Object.html) that represents an annotation

### Measurement

A [measurement](../measurements/model/src/server/measurement.ts) is a view into takeoff annotations groups (length, count and area) intended to only represent of information relevant to takeoff (inferring material and labor from measured quantities).

Example:

```json
// annotation group
{
  "id": "example-group-id1",
  "estimateLineItemId": "example-eli-id",
  // ...
  "annotations": [
    {
      "id": "example-annotation-id1",
      "type": "circle",
      "counted": true,
      // ...
    },
    {
      "id": "example-annotation-id2",
      "type": "line",
      "counted": true,
      "length": 10,
      // ...
    },
    {
      "id": "example-annotation-id3",
      "type": "circle",
      "counted": true,
      // ...
    },
  ]
}

// measurement
{
  "id": "example-group-id1",
  "takeoffId": "example-eli-id",
  // ...
  "count": 2,
  "length": 10,
  "area": 0,
}
```

### Tool

The term tool can refer to multiple concepts:

- [CanvasTool](./model//src/lib/canvas-tool.ts)
  - a canvas tool represents a particular workflow that requires interaction with a [Fabric Canvas](https://fabric5.fabricjs.com/docs/fabric.Canvas.html)
  - a single canvas tool can be active at a time
  - while most canvas tools create [Annotation]()s, this is not necessarily the case (for example, the [ScaleCalibrationTool]() is used to determine a scale from a known length)
- [CanvasToolHandler](./data-access/src/lib/framework/tools/tool.handler.ts)
  - a handler implements how a [CanvasTool](./model//src/lib/canvas-tool.ts) is hooked up to [Fabric Canvas](https://fabric5.fabricjs.com/docs/fabric.Canvas.html) events
  - example
    - [ManualCountTakeoffAnnotationToolHandler](./data-access/src/lib/framework/tools/manual-count-takeoff-annotation.tool-handler.ts) is the handler for [ManualCountTakeoffAnnotationTool](./model//src/lib/canvas-tool.ts). The handler listens to the "mouse up" event from the [Fabric Canvas](https://fabric5.fabricjs.com/docs/fabric.Canvas.html) in order to place a count with every click.
- toolbar buttons
  - [ToolbarButtonData](./feature/src/lib/components/toolbar-buttons/toolbar-buttons.component.ts) is the underlying data that drives buttons shown in SGTO toolbars
  - while most buttons activate [CanvasTool](./model//src/lib/canvas-tool.ts)s, this is not necessarily the case (for example, some buttons may just open a side panel)

It is best to avoid the term tool by itself because of its ambiguity.

### Background, annotation and foreground canvases

[CanvasComponent](./feature/src/lib/components/canvas/canvas.component.html) has 3 fabric canvases layered on top of each other:

- the **background canvas**
  - is always visible
  - it only renders the background image, the drawing
- the **annotation canvas**
  - is always visible (in front of the background canvas)
  - it renders annotations that are already committed
  - supports selection and manipulation of selected objects
- the **foreground canvas**
  - is only visible (in front of the annotation canvas) when a canvas tool is active
  - it only renders what is drawn with the active canvas tool
    - after an annotation tool is committed, the annotation objects are moved the annotation canvas
  - it does not support selection
    - ensures existing annotations cannot be manipulated when a canvas tool is active

The foreground canvas was initially introduced as a performance improvement: any change to objects on a fabric canvas requires re-rendering every object in view.

### Primary and secondary (detached) drawing windows

Applications that implement SGTO can open multiple windows (browser tabs) with distinct responsibilities.

- The **primary drawing window** offers the full SGTO functionality using [MainGraphicalTakeoffComponent](../graphical-takeoff-main/feature/src/lib/containers/main-graphical-takeoff/main-graphical-takeoff.component.ts).
  ![Primary Drawing Window example](./docs/assets/primary-application-window.webp)
  - There should only be a single window implementing this component.
- The **secondary drawing window** has limited SGTO functionality using [DetachedGraphicalTakeoffComponent](./feature/src/lib/containers/detached-graphical-takeoff/detached-graphical-takeoff.component.ts).
  ![Secondary Drawing Window example](./docs/assets/secondary-drawing-window.webp)
  - Multiple windows with this component can be opened (there is no limit, but there is a performance impact with every additional window).
  - Linked takeoff annotations are not interactive in secondary windows (users can still create and modify non-takeoff and unlinked takeoff annotations).
- Additionally, the **primary application window** refers to the window (browser tab) that shows estimation specific UI such as the audit trail.
  - in Estimation MEP
    ![Primary Application Window example](./docs/assets/primary-application-window.webp)
    - by default the audit trail is shown together with [MainGraphicalTakeoffComponent](../graphical-takeoff-main/feature/src/lib/containers/main-graphical-takeoff/main-graphical-takeoff.component.ts) - in this case the _primary application window_ is the same as the _primary drawing window_;
    - users can choose to split those into separate windows - in this case the _primary application window_ and the _primary drawing window_ are 2 distinct windows.
  - in Estimation Construct
    - the _primary application window_ and the _primary drawing window_ are always 2 distinct windows
