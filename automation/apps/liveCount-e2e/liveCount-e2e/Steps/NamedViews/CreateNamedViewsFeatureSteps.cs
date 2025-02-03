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

    [Given(@"the estimator creates named View A on drawing one")]
    public void GivenTheEstimatorCreatesNamedViewAOnDrawingOne()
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

    [Then(@"estimator is able to select the annotation on drawing one")]
    public void ThenEstimatorIsAbleToSelectTheAnnotationOnDrawingOne()
    {
      // After accessing the named view, validate the annotation type selected
      PointCoords[] selectCoords = { new(85, 85) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
    }

    [Then(@"given the estimator creates named View B on drawing one")]
    public void ThenGivenTheEstimatorCreatesNamedViewBOnDrawingOne()
    {
      // Create Named View and validate name and drawing on side panel
      _namedViewHelper.CreateNamedView("View B");
      _waitHelper.PowerNap("large");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickNamedViewsButton();
      _waitHelper.PowerNap("large");
      _assertHelper.NamedViewAssertHelper("View B", "MultiPageDrawing1", 1);
    }

    [Then(@"when the estimator deletes View A from drawing one")]
    public void ThenWhenTheEstimatorDeletesViewAFromDrawingOne()
    {
      _namedViewHelper.DeleteNamedViewByIndex(0);
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal("'View A' successfully deleted", _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [When(@"the estimator accesses named View A from drawing one")]
    public void WhenTheEstimatorAccessesNamedViewAFromDrawingOne()
    {
      // Access Named View after chaging zoom level
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickNamedViewsButton();
      _namedViewHelper.AccessSavedNamedViewByIndex(0);
    }

    [When(@"the estimator accesses named View B from drawing two")]
    public void WhenTheEstimatorAccessesNamedViewBFromDrawingTwo()
    {
      // Access Named View after changing drawing
      _canvasDrawingDropdownHelper.ExpandCanvasDrawingDropdownSelectDrawingByindex(1);
      // cannot remove this sleep , it is necessary for the test to pass
      // tried waiting for the side toolbar to be enabled but it did not work
      // tried waiting for the spinner to be invisible but it did not work
      // will create a follow up ticket to investigate this
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.WaitForVisibilityOfCloseLeftHandSidePanelButton();
      _namedViewHelper.AccessSavedNamedViewByIndex(1);
    }

    #endregion Scenario: Create a named view and retrieve the view on drawing
  }
}
