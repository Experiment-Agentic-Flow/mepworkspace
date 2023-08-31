using System.IO;
using System.Collections.Generic;
using hcui_e2e.Helpers.Summary;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.TestData.Summary;
using Newtonsoft.Json;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.SummarySteps
{
  [Binding]
  public class SummarySteps
  {
    private readonly SummaryHelper _summaryHelper;
    private NavigationMenuPage _navigationMenuPage;

    private List<SummaryGridData> summaryDataList = JsonConvert.DeserializeObject<List<SummaryGridData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"));

    public SummarySteps(NavigationMenuPage navigationMenuPage, SummaryHelper summaryHelper)
    {
      _navigationMenuPage = navigationMenuPage;
      _summaryHelper = summaryHelper;
    }

    [Given(@"the estimator navigates to Summary")]
    [When(@"the estimator navigates to Summary")]
    public void WhenTheEstimatorNavigatesToSummary()
    {
      _navigationMenuPage.ClickSummaryLink();
    }

    [Then(@"the count based Custom item is displayed in Summary grid")]
    public void ThenTheCountBasedCustomItemIsDisplayedInSummaryGrid()
    {
      var _countBasedCustomItem = new List<SummaryGridData>() { summaryDataList[6] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("count based Custom Item", _countBasedCustomItem);
    }

    [Then(@"the length based Custom item is displayed in Summary grid")]
    public void ThenTheLengthBasedCustomItemIsDisplayedInSummaryGrid()
    {
      var _lengthBasedCustomItem = new List<SummaryGridData>() { summaryDataList[7] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("length based Custom Item", _lengthBasedCustomItem);
    }

    [Then(@"the count based Trade Service item is displayed in Summary grid")]
    public void ThenTheCountBasedTradeServiceItemIsDisplayedInSummaryGrid()
    {
      var _countBasedTradeServiceItem = new List<SummaryGridData>() { summaryDataList[8] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("count based Trade Service Item", _countBasedTradeServiceItem);
    }

    [Then(@"the length based Trade Service item is displayed in Summary grid")]
    public void ThenTheLengthBasedTradeServiceItemIsDisplayedInSummaryGrid()
    {
      var _lengthBasedTradeServiceItem = new List<SummaryGridData>() { summaryDataList[9] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("length based Trade Service Item", _lengthBasedTradeServiceItem);
    }

    [Then(@"the count based Item Library item is displayed in Summary grid")]
    public void ThenTheCountBasedItemLibraryItemIsDisplayedInSummaryGrid()
    {
      var _countBasedItemLibraryItem = new List<SummaryGridData>() { summaryDataList[10] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("count based Item Library Item", _countBasedItemLibraryItem);
    }

    [Then(@"the length based Item Library item is displayed in Summary grid")]
    public void ThenTheLengthBasedItemLibraryItemIsDisplayedInSummaryGrid()
    {
      var _lengthBasedItemLibraryItem = new List<SummaryGridData>() { summaryDataList[11] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("length based Item Library Item", _lengthBasedItemLibraryItem);
    }

    [Then(@"the count based Favorites item is displayed in Summary grid")]
    public void ThenTheCountBasedFavoritesItemIsDisplayedInSummaryGrid()
    {
      var _countBasedFavoritesItem = new List<SummaryGridData>() { summaryDataList[12] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("count based Favorites Item", _countBasedFavoritesItem);
    }

    [Then(@"the length based Favorites item is displayed in Summary grid")]
    public void ThenTheLengthBasedFavoritesItemIsDisplayedInSummaryGrid()
    {
      var _lengthBasedFavoritesItem = new List<SummaryGridData>() { summaryDataList[13] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("length based Favorites Item", _lengthBasedFavoritesItem);
    }

    [Then(@"the count only Assembly item is displayed in Summary grid")]
    public void ThenTheCountOnlyAssemblyItemIsDisplayedInSummaryGrid()
    {
      var _countOnlyAssemblyItem = new List<SummaryGridData>() { summaryDataList[14], summaryDataList[15], summaryDataList[16] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("count only Assembly Item", _countOnlyAssemblyItem);
    }

    [Then(@"the length only Assembly item is displayed in Summary grid")]
    public void ThenTheLengthOnlyAssemblyItemIsDisplayedInSummaryGrid()
    {
      var _lengthOnlyAssemblyItem = new List<SummaryGridData>() { summaryDataList[17], summaryDataList[18], summaryDataList[19] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("length only Assembly Item", _lengthOnlyAssemblyItem);
    }

    [Then(@"the length and count Assembly item is displayed in Summary grid")]
    public void ThenTheLengthAndCountAssemblyItemIsDisplayedInSummaryGrid()
    {
      var _lengthAndCountAssemblyItem = new List<SummaryGridData>() { summaryDataList[20], summaryDataList[21], summaryDataList[22], summaryDataList[23], summaryDataList[24] };
      _summaryHelper.CommonStepsToVerifyTheItemDetailsInTheSummaryGrid("length and count Assembly Item", _lengthAndCountAssemblyItem);
    }

  }
}
