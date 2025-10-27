using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using OpenQA.Selenium.Interactions;
using Xunit;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class CanvasMeasurementSummaryHelper
  {
    private ActionsHelper _actionsHelper;
    private CanvasMeasurementSummaryPage _canvasMeasurementSummaryPage;

    public CanvasMeasurementSummaryHelper(CanvasMeasurementSummaryPage canvasMeasurementSummaryPage, ActionsHelper actionsHelper)
    {
      _actionsHelper = actionsHelper;
      _canvasMeasurementSummaryPage = canvasMeasurementSummaryPage;
    }

    public MeasurementSummaryFields MeasurementSummaryReturnTextHelper(int rowIndex, MeasurementSummaryOptions options)
    {
      var summary = new MeasurementSummaryFields();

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
      if (options.GetAll || options.IncludeWorkspace) summary.Workspace = _canvasMeasurementSummaryPage.ReturnWorkspaceValue(rowIndex);

      return summary;
    }

    public void RightClickRowAndFindInDrawing(int rowIndex)
    {
      _canvasMeasurementSummaryPage.MoveToRowByIndex(rowIndex);
      _actionsHelper.RightClick();
      _canvasMeasurementSummaryPage.ClickFindOnDrawing();
    }

    public void ValidateAnnotationInMeasurementSummary
      (
      int rowIndex,
      MeasurementSummaryOptions options,
      string expectedLayer = null,
      string expectedDrawingName = null,
      string expectedAnnotationDescription = null,
      string expectedAnnotationType = null,
      string expectedArea = null,
      string expectedCount = null,
      string expectedIsLinked = null,
      string expectedItemDescription = null,
      string expectedLength = null,
      string expectedUOM = null,
      string[] expectedUserName = null,
      string expectedWorkspace = null
      )
    {
      MeasurementSummaryFields summary = MeasurementSummaryReturnTextHelper(rowIndex, options);

      if (expectedLayer != null)
        Assert.Equal(expectedLayer, summary.Layer);

      if (expectedDrawingName != null)
        Assert.Equal(expectedDrawingName, summary.DrawingName);

      if (expectedAnnotationDescription != null)
        Assert.Equal(expectedAnnotationDescription, summary.AnnotationDescription);

      if (expectedAnnotationType != null)
        Assert.Equal(expectedAnnotationType, summary.AnnotationType);

      if (expectedArea != null)
        Assert.Equal(expectedArea, summary.Area);

      if (expectedCount != null)
        Assert.Equal(expectedCount, summary.Count);

      if (expectedIsLinked != null)
        Assert.Equal(expectedIsLinked, summary.IsLinked);

      if (expectedItemDescription != null)
        Assert.Equal(expectedItemDescription, summary.ItemDescription);

      if (expectedLength != null)
        Assert.Equal(expectedLength, summary.Length);

      if (expectedUOM != null)
        Assert.Equal(expectedUOM, summary.UOM);

      if (expectedUserName != null)
        Assert.Contains(summary.UserName, expectedUserName);

      if (expectedWorkspace != null)
        Assert.Equal(expectedWorkspace, summary.Workspace);
    }
  }
}
