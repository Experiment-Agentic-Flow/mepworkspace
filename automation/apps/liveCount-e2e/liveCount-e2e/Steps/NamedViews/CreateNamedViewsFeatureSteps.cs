using liveCount_e2e.Helper;
using liveCount_e2e.TestData.CommonAnnotationData;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.NamedViews
{
  [Binding]
  public class CreateNamedViewsFeatureSteps
  {
    #region Common Annotation Data

    private static CommonAnnotationData _expectedAnnotationType;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));

    #endregion Common Annotation Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasDrawingDropdownHelper _canvasDrawingDropdownHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasToasterPage _canvasToasterPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private NamedViewHelper _namedViewHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public CreateNamedViewsFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasDrawingDropdownHelper canvasDrawingDropdownHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     CanvasToasterPage canvasToasterPage,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     LC_AssertHelper assertHelper,
     NamedViewHelper namedViewHelper,
     WaitHelper waitHelper
     )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasDrawingDropdownHelper = canvasDrawingDropdownHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasToasterPage = canvasToasterPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _namedViewHelper = namedViewHelper;
      _waitHelper = waitHelper;
      _expectedAnnotationType = common[17];
    }

    #endregion Constructor

    #region Scenario: Create a named view and retrieve the view on drawing

    [Given(@"the estimator creates a named view, View A on multipage drawing one")]
    public void GivenTheEstimatorCreatesANamedViewViewAOnMultipageDrawingOne()
    {
      PointCoords[] xyPointCoords = { new(85, 85), new(150, 85), new(250, 85) };

      // Create Job with Drawings and draws annotation for selection on access of named view
      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();

      // Create Named View and validate name and drawing on side panel
      _namedViewHelper.CreateNamedView("View A");
      _assertHelper.NamedViewAssertHelper("View A", "MultiPageDrawing1", 0);

      // Create Named View and validate duplicate name warning
      _namedViewHelper.CreateDuplicateNamedView("View A");
      Assert.Equal("Please enter a unique name", _canvasLeftHandNavigationToolbarPage.ReturnTextDuplicatedNamedViewWarning());
    }

    [When(@"the estimator accesses the named view, View A from multipage drawing one")]
    public void WhenTheEstimatorAccessesTheNamedViewViewAFromMultipageDrawingOne()
    {
      // Access Named View after chaging zoom level

      // sleep added to wait for the named view to be saved and populate side panel before interacting with the zoom controls
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickFitToWindowButton();
      // sleep added to allow canvas to adjust to the zoom level before accessing the named view
      _waitHelper.PowerNap("large");
      _namedViewHelper.AccessSavedNamedViewByIndex(0);
    }

    [Then(@"estimator is able to select the annotation on multipage drawing one")]
    public void ThenEstimatorIsAbleToSelectTheAnnotationOnMultipageDrawingOne()
    {
      // After accessing the named view, validate the annotation type selected
      PointCoords[] selectCoords = { new(85, 85) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
    }

    [Then(@"given the estimator creates a named view, View B on multipage drawing one")]
    public void ThenGivenTheEstimatorCreatesANamedViewViewBOnMultipageDrawingOne()
    {
      // Create Named View and validate name and drawing on side panel
      _namedViewHelper.CreateNamedView("View B");
      _assertHelper.NamedViewAssertHelper("View B", "MultiPageDrawing1", 1);
    }


    [When(@"the estimator accesses the named view, View B from multipage drawing two")]
    public void WhenTheEstimatorAccessesTheNamedViewViewBFromMultipageDrawingTwo()
    {
      // Access Named View after changing drawing 
      _canvasDrawingDropdownHelper.ExpandCanvasDrawingDropdownSelectDrawingByindex(1);
      // sleep added to allow page to load and become functional before accessing the named view
      _waitHelper.PowerNap("large");
      _namedViewHelper.AccessSavedNamedViewByIndex(1);
    }

    [Then(@"when the estimator deletes named view, View A from drawing one")]
    public void ThenWhenTheEstimatorDeletesNamedViewViewAFromDrawingOne()
    {
      _namedViewHelper.DeleteNamedViewByIndex(0);
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal("'View A' successfully deleted", _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    #endregion Scenario: Create a named view and retrieve the view on drawing
  }
}
