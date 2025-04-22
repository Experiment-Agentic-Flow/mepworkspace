# Shared Graphical Takeoff (SGTO)

The shared graphical takeoff (SGTO) libraries offer a graphical takeoff solution shared across multiple applications (LiveCount, Estimation MEP and Estimation Construct). SGTO is primarily concerned with measurements, calculating quantities based on takeoff annotations placed on a scaled drawing. What the measurements represent in the real world is outside the scope of the shared functionality; it is up to consuming applications (Estimation MEP, etc.) to interpret the quantities to infer material and labor.

## Features

### Multi-page run

_See public videos: [LiveCount: Multi Page Runs for Length Measurements](https://www.youtube.com/watch?v=9eruSWRjwuA) and [LiveCount: Multi Page Runs for Count Annotations](https://www.youtube.com/watch?v=4yYqMkan0Rc)_

Length and manual count [measurements (runs)](#measurement-run) can span across more than one drawing (page). Multi-page measurements are made up of multiple [annotation groups](#annotation), one per drawing $^{1}$.

Annotation groups that are part of a multi-page run have an additional property, `multiPageId`, that has the same value across the groups in the run.

- for a multi-page run, the `multiPageId` value is used as the [Measurement](../measurements/model/src/server/measurement.ts) `id` value (otherwise, the measurement id is simply the annotation group id).

A _continuation point_ is a point that links to the next or pervious annotation group and drawing of that measurement.

- Annotations that represent continuation points ([LengthTakeoffCircleAnnotation](../annotations/model/src/lib/server/annotation-domain/annotations/length-takeoff-annotation.ts) or [ManualCountTakeoffAnnotation](../annotations/model/src/lib/server/annotation-domain/annotations/manual-count-takeoff-annotation.ts)) have an additional property, `multiDrawingLink`. A [MultiDrawingLink](../annotations/model/src/lib/server/annotation-domain/annotations/common-annotation-props.ts) includes a cache of information related to the other groups in the run (group ids, drawing ids $^{2}$ and quantities). Using this cache, the total quantities of the measurement can be calculated from a single group. The annotation service calculates and updates this cache for all groups in a run whenever one of the groups is updated.

#### Example

<details>

```json
// annotation groups
[
  // annotation group on drawing 1
  {
    "id": "example-group-id1",
    "multiPageId": "example-multi-page-id",
    "drawingId": "example-drawing-id1",
    // ...
    "annotations": [
      {
        "type": "circle",
        // ...
      },
      {
        "type": "line",
        "length": 10,
        // ...
      },
      {
        // last annotation is a continuation point to drawing 2
        "type": "circle",
        "multiDrawingLink": {
          "linkRevisionId": "example-drawing-id2",
          "linkGroupId": "example-group-id2",
          "allCounts": [
            {
              "revisionId": "example-drawing-id1",
              "groupId": "example-group-id1",
              "length": 10,
              "count": 2,
              //...
            },
            {
              "revisionId": "example-drawing-id2",
              "groupId": "example-group-id2",
              "length": 100,
              "count": 2,
              //...
            },
            {
              "revisionId": "example-drawing-id3",
              "groupId": "example-group-id1",
              "length": 1000,
              "count": 2,
              //...
            },
          ]
          //...
        }
        // ...
      },
    ]
  },

  // annotation group on drawing 2
  {
    "id": "example-group-id2",
    "multiPageId": "example-multi-page-id",
    "drawingId": "example-drawing-id2",
    // ...
    "annotations": [
      {
        // first annotation of group 2 is a continuation point to drawing 1
        "type": "circle",
        "multiDrawingLink": {
          "linkRevisionId": "example-drawing-id1",
          "linkGroupId": "example-group-id1",
          "allCounts": [
            //... identical to allCounts of other continuation points
          ]
          //...
        }
        // ...
      },
      {
        "type": "line",
        "length": 100,
        // ...
      },
      {
        "type": "circle",
        // ...
      },
      {
        "type": "line",
        "length": 200,
        // ...
      },
      {
        // last annotation of group 2 is a continuation point to drawing 3
        "type": "circle",
        "multiDrawingLink": {
          "linkRevisionId": "example-drawing-id3",
          "linkGroupId": "example-group-id3",
          "allCounts": [
            //... identical to allCounts of other continuation points
          ]
          //...
        }
        // ...
      },
    ]
  },


  // annotation group on drawing 3
  {
    "id": "example-group-id3",
    "multiPageId": "example-multi-page-id",
    "drawingId": "example-drawing-id3",
    // ...
    "annotations": [
      {
        // first annotation of group 3 is a continuation point to drawing 2
        "type": "circle",
        "multiDrawingLink": {
          "linkRevisionId": "example-drawing-id2",
          "linkGroupId": "example-group-id2",
          "allCounts": [
            //... identical to allCounts of other continuation points
          ]
          //...
        }
        // ...
      },
      {
        "type": "line",
        "length": 1000,
        // ...
      },
      {
        "type": "circle",
        // ...
      }
    ]
  },
]

// measurement
{
  "id": "example-multi-page-id",
  "drawingIds": [
    "example-drawing-id1",
    "example-drawing-id2",
    "example-drawing-id3"
  ],
  "count": 7, // 2 + 3 + 2
  "length": 1310, // 10 + (100 + 200) + 1000
  "area": 0,
  // ...
}
```

</details>

#### Notes

$^{1}$ _Multi-page runs can continue back to a drawing that already has a group from the same run. This creates a new group on that drawing. As such it is more accurate to say a multi-page run is made up of 1 annotation group per continuation (rather than 1 per drawing)._

$^{2}$
_In the model [MultiDrawingLink](../annotations/model/src/lib/server/annotation-domain/annotations/common-annotation-props.ts) drawing ids are referred to as revision ids (naming carried over from old LiveCount implementation)._

### Adders and elevations

_See public videos: [LiveCount: Adders](https://www.youtube.com/watch?v=zP8xZerxUB8) and [LiveCount: Elevations](https://www.youtube.com/watch?v=1o3P-C0wApI)_

![Adder and elevation photos](./docs/assets/adder-elevation-photo.webp)

Adders and elevations represent two different ways to measure _vertical length_ with length takeoff measurements.

SGTO libs are designed to solve measurements on two dimensional floor plans. As such, unlike other lengths, adders and elevation are specified by the user as absolute values, instead of being calculated based on a drawing's scale.

#### Adders

An adder represents a straight vertical branch from a point. This creates a sort of T-shaped "junction".

Adder values are stored in the `adder` property of [LengthTakeoffCircleAnnotation](../annotations/model/src/lib/server/annotation-domain/annotations/length-takeoff-annotation.ts)s.

When calculating the total length of a measurement with adders, the adder values of all the points are just added on top of the scaled (horizontal) lengths.

##### Example

```
Top view:

 adder=5      adder=15
    v             v
O---O------O------O---O
  5    10    10     5


Side view:

O---O------O------O---O
  5 |             |
               15 |
                  |

Total length
  = 45
  = horizontal length + vertical length
  = (5 + 10 + 10 + 5) + (5 + 15)
```

<details>

```json
// annotation group
{
  "id": "example-annotation-group-id",
  "annotations": [
    { "type": "circle", "adder": 0, /*...*/ },
    { "type": "line", "length": 5, /*...*/ },
    { "type": "circle", "adder": 0, /*...*/ },
    { "type": "line", "length": 10, /*...*/ },
    { "type": "circle", "adder": 0, /*...*/ },
    { "type": "line", "length": 10, /*...*/ },
    { "type": "circle", "adder": 15, /*...*/ },
    { "type": "line", "length": 5, /*...*/ },
    { "type": "circle", "adder": 0, /*...*/ },
  ],
  // ...
}

// measurement
{
  "id": "example-annotation-group-id",
  "count": 5,
  "length": 45,
  "area": 0,
  // ...
}
```

</details>

#### Elevation

An elevation represents the height of a point and its next associated segment. This creates a sort of L-shaped "junction".

Elevation values are stored in the `elevation` property of [LengthTakeoffCircleAnnotation](../annotations/model/src/lib/server/annotation-domain/annotations/length-takeoff-annotation.ts)s and [LengthTakeoffLineAnnotation](../annotations/model/src/lib/server/annotation-domain/annotations/length-takeoff-annotation.ts)s.

When calculating the total length of a measurement with elevations, the added length of an elevation is always calculated relative to the previous point in the run (essentially it's the height differences that are being measured).

Additionally, unlike with adders, for every elevation change contributes one additional count to the total count.

##### Example

```
Top view:

elevation=5  elevation=-5
    v             v
O---X------O------x---O
  5    10    10     5


Side view:

    O------O------O       h: 5
  5 |             |
O---O          10 |       h: 0
                  |
                  O---O   h: -5

Total length
  = 40
  = horizontal length + vertical length
  = (5 + 10 + 10 + 5) + |0-5| + |5-(-5)|
  = (5 + 10 + 10 + 5) + (5 + 10)

Total count
  = 7 = 5 placed points + 2 elevation changes
```

<details>

```json
// annotation group
{
  "id": "example-annotation-group-id",
  "annotations": [
    { "type": "circle", "elevation":  0, /*...*/ },
    { "type": "line",   "elevation":  0, "length":  5, /*...*/ },
    { "type": "circle", "elevation":  5, /*...*/ },
    { "type": "line",   "elevation":  5, "length": 10, /*...*/ },
    { "type": "circle", "elevation":  5, /*...*/ },
    { "type": "line",   "elevation":  5, "length": 10, /*...*/ },
    { "type": "circle", "elevation": -5, /*...*/ },
    { "type": "line",   "elevation": -5, "length":  5, /*...*/ },
    { "type": "circle", "elevation": -5, /*...*/ },
  ],
  // ...
}

// measurement
{
  "id": "example-annotation-group-id",
  "count": 7, // 5 + 2
  "length": 40, // (5 + 10 + 10 + 5) + |0-5| + |5-(-5)|
  "area": 0,
  // ...
}
```

</details>

### Split and merge

See implementation epic [HON-10119](https://jira.trimble.tools/browse/HON-10119)

#### Split

A length or count takeoff annotation group can be split into 2 separate groups.

To persist the changes:

- the original group is **updated**
  - group id is retained (if the group to be split is linked, it is important to retain the group id so that the linked item does not need to update this reference)
  - some annotations are removed from the group
- a new group is **created**
  - is made up of the annotations removed from the original group

#### Merge

2 length takeoff annotation groups or 2 count takeoff annotation groups can be merged into 1 single group.

To persist the changes:

- one group is **updated**
  - group id is retained (if one of the groups is linked, it is important that the linked group retains the group id so that the linked item does not need to update this reference)
  - annotations are added, "transferred" from the other group
- the other group is **deleted**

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
  - these may represent a user's remarks or other sorts of annotations which are not necessarily quantifiable, not used directly as measurements (notes, highlights, images, etc.)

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

### Measurement (Run)

A [measurement](../measurements/model/src/server/measurement.ts) (also referred to as a _run_) is a view into takeoff annotations groups (length, count and area) intended to only represent of information relevant to takeoff (inferring material and labor from measured quantities).

#### Example

<details>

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

</details>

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
  ![Primary Drawing Window example](./docs/assets/primary-drawing-window.webp)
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
