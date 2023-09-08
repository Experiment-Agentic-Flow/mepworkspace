using hcui_e2e.Helpers.Summary;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.Pages.Summary;
using hcui_e2e.TestData.Summary;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.SummarySteps
{
  [Binding]
  public class SummarySteps
  {
    private readonly SummaryHelper _summaryHelper;
    private NavigationMenuPage _navigationMenuPage;
    private ProjectHelper _projectHelper;
    private SummaryPage _summaryPage;
    private List<SummaryGridData> summaryDataList = JsonConvert.DeserializeObject<List<SummaryGridData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"));

    public SummarySteps(NavigationMenuPage navigationMenuPage, SummaryHelper summaryHelper, ProjectHelper projectHelper, SummaryPage summaryPage)
    {
      _navigationMenuPage = navigationMenuPage;
      _summaryHelper = summaryHelper;
      _projectHelper = projectHelper;
      _summaryHelper = summaryHelper;
      _summaryPage = summaryPage;
    }

    [Given(@"the estimator view the notification of empty labor item")]
    [When(@"the estimator view the notification of empty labor item")]
    public void GivenTheEstimatorViewTheNotificationOfEmptyLaborItem()
    {
      _summaryHelper.ApplyEmptyLaborNotification();
    }

    [Then(@"the correct number of filtered items is displayed in Summary grid")]
    public void ThenTheCorrectNumberOfFilteredItemsIsDisplayedInSummaryGrid()
    {
      Assert.Equal(1, _summaryPage.ReturnNoOfRowsInSummaryGrid());
    }

    [Then(@"the correct number of items is displayed in Summary grid")]
    public void ThenTheCorrectNumberOfItemsIsDisplayedInSummaryGrid()
    {
      Assert.Equal(4, _summaryPage.ReturnNoOfRowsInSummaryGrid());
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the count based Custom item is displayed in Summary grid")]
    public void ThenTheCountBasedCustomItemIsDisplayedInSummaryGrid()
    {
      var _countBasedCustomItem = new List<SummaryGridData>() { summaryDataList[0] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("count based Custom Item", _countBasedCustomItem);
    }

    [Then(@"the count based Favorites item is displayed in Summary grid")]
    public void ThenTheCountBasedFavoritesItemIsDisplayedInSummaryGrid()
    {
      var _countBasedFavoritesItem = new List<SummaryGridData>() { summaryDataList[6] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("count based Favorites Item", _countBasedFavoritesItem);
    }

    [Then(@"the count based Item Library item is displayed in Summary grid")]
    public void ThenTheCountBasedItemLibraryItemIsDisplayedInSummaryGrid()
    {
      var _countBasedItemLibraryItem = new List<SummaryGridData>() { summaryDataList[4] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("count based Item Library Item", _countBasedItemLibraryItem);
    }

    [Then(@"the count based Trade Service item is displayed in Summary grid")]
    public void ThenTheCountBasedTradeServiceItemIsDisplayedInSummaryGrid()
    {
      var _countBasedTradeServiceItem = new List<SummaryGridData>() { summaryDataList[2] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("count based Trade Service Item", _countBasedTradeServiceItem);
    }

    [Then(@"the count only Assembly item is displayed in Summary grid")]
    public void ThenTheCountOnlyAssemblyItemIsDisplayedInSummaryGrid()
    {
      var _countOnlyAssemblyItem = new List<SummaryGridData>() { summaryDataList[8], summaryDataList[9], summaryDataList[10] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("count only Assembly Item", _countOnlyAssemblyItem);
    }

    [Then(@"the length and count Assembly item is displayed in Summary grid")]
    public void ThenTheLengthAndCountAssemblyItemIsDisplayedInSummaryGrid()
    {
      var _lengthAndCountAssemblyItem = new List<SummaryGridData>() { summaryDataList[14], summaryDataList[15], summaryDataList[16], summaryDataList[17], summaryDataList[18] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("length and count Assembly Item", _lengthAndCountAssemblyItem);
    }

    [Then(@"the length based Custom item is displayed in Summary grid")]
    public void ThenTheLengthBasedCustomItemIsDisplayedInSummaryGrid()
    {
      var _lengthBasedCustomItem = new List<SummaryGridData>() { summaryDataList[1] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("length based Custom Item", _lengthBasedCustomItem);
    }

    [Then(@"the length based Custom item with empty labor is displayed in Summary grid")]
    public void ThenTheLengthBasedCustomItemWithEmptyLaborIsDisplayedInSummaryGrid()
    {
      var _lengthBasedCustomItemWithEmptyLabor = new List<SummaryGridData>() { summaryDataList[20] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("length based Custom Item", _lengthBasedCustomItemWithEmptyLabor);
    }

    [Then(@"the length based Custom item with empty price is displayed in Summary grid")]
    public void ThenTheLengthBasedCustomItemWithEmptyPriceIsDisplayedInSummaryGrid()
    {
      var _lengthBasedCustomItemWithEmptyPrice = new List<SummaryGridData>() { summaryDataList[19] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("length based Custom Item", _lengthBasedCustomItemWithEmptyPrice);
    }

    [Then(@"the length based Favorites item is displayed in Summary grid")]
    public void ThenTheLengthBasedFavoritesItemIsDisplayedInSummaryGrid()
    {
      var _lengthBasedFavoritesItem = new List<SummaryGridData>() { summaryDataList[7] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("length based Favorites Item", _lengthBasedFavoritesItem);
    }

    [Then(@"the length based Item Library item is displayed in Summary grid")]
    public void ThenTheLengthBasedItemLibraryItemIsDisplayedInSummaryGrid()
    {
      var _lengthBasedItemLibraryItem = new List<SummaryGridData>() { summaryDataList[5] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("length based Item Library Item", _lengthBasedItemLibraryItem);
    }

    [Then(@"the length based Trade Service item is displayed in Summary grid")]
    public void ThenTheLengthBasedTradeServiceItemIsDisplayedInSummaryGrid()
    {
      var _lengthBasedTradeServiceItem = new List<SummaryGridData>() { summaryDataList[3] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("length based Trade Service Item", _lengthBasedTradeServiceItem);
    }

    [Then(@"the length only Assembly item is displayed in Summary grid")]
    public void ThenTheLengthOnlyAssemblyItemIsDisplayedInSummaryGrid()
    {
      var _lengthOnlyAssemblyItem = new List<SummaryGridData>() { summaryDataList[11], summaryDataList[12], summaryDataList[13] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("length only Assembly Item", _lengthOnlyAssemblyItem);
    }

    [When(@"the estimator clears out the applied filter")]
    public void WhenTheEstimatorClearsOutTheAppliedFilter()
    {
      _summaryHelper.ClearEmptyPriceNotification();
    }

    [Given(@"the estimator navigates to Summary")]
    [When(@"the estimator navigates to Summary")]
    public void WhenTheEstimatorNavigatesToSummary()
    {
      _navigationMenuPage.ClickSummaryLink();
    }

    [Given(@"the estimator view the notification of empty price item")]
    [When(@"the estimator view the notification of empty price item")]
    public void WhenTheEstimatorViewTheNotificationOfEmptyPriceItem()
    {
      _summaryHelper.ApplyEmptyPriceNotification();
    }
  }
}
