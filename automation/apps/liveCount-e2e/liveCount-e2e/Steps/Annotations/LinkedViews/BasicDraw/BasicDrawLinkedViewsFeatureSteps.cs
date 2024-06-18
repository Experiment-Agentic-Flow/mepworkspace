using liveCount_e2e.Helper;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.LinkedViews.BasicDraw
{
  [Binding]
  class BasicDrawLinkedViewsFeatureSteps
  {
    //Coordinate Data
    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    CanvasCoordinates xy200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];
    CanvasCoordinates xy250CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[3];

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSnackbarPage _canvasSnackbarPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private WaitHelper _waitHelper;

    public BasicDrawLinkedViewsFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasContextMenuPage canvasContextMenuPage,
     CanvasDrawingDropdownPage canvasDrawingDropdownPage,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSnackbarPage canvasSnackbarPage,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     WaitHelper waitHelper
     )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSnackbarPage = canvasSnackbarPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _waitHelper = waitHelper;
    }

    [When(@"the estimator draws a linked view on same drawing")]
    public void WhenTheEstimatorDrawsALinkedViewOnSameDrawing()
    {
      int[] xyCoords = {xy85CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord};
      int[] xyCoords1 = { xy200CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };

      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("LinkedView", "Click", xyCoords);
      _canvasSnackbarPage.ClickSnackbarNextButton();
      _canvasLeftHandNavigationToolbarPage.ClickFitToWindowButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
    }

    [When(@"the estimator retrieves the linked view on same drawing")]
    public void WhenTheEstimatorRetrievesTheLinkedViewOnSameDrawing()
    {
      int[] xyCoords = { xy250CanvasCoordinates.xCoord, xy250CanvasCoordinates.yCoord };
      int[] xyCoords1 = { xy200CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };

      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
      // small nap to allow mouse movement to complete and flyout link to be displayed
      _waitHelper.PowerNap("medium");
      _graphicalTakeoffAnnotationPage.ClickFollowTakeoffLink();
      // small nap to allow saved view to be retrieved and canvas refresh
      _waitHelper.PowerNap("medium");
    }
    [Then(@"the estimator validates the context menu is shown for linked view at retirieved location")]
    public void ThenTheEstimatorValidatesTheContextMenuIsShownForLinkedViewAtRetirievedLocation()
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordRightClick(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord);
      Assert.True(_canvasContextMenuPage.IsContextMenuVisible());
    }

    [When(@"the estimator draws a linked view across two drawings")]
    public void WhenTheEstimatorDrawsALinkedViewAcrossTwoDrawings()
    {
      int[] xyCoords = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };
      int[] xyCoords1 = { xy200CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };
      int[] xyCoords2 = { xy250CanvasCoordinates.xCoord, xy250CanvasCoordinates.yCoord };

      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      // draws  linked view on drawing 1
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("LinkedView", "Click", xyCoords);
      // changes to drawing 2 and sets view
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      // draws linked view on drawing 2
      _canvasSnackbarPage.ClickSnackbarNextButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
      // must move off linked view annotation to have link be displayed on move back to annotation
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords2);

    }

    [When(@"the estimator retrieves the linked view on drawing one")]
    public void WhenTheEstimatorRetrievesTheLinkedViewOnDrawingOne()
    {
      int[] xyCoords1 = { xy200CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };

      // move back to linked view to display link and retrieve view
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
      // small nap to allow mouse movement to complete and flyout link to be displayed
      _waitHelper.PowerNap("medium");
      _graphicalTakeoffAnnotationPage.ClickFollowTakeoffLink();
      // small nap to allow saved view to be retrieved and canvas refresh
      _waitHelper.PowerNap("medium");
    }
  }
}
