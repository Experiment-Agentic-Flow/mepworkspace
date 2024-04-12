using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using liveCount_e2e.TestData.NoteData;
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

    private static List<NoteData> data = JsonConvert.DeserializeObject<List<NoteData>>(File.ReadAllText(@"TestData/NoteData/NoteData.json"));
    private NoteData _text = data[0];
    private CanvasCoordinates xy100CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[1];
    private CanvasCoordinates xy150CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[5];
    private CanvasCoordinates xy200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];
    private CanvasCoordinates xy250CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[3];
    private CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];

    #endregion Data

    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private SecondaryDrawingWindowHelper _secondaryDrawingWindowHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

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

    #endregion Constructor

    [Then(@"the estimator closes the detached drawing window")]
    public void ThenTheEstimatorClosesTheDetachedDrawingWindow()
    {
      _secondaryDrawingWindowHelper.CloseOpenSecondaryDrawingTabs();
      Thread.Sleep(3000);
    }

    [Then(@"the estimator selects the annotation on the primary drawing window")]
    public void ThenTheEstimatorSelectsTheAnnotationOnThePrimaryDrawingWindow()
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,
        //end xy
        //62,
        xy85CanvasCoordinates.yCoord,
      };
      _secondaryDrawingWindowHelper.SwitchToSecondaryDrawingWindowTab(0);
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      Thread.Sleep(4000);
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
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

    [When(@"the estimator draws a freehand highlighter on secondary window using default layer and style")]
    public void WhenTheEstimatorDrawsAFreehandHighlighterOnSecondaryWindowUsingDefaultLayerAndStyle()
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

    [When(@"the estimator draws a line highlighter on secondary window using default layer and style")]
    public void WhenTheEstimatorDrawsALineHighlighterOnSecondaryWindowUsingDefaultLayerAndStyle()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord,
        xy250CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord
      };
      Thread.Sleep(3000);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("LineHighlighter", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the estimator draws a note on secondary window using default layer and style")]
    public void WhenTheEstimatorDrawsANoteOnSecondaryWindowUsingDefaultLayerAndStyle()
    {
      int[] xyCoords = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };
      int[] xyCoords1 = { xy200CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };

      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Note", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EnterNoteTextCanvasAnnotation(_text.noteText);
      _waitHelper.PowerNap();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
    }

    [When(@"the estimator draws an unlinked area annotation on secondary window using default layer and style")]
    public void WhenTheEstimatorDrawsAnUnlinkedAreaAnnotationOnSecondaryWindowUsingDefaultLayerAndStyle()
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
      _waitHelper.PowerNap("large");
    }

    [When(@"the estimator draws an unlinked count annotation on secondary window using default layer and style")]
    public void WhenTheEstimatorDrawsAnUnlinkedCountAnnotationOnSecondaryWindowUsingDefaultLayerAndStyle()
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

    [When(@"the estimator draws an unlinked length annotation on secondary window using default layer and style")]
    public void WhenTheEstimatorDrawsAnUnlinkedLengthAnnotationOnSecondaryWindowUsingDefaultLayerAndStyle()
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

    [When(@"the estimator draws a polygon on secondary window using default layer and style")]
    public void WhenTheEstimatorDrawsAPolygonOnSecondaryWindowUsingDefaultLayerAndStyle()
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

    [When(@"the estimator draws a rectangle on secondary window using default layer and style")]
    public void WhenTheEstimatorDrawsARectangleOnSecondaryWindowUsingDefaultLayerAndStyle()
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
  }
}
