using hcui_e2e.Helpers.Summary;
using hcui_e2e.Pages.Summary;
using hcui_e2e.TestData.Summary;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.SummarySteps
{
  [Binding]
  public class EditItemDicsountMultiplierSteps
  {
    private ProjectHelper _projectHelper;
    private SummaryPage _summaryPage;
    private SummaryHelper _summaryHelper;
    private WaitHelper _waitHelper;

    private SummaryGridData _summaryDataForCustomItems = JsonConvert.DeserializeObject<List<SummaryGridData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"))[0];
    private SummaryGridData _summaryDataForContentSearchItems = JsonConvert.DeserializeObject<List<SummaryGridData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"))[1];
    private SummaryGridData _summaryDataForAssemblyItems = JsonConvert.DeserializeObject<List<SummaryGridData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"))[5];

    private int[] xyCoords = { 0, 0, 500, 0 };

    public EditItemDicsountMultiplierSteps(ProjectHelper projectHelper, SummaryHelper summaryHelper, SummaryPage summaryPage, WaitHelper waitHelper)
    {
      _projectHelper = projectHelper;
      _summaryHelper = summaryHelper;
      _summaryPage = summaryPage;
      _waitHelper = waitHelper;
    }

    [When(@"the estimator edits discount multiplier for the custom item")]
    public void WhenTheEstimatorEditsDiscountMultiplierForTheCustomItem()
    {
      _summaryHelper.UpdateDiscountMultiplier(_summaryDataForCustomItems.UpdatedDiscountMultiplier, 16, false);
    }

    [Then(@"the net price,total price on grid and total price on the footer for the custom item is correct")]
    public void ThenTheNetPriceTotalPriceOnGridAndTotalPriceOnTheFooterForTheCustomItemIsCorrect()
    {
      AssertHelper(_summaryDataForCustomItems.UpdatedNetPrice, _summaryDataForCustomItems.UpdatedTotalPrice,
        _summaryDataForCustomItems.UpdatedTotalPriceOnFooter, false);
    }

    [When(@"the estimator edits discount multiplier for the content search item")]
    public void WhenTheEstimatorEditsDiscountMultiplierForTheContentSearchItem()
    {
      _summaryHelper.UpdateDiscountMultiplier(_summaryDataForContentSearchItems.UpdatedDiscountMultiplier, 16, false);
    }

    [Then(@"the net price,total price on grid and total price on the footer for the content search item is correct")]
    public void ThenTheNetPriceTotalPriceOnGridAndTotalPriceOnTheFooterForTheContentSearchItemIsCorrect()
    {
      AssertHelper(_summaryDataForContentSearchItems.UpdatedNetPrice, _summaryDataForContentSearchItems.UpdatedTotalPrice,
        _summaryDataForContentSearchItems.UpdatedTotalPriceOnFooter, false);
    }

    [When(@"the estimator edits discount multiplier for the assembly item")]
    public void WhenTheEstimatorEditsDiscountMultiplierForTheAssemblyItem()
    {
      _summaryHelper.UpdateDiscountMultiplier(_summaryDataForAssemblyItems.UpdatedDiscountMultiplier, 16, false);
    }

    [Then(@"the net price,total price on grid and total price on the footer for the assembly item is correct")]
    public void ThenTheNetPriceTotalPriceOnGridAndTotalPriceOnTheFooterForTheAssemblyItemIsCorrect()
    {
      AssertHelper(_summaryDataForAssemblyItems.UpdatedNetPrice, _summaryDataForAssemblyItems.UpdatedTotalPrice,
        _summaryDataForAssemblyItems.UpdatedTotalPriceOnFooter, false);
    }

    private void AssertHelper(string discountMultiplier, string totalPrice, string totalPriceInFooter, bool scroll)
    {
      _waitHelper.PowerNap("large");
      if (scroll)
      {
        _summaryPage.MoveSummaryScrollbarToRight(xyCoords);
      }
      Assert.Equal(discountMultiplier, _summaryPage.ReturnTextForNetPrice(0));
      Assert.Equal(totalPrice, _summaryPage.ReturnTextForTotalPrice(0));
      Assert.Equal(totalPriceInFooter, _summaryPage.ReturnTotalPriceInFooter());
      _projectHelper.DeleteAllProjects();
    }
  }
}
