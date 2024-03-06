using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.ManualCountData;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.LinkedManualCount.Split
{
  [Binding]
  internal class SplitLinkedManualCountFeatureSteps
  {
    #region Canvas Coordinates

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Canvas Coordinates

    #region Common Annotation Data

    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private CommonAnnotationData defaultStyleLayer = common[15];
    private CommonAnnotationData linked = common[13];
    private CommonAnnotationData type = common[4];
    private CommonAnnotationData unLinked = common[14];
    private CommonAnnotationData user = common[0];

    #endregion Common Annotation Data

    #region Manual Count Data

    private static List<ManualCountData> data = JsonConvert.DeserializeObject<List<ManualCountData>>(File.ReadAllText(@"TestData/ManualCountData/ManualCountData.json"));

    private ManualCountData splitUnlinkedCountGroup1 = data[2];
    private ManualCountData splitUnlinkedCountGroup2 = data[3];

    #endregion Manual Count Data

    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;

    #endregion Private Variables

    #region Constructor

    public SplitLinkedManualCountFeatureSteps
    (
      CanvasAnnotationHelper canvasAnnotationHelper,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
    )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }

    #endregion Constructor

    [Then(@"the estimator validates the first linked point group created by split via Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheFirstLinkedPointGroupCreatedBySplitViaAnnotationPropertiesSidePanel()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      Assert.Equal(defaultStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(linked.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(user.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal(splitUnlinkedCountGroup1.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
    }

    [Then(@"the estimator validates the second unlinked point group created by split via Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheSecondUnlinkedPointGroupCreatedBySplitViaAnnotationPropertiesSidePanel()
    {
      int[] xyCoords = {
        xy250CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      Assert.Equal(defaultStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(unLinked.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(user.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal(splitUnlinkedCountGroup2.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
    }
  }
}
