using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.Estimates;
using hcui_e2e.Pages.FavoritesLists;
using hcui_e2e.Pages.GraphicalTakeOff;
using hcui_e2e.Pages.ItemLibrary;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.Pages.Summary;
using hcui_e2e.TestData;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using MEP.automation.settings.Pages;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using Xunit;

namespace hcui_e2e.Helpers.AssertHelper
{
  public class AssertHelper
  {
    private AuditTrailPage _auditTrailPage;
    private ContentSearchPage _contentSearchPage;
    private DrawingsPage _drawingsPage;
    private EstimatesPage _estimatesPage;
    private int[] xyCoords = { 0, 0, 500, 0 };
    private ItemsPage _itemsPage;
    private NavigationMenuPage _navigationMenuPage;
    private ProjectFields projectFields = JsonConvert.DeserializeObject<List<ProjectFields>>(File.ReadAllText(@"../../../TestData/ProjectData.json"))[0];
    private ProjectHelper _projectHelper;
    private SettingsStylesPage _settingsStylesPage;
    private Spinners _spinner;
    private SummaryPage _summaryPage;
    private int index = 0;
    private int indexFullscreenAndSplitWindows = 2;
    private AddItemsToFavoritesListsPage _addItemsToFavoritesListsPage;

    public AssertHelper(AddItemsToFavoritesListsPage addItemsToFavoritesListsPage, AuditTrailPage auditTrailPage, DrawingsPage drawingsPage, NavigationMenuPage navigationMenuPage, ProjectHelper projectHelper, SummaryPage summaryPage, ItemsPage ItemsPage, SettingsStylesPage settingsStylesPage, Spinners spinner, ContentSearchPage contentSearchPage, EstimatesPage estimatesPage)
    {
      _addItemsToFavoritesListsPage = addItemsToFavoritesListsPage;
      _auditTrailPage = auditTrailPage;
      _contentSearchPage = contentSearchPage;
      _drawingsPage = drawingsPage;
      _estimatesPage = estimatesPage;
      _itemsPage = ItemsPage;
      _navigationMenuPage = navigationMenuPage;
      _projectHelper = projectHelper;
      _settingsStylesPage = settingsStylesPage;
      _spinner = spinner;
      _summaryPage = summaryPage;
    }

