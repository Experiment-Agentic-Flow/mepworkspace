using liveCount_e2e.TestData;
using liveCount_e2e.TestData.LinkedLength.BasicDraw;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.UnlinkedManualCount.Split
{
  [Binding]
  internal class SplitUnlinkedManualCountFeatureSteps
  {
    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Data

    private static List<Imperial> commonData = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Imperial.json"));
    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private static List<Imperial> splitGroups = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/UnlinkedManualCount/Split/ImperialMetric.json"));
    private AnnotationProperties annotationPropertiesImperial = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[2];
    private Imperial imperialCommonTestValues = commonData[0];
    private Imperial imperialDefaultLayerStyle = commonData[1];
    private Imperial manualCount5CommonData = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/UnlinkedManualCount/Common/Common.json"))[0];
    private Imperial splitUnlinkedCountGroup1 = splitGroups[0];
    private Imperial splitUnlinkedCountGroup2 = splitGroups[1];
    private CanvasCoordinates xy105CanvasCoordinates = coordinates[12];
    private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];
    private CanvasCoordinates xy80CanvasCoordinates = coordinates[10];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];
    private CanvasCoordinates xy90CanvasCoordinates = coordinates[11];

    #endregion Data



    #region Constructor

    public SplitUnlinkedManualCountFeatureSteps
    (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasContextMenuHelper canvasContextMenuHelper,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      WaitHelper waitHelper
    )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    [Then(@"the estimator splits two points from the manual counted point group")]
    public void ThenTheEstimatorSplitsTwoPointsFromTheManualCountedPointGroup()
    {
      int[] xyCoords = {
        xy80CanvasCoordinates.xCoord, xy80CanvasCoordinates.yCoord,
        xy105CanvasCoordinates.xCoord, xy90CanvasCoordinates.yCoord
      };
      _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(xyCoords);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "split");
      _waitHelper.PowerNap("large");
    }

    [Then(@"the estimator validates the first unlinked length created by split via Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheFirstUnlinkedLengthCreatedBySplitViaAnnotationPropertiesSidePanel()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      Assert.Equal(imperialDefaultLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(imperialDefaultLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(manualCount5CommonData.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(annotationPropertiesImperial.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(imperialCommonTestValues.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal(splitUnlinkedCountGroup1.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
    }

    [Then(@"the estimator validates the second unlinked length created by split via Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheSecondUnlinkedLengthCreatedBySplitViaAnnotationPropertiesSidePanel()
    {
      int[] xyCoords = {
        xy250CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      Assert.Equal(imperialDefaultLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(imperialDefaultLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(manualCount5CommonData.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(annotationPropertiesImperial.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(imperialCommonTestValues.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal(splitUnlinkedCountGroup2.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
    }
  }
}
