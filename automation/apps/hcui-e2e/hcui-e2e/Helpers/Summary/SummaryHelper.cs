using DocumentFormat.OpenXml.Vml.Spreadsheet;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Pages.ItemLibrary;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.Pages.Summary;
using hcui_e2e.TestData;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
using Xunit;

namespace hcui_e2e.Helpers.Summary
{
  public class SummaryHelper
  {
    private AssertHelper.AssertHelper _assertHelper;
    private ItemLibraryPage _itemLibraryPage;
    private NavigationMenuPage _navigationMenuPage;
    private ProjectHelper _projectHelper;
    private Spinners _spinner;
    private SummaryPage _summaryPage;
    private WaitHelper _waitHelper;
    private EstimateLineItemData _editNetPrice = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"))[21];

    private int[] xyCoords = { 0, 0, 348, 0 };

    public SummaryHelper(SummaryPage summaryPage, Spinners spinners, AssertHelper.AssertHelper assertHelper,
      ProjectHelper projectHelper, WaitHelper waitHelper, ItemLibraryPage itemLibraryPage, NavigationMenuPage navigationMenuPage)
    {
      _summaryPage = summaryPage;
      _spinner = spinners;
      _assertHelper = assertHelper;
      _itemLibraryPage = itemLibraryPage;
      _navigationMenuPage = navigationMenuPage;
      _projectHelper = projectHelper;
      _waitHelper = waitHelper;
    }

    public void ApplyEmptyLaborNotification()
    {
      _spinner.WaitForBigBlueSpinnerToBeVisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _summaryPage.WaitForCatalogNumberToBeVisible();
      _summaryPage.IsColumnGroupingVisible();
      _summaryPage.IsColumnPickerContainerVisible();
      _summaryPage.IsNotificationIconEnabled();
      _summaryPage.IsNotificationIconVisible();
      _summaryPage.ClickNotificationIcon();
      _summaryPage.WaitForMissingLaborViewButtonToBeVisible();
      _summaryPage.ClickMissingLaborButton();
      _summaryPage.WaitForShowOnlyRowsWithNotificationToBeVisible();
      _summaryPage.ClickShowOnlyRowsWithNotification();
      _waitHelper.PowerNap("large");
      _summaryPage.IsShowOnlyRowsWithNotificationEnabled();
    }

    public void ApplyEmptyPriceNotification()
    {
      _spinner.WaitForBigBlueSpinnerToBeVisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _summaryPage.IsColumnGroupingVisible();
      _summaryPage.IsColumnPickerContainerVisible();
      _summaryPage.IsNotificationIconEnabled();
      _summaryPage.IsNotificationIconVisible();
      _summaryPage.ClickNotificationIcon();
      _summaryPage.IsMissingPriceViewButtonEnabled();
      _summaryPage.ClickMissingPriceButton();
      _summaryPage.WaitForShowOnlyRowsWithNotificationToBeVisible();
      _summaryPage.ClickShowOnlyRowsWithNotification();
      _waitHelper.PowerNap("large");
      _summaryPage.IsShowOnlyRowsWithNotificationEnabled();
    }

    public void ClearEmptyPriceByClickingShowAllRows()
    {
      _summaryPage.IsMissingLaborViewButtonEnabled();
      _summaryPage.IsMissingPriceViewButtonEnabled();
      _summaryPage.WaitForMissingPriceViewButtonToBeVisible();
      _summaryPage.ClickMissingPriceButton();
      _summaryPage.WaitForShowOnlyRowsWithNotificationToBeVisible();
      _summaryPage.ClickShowOnlyRowsWithNotification();
      _waitHelper.PowerNap("large");
      _summaryPage.IsShowOnlyRowsWithNotificationEnabled();
    }

    public void ClearEmptyLaborByClickingShowAllRows()
    {
      _summaryPage.IsMissingPriceViewButtonEnabled();
      _summaryPage.IsMissingLaborViewButtonEnabled();
      _summaryPage.WaitForMissingLaborViewButtonToBeVisible();
      _summaryPage.ClickMissingLaborButton();
      _summaryPage.WaitForShowOnlyRowsWithNotificationToBeVisible();
      _summaryPage.ClickShowOnlyRowsWithNotification();
      _waitHelper.PowerNap("large");
      _summaryPage.IsShowOnlyRowsWithNotificationEnabled();
    }

    public void ClearEmptyPriceOrLaborNotificationByClickingClear()
    {
      _summaryPage.IsClearEmptyItemLinkVisible();
      _summaryPage.ClickClearEmptyItemLink();
      _summaryPage.IsClearEmptyItemEnabled();
      _waitHelper.PowerNap("large");
    }

