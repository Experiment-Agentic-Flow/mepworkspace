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

    [Then(@"the estimator creates and retrieves a named view on different drawings")]
    public void ThenTheEstimatorCreatesAndRetrievesANamedViewOnDifferentDrawings()
    {
      PointCoords[] selectCoords = { new(85, 85) };

      // Create Named View and validate name and drawing on side pane
      _namedViewHelper.CreateNamedView("View 2");
      _assertHelper.NamedViewAssertHelper("View 2", "MultiPageDrawing1", 1);

      // Retrieve Named View after changing drawing and validate annotation type selected
      _canvasDrawingDropdownHelper.ExpandCanvasDrawingDropdownSelectDrawingByindex(1);
      _waitHelper.PowerNap("large");
      _namedViewHelper.RetrieveSavedViewByIndex(1);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
    }

    [Then(@"the estimator deletes the named view")]
    public void ThenTheEstimatorDeletesTheNamedView()
    {
      _namedViewHelper.DeleteNamedViewByIndex(0);
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal("'View 1' successfully deleted", _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [When(@"the estimator creates and retrieves a named view on the same drawing")]
    public void WhenTheEstimatorCreatesAndRetrievesANamedViewOnTheSameDrawing()
    {
      PointCoords[] xyPointCoords = { new(85, 85), new(150, 85), new(250, 85) };
      PointCoords[] selectCoords = { new(85, 85) };

      // Create Job with Drawings and draws annotation for selection on retrieval of named view
      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();

      // Create Named View and validate name and drawing on side pane
      _namedViewHelper.CreateNamedView("View 1");
      _assertHelper.NamedViewAssertHelper("View 1", "MultiPageDrawing1", 0);

      // Create Named View and validate duplicate name warning
      _namedViewHelper.CreateDuplicateNamedView("View 1");
      Assert.Equal("Please enter a unique name", _canvasLeftHandNavigationToolbarPage.ReturnTextDuplicatedNamedViewWarning());

      // Retrieve Named View after chaging zoom level and validates annotation type selected
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickFitToWindowButton();
      _waitHelper.PowerNap("large");
      _namedViewHelper.RetrieveSavedViewByIndex(0);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
    }

    #endregion Scenario: Create a named view and retrieve the view on drawing
  }
}
