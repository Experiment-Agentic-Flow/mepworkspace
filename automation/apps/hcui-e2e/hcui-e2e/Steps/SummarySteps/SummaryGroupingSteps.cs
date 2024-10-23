using hcui_e2e.Helpers.Summary;
using hcui_e2e.Pages.Summary;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.SummarySteps
{
  [Binding]
  public class SummaryGroupingSteps
  {
    private readonly SummaryHelper _summaryHelper;
    private SummaryPage _summaryPage;
    private WaitHelper _waitHelper;

    private List<EstimateLineItemData> summaryDataList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"));

    public SummaryGroupingSteps(
      SummaryHelper summaryHelper,
      SummaryPage summaryPage, WaitHelper waitHelper
      )
    {
      _summaryHelper = summaryHelper;
      _summaryHelper = summaryHelper;
      _summaryPage = summaryPage;
      _waitHelper = waitHelper;
    }

    [Then(@"the summary grid grouping is displayed with all the Drawings")]
    public void ThenTheSummaryGridGroupingIsDisplayedWithAllTheDrawings()
    {
      var _countBasedAssemblyItem = new List<EstimateLineItemData>() { summaryDataList[25], summaryDataList[24], summaryDataList[23] };
      _summaryHelper.VerifyMultipleRowsInTheSummaryGridWithGrouping(_countBasedAssemblyItem);
      _summaryHelper.VerifySummaryFooterPriceAndLabor(summaryDataList[25].TotalLaborInFooter, summaryDataList[25].TotalPriceInFooter, false);
    }

    [Then(@"the summary grid grouping is displayed with No Drawing")]
    public void ThenTheSummaryGridGroupingIsDisplayedWithNoDrawing()
    {
      var _countBasedAssemblyItem = new List<EstimateLineItemData>() { summaryDataList[24] };
      _summaryHelper.VerifyMultipleRowsInTheSummaryGridWithGrouping(_countBasedAssemblyItem);
      _summaryHelper.VerifySummaryFooterPriceAndLabor(summaryDataList[24].TotalLaborInFooter, summaryDataList[24].TotalPriceInFooter, false);
    }

    [Then(@"the summary grid grouping is displayed with Supplier")]
    public void ThenTheSummaryGridGroupingIsDisplayedWithSupplier()
    {
      var _supplierBasedGroupedItems = new List<EstimateLineItemData>() { summaryDataList[37], summaryDataList[38] };
      _summaryHelper.VerifyMultipleRowsInTheSummaryGridWithSupplierGrouping(_supplierBasedGroupedItems);
      _summaryHelper.VerifySummaryFooterPriceAndLabor(summaryDataList[37].TotalLaborInFooter, summaryDataList[37].TotalPriceInFooter, false);
    }

    [Then(@"the summary grid grouping is displayed with Supplier for graphical")]
    public void ThenTheSummaryGridGroupingIsDisplayedWithSupplierForGraphical()
    {
      var _supplierBasedGroupedItems = new List<EstimateLineItemData>() { summaryDataList[39], summaryDataList[40] };
      _summaryHelper.VerifyMultipleRowsInTheSummaryGridWithSupplierGrouping(_supplierBasedGroupedItems);
      _summaryHelper.VerifySummaryFooterPriceAndLabor(summaryDataList[39].TotalLaborInFooter, summaryDataList[39].TotalPriceInFooter, false);
    }

    [Then(@"the summary grid grouping is displayed with WBS")]
    public void ThenTheSummaryGridGroupingIsDisplayedWithWBS()
    {
      var _wbsBasedGroupedItems = new List<EstimateLineItemData>() { summaryDataList[33], summaryDataList[34], summaryDataList[35] };
      _summaryHelper.VerifyMultipleRowsInTheSummaryGridWithWBSGrouping(_wbsBasedGroupedItems);
      _summaryHelper.VerifySummaryFooterPriceAndLabor(summaryDataList[33].TotalLaborInFooter, summaryDataList[33].TotalPriceInFooter, false);
    }

    [Then(@"the summary grid grouping is displayed with Manufacturer for Graphical")]
    public void ThenTheSummaryGridGroupingIsDisplayedWithManufacturerForGraphical()
    {
      var _countBasedAssemblyItem = new List<EstimateLineItemData>() { summaryDataList[44], summaryDataList[45], summaryDataList[46] };
      _summaryHelper.VerifyMultipleRowsInTheSummaryGridWithManufacturerGrouping(_countBasedAssemblyItem);
      _summaryHelper.VerifySummaryFooterPriceAndLabor(summaryDataList[44].TotalLaborInFooter, summaryDataList[44].TotalPriceInFooter, false);
    }

    [Then(@"the summary grid grouping is displayed with Material")]
    public void ThenTheSummaryGridGroupingIsDisplayedWithMaterial()
    {
      var _materialBasedGroupedItems = new List<EstimateLineItemData>() { summaryDataList[58], summaryDataList[59] };
      _summaryHelper.VerifyMultipleRowsInTheSummaryGridWithMaterialGrouping(_materialBasedGroupedItems);
      _summaryHelper.VerifySummaryFooterPriceAndLabor(summaryDataList[58].TotalLaborInFooter, summaryDataList[59].TotalPriceInFooter, false);
    }

    [Then(@"the summary grid grouping is displayed with Material for Graphical")]
    public void ThenTheSummaryGridGroupingIsDisplayedWithMaterialForGraphical()
    {
      var _materialBasedGroupedItems = new List<EstimateLineItemData>() { summaryDataList[60], summaryDataList[61] };
      _summaryHelper.VerifyMultipleRowsInTheSummaryGridWithMaterialGrouping(_materialBasedGroupedItems);
      _summaryHelper.VerifySummaryFooterPriceAndLabor(summaryDataList[60].TotalLaborInFooter, summaryDataList[60].TotalPriceInFooter, false);
    }

    [Then(@"the summary grid grouping is displayed with Manufacturer")]
    public void ThenTheSummaryGridGroupingIsDisplayedWithManufacturer()
    {
      var _countBasedAssemblyItem = new List<EstimateLineItemData>() { summaryDataList[47], summaryDataList[48], summaryDataList[49] };
      _summaryHelper.VerifyMultipleRowsInTheSummaryGridWithManufacturerGrouping(_countBasedAssemblyItem);
      _summaryHelper.VerifySummaryFooterPriceAndLabor(summaryDataList[47].TotalLaborInFooter, summaryDataList[47].TotalPriceInFooter, false);
    }

    [Then(@"the summary grid grouping is displayed with Item Type")]
    public void ThenTheSummaryGridGroupingIsDisplayedWithItemType()
    {
      var _countBasedAssemblyItem = new List<EstimateLineItemData>() { summaryDataList[50], summaryDataList[51], summaryDataList[52] };
      _summaryHelper.VerifyMultipleRowsInTheSummaryGridWithItemTypeGrouping(_countBasedAssemblyItem);
      _summaryHelper.VerifySummaryFooterPriceAndLabor(summaryDataList[50].TotalLaborInFooter, summaryDataList[50].TotalPriceInFooter, false);
    }

    [Then(@"the summary grid grouping is displayed with Item Type for Graphical")]
    public void ThenTheSummaryGridGroupingIsDisplayedWithItemTypeForGraphical()
    {
      var _countBasedAssemblyItem = new List<EstimateLineItemData>() { summaryDataList[53], summaryDataList[54], summaryDataList[55] };
      _summaryHelper.VerifyMultipleRowsInTheSummaryGridWithItemTypeGrouping(_countBasedAssemblyItem);
      _summaryHelper.VerifySummaryFooterPriceAndLabor(summaryDataList[53].TotalLaborInFooter, summaryDataList[53].TotalPriceInFooter, false);
    }

    [When(@"the estimator clear the applied group by Drawing")]
    public void WhenTheEstimatorClearTheAppliedGroupByDrawing()
    {
      WhenTheEstimatorGroupByDrawing();
      _summaryPage.ClickColumnGrouping();
      _summaryPage.IsIconTrashEnabled();
      _waitHelper.PowerNap("large");
      _summaryPage.ClickIconTrash();
      _waitHelper.PowerNap("large");
      _summaryPage.ClickColumnGrouping();
    }

    [When(@"the estimator group by Drawing")]
    public void WhenTheEstimatorGroupByDrawing()
    {
      _summaryPage.ClickColumnGrouping();
      _summaryPage.ClickGroupItemSelectorDropdown();
      _summaryPage.SelectDrawingFromGroupItemSelectorDropdown("Drawing");
      _waitHelper.PowerNap("large");
      _summaryPage.ClickColumnGrouping();
      _waitHelper.PowerNap("large");
    }

    [When(@"the estimator group by WBS")]
    public void WhenTheEstimatorGroupByWBS()
    {
      _summaryHelper.groupItemsBy("Work Breakdown");
    }

    [When(@"the estimator clear the applied group by WBS")]
    public void WhenTheEstimatorClearTheAppliedGroupByWBS()
    {
      WhenTheEstimatorGroupByWBS();
      _summaryHelper.clearAppliedGroup();
    }

    [When(@"the estimator group by Supplier")]
    public void WhenTheEstimatorGroupBySupplier()
    {
      _summaryHelper.groupItemsBy("Supplier");
    }

    [When(@"the estimator clear the applied group by Supplier")]
    public void WhenTheEstimatorClearTheAppliedGroupBySupplier()
    {
      WhenTheEstimatorGroupBySupplier();
      _summaryHelper.clearAppliedGroup();
    }

    [When(@"the estimator group by Manufacturer")]
    public void WhenTheEstimatorGroupByManufacturer()
    {
      _summaryHelper.groupItemsBy("Manufacturer");
    }

    [When(@"the estimator group by Material")]
    public void WhenTheEstimatorGroupByMaterial()
    {
      _summaryHelper.groupItemsBy("Material");
    }

    [When(@"the estimator clear the applied group by Manufacturer")]
    public void WhenTheEstimatorClearTheAppliedGroupByManufacturer()
    {
      WhenTheEstimatorGroupByManufacturer();
      _summaryHelper.clearAppliedGroup();
    }

    [When(@"the estimator clear the applied group by Material")]
    public void WhenTheEstimatorClearTheAppliedGroupByMaterial()
    {
      WhenTheEstimatorGroupByMaterial();
      _summaryHelper.clearAppliedGroup();
    }

    [When(@"the estimator group by Item Type")]
    public void WhenTheEstimatorGroupByItemType()
    {
      _summaryHelper.groupItemsBy("Item Type");
    }

    [When(@"the estimator clear the appiled group by Item Type")]
    public void WhenTheEstimatorClearTheAppiledGroupByItemType()
    {
      WhenTheEstimatorGroupByItemType();
      _summaryHelper.clearAppliedGroup();
    }
  }
}
