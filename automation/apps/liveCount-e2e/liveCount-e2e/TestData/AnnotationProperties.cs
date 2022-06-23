namespace liveCount_e2e.TestData
{
  class AnnotationProperties
  {
    // common to all annotations
    public string defaultLayer { get; set; }
    public string defaultStyle { get; set; }
    public string annotationType { get; set; }
    public string userName { get; set; }

    // Linked state : Annotations - area, manual count, length
    public string linkedState { get; set; }

    // Total Length : Annotation - length, dimension
    public string totalLengthImperial { get; set; }
    public string totalLengthMetric { get; set; }

    // Total Segments : Annotation - length
    public string totalSegments { get; set; }

    // Total Count : Annotation - manual count, length
    public string totalCount { get; set; }

    // Vertical Length : adders, elevation
    public string adders { get; set; }
    public string elevation { get; set; }

    // Area : Annotations - area, polygon, rectangle, circle
    public string areaImperial { get; set; }
    public string areaMetric { get; set; }

    // Perimeter : Annotations - area, polygon, rectangle, circle
    public string perimeterImperial { get; set; }
    public string perimeterMetric { get; set; }

    // WorkspaceName : Annotations - rectangular workspace, polygon workspace
    public string workspaceName { get; set; }

    // WorkspaceScale : rectangular workspace, polygon workspace
    public string workspaceScale { get; set; }

    // NoteText : Annotation - note
    public string noteText { get; set; }

    //L
  }
}
