using MEP.automation.graphicalTakeoff.Pages;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class CanvasMeasurementSummaryHelper
  {
    private CanvasMeasurementSummaryPage _canvasMeasurementSummaryPage;

    public CanvasMeasurementSummaryHelper(CanvasMeasurementSummaryPage canvasMeasurementSummaryPage)
    {
      _canvasMeasurementSummaryPage = canvasMeasurementSummaryPage;
    }

    public MeasurementSummary MeasurementSummaryReturnTextHelper(int rowIndex, MeasurementSummaryOptions options)
    {
      var summary = new MeasurementSummary();

      if (options.GetAll || options.IncludeLayer) summary.Layer = _canvasMeasurementSummaryPage.ReturnLayerValue(rowIndex);
      if (options.GetAll || options.IncludeDrawingName) summary.DrawingName = _canvasMeasurementSummaryPage.ReturnDrawingNameValue(rowIndex);
      if (options.GetAll || options.IncludeAnnotationDescription) summary.AnnotationDescription = _canvasMeasurementSummaryPage.ReturnAnnotationDescriptionValue(rowIndex);
      if (options.GetAll || options.IncludeAnnotationType) summary.AnnotationType = _canvasMeasurementSummaryPage.ReturnAnnotationTypeValue(rowIndex);
      if (options.GetAll || options.IncludeArea) summary.Area = _canvasMeasurementSummaryPage.ReturnAreaValue(rowIndex);
      if (options.GetAll || options.IncludeCount) summary.Count = _canvasMeasurementSummaryPage.ReturnCountValue(rowIndex);
      if (options.GetAll || options.IncludeIsLinked) summary.IsLinked = _canvasMeasurementSummaryPage.ReturnIsLinkedValue(rowIndex);
      if (options.GetAll || options.IncludeItemDescription) summary.ItemDescription = _canvasMeasurementSummaryPage.ReturnItemDescriptionValue(rowIndex);
      if (options.GetAll || options.IncludeLength) summary.Length = _canvasMeasurementSummaryPage.ReturnLengthValue(rowIndex);
      if (options.GetAll || options.IncludeUOM) summary.UOM = _canvasMeasurementSummaryPage.ReturnUomValue(rowIndex);
      if (options.GetAll || options.IncludeUserName) summary.UserName = _canvasMeasurementSummaryPage.ReturnUserNameValue(rowIndex);

      return summary;
    }
  }

  public class MeasurementSummary
  {
    public string AnnotationDescription { get; set; }
    public string AnnotationType { get; set; }
    public string Area { get; set; }
    public string Count { get; set; }
    public string DrawingName { get; set; }
    public string IsLinked { get; set; }
    public string ItemDescription { get; set; }
    public string Layer { get; set; }
    public string Length { get; set; }
    public string UOM { get; set; }
    public string UserName { get; set; }
  }

  public class MeasurementSummaryOptions
  {
    public bool GetAll { get; set; } = false;
    public bool IncludeAnnotationDescription { get; set; } = false;
    public bool IncludeAnnotationType { get; set; } = false;
    public bool IncludeArea { get; set; } = false;
    public bool IncludeCount { get; set; } = false;
    public bool IncludeDrawingName { get; set; } = false;
    public bool IncludeIsLinked { get; set; } = false;
    public bool IncludeItemDescription { get; set; } = false;
    public bool IncludeLayer { get; set; } = false;
    public bool IncludeLength { get; set; } = false;
    public bool IncludeUOM { get; set; } = false;
    public bool IncludeUserName { get; set; } = false;
  }
}
