<<<<<<< HEAD
=======
using MEP.automation.core.Helpers;
>>>>>>> develop
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using TechTalk.SpecFlow;
using Shouldly;
using MEP.automation.core.Helpers;

namespace liveCount_e2e.Steps.DrawingsPageSteps
{
  [Binding]
  class DrawingsPageSetScaleFeatureSteps
  {
    private DrawingsPage _drawingsPage;
    private DrawingsHelper _drawingsHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;
    public DrawingsPageSetScaleFeatureSteps
      (
      DrawingsPage drawingsPage,
      DrawingsHelper drawingsHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      WaitHelper waitHelper
      )
    {
      _drawingsPage = drawingsPage;
      _drawingsHelper = drawingsHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
    }

    [When(@"the estimator expands the Scale dropdown")]
    public void WhenIExpandTheScaleDropdown()
    {
      _drawingsPage.ClickDrawingScaleDropdownByIndex(1);
    }

    [Then(@"The default list of (.*) scales is present")]
    public void ThenTheDefaultListOfScalesIsPresent(string unitOfMeasure)
    {
      string[] ImperialDefaultScales = { "1/32\" = 1'", "1/16\" = 1'", "3/32\" = 1'", "1/8\" = 1'", "3/16\" = 1'", "1/4\" = 1'", "5/16\" = 1'", "3/8\" = 1'", "1/2\" = 1'", "5/8\" = 1'", "3/4\" = 1'", "7/8\" = 1'", "1\"=1'", "1\"=10'", "1\"=20'", "1\"=30'", "1\"=40'", "1\"=50'", "1\"=60'", "1\"=80'", "1\"=100'", "1 1/2\"=1'", "3\"=1'", "Not To Scale / Isometric"};
      string[] MetricDefaultScales = { "1 : 2500", "1 : 2000", "1 : 1000", "1 : 500", "1 : 250", "1 : 200", "1 : 125", "1 : 100", "1 : 75", "1 : 50", "1 : 25", "1 : 20", "1 : 10", "1 : 5", "1 : 1", "Not To Scale / Isometric" };

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          _drawingsHelper.ReturnTextDrawingPageScaleDropdownOptions().ShouldBe(ImperialDefaultScales);
          break;
        case "Metric (centimeters, meters)":
          _drawingsHelper.ReturnTextDrawingPageScaleDropdownOptions().ShouldBe(MetricDefaultScales);
          break;
        default:
          break;
      }
    }

    [When(@"the estimator assigns a drawing (.*) by the scale dropdown")]
    public void WhenIAssignADrawingByTheScaleDropdown(string scale)
    {
      _drawingsHelper.ClickScaleDropdownSelectScale(1, scale);
    }

    [When(@"the estimator leaves and then returns to the Drawings page")]
    public void WhenILeaveAndThenReturnToTheDrawingsPage()
    {
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _leftHandNavigationPanelPage.ClickDrawingsLink();
    }

    [Then(@"Assigned (.*) is retained for drawing")]
    public void ThenAssignedIsRetainedForDrawing(string scale)
    {
      _drawingsPage.IsScaleComboBoxPresent();
      _drawingsPage.ClickDrawingScaleDropdownByIndex(1);
      _drawingsPage.ReturnTextAssignedDrawingScale(0).ShouldBe(scale);
    }

    [When(@"the estimator sets (.*) for all drawings")]
    public void WhenISetForAllDrawings(string scale)
    {
      _drawingsHelper.SetSingleScaleMultipleDrawings(scale);
    }

    [Then(@"Assigned (.*) is retained for all drawings")]
    public void ThenAssignedIsRetainedForAllDrawings(string scale)
    {
      string[] AssignedScale = { scale, scale, scale, scale };
      _drawingsHelper.ReturnScaleTextAllDrawings().ShouldBe(AssignedScale);
    }

    [Then(@"The set scale button is disabled")]
    public void ThenTheSetScaleButtonIsDisabled()
    {
      _drawingsPage.IsSetScaleButtonDisabledVisible().ShouldBe(true);
    }
  }
}