    public void AuditTrailGridContainsExpectedItem(string _scenarioRegionIndustry, EstimateLineItemData estimateLineItemData, int lineItemRowindex, bool notNeededInSplit = true)
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      if (notNeededInSplit) _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, estimateLineItemData, lineItemRowindex);
      _projectHelper.DeleteAllProjects();
    }

    public void AssertHelper_AuditTrailGrid(
      string regionIndustry,
      EstimateLineItemData estimateLineItemData,
      int lineItemRowIndex,
      bool companyWBS = false,
      string wbsTag = "WBS",
      bool scrollRequired = true,
      bool typicalGraphical = false,
      bool necessaryToMultiDuplicate = false,
      bool scrollFullscreenAndSplitWindows = false,
      bool necessaryToScrollRight = false)
    {
      var assertionFailures = new List<string>();

      void AddFailure(string propertyName, string expected, string actual)
      {
        assertionFailures.Add($"{propertyName} mismatch | Expected: {expected}, Actual: {actual}");
      }

      void AssertEqual(string propertyName, string expected, string actual)
      {
        try
        {
          Assert.Equal(expected, actual);
        }
        catch (Exception)
        {
          AddFailure(propertyName, expected, actual);
        }
      }

      AssertEqual("Catalog Number", estimateLineItemData.CatalogNumber, _auditTrailPage.ReturnTextForCatalogNumber(lineItemRowIndex));
      AssertEqual("Item Description", estimateLineItemData.ItemDescription, _auditTrailPage.ReturnTextForItemDescription(lineItemRowIndex));

      if (!(regionIndustry == Hooks.RegionHooks.RegionIndustry.CHElec.ToString() || regionIndustry == Hooks.RegionHooks.RegionIndustry.CHMech.ToString()))
      {
        AssertEqual("Size", estimateLineItemData.Size, _auditTrailPage.ReturnTextForSize(lineItemRowIndex));
      }

      AssertEqual("Drawing", estimateLineItemData.Drawing, _auditTrailPage.ReturnTextForDrawing(lineItemRowIndex));

      if (scrollRequired)
      {
        _auditTrailPage.ClickScrollBar(index);
        _auditTrailPage.MoveSummaryScrollbarToRight(xyCoords);
      }

      if (scrollFullscreenAndSplitWindows)
      {
        _auditTrailPage.ClickScrollBar(index);
        _auditTrailPage.MoveSummaryScrollbarToRight(xyCoords);
      }

      if (estimateLineItemData.MeasureType == "Count Based")
      {
        AssertEqual("Count", estimateLineItemData.Count, _auditTrailPage.ReturnTextForCount(lineItemRowIndex));
      }
      else if (estimateLineItemData.MeasureType == "Length Based")
      {
        AssertEqual("Length", estimateLineItemData.Length, _auditTrailPage.ReturnTextForLength(lineItemRowIndex));
      }
      else
      {
        AssertEqual("Count", estimateLineItemData.Count, _auditTrailPage.ReturnTextForCount(lineItemRowIndex));
        AssertEqual("Length", estimateLineItemData.Length, _auditTrailPage.ReturnTextForLength(lineItemRowIndex));
      }

      if (!string.IsNullOrEmpty(estimateLineItemData.Area))
      {
        AssertEqual("Area", estimateLineItemData.Area, _auditTrailPage.ReturnTextForArea(lineItemRowIndex));
      }

      if (!string.IsNullOrEmpty(estimateLineItemData.Manufacturer))
      {
        AssertEqual("Manufacturer", estimateLineItemData.Manufacturer, _auditTrailPage.ReturnTextForManufacturer(lineItemRowIndex));
      }

      if (companyWBS)
      {
        AssertEqual("WBS", wbsTag, _auditTrailPage.ReturnTextForArea(lineItemRowIndex));
      }
      if (necessaryToMultiDuplicate)
      {
        _auditTrailPage.ClickScrollBar(index);
        _auditTrailPage.MoveSummaryScrollbarToRight(xyCoords);
      }
      AssertEqual("Price", estimateLineItemData.Price, _auditTrailPage.ReturnTextForPrice(lineItemRowIndex));
      AssertEqual("Discount Multiplier", estimateLineItemData.DiscountMultiplier, _auditTrailPage.ReturnTextForDiscountMultiplier(lineItemRowIndex));
      AssertEqual("Net Price", estimateLineItemData.NetPrice, _auditTrailPage.ReturnTextForNetPrice(lineItemRowIndex));
      AssertEqual("Labor", estimateLineItemData.Labor, _auditTrailPage.ReturnTextForLaborHrs(lineItemRowIndex));
      AssertEqual("Price Unit", estimateLineItemData.PriceUnit, _auditTrailPage.ReturnTextForPriceUnit(lineItemRowIndex));
      AssertEqual("Labor Unit", estimateLineItemData.LaborUnit, _auditTrailPage.ReturnTextForLaborUnit(lineItemRowIndex));
      AssertEqual("Total Price", estimateLineItemData.TotalPrice, _auditTrailPage.ReturnTextForTotalPrice(lineItemRowIndex));
      AssertEqual("Total Labor", estimateLineItemData.TotalLabor, _auditTrailPage.ReturnTextForTotalLaborHrs(lineItemRowIndex));
      AssertEqual("Origin", estimateLineItemData.Origin, _auditTrailPage.ReturnTextForOrigin(lineItemRowIndex));
      AssertEqual("Source", estimateLineItemData.Source, _auditTrailPage.ReturnTextForSource(lineItemRowIndex));
      if (scrollRequired && typicalGraphical)
      {
        _auditTrailPage.ClickScrollBar(index);
        _auditTrailPage.MoveSummaryScrollbarToLeft(xyCoords);
      }
      if (necessaryToMultiDuplicate)
      {
        _auditTrailPage.ClickScrollBar(index);
        _auditTrailPage.MoveSummaryScrollbarToLeft(xyCoords);
      }
      if (scrollFullscreenAndSplitWindows && necessaryToScrollRight)
      {
        _auditTrailPage.ClickScrollBar(index);
        _auditTrailPage.MoveScrollbarInAuditTrailToLeft(xyCoords);
      }
      if (assertionFailures.Any())
      {
        throw new AggregateException("One or more assertion errors occurred:", assertionFailures.Select(f => new Exception(f)));
      }
      if (scrollRequired)
      {
        _auditTrailPage.ClickScrollBar(index);
        _auditTrailPage.MoveSummaryScrollbarToLeft(xyCoords);
      }
    }

    public void AssertHelper_SummaryGrid(EstimateLineItemData summaryGridData, int lineItemRowindex, bool scrollRequired = false)
    {
      var assertionFailures = new List<string>();

      int[] xyCoords = { 0, 0, 500, 0 };

      void AddFailure(string propertyName, string expected, string actual)
      {
        assertionFailures.Add($"{propertyName} mismatch | Expected: {expected}, Actual: {actual}");
      }

      void AssertEqual(string propertyName, string expected, string actual)
      {
        try
        {
          Assert.Equal(expected, actual);
        }
        catch (Exception)
        {
          AddFailure(propertyName, expected, actual);
        }
      }

      if (lineItemRowindex > 0)
      {
        _summaryPage.MoveSummaryScrollbarToLeft(xyCoords);
      }

      AssertEqual("Item Type", summaryGridData.ItemType, _summaryPage.ReturnTextForItemType(lineItemRowindex));
      AssertEqual("Catalog Number", summaryGridData.CatalogNumber, _summaryPage.ReturnTextForCatalogNumber(lineItemRowindex));
      AssertEqual("Item Description", summaryGridData.ItemDescription, _summaryPage.ReturnTextForItemDescription(lineItemRowindex));
      AssertEqual("Size", summaryGridData.Size, _summaryPage.ReturnTextForSizeString(lineItemRowindex));
      AssertEqual("Manufacturer", summaryGridData.Manufacturer, _summaryPage.ReturnTextForManufacturer(lineItemRowindex));
      AssertEqual("Supplier", summaryGridData.Supplier, _summaryPage.ReturnTextForSupplier(lineItemRowindex));
      AssertEqual("Quote Request", summaryGridData.QuoteRequest, _summaryPage.ReturnTextForQuotes(lineItemRowindex));
      if (!string.IsNullOrEmpty(summaryGridData.Count))
      {
        AssertEqual("Count", summaryGridData.Count, _summaryPage.ReturnTextForQuantityCount(lineItemRowindex));
      }
      if (!string.IsNullOrEmpty(summaryGridData.Length))
      {
        AssertEqual("Length", summaryGridData.Length, _summaryPage.ReturnTextForQuantityLength(lineItemRowindex));
      }
      if ((!string.IsNullOrEmpty(summaryGridData.Count) && (!string.IsNullOrEmpty(summaryGridData.Length))))
      {
        AssertEqual("Count", summaryGridData.Count, _summaryPage.ReturnTextForQuantityCount(lineItemRowindex));
        AssertEqual("Length", summaryGridData.Length, _summaryPage.ReturnTextForQuantityLength(lineItemRowindex));
      }

      AssertEqual("Price", summaryGridData.Price, _summaryPage.ReturnTextForUnitPrice(lineItemRowindex));
      if (lineItemRowindex > 0 || scrollRequired)
      {
        _summaryPage.MoveSummaryScrollbarToRight(xyCoords);
      }
      AssertEqual("Discount Multiplier", summaryGridData.DiscountMultiplier, _summaryPage.ReturnTextForDiscountMultiplier(lineItemRowindex));
      AssertEqual("Net Price", summaryGridData.NetPrice, _summaryPage.ReturnTextForNetPrice(lineItemRowindex));
      AssertEqual("Labor", summaryGridData.Labor, _summaryPage.ReturnTextForLabor(lineItemRowindex));
      AssertEqual("Price Unit", summaryGridData.PriceUnit, _summaryPage.ReturnTextForPriceQuantity(lineItemRowindex));
      AssertEqual("Labor Unit", summaryGridData.LaborUnit, _summaryPage.ReturnTextForLaborQuantity(lineItemRowindex));
      AssertEqual("Total Price", summaryGridData.TotalPrice, _summaryPage.ReturnTextForTotalPrice(lineItemRowindex));
      AssertEqual("Total Labor", summaryGridData.TotalLabor, _summaryPage.ReturnTextForTotalLabor(lineItemRowindex));

      if (assertionFailures.Any())
      {
        throw new AggregateException("One or more assertion errors occurred:", assertionFailures.Select(f => new Exception(f)));
      }
    }

    public void AssertSummaryGridWithGrouping(EstimateLineItemData summaryGridData, int index)
    {
      var assertionFailures = new List<string>();

      void AddFailure(string propertyName, string expected, string actual)
      {
        assertionFailures.Add($"{propertyName} mismatch | Expected: {expected}, Actual: {actual}");
      }

      void AssertEqual(string propertyName, string expected, string actual)
      {
        try
        {
          Assert.Equal(expected, actual);
        }
        catch (Exception)
        {
          AddFailure(propertyName, expected, actual);
        }
      }

      AssertEqual("Drawing Name", summaryGridData.DrawingName, _summaryPage.ReturnTextForDrawingFilter(index));

      int totalPriceIndex = index + index;
      int laborIndex = totalPriceIndex + 1;

      AssertEqual("Total Price", summaryGridData.TotalPrice, _summaryPage.ReturnTextForTotalPriceWithGrouping(totalPriceIndex));
      AssertEqual("Total Labor", summaryGridData.TotalLabor, _summaryPage.ReturnTextForTotalLaboreWithGrouping(laborIndex));

      if (assertionFailures.Any())
      {
        throw new AggregateException("One or more assertion errors occurred:", assertionFailures.Select(f => new Exception(f)));
      }
    }

    public void AssertNumberOfDrawings(string expectedNumberOfDrawings)
    {
      Assert.Equal(expectedNumberOfDrawings, _drawingsPage.ReturnTextforNumberOfDrawings());
    }

    public void AssertNewStyleData()
    {
      Assert.Equal("_LCN AUTO STYLE", _settingsStylesPage.ReturnTextStyleName(0));
      Assert.Equal("Cross", _settingsStylesPage.ReturnTextPointStyle());
      Assert.Equal("Dashed", _settingsStylesPage.ReturnTextLineStyle(0));
      Assert.Equal("5", _settingsStylesPage.ReturnTextPointSize(0));
      Assert.Equal("10", _settingsStylesPage.ReturnTextStrokeWidth(0));
      Assert.Equal("5", _settingsStylesPage.ReturnStyleHighlighterWidth(0));
      Assert.Equal("LCN", _settingsStylesPage.ReturnTextPointTextField());
    }

    public void AssertSummaryGridWithItemTypeGrouping(EstimateLineItemData summaryGridData, int index)
    {
      var assertionFailures = new List<string>();

      void AddFailure(string propertyName, string expected, string actual)
      {
        assertionFailures.Add($"{propertyName} mismatch | Expected: {expected}, Actual: {actual}");
      }

      void AssertEqual(string propertyName, string expected, string actual)
      {
        try
        {
          Assert.Equal(expected, actual);
        }
        catch (Exception)
        {
          AddFailure(propertyName, expected, actual);
        }
      }

      AssertEqual("Item Type", summaryGridData.ItemType, _summaryPage.ReturnTextForItemTypeFilter(index));

      int totalPriceIndex = index + index;
      int laborIndex = totalPriceIndex + 1;

      AssertEqual("Total Price", summaryGridData.TotalPrice, _summaryPage.ReturnTextForTotalPriceWithGrouping(totalPriceIndex));
      AssertEqual("Total Labor", summaryGridData.TotalLabor, _summaryPage.ReturnTextForTotalLaboreWithGrouping(laborIndex));

      if (assertionFailures.Any())
      {
        throw new AggregateException("One or more assertion errors occurred:", assertionFailures.Select(f => new Exception(f)));
      }
    }

    public void AssertSummaryGridWithManufacturerGrouping(EstimateLineItemData summaryGridData, int index)
    {
      var assertionFailures = new List<string>();

      void AddFailure(string propertyName, string expected, string actual)
      {
        assertionFailures.Add($"{propertyName} mismatch | Expected: {expected}, Actual: {actual}");
      }

      void AssertEqual(string propertyName, string expected, string actual)
      {
        try
        {
          Assert.Equal(expected, actual);
        }
        catch (Exception)
        {
          AddFailure(propertyName, expected, actual);
        }
      }

      AssertEqual("Manufacturer", summaryGridData.Manufacturer, _summaryPage.ReturnTextForManufacturerFilter(index));

      int totalPriceIndex = index + index;
      int laborIndex = totalPriceIndex + 1;

      AssertEqual("Total Price", summaryGridData.TotalPrice, _summaryPage.ReturnTextForTotalPriceWithGrouping(totalPriceIndex));
      AssertEqual("Total Labor", summaryGridData.TotalLabor, _summaryPage.ReturnTextForTotalLaboreWithGrouping(laborIndex));

      if (assertionFailures.Any())
      {
        throw new AggregateException("One or more assertion errors occurred:", assertionFailures.Select(f => new Exception(f)));
      }
    }

    public void AssertSummaryGridWithMaterialGrouping(EstimateLineItemData summaryGridData, int index)
    {
      var assertionFailures = new List<string>();

      void AddFailure(string propertyName, string expected, string actual)
      {
        assertionFailures.Add($"{propertyName} mismatch | Expected: {expected}, Actual: {actual}");
      }

      void AssertEqual(string propertyName, string expected, string actual)
      {
        try
        {
          Assert.Equal(expected, actual);
        }
        catch (Exception)
        {
          AddFailure(propertyName, expected, actual);
        }
      }

      AssertEqual("Material", summaryGridData.Material, _summaryPage.ReturnTextForMaterialFilter(index));

      int totalPriceIndex = index + index;
      int laborIndex = totalPriceIndex + 1;

      AssertEqual("Total Price", summaryGridData.TotalPrice, _summaryPage.ReturnTextForTotalPriceWithGrouping(totalPriceIndex));
      AssertEqual("Total Labor", summaryGridData.TotalLabor, _summaryPage.ReturnTextForTotalLaboreWithGrouping(laborIndex));

      if (assertionFailures.Any())
      {
        throw new AggregateException("One or more assertion errors occurred:", assertionFailures.Select(f => new Exception(f)));
      }
    }

    public void VerifyEstimateLineItemDataInTheAuditTrailAndTearDown(string regionIndustry, EstimateLineItemData estimateLineItemData, int lineItemRowIndex, bool necessaryOnlyGraphical = false)
    {
      if (necessaryOnlyGraphical)
        _contentSearchPage.ClickAuditTrailLink();

      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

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
      var assertionFailures = new List<string>();

      void AddFailure(string propertyName, string expected, string actual)
      {
        assertionFailures.Add($"{propertyName} mismatch | Expected: {expected}, Actual: {actual}");
      }

      void AssertEqual(string propertyName, string expected, string actual)
      {
        try
        {
          Assert.Equal(expected, actual);
        }
        catch (Exception)
        {
          AddFailure(propertyName, expected, actual);
        }
      }

      AssertEqual("Estimate Name", estimateGridData.EstimateName + "_" + DateTime.Now.ToString("yyyyMMddHH"), _estimatesPage.ReturnTextForEstimateName(estimateIndex));
      AssertEqual("Project Name", projectFields.Name, _estimatesPage.ReturnTextForProjectName(estimateIndex));
      AssertEqual("Status", estimateGridData.Status, _estimatesPage.ReturnTextForEstimateStatus(estimateIndex));
      AssertEqual("Submit Date", DateTime.Today.ToString("MM/dd/yyyy"), _estimatesPage.ReturnTextForEstimateSubmitDateTime(estimateIndex));

      if (assertionFailures.Any())
      {
        throw new AggregateException("One or more assertion errors occurred:", assertionFailures.Select(f => new Exception(f)));
      }
    }

    public void AssertEstimateGrid(CreateEstimateDataModel estimateGridData, int estimateIndex)
    {
      var assertionFailures = new List<string>();

      void AddFailure(string propertyName, string expected, string actual)
      {
        assertionFailures.Add($"{propertyName} mismatch | Expected: {expected}, Actual: {actual}");
      }

      void AssertEqual(string propertyName, string expected, string actual)
      {
        try
        {
          Assert.Equal(expected, actual);
        }
        catch (Exception)
        {
          AddFailure(propertyName, expected, actual);
        }
      }

      AssertEqual("Estimate Name", estimateGridData.EstimateName + "_" + DateTime.Now.ToString("yyyyMMddHH"), _estimatesPage.ReturnTextForEstimateName(estimateIndex));
      AssertEqual("Estimate ID", estimateGridData.EstimateId + "_" + DateTime.Now.ToString("yyyyMMddHH"), _estimatesPage.ReturnTextForEstimateId(estimateIndex));
      AssertEqual("Status", estimateGridData.Status, _estimatesPage.ReturnTextForEstimateStatus(estimateIndex));
      AssertEqual("Industry", estimateGridData.Industry, _estimatesPage.ReturnTextForEstimateIndustry(estimateIndex));
      AssertEqual("Submit Date", DateTime.Today.ToString("MM/dd/yyyy"), _estimatesPage.ReturnTextForEstimateSubmitDateTime(estimateIndex));

      if (assertionFailures.Any())
      {
        throw new AggregateException("One or more assertion errors occurred:", assertionFailures.Select(f => new Exception(f)));
      }
    }

    public void AssertEstimateAssembliesGrid(string estimateAssemblyName)
    {
      var assertionFailures = new List<string>();

      void AddFailure(string propertyName, string expected, string actual)
      {
        assertionFailures.Add($"{propertyName} mismatch | Expected: {expected}, Actual: {actual}");
      }

      void AssertEqual(string propertyName, string expected, string actual, bool compareDateOnly = false)
      {
        try
        {
          if (compareDateOnly)
          {
            var expectedDate = DateTime.Parse(expected).Date;
            var actualDate = DateTime.Parse(actual).Date;

            if (expectedDate != actualDate)
            {
              AddFailure(propertyName, expectedDate.ToString("MM/dd/yyyy"), actualDate.ToString("MM/dd/yyyy"));
            }
          }
          else
          {
            Assert.Equal(expected, actual);
          }
        }
        catch (Exception)
        {
          AddFailure(propertyName, expected, actual);
        }
      }
      AssertEqual("Assemblies Description", estimateAssemblyName, _contentSearchPage.ReturnTextForEstimateAssembliesDescription());
      AssertEqual(
          "Created Date",
          DateTime.Today.ToString("MM/dd/yyyy"),
          _contentSearchPage.ReturnTextForEstimateAssembliesCreatedDate(),
          compareDateOnly: true
      );
      AssertEqual(
          "Modified Date",
          DateTime.Today.ToString("MM/dd/yyyy"),
          _contentSearchPage.ReturnTextForEstimateAssembliesModifiedDate(),
          compareDateOnly: true
      );
      if (assertionFailures.Any())
      {
        throw new AggregateException("One or more assertion errors occurred:", assertionFailures.Select(f => new Exception(f)));
      }
    }

    public void AssertItemsGrid(EstimateLineItemData estimateLineItemData, int lineItemRowindex)
    {
      var assertionFailures = new List<string>();

      void AddFailure(string propertyName, string expected, string actual)
      {
        assertionFailures.Add($"{propertyName} mismatch | Expected: {expected}, Actual: {actual}");
      }

      void AssertEqual(string propertyName, string expected, string actual)
      {
        try
        {
          Assert.Equal(expected, actual);
        }
        catch (Exception)
        {
          AddFailure(propertyName, expected, actual);
        }
      }

      AssertEqual("Catalog Number", estimateLineItemData.CatalogNumber, _itemsPage.ReturnTextForCatalogNumber(lineItemRowindex));
      AssertEqual("Item Description", estimateLineItemData.ItemDescription, _itemsPage.ReturnTextForItemDescription(lineItemRowindex));
      AssertEqual("Size", estimateLineItemData.Size, _itemsPage.ReturnTextForSize(lineItemRowindex));
      AssertEqual("Material", estimateLineItemData.Material, _itemsPage.ReturnTextForMaterial(lineItemRowindex));
      AssertEqual("Item Type", estimateLineItemData.ItemType, _itemsPage.ReturnTextForItemType(lineItemRowindex));
      AssertEqual("Manufacturer", estimateLineItemData.Manufacturer, _itemsPage.ReturnTextForManufacturer(lineItemRowindex));
      AssertEqual("Price", estimateLineItemData.Price, _itemsPage.ReturnTextForPrice(lineItemRowindex));
      AssertEqual("Price Unit", estimateLineItemData.PriceUnit, _itemsPage.ReturnTextForPriceUnit(lineItemRowindex));
      AssertEqual("Labor", estimateLineItemData.Labor, _itemsPage.ReturnTextForLabor(lineItemRowindex));
      AssertEqual("Labor Unit", estimateLineItemData.LaborUnit, _itemsPage.ReturnTextForLaborUnit(lineItemRowindex));
      AssertEqual("Measure Type", estimateLineItemData.MeasureType, _itemsPage.ReturnTextForTakeoffBase(lineItemRowindex));

      _itemsPage.IsCreateItemButtonEnabled();

      if (assertionFailures.Any())
      {
        throw new AggregateException("One or more assertion errors occurred:", assertionFailures.Select(f => new Exception(f)));
      }
    }

    public void AssertFavoriteListsGrid(EstimateLineItemData estimateLineItemData, int lineItemRowindex)
    {
      var assertionFailures = new List<string>();

      void AddFailure(string propertyName, string expected, string actual)
      {
        assertionFailures.Add($"{propertyName} mismatch | Expected: {expected}, Actual: {actual}");
      }

      void AssertEqual(string propertyName, string expected, string actual)
      {
        try
        {
          Assert.Equal(expected, actual);
        }
        catch (Exception)
        {
          AddFailure(propertyName, expected, actual);
        }
      }

      AssertEqual("Catalog Number", estimateLineItemData.CatalogNumber, _itemsPage.ReturnTextForCatalogNumber(lineItemRowindex));
      AssertEqual("Item Description", estimateLineItemData.ItemDescription, _itemsPage.ReturnTextForItemDescription(lineItemRowindex));
      AssertEqual("Size", estimateLineItemData.Size, _itemsPage.ReturnTextForSize(lineItemRowindex));
      AssertEqual("Material", estimateLineItemData.Material, _itemsPage.ReturnTextForMaterial(lineItemRowindex));
      AssertEqual("Item Type", estimateLineItemData.ItemType, _itemsPage.ReturnTextForItemType(lineItemRowindex));
      AssertEqual("Manufacturer", estimateLineItemData.Manufacturer, _addItemsToFavoritesListsPage.ReturnTextForManufacturer(lineItemRowindex));
      AssertEqual("Item Source", "Item Library", _addItemsToFavoritesListsPage.ReturnTextForItemSource(lineItemRowindex));
      if (assertionFailures.Any())
      {
        throw new AggregateException("One or more assertion errors occurred:", assertionFailures.Select(f => new Exception(f)));
      }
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
          Assert.Equal(propertyGetter(originalRowIndex), propertyGetter(duplicateRowIndex));
        }
      }
    }

    public void AssertHelper_TypicalItems_SummaryGrid(EstimateLineItemData summaryGridData, int lineItemRowindex, bool scrollRequired = false)
    {
      var assertionFailures = new List<string>();
      int[] xyCoords1 = { 0, 0, 500, 0 };

      void AddFailure(string propertyName, string expected, string actual)
      {
        assertionFailures.Add($"{propertyName} mismatch | Expected: {expected}, Actual: {actual}");
      }

      void AssertEqual(string propertyName, string expected, string actual)
      {
        try
        {
          Assert.Equal(expected, actual);
        }
        catch (Exception)
        {
          AddFailure(propertyName, expected, actual);
        }
      }
      AssertEqual("Item Type", summaryGridData.ItemType, _summaryPage.ReturnTextForItemType(lineItemRowindex));
      AssertEqual("Catalog Number", summaryGridData.CatalogNumber, _summaryPage.ReturnTextForCatalogNumber(lineItemRowindex));
      AssertEqual("Item Description", summaryGridData.ItemDescription, _summaryPage.ReturnTextForItemDescription(lineItemRowindex));
      AssertEqual("Size", summaryGridData.Size, _summaryPage.ReturnTextForSizeString(lineItemRowindex));
      AssertEqual("Manufacturer", summaryGridData.Manufacturer, _summaryPage.ReturnTextForManufacturer(lineItemRowindex));
      AssertEqual("Supplier", summaryGridData.Supplier, _summaryPage.ReturnTextForSupplier(lineItemRowindex));
      AssertEqual("Quote Request", summaryGridData.QuoteRequest, _summaryPage.ReturnTextForQuotes(lineItemRowindex));

      if (!string.IsNullOrEmpty(summaryGridData.Count))
      {
        AssertEqual("Count", summaryGridData.Count, _summaryPage.ReturnTextForQuantityCount(lineItemRowindex));
      }
      if (!string.IsNullOrEmpty(summaryGridData.Length))
      {
        AssertEqual("Length", summaryGridData.Length, _summaryPage.ReturnTextForQuantityLength(lineItemRowindex));
      }
      AssertEqual("Price", summaryGridData.Price, _summaryPage.ReturnTextForUnitPrice(lineItemRowindex));
      AssertEqual("Discount Multiplier", summaryGridData.DiscountMultiplier, _summaryPage.ReturnTextForDiscountMultiplier(lineItemRowindex));
      AssertEqual("Net Price", summaryGridData.NetPrice, _summaryPage.ReturnTextForNetPrice(lineItemRowindex));
      if (scrollRequired)
      {
        _summaryPage.MoveSummaryScrollbarToRight(xyCoords1);
      }
      AssertEqual("Labor", summaryGridData.Labor, _summaryPage.ReturnTextForLabor(lineItemRowindex));
      AssertEqual("Price Unit", summaryGridData.PriceUnit, _summaryPage.ReturnTextForPriceQuantity(lineItemRowindex));
      AssertEqual("Labor Unit", summaryGridData.LaborUnit, _summaryPage.ReturnTextForLaborQuantity(lineItemRowindex));
      AssertEqual("Total Price", summaryGridData.TotalPrice, _summaryPage.ReturnTextForTotalPrice(lineItemRowindex));
      AssertEqual("Total Labor", summaryGridData.TotalLabor, _summaryPage.ReturnTextForTotalLabor(lineItemRowindex));
      if (scrollRequired)
      {
        _summaryPage.MoveSummaryScrollbarToLeft(xyCoords1);
      }
      if (assertionFailures.Any())
      {
        throw new AggregateException("One or more assertion errors occurred:", assertionFailures.Select(f => new Exception(f)));
      }
    }

    public void VerifyCompanyValuesAreUpdatedWithUserValuesInSummmary(string regionIndustry, EstimateLineItemData userValueData, bool scrollRequired = false)
    {
      AssertHelper_SummaryGrid(userValueData, 0);
      Assert.Equal(userValueData.TotalPriceInFooter, _summaryPage.ReturnTotalPriceInFooter());
      Assert.Equal(userValueData.TotalLabor, _summaryPage.ReturnTotalLaborInFooter());
    }

    public void VerifyCompanyValuesAreUpdatedWithUserValuesInAuditTrail(string regionIndustry, EstimateLineItemData userValueData, bool graphicalTakeOff = false, bool validateTwoLines = false, bool scrollRequired = false, bool scrollFullscreenAndSplitWindows = false)
    {
      if (graphicalTakeOff)
      {
        _navigationMenuPage.ClickTakeoffGraphicalLink();
      }
      else
      {
        _navigationMenuPage.ClickTakeoffLink();
      }
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      if (scrollFullscreenAndSplitWindows)
      {
        AssertHelper_AuditTrailGrid(regionIndustry, userValueData, 0, companyWBS: false,
                           wbsTag: "", scrollRequired: false, scrollFullscreenAndSplitWindows: true);
        if (validateTwoLines)
        {
          AssertHelper_AuditTrailGrid(regionIndustry, userValueData, 1, companyWBS: false,
                             wbsTag: "", scrollRequired: false, scrollFullscreenAndSplitWindows: true);
        }
      }
      else
      {
        AssertHelper_AuditTrailGrid(regionIndustry, userValueData, 0);
        if (validateTwoLines)
        {
          AssertHelper_AuditTrailGrid(regionIndustry, userValueData, 1);
        }
      }
    }
  }
}
