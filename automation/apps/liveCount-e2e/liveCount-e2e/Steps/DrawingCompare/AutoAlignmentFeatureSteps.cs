using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.DrawingCompare.Common;
using MEP.automation.core.Helpers;
using MEP.automation.drawingCompare.Helper;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;


namespace liveCount_e2e.Steps.DrawingCompare
{
  [Binding]
  internal class AutoAlignmentFeatureSteps
  {
    //Coordinate Data
    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    CanvasCoordinates xy100CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[1];
    CanvasCoordinates xy300CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[4];
    CanvasCoordinates xy500CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[13];
    CanvasCoordinates xy700CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[16];

    //Annotation Properties Data - Common
    DrawingCompareCommon drawingCompareCommon = JsonConvert.DeserializeObject<List<DrawingCompareCommon>>(File.ReadAllText(@"TestData/DrawingCompare/Common/Common.json"))[0];

    //Annotation Properties Data - Imperial

    //Annotation Properties Data - Metric

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasDrawingDropdownHelper _canvasDrawingDropdownHelper;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private DrawingCompareHelper _drawingCompareHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffWorkspaceHelper _graphicalTakeoffWorkspaceHelper;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private SettingsStyleHelper _settingsStyleHelper;
    private WaitHelper _waitHelper;

    public AutoAlignmentFeatureSteps
  (
    CanvasAnnotationHelper canvasAnnotationHelper,
    CanvasContextMenuHelper canvasContextMenuHelper,
    CanvasDrawingDropdownPage canvasDrawingDropdownPage,
    CanvasDrawingDropdownHelper canvasDrawingDropdownHelper,
    CanvasLayerHelper canvasLayerHelper,
    CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
    DrawingCompareHelper drawingCompareHelper,
    GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
    GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
    GraphicalTakeoffWorkspaceHelper graphicalTakeoffWorkspaceHelper,
    HeaderPage headerpage,
    LeftHandNavigationPanelPage leftHandNavigationPanelPage,
    SettingsStyleHelper settingsStyleHelper,
    WaitHelper waitHelper
  )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasDrawingDropdownHelper = canvasDrawingDropdownHelper;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _drawingCompareHelper = drawingCompareHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffWorkspaceHelper = graphicalTakeoffWorkspaceHelper;
      _headerPage = headerpage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _settingsStyleHelper = settingsStyleHelper;
      _waitHelper = waitHelper;
    }
    [When(@"the estimator performs a drawing compare with auto alignment")]
    public void WhenTheEstimatorPerformsADrawingCompareWithAutoAlignment()
    {
      int[] xyCoords1 = { 360, 45 };
      int[] xyCoords2 = { 1555, 800 };
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _drawingCompareHelper.PerformBasicDrawingCompareAutoManualAlignment("autoAlignment", xyCoords1, xyCoords2);
    }

    [Then(@"the estimator validates the first drawing used in compare obtains _old prefix")]
    public void ThenTheEstimatorValidatesTheFirstDrawingUsedInCompareObtains_OldPrefix()
    {
      _canvasDrawingDropdownHelper.ExpandCanvasDrawingDropdownSelectDrawingByindex(0);
      Assert.Equal(drawingCompareCommon.oldDrawingName, _canvasDrawingDropdownPage.GetTextActiveDrawingName());
    }
  }
}