    public void CommonStepsToVerifyTheItemDetailsInTheSummaryGrid(string contenttype, List<EstimateLineItemData> summaryGridDataList)
    {
      switch (contenttype)
      {
        case "count based Custom Item":
          VerifyMultipleRowsInTheSummaryGrid(summaryGridDataList, true);
          break;

        case "length based Custom Item":
          VerifyMultipleRowsInTheSummaryGrid(summaryGridDataList, true);
          break;

        case "count based Trade Service Item":
          VerifyMultipleRowsInTheSummaryGrid(summaryGridDataList, true);
          break;

        case "length based Trade Service Item":
          VerifyMultipleRowsInTheSummaryGrid(summaryGridDataList, true);
          break;

        case "count based Item Library Item":
          VerifyMultipleRowsInTheSummaryGrid(summaryGridDataList, true);
          break;

        case "length based Item Library Item":
          VerifyMultipleRowsInTheSummaryGrid(summaryGridDataList, true);
          break;

        case "count based Favorites Item":
          VerifyMultipleRowsInTheSummaryGrid(summaryGridDataList, true);
          break;

        case "length based Favorites Item":
          VerifyMultipleRowsInTheSummaryGrid(summaryGridDataList, true);
          break;

        case "count only Assembly Item":
          VerifyMultipleRowsInTheSummaryGrid(summaryGridDataList, true);
          break;

        case "length only Assembly Item":
          VerifyMultipleRowsInTheSummaryGrid(summaryGridDataList, true);
          break;

        case "length and count Assembly Item":
          VerifyMultipleRowsInTheSummaryGrid(summaryGridDataList, true);
          break;
      }
    }

    public void UpdateTheCompanyValueWithUserValueInSummary(string valueType)
    {
      _navigationMenuPage.ClickSummaryLink();
      _summaryPage.WaitForSummaryGridToBeVisible();
      _summaryPage.WaitForSummaryToolBarToBeVisible();
      switch (valueType)
      {
        case "netPrice":
          UpdateNetPrice(_editNetPrice.UpdatedNetPrice, 1, false);
          break;

        case "labor":
          UpdateLabor(_editNetPrice.UpdatedLaborHrs, 1, false);
          break;

        case "discountMultiplier":
          UpdateDiscountMultiplier(_editNetPrice.UpdatedDiscountMultiplier, 1, false);
          break;
      }
    }

    public void UpdateField(string value, int index, bool scroll, Action<string, int> enterDataAction)
    {
      if (scroll)
      {
        _summaryPage.MoveSummaryScrollbarToRight(xyCoords);
      }
      enterDataAction(value, index);
      _waitHelper.PowerNap("large");
      _waitHelper.PowerNap("large");
      if (scroll)
      {
        _summaryPage.MoveSummaryScrollbarToLeft(xyCoords);
      }
    }

    public void UpdateDiscountMultiplier(string discountMultiplier, int index, bool scroll, bool updateInItemLibrary = false)
    {
      if (updateInItemLibrary)
      {
        UpdateField(discountMultiplier, index, scroll, _itemLibraryPage.EnterCompanyDataInDiscountMultiplierTextbox);
      }
      else
      {
        UpdateField(discountMultiplier, index, scroll, _summaryPage.EnterDataInDiscountMultiplierTextbox);
      }
    }

    public void UpdateLabor(string labor, int index, bool scroll, bool updateInItemLibrary = false)
    {
      if (updateInItemLibrary)
      {
        UpdateField(labor, index, scroll, _itemLibraryPage.EnterCompanyDataInLaborTextbox);
      }
      else
      {
        UpdateField(labor, index, scroll, _summaryPage.EnterDataInLaborTextbox);
      }
    }

    public void UpdateNetPrice(string netPrice, int index, bool scroll, bool updateInItemLibrary = false)
    {
      if (updateInItemLibrary)
      {
        UpdateField(netPrice, index, scroll, _itemLibraryPage.EnterCompanyDataInNetPriceTextbox);
      }
      else
      {
        UpdateField(netPrice, index, scroll, _summaryPage.EnterDataInNetPriceTextbox);
        _summaryPage.IsUpdateNetPriceIconVisible();
      }
    }

