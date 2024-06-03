using liveCount_e2e.TestData.NamedViews.Common;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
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
    private CanvasDrawingDropdownHelper _canvasDrawingDropdownHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private WaitHelper _waitHelper;
    private Common namedViewCommonTestValues = JsonConvert.DeserializeObject<List<Common>>(File.ReadAllText(@"TestData/NamedViews/Common/Common.json"))[0];

    public CreateNamedViewsFeatureSteps
     (
      CanvasDrawingDropdownHelper canvasDrawingDropdownHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     WaitHelper waitHelper
     )
    {
      _canvasDrawingDropdownHelper = canvasDrawingDropdownHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _waitHelper = waitHelper;
    }

    [Then(@"the estimator clicks on the saved named view")]
    public void ThenTheEstimatorClicksOnTheSavedNamedView()
    {
      _canvasLeftHandNavigationToolbarPage.ClickSavedNamedViewText(0);
      _canvasLeftHandNavigationToolbarPage.ClickNamedViewsCloseButton();
    }

    [Then(@"the estimator creates a duplicate named view")]
    public void ThenTheEstimatorCreatesADuplicateNamedView()
    {
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickNamedViewsTextField();
      _canvasLeftHandNavigationToolbarPage.SendKeysNamedViewsTextField(namedViewCommonTestValues.namedView1);
      _canvasLeftHandNavigationToolbarPage.ClickNamedViewsSaveButton();
      _waitHelper.PowerNap();
    }

    [Then(@"the estimator switches to drawing two and retrieves the saved view")]
    public void ThenTheEstimatorSwitchesToDrawingTwoAndRetrievesTheSavedView()
    {
      _canvasDrawingDropdownHelper.ExpandCanvasDrawingDropdownSelectDrawingByindex(1);
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickSavedNamedViewText(0);
      _canvasLeftHandNavigationToolbarPage.ClickNamedViewsCloseButton();
    }

    [Then(@"the estimator validates the named view is added to the side panel list")]
    public void ThenTheEstimatorValidatesTheNamedViewIsAddedToTheSidePanelList()
    {
      Assert.Equal(namedViewCommonTestValues.namedView1, _canvasLeftHandNavigationToolbarPage.ReturnTextSavedNamedView(0));
    }

    [Then(@"the estimator validates the named view warning message")]
    public void ThenTheEstimatorValidatesTheNamedViewWarningMessage()
    {
      Assert.Equal(namedViewCommonTestValues.duplicateNamedViewWarning, _canvasLeftHandNavigationToolbarPage.ReturnTextDuplicatedNamedViewWarning());
    }

    [When(@"the estimator creates a named view")]
    public void WhenTheEstimatorCreatesANamedView()
    {
      _canvasLeftHandNavigationToolbarPage.ClickNamedViewsButton();
      _canvasLeftHandNavigationToolbarPage.ClickNamedViewsTextField();
      _canvasLeftHandNavigationToolbarPage.SendKeysNamedViewsTextField(namedViewCommonTestValues.namedView1);
      _canvasLeftHandNavigationToolbarPage.ClickNamedViewsSaveButton();
      _waitHelper.PowerNap("large");
    }

    [When(@"the estimator launches takeoff")]
    public void WhenTheEstimatorLaunchesTakeoff()
    {
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
    }

    [When(@"the estimator sets canvas view to Fit to Window")]
    public void WhenTheEstimatorSetsCanvasViewToFitToWindow()
    {
      _canvasLeftHandNavigationToolbarPage.ClickFitToWindowButton();
    }
  }
}
