using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.Estimates;
using hcui_e2e.Pages.ItemLibrary;
using hcui_e2e.Pages.Summary;
using hcui_e2e.TestData;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
using Xunit;

namespace hcui_e2e.Helpers.AssertHelper
{
  public class AssertHelper
  {
    private AuditTrailPage _auditTrailPage;
    private ContentSearchPage _contentSearchPage;
    private EstimatesPage _estimatesPage;
    private int index = 0;
    private int[] xyCoords = { 0, 0, 348, 0 };
    private ItemsPage _itemsPage;
    private ProjectFields projectFields = JsonConvert.DeserializeObject<List<ProjectFields>>(File.ReadAllText(@"../../../TestData/ProjectData.json"))[0];
    private ProjectHelper _projectHelper;
    private Spinners _spinner;
    private SummaryPage _summaryPage;

    public AssertHelper(AuditTrailPage auditTrailPage, ProjectHelper projectHelper, SummaryPage summaryPage, ItemsPage ItemsPage, Spinners spinner, ContentSearchPage contentSearchPage, EstimatesPage estimatesPage)
    {
      _auditTrailPage = auditTrailPage;
      _contentSearchPage = contentSearchPage;
      _projectHelper = projectHelper;
      _spinner = spinner;
      _itemsPage = ItemsPage;
      _summaryPage = summaryPage;
      _estimatesPage = estimatesPage;
    }

