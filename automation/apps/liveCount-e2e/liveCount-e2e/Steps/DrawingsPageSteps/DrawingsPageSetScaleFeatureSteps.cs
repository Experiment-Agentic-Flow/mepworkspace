using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using liveCount_e2e.Pages;
using TechTalk.SpecFlow;
using Shouldly;

namespace liveCount_e2e.Steps.DrawingsPageSteps
{
  [Binding]
  class DrawingsPageSetScaleFeatureSteps
  {
    private DrawingsPage _drawingsPage;
    private DrawingsHelper _drawingsHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;

    public DrawingsPageSetScaleFeatureSteps
      (
      DrawingsPage drawingsPage,
      DrawingsHelper drawingsHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage
      )
    {
      _drawingsPage = drawingsPage;
      _drawingsHelper = drawingsHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
    }

    [When(@"I expand the Scale dropdown")]
    public void WhenIExpandTheScaleDropdown()
    {
      _drawingsPage.ClickDrawingScaleByIndex(1);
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

    [When(@"I assign a drawing (.*) for (.*) by the scale dropdown")]
    public void WhenIAssignADrawingForByTheScaleDropdown(int pages, string scale)
    {
      _drawingsPage.SelectScale(pages, scale);
    }

    [When(@"I assign a drawing (.*) by the scale dropdown")]
    public void WhenIAssignADrawingByTheScaleDropdown(string scale)
    {
      _drawingsPage.SelectScale(1, scale);
    }

    [When(@"I leave and then return to the Drawings page")]
    public void WhenILeaveAndThenReturnToTheDrawingsPage()
    {
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _leftHandNavigationPanelPage.ClickDrawingsLink();
    }

    [Then(@"Assigned (.*) is retained for drawing")]
    public void ThenAssignedIsRetainedForDrawing(string scale)
    {
      _drawingsPage.IsScaleComboBoxPresent();
      _drawingsPage.ClickDrawingScaleByIndex(1);
      _drawingsPage.ReturnTextAssignedDrawingScale(0).ShouldBe(scale);
    }

    [When(@"I set (.*) for all drawings")]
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