    public void VerifyMultipleRowsInTheSummaryGrid(List<EstimateLineItemData> summaryGridDataList, bool scrollRequired = false)
    {
      _waitHelper.PowerNap("large");
      _spinner.WaitForWhiteBlueSpinnerToBeVisible(Times.FIVE_SECONDS);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      for (int index = 0; index < summaryGridDataList.Count; index++)
      {
        _assertHelper.AssertHelper_SummaryGrid(summaryGridDataList[index], index, scrollRequired);
      }
      _projectHelper.DeleteAllProjects();
    }

    public void VerifyMultipleRowsInTheSummaryGridWithGrouping(List<EstimateLineItemData> summaryGridDataList)
    {
      _waitHelper.PowerNap("large");
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _summaryPage.MoveSummaryScrollbarToRight(xyCoords);
      _summaryPage.WaitForSummaryFooterDataToBeVisible();
      for (int index = 0; index < summaryGridDataList.Count; index++)
      {
        _assertHelper.AssertSummaryGridWithGrouping(summaryGridDataList[index], index);
      }
    }

    public void VerifyMultipleRowsInTheSummaryGridWithManufacturerGrouping(List<EstimateLineItemData> summaryGridDataList)
    {
      _waitHelper.PowerNap("large");
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _summaryPage.MoveSummaryScrollbarToRight(xyCoords);
      _summaryPage.WaitForSummaryFooterDataToBeVisible();
      for (int index = 0; index < summaryGridDataList.Count; index++)
      {
        _assertHelper.AssertSummaryGridWithManufacturerGrouping(summaryGridDataList[index], index);
      }
    }

    public void VerifyMultipleRowsInTheSummaryGridWithMaterialGrouping(List<EstimateLineItemData> summaryGridDataList)
    {
      _waitHelper.PowerNap("large");
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _summaryPage.WaitForSummaryFooterDataToBeVisible();
      for (int index = 0; index < summaryGridDataList.Count; index++)
      {
        _assertHelper.AssertSummaryGridWithMaterialGrouping(summaryGridDataList[index], index);
      }
    }

    public void VerifySummaryFooterPriceAndLabor(string totalLaborInFooter, string totalPriceInFooter, bool scroll, bool deleteAllProjects = true)
    {
      _waitHelper.PowerNap("large");
      if (scroll)
      {
        _summaryPage.MoveSummaryScrollbarToRight(xyCoords);
        _waitHelper.PowerNap("large");
      }
      Assert.Equal(totalPriceInFooter, _summaryPage.ReturnTotalPriceInFooter());
      Assert.Equal(totalLaborInFooter, _summaryPage.ReturnTotalLaborInFooter());
      if (deleteAllProjects)
      {
        _projectHelper.DeleteAllProjects();
      }
    }

    public void VerifyMultipleRowsInTheSummaryGridWithWBSGrouping(List<EstimateLineItemData> summaryGridDataList)
    {
      _waitHelper.PowerNap("large");
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _summaryPage.WaitForSummaryFooterDataToBeVisible();
      for (int index = 0; index < summaryGridDataList.Count; index++)
      {
        Assert.Equal(summaryGridDataList[index].Area, _summaryPage.ReturnTextForWBSFilter(index));
        int totalPriceIndex = index + index;
        int laborIndex = totalPriceIndex + 1;
        Assert.Equal(summaryGridDataList[index].TotalPrice, _summaryPage.ReturnTextForTotalPriceWithGrouping(totalPriceIndex));
        Assert.Equal(summaryGridDataList[index].TotalLabor, _summaryPage.ReturnTextForTotalLaboreWithGrouping(laborIndex));
      }
    }

    public void VerifyMultipleRowsInTheSummaryGridWithSupplierGrouping(List<EstimateLineItemData> summaryGridDataList)
    {
      _waitHelper.PowerNap("large");
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _summaryPage.MoveSummaryScrollbarToRight(xyCoords);
      _summaryPage.WaitForSummaryFooterDataToBeVisible();
      for (int index = 0; index < summaryGridDataList.Count; index++)
      {
        Assert.Equal(summaryGridDataList[index].Supplier, _summaryPage.ReturnTextForSupplierFilter(index));
        int totalPriceIndex = index + index;
        int laborIndex = totalPriceIndex + 1;
        Assert.Equal(summaryGridDataList[index].TotalPrice, _summaryPage.ReturnTextForTotalPriceWithGrouping(totalPriceIndex));
        Assert.Equal(summaryGridDataList[index].TotalLabor, _summaryPage.ReturnTextForTotalLaboreWithGrouping(laborIndex));
      }
    }

