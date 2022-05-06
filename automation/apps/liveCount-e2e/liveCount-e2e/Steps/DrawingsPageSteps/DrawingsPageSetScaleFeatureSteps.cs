using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using liveCount_e2e.Pages;
using TechTalk.SpecFlow;
using Shouldly;
using System.Threading;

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

      _drawingsPage.ClickDrawingScaleByIndex();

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

    [When(@"I assign a drawing (.*) by the scale dropdown")]
    public void WhenIAssignADrawingByTheScaleDropdown(string scale)
    {
      _drawingsPage.SelectScale(scale);
    }

    [When(@"I leave and then return to the Drawings page")]
    public void WhenILeaveAndThenReturnToTheDrawingsPage()
    {
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _leftHandNavigationPanelPage.ClickDrawingsLink();
    }

    [Then(@"Assigned scale is retained for all drawings")]
    public void ThenAssignedScaleIsRetainedForAllDrawings()
    {
      _drawingsPage.IsScaleComboBoxPresent();
      // need to fix method as the locator is not returning any text
      _drawingsPage.ReturnTextAssignedDrawingScale(1).ShouldBe("123");
    }

    [When(@"I set scale for all drawings")]
    public void WhenISetScaleForAllDrawings()
    {
  
    }

    [When(@"I set scale for (.*) selected drawings")]
    public void WhenISetScaleForSelectedDrawings(int p0)
    {
   
    }

    [Then(@"The non selected drawings have no set scale")]
    public void ThenTheNonSelectedDrawingsHaveNoSetScale()
    {

    }

    [Then(@"The set scale button is disabled")]
    public void ThenTheSetScaleButtonIsDisabled()
    {
  
    }

  }
}
