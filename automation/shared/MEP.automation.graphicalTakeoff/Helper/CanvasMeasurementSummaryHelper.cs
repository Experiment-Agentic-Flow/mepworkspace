using MEP.automation.core;
using MEP.automation.graphicalTakeoff.Pages;
using System.Collections.Generic;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class CanvasMeasurementSummaryHelper
  {
    private CanvasMeasurementSummaryPage _canvasMeasurementSummaryPage;
    private WebDriverManager _webDriverManager;

    public CanvasMeasurementSummaryHelper(WebDriverManager WebDriverManager)
    {
      _canvasMeasurementSummaryPage = new CanvasMeasurementSummaryPage(_webDriverManager);
    }

    // Reference link for method below
    // https://www.tpointtech.com/csharp-named-and-optional-arguments?

    public Dictionary<string, string> MeasurementSummaryReturnTextHelper(int rowIndex, bool getAll = false,
    bool includeLayer = false,
    bool includeDrawingName = false,
    bool includeAnnotationDescription = false,
    bool includeAnnotationType = false,
    bool includeArea = false,
    bool includeCount = false,
    bool includeIsLinked = false,
    bool includeItemDescription = false,
    bool includeLength = false,
    bool includeUom = false,
    bool includeUserName = false)
    {
      var values = new Dictionary<string, string>();

      if (getAll || includeLayer) values["Layer"] = _canvasMeasurementSummaryPage.ReturnLayerValue(rowIndex);
      if (getAll || includeDrawingName) values["DrawingName"] = _canvasMeasurementSummaryPage.ReturnDrawingNameValue(rowIndex);
      if (getAll || includeAnnotationDescription) values["AnnotationDescription"] = _canvasMeasurementSummaryPage.ReturnAnnotationDescriptionValue(rowIndex);
      if (getAll || includeAnnotationType) values["AnnotationType"] = _canvasMeasurementSummaryPage.ReturnAnnotationTypeValue(rowIndex);
      if (getAll || includeArea) values["Area"] = _canvasMeasurementSummaryPage.ReturnAreaValue(rowIndex);
      if (getAll || includeCount) values["Count"] = _canvasMeasurementSummaryPage.ReturnCountValue(rowIndex);
      if (getAll || includeIsLinked) values["IsLinked"] = _canvasMeasurementSummaryPage.ReturnIsLinkedValue(rowIndex);
      if (getAll || includeItemDescription) values["ItemDescription"] = _canvasMeasurementSummaryPage.ReturnItemDescriptionValue(rowIndex);
      if (getAll || includeLength) values["Length"] = _canvasMeasurementSummaryPage.ReturnLengthValue(rowIndex);
      if (getAll || includeUom) values["UOM"] = _canvasMeasurementSummaryPage.ReturnUomValue(rowIndex);
      if (getAll || includeUserName) values["UserName"] = _canvasMeasurementSummaryPage.ReturnUserNameValue(rowIndex);

      return values;
    }
  }
}
