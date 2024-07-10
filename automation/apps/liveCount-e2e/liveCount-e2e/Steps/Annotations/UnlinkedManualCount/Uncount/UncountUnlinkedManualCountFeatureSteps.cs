using liveCount_e2e.TestData.ManualCountData;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.UnlinkedManualCount.Uncount
{
  [Binding]
  internal class UncountUnlinkedManualCountFeatureSteps
  {
    #region Canvas Coordinates Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CanvasCoordinates xy150CanvasCoordinates = coordinates[5];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Canvas Coordinates Data

    #region Manual Count Data

    private static List<ManualCountData> data = JsonConvert.DeserializeObject<List<ManualCountData>>(File.ReadAllText(@"TestData/ManualCountData/ManualCountData.json"));
    private ManualCountData uncountUnlinkedManualPoint = data[4];

    #endregion Manual Count Data

    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;

    #endregion Private Variables

    #region Constructor

    public UncountUnlinkedManualCountFeatureSteps
    (
      CanvasAnnotationHelper canvasAnnotationHelper,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
    )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }

    #endregion Constructor

    [Then(@"the estimator validates the point group when one point is uncounted by annotation properties")]
    public void ThenTheEstimatorValidatesThePointGroupWhenOnePointIsUncountedByAnnotationProperties()
    {
      int[] xyCoords = {
        xy150CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitForIncludeInCheckBoxToBeVisible();
      _graphicalTakeoffAnnotationSidePanelPage.ClickIncludeInCheckBox();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal(uncountUnlinkedManualPoint.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
      _graphicalTakeoffAnnotationSidePanelPage.WaitForIncludeInCheckBoxToBeVisible();
      Assert.False(_graphicalTakeoffAnnotationSidePanelPage.ReturnIsSelectedIncludeInCheckbox());
    }
  }
}
