using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using liveCount_e2e.TestData.Note.BasicDraw;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using System.Threading;
using TechTalk.SpecFlow;


namespace liveCount_e2e.Steps.SecondaryDrawingWindow.SyncFromSecondaryToPrimary
{
  [Binding]
  public class SyncDrawnAnnotationsFromSecondaryToPrimaryFeatureSteps
  {
    #region Data
    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    CanvasCoordinates xy100CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[1];
    CanvasCoordinates xy150CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[5];
    CanvasCoordinates xy200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];
    CanvasCoordinates xy250CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[3];
    Common annotationPropertiesNote = JsonConvert.DeserializeObject<List<Common>>(File.ReadAllText(@"TestData/Note/BasicDraw/Common.json"))[0];
    #endregion

    #region Private Variables
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private SecondaryDrawingWindowHelper _secondaryDrawingWindowHelper;
    private WaitHelper _waitHelper;
    #endregion

    #region Constructor
    public SyncDrawnAnnotationsFromSecondaryToPrimaryFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     SecondaryDrawingWindowHelper secondaryDrawingWindowHelper,
     WaitHelper waitHelper
     )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _secondaryDrawingWindowHelper = secondaryDrawingWindowHelper;
      _waitHelper = waitHelper;
    }
    #endregion

    [When(@"the estimator draws an unlinked area annotation on seconadry window using default layer and style")]
    public void WhenTheEstimatorDrawsAnUnlinkedAreaAnnotationOnSeconadryWindowUsingDefaultLayerAndStyle()
    {
      int[] xyCoords = {
        //xy coordonates
        xy85CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord,xy250CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord,xy250CanvasCoordinates.yCoord,
      };
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedArea", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [Then(@"the estimator selects the annotation on the primary drawing window")]
    public void ThenTheEstimatorSelectsTheAnnotationOnThePrimaryDrawingWindow()
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,
        //end xy
        70,
      };
      _secondaryDrawingWindowHelper.SwitchToSecondaryDrawingWindowTab(0);
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      Thread.Sleep(4000);
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    [Then(@"the estimator closes the detached drawing window")]
    public void ThenTheEstimatorClosesTheDetachedDrawingWindow()
    {
      _secondaryDrawingWindowHelper.CloseOpenSecondaryDrawingTabs();
      Thread.Sleep(3000);
    }

    [When(@"the estimator draws an unlinked count annotation on seconadry window using default layer and style")]
    public void WhenTheEstimatorDrawsAnUnlinkedCountAnnotationOnSeconadryWindowUsingDefaultLayerAndStyle()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy100CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy150CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
      };
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedManualCount", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the estimator draws an unlinked length annotation on seconadry window using default layer and style")]
    public void WhenTheEstimatorDrawsAnUnlinkedLengthAnnotationOnSeconadryWindowUsingDefaultLayerAndStyle()
    {
      int[] xyCoords = {

        xy85CanvasCoordinates.xCoord,  xy85CanvasCoordinates.yCoord,
        xy100CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
      };
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedLength", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }


    [When(@"the estimator draws a polygon on seconadry window using default layer and style")]
    public void WhenTheEstimatorDrawsAPolygonOnSeconadryWindowUsingDefaultLayerAndStyle()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,  xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy250CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord,  xy250CanvasCoordinates.yCoord,
      };
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Polygon", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the estimator draws a rectangle on seconadry window using default layer and style")]
    public void WhenTheEstimatorDrawsARectangleOnSeconadryWindowUsingDefaultLayerAndStyle()
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //end xy
        xy200CanvasCoordinates.xCoord,
        xy200CanvasCoordinates.yCoord
      };
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Rectangle", "ClickAndDrag", xyCoords);
    }

    [When(@"the estimator draws a note on seconadry window using default layer and style")]
    public void WhenTheEstimatorDrawsANoteOnSeconadryWindowUsingDefaultLayerAndStyle()
    {
      int[] xyCoords = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };
      int[] xyCoords1 = { xy200CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };

      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Note", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EnterNoteTextCanvasAnnotation(annotationPropertiesNote.noteText);
      _waitHelper.PowerNap();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
    }

    [When(@"the estimator draws a line highlighter on seconadry window using default layer and style")]
    public void WhenTheEstimatorDrawsALineHighlighterOnSeconadryWindowUsingDefaultLayerAndStyle()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord,
        xy250CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord
      };
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("LineHighlighter", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the estimator draws a freehand highlighter on seconadry window using default layer and style")]
    public void WhenTheEstimatorDrawsAFreehandHighlighterOnSeconadryWindowUsingDefaultLayerAndStyle()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord,
        xy250CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord
      };
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("FreehandHighlighter", "ClickAndDrag", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the estimator draws a circle on secondary window using default layer and style")]
    public void WhenTheEstimatorDrawsACircleOnSecondaryWindowUsingDefaultLayerAndStyle()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
      };
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Circle", "ClickAndDrag", xyCoords);
    }

  }
}