    public void EntersSupplierName(List<EstimateLineItemData> summaryGridDataList)
    {
      _waitHelper.PowerNap("large");
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      for (int index = 0; index < summaryGridDataList.Count; index++)
      {
        try
        {
          _summaryPage.IsGetSupplierPricesButtonEnabled();
          _summaryPage.ClickSupplierTextBox(index);
          _summaryPage.IsGetSupplierPricesButtonEnabled();
          _summaryPage.EnterDataInSupplierTextbox("Supplier" + index, 1);
          _summaryPage.IsGetSupplierPricesButtonEnabled();
        }
        catch (ArgumentOutOfRangeException ex)
        {
          Console.WriteLine($"An error occurred at index {index}: {ex.Message}");
        }
        catch (Exception ex)
        {
          Console.WriteLine($"An error occurred: {ex.Message}");
        }
      }
    }

    public void VerifyMultipleRowsInTheSummaryGridWithItemTypeGrouping(List<EstimateLineItemData> summaryGridDataList)
    {
      _waitHelper.PowerNap("large");
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _summaryPage.WaitForSummaryFooterDataToBeVisible();
      for (int index = 0; index < summaryGridDataList.Count; index++)
      {
        _assertHelper.AssertSummaryGridWithItemTypeGrouping(summaryGridDataList[index], index);
      }
    }

    public void groupItemsBy(string groupBy)
    {
      _summaryPage.ClickColumnGrouping();
      _summaryPage.ClickGroupItemSelectorDropdown();
      _summaryPage.SelectDrawingFromGroupItemSelectorDropdown(groupBy);
      _waitHelper.PowerNap("large");
      _summaryPage.ClickColumnGrouping();
      _waitHelper.PowerNap("large");
    }

    public void clearAppliedGroup()
    {
      _summaryPage.ClickColumnGrouping();
      _summaryPage.IsIconTrashEnabled();
      _waitHelper.PowerNap("large");
      _summaryPage.ClickIconTrash();
      _waitHelper.PowerNap("large");
      _summaryPage.ClickColumnGrouping();
    }

    //Since we are encountering inconsistent results when the same item is supplier-priced in the Dev environment compared to the Stg environment, we are handling dev and stg data separately until this issue is resolved.
    public void VerifySummaryAfterSupplierPriced(
    EstimateLineItemData summaryGridDataListForDevEnv,
    EstimateLineItemData summaryGridDataListForStgEnv,
    ToastMessage toastMessage,
    EstimateLineItemData userNotification,
    bool alternates = true,
    bool scrollRequired = false)
    {
      _summaryPage.WaitForGreenToastMessageToBeInVisible();
      _summaryPage.IsNotificationDisplayed(userNotification.Notification);
      if (alternates)
      {
        _summaryPage.IsAlternativeIconVisible();
      }
      string baseUrl = ConfigurationHelper.EnvironmentConfiguration.BaseUrl;
      if (baseUrl.Contains("dev-hcui") || baseUrl.Contains("http://localhost:4200"))
      {
        _assertHelper.AssertHelper_SummaryGrid(summaryGridDataListForDevEnv, 0, scrollRequired);
      }
      else if (baseUrl.Contains("stg-hcui"))
      {
        _assertHelper.AssertHelper_SummaryGrid(summaryGridDataListForStgEnv, 0, scrollRequired);
      }
      _projectHelper.DeleteAllProjects();
    }

    public void VerifyMultipleTypicalItemsInTheSummaryGrid(List<EstimateLineItemData> summaryGridDataList)
    {
      _waitHelper.PowerNap("large");
      _spinner.WaitForWhiteBlueSpinnerToBeVisible(Times.FIVE_SECONDS);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      for (int index = 0; index < summaryGridDataList.Count; index++)
      {
        _assertHelper.AssertHelper_TypicalItems_SummaryGrid(summaryGridDataList[index], index, true);
      }
    }

    public void UpdateDiscountMultiplierBasedOnIndex(string discountMultiplier, int index, bool scroll, int rowindex)
    {
      UpdateDiscountMultiplier(discountMultiplier, index, scroll, _summaryPage.EnterDataInDiscountMultiplierTextboxBasedOnIndex, rowindex);
    }

    public void UpdateDiscountMultiplier(string value, int index, bool scroll, Action<string, int, int> enterDataAction, int rowindex)
    {
      if (scroll)
      {
        _summaryPage.MoveSummaryScrollbarToRight(xyCoords);
      }
      enterDataAction(value, index, rowindex);
      _waitHelper.PowerNap("large");
      _waitHelper.PowerNap("large");
    }
  }
}