    public void AuditTrailGridContainsExpectedItem(string _scenarioRegionIndustry, EstimateLineItemData estimateLineItemData, int lineItemRowindex, bool notNeededInSplit = true)
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      if (notNeededInSplit) _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, estimateLineItemData, lineItemRowindex);
      _projectHelper.DeleteAllProjects();
    }

    public void AssertHelper_AuditTrailGrid(string regionIndustry, EstimateLineItemData estimateLineItemData, int lineItemRowindex, bool companyWBS = false, string wbsTag = "WBS", bool scrollRequired = true)
    {
      Assert.Equal(estimateLineItemData.CatalogNumber, _auditTrailPage.ReturnTextForCatalogNumber(lineItemRowindex));
      Assert.Equal(estimateLineItemData.ItemDescription, _auditTrailPage.ReturnTextForItemDescription(lineItemRowindex));
      if (!(regionIndustry == Hooks.RegionHooks.RegionIndustry.CHElec.ToString() || regionIndustry == Hooks.RegionHooks.RegionIndustry.CHMech.ToString()))
      {
        Assert.Equal(estimateLineItemData.Size, _auditTrailPage.ReturnTextForSize(lineItemRowindex));
      }
      Assert.Equal(estimateLineItemData.Manufacturer, _auditTrailPage.ReturnTextForManufacturer(lineItemRowindex));

      Assert.Equal(estimateLineItemData.Drawing, _auditTrailPage.ReturnTextForDrawing(lineItemRowindex));

      if (scrollRequired)
      {
        if (index == 0)
        {
          _auditTrailPage.ClickScrollBar(estimateLineItemData.Drawing == "No drawing" ? index : index + 1);
          _auditTrailPage.MoveSummaryScrollbarToRight(xyCoords);
        }
        else
        {
          _auditTrailPage.MoveSummaryScrollbarToRight(xyCoords);
        }
      }

      if (estimateLineItemData.MeasureType == "Count Based")
      {
        Assert.Equal(estimateLineItemData.Count, _auditTrailPage.ReturnTextForCount(lineItemRowindex));
      }
      else if (estimateLineItemData.MeasureType == "Length Based")
      {
        Assert.Equal(estimateLineItemData.Length, _auditTrailPage.ReturnTextForLength(lineItemRowindex));
      }
      else
      {
        Assert.Equal(estimateLineItemData.Count, _auditTrailPage.ReturnTextForCount(lineItemRowindex));
        Assert.Equal(estimateLineItemData.Length, _auditTrailPage.ReturnTextForLength(lineItemRowindex));
      }
      if (!string.IsNullOrEmpty(estimateLineItemData.Area))
      {
        Assert.Equal(estimateLineItemData.Area, _auditTrailPage.ReturnTextForArea(lineItemRowindex));
      }
      if (companyWBS)
      {
        Assert.Equal(wbsTag, _auditTrailPage.ReturnTextForArea(lineItemRowindex));
      }
      Assert.Equal(estimateLineItemData.Price, _auditTrailPage.ReturnTextForPrice(lineItemRowindex));
      Assert.Equal(estimateLineItemData.DiscountMultiplier, _auditTrailPage.ReturnTextForDiscountMultiplier(lineItemRowindex));
      Assert.Equal(estimateLineItemData.NetPrice, _auditTrailPage.ReturnTextForNetPrice(lineItemRowindex));
      Assert.Equal(estimateLineItemData.Labor, _auditTrailPage.ReturnTextForLaborHrs(lineItemRowindex));
      Assert.Equal(estimateLineItemData.PriceUnit, _auditTrailPage.ReturnTextForPriceUnit(lineItemRowindex));
      Assert.Equal(estimateLineItemData.LaborUnit, _auditTrailPage.ReturnTextForLaborUnit(lineItemRowindex));
      Assert.Equal(estimateLineItemData.TotalPrice, _auditTrailPage.ReturnTextForTotalPrice(lineItemRowindex));
      Assert.Equal(estimateLineItemData.TotalLabor, _auditTrailPage.ReturnTextForTotalLaborHrs(lineItemRowindex));
      Assert.Equal(estimateLineItemData.Origin, _auditTrailPage.ReturnTextForOrigin(lineItemRowindex));
      Assert.Equal(estimateLineItemData.Source, _auditTrailPage.ReturnTextForSource(lineItemRowindex));
    }

    public void AssertHelper_SummaryGrid(EstimateLineItemData summaryGridData, int lineItemRowindex, bool scrollRequired = false)
    {
      Assert.Equal(summaryGridData.ItemType, _summaryPage.ReturnTextForItemType(lineItemRowindex));
      Assert.Equal(summaryGridData.CatalogNumber, _summaryPage.ReturnTextForCatalogNumber(lineItemRowindex));
      Assert.Equal(summaryGridData.ItemDescription, _summaryPage.ReturnTextForItemDescription(lineItemRowindex));
      Assert.Equal(summaryGridData.Size, _summaryPage.ReturnTextForSizeString(lineItemRowindex));
      Assert.Equal(summaryGridData.Manufacturer, _summaryPage.ReturnTextForManufacturer(lineItemRowindex));
      Assert.Equal(summaryGridData.Supplier, _summaryPage.ReturnTextForSupplier(lineItemRowindex));
      Assert.Equal(summaryGridData.QuoteRequest, _summaryPage.ReturnTextForQuotes(lineItemRowindex));
      Assert.Equal(summaryGridData.Quantity, _summaryPage.ReturnTextForQuantity(lineItemRowindex));
      Assert.Equal(summaryGridData.Price, _summaryPage.ReturnTextForUnitPrice(lineItemRowindex));
      Assert.Equal(summaryGridData.DiscountMultiplier, _summaryPage.ReturnTextForDiscountMultiplier(lineItemRowindex));
      Assert.Equal(summaryGridData.NetPrice, _summaryPage.ReturnTextForNetPrice(lineItemRowindex));
      if (scrollRequired)
      {
        _summaryPage.MoveSummaryScrollbarToRight(xyCoords);
      }
      Assert.Equal(summaryGridData.Labor, _summaryPage.ReturnTextForLabor(lineItemRowindex));
      Assert.Equal(summaryGridData.PriceUnit, _summaryPage.ReturnTextForPriceQuantity(lineItemRowindex));
      Assert.Equal(summaryGridData.LaborUnit, _summaryPage.ReturnTextForLaborQuantity(lineItemRowindex));
      Assert.Equal(summaryGridData.TotalPrice, _summaryPage.ReturnTextForTotalPrice(lineItemRowindex));
      Assert.Equal(summaryGridData.TotalLabor, _summaryPage.ReturnTextForTotalLabor(lineItemRowindex));
    }

    public void AssertSummaryGridWithGrouping(EstimateLineItemData summaryGridData, int index)
    {
      Assert.Equal(summaryGridData.DrawingName, _summaryPage.ReturnTextForDrawingFilter(index));

      int totalPriceIndex = index + index;
      int laborIndex = totalPriceIndex + 1;

      Assert.Equal(summaryGridData.TotalPrice, _summaryPage.ReturnTextForTotalPriceWithGrouping(totalPriceIndex));
      Assert.Equal(summaryGridData.TotalLabor, _summaryPage.ReturnTextForTotalLaboreWithGrouping(laborIndex));
    }

    public void AssertSummaryGridWithItemTypeGrouping(EstimateLineItemData summaryGridData, int index)
    {
      Assert.Equal(summaryGridData.ItemType, _summaryPage.ReturnTextForItemTypeFilter(index));

      int totalPriceIndex = index + index;
      int laborIndex = totalPriceIndex + 1;

      Assert.Equal(summaryGridData.TotalPrice, _summaryPage.ReturnTextForTotalPriceWithGrouping(totalPriceIndex));
      Assert.Equal(summaryGridData.TotalLabor, _summaryPage.ReturnTextForTotalLaboreWithGrouping(laborIndex));
    }

    public void AssertSummaryGridWithManufacturerGrouping(EstimateLineItemData summaryGridData, int index)
    {
      Assert.Equal(summaryGridData.Manufacturer, _summaryPage.ReturnTextForManufacturerFilter(index));

      int totalPriceIndex = index + index;
      int laborIndex = totalPriceIndex + 1;

      Assert.Equal(summaryGridData.TotalPrice, _summaryPage.ReturnTextForTotalPriceWithGrouping(totalPriceIndex));
      Assert.Equal(summaryGridData.TotalLabor, _summaryPage.ReturnTextForTotalLaboreWithGrouping(laborIndex));
    }

    public void AssertSummaryGridWithMaterialGrouping(EstimateLineItemData summaryGridData, int index)
    {
      Assert.Equal(summaryGridData.Material, _summaryPage.ReturnTextForMaterialFilter(index));

      int totalPriceIndex = index + index;
      int laborIndex = totalPriceIndex + 1;

      Assert.Equal(summaryGridData.TotalPrice, _summaryPage.ReturnTextForTotalPriceWithGrouping(totalPriceIndex));
      Assert.Equal(summaryGridData.TotalLabor, _summaryPage.ReturnTextForTotalLaboreWithGrouping(laborIndex));
    }

    public void VerifyEstimateLineItemDataInTheAuditTrailAndTearDown(string regionIndustry, EstimateLineItemData estimateLineItemData, int lineItemRowIndex)
    {
      WaitForWhiteAndTinySpinners();

      _contentSearchPage.ClickAuditTrailLink();

      WaitForWhiteAndTinySpinners();

      AssertHelper_AuditTrailGrid(regionIndustry, estimateLineItemData, lineItemRowIndex);

      _projectHelper.DeleteAllProjects();
    }

    private void WaitForWhiteAndTinySpinners()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void AssertAllEstimatesGrid(CreateEstimateDataModel estimateGridData, int estimateIndex)
    {
      Assert.Equal(estimateGridData.EstimateName + "_" + DateTime.Now.ToString("yyyyMMddHH"), _estimatesPage.ReturnTextForEstimateName(estimateIndex));
      Assert.Equal(projectFields.Name, _estimatesPage.ReturnTextForProjectName(estimateIndex));
      Assert.Equal(estimateGridData.Status, _estimatesPage.ReturnTextForEstimateStatus(estimateIndex));
      Assert.Equal(DateTime.Today.ToString("MM/dd/yyyy"), _estimatesPage.ReturnTextForEstimateSubmitDateTime(estimateIndex));
    }

    public void AssertEstimateGrid(CreateEstimateDataModel estimateGridData, int estimateIndex)
    {
      Assert.Equal(estimateGridData.EstimateName + "_" + DateTime.Now.ToString("yyyyMMddHH"), _estimatesPage.ReturnTextForEstimateName(estimateIndex));
      Assert.Equal(estimateGridData.EstimateId + "_" + DateTime.Now.ToString("yyyyMMddHH"), _estimatesPage.ReturnTextForEstimateId(estimateIndex));
      Assert.Equal(estimateGridData.Status, _estimatesPage.ReturnTextForEstimateStatus(estimateIndex));
      Assert.Equal(estimateGridData.Industry, _estimatesPage.ReturnTextForEstimateIndustry(estimateIndex));
      Assert.Equal(DateTime.Today.ToString("MM/dd/yyyy"), _estimatesPage.ReturnTextForEstimateSubmitDateTime(estimateIndex));
    }

    public void AssertEstimateAssembliesGrid(string estimateAssemblyName)
    {
      Assert.Equal(estimateAssemblyName, _contentSearchPage.ReturnTextForEstimateAssembliesDescription());
      Assert.Contains(DateTime.Today.ToString("MM/dd/yyyy"), _contentSearchPage.ReturnTextForEstimateAssembliesCreatedDate());
      Assert.Contains(DateTime.Today.ToString("MM/dd/yyyy"), _contentSearchPage.ReturnTextForEstimateAssembliesModifiedDate());
    }

    public void AssertItemsGrid(EstimateLineItemData estimateLineItemData, int lineItemRowindex)
    {
      Assert.Equal(estimateLineItemData.CatalogNumber, _itemsPage.ReturnTextForCatalogNumber(lineItemRowindex));

      Assert.Equal(estimateLineItemData.ItemDescription, _itemsPage.ReturnTextForItemDescription(lineItemRowindex));

      Assert.Equal(estimateLineItemData.Size, _itemsPage.ReturnTextForSize(lineItemRowindex));

      Assert.Equal(estimateLineItemData.Material, _itemsPage.ReturnTextForMaterial(lineItemRowindex));

      Assert.Equal(estimateLineItemData.ItemType, _itemsPage.ReturnTextForItemType(lineItemRowindex));

      Assert.Equal(estimateLineItemData.Manufacturer, _itemsPage.ReturnTextForManufacturer(lineItemRowindex));

      Assert.Equal(estimateLineItemData.Price, _itemsPage.ReturnTextForPrice(lineItemRowindex));

      Assert.Equal(estimateLineItemData.PriceUnit, _itemsPage.ReturnTextForPriceUnit(lineItemRowindex));

      Assert.Equal(estimateLineItemData.Labor, _itemsPage.ReturnTextForLabor(lineItemRowindex));

      Assert.Equal(estimateLineItemData.LaborUnit, _itemsPage.ReturnTextForLaborUnit(lineItemRowindex));

      Assert.Equal(estimateLineItemData.MeasureType, _itemsPage.ReturnTextForTakeoffBase(lineItemRowindex));

      _itemsPage.IsCreateItemButtonEnabled();
    }

    // This method is for handling any number of row pairs, whether it's a single row or multiple rows being duplicated.
    public void AssertDuplicatedRowsMatchOriginals(List<int> originalRowIndices, List<int> duplicateRowIndices)
    {
      if (originalRowIndices.Count != duplicateRowIndices.Count)
        throw new ArgumentException("The number of original rows and duplicated rows must be the same.");

      var propertyGetters = new Func<int, string>[] {
        _auditTrailPage.ReturnTextForCatalogNumber,
        _auditTrailPage.ReturnTextForItemDescription,
        _auditTrailPage.ReturnTextForSize,
        _auditTrailPage.ReturnTextForManufacturer,
        _auditTrailPage.ReturnTextForArea,
        _auditTrailPage.ReturnTextForPhase,
        _auditTrailPage.ReturnTextForSystem,
        _auditTrailPage.ReturnTextForDrawing,
        _auditTrailPage.ReturnTextForCount,
        _auditTrailPage.ReturnTextForLength,
        _auditTrailPage.ReturnTextForPrice,
        _auditTrailPage.ReturnTextForDiscountMultiplier,
        _auditTrailPage.ReturnTextForNetPrice,
        _auditTrailPage.ReturnTextForLaborHrs,
        _auditTrailPage.ReturnTextForPriceUnit,
        _auditTrailPage.ReturnTextForLaborUnit,
        _auditTrailPage.ReturnTextForTotalPrice,
        _auditTrailPage.ReturnTextForTotalLaborHrs,
        _auditTrailPage.ReturnTextForOrigin,
        _auditTrailPage.ReturnTextForSource
    };

      for (int i = 0; i < originalRowIndices.Count; i++)
      {
        int originalRowIndex = originalRowIndices[i];
        int duplicateRowIndex = duplicateRowIndices[i];

        foreach (var propertyGetter in propertyGetters)
        {
          AssertHelper.Equals(propertyGetter(originalRowIndex), propertyGetter(duplicateRowIndex));
        }
      }
    }
  }
}
