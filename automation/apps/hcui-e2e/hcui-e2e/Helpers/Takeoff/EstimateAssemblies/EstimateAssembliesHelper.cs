using hcui_e2e.Helpers.Takeoff.WBS;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.CustomAssembly;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;

namespace hcui_e2e.Helpers.Takeoff.EstimateAssemblies
{
  public class EstimateAssembliesHelper
  {
    private ContentSearchPage _contentSearchPage;
    private AddAssemblyPage _addAssemblyPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;
    private WBSHelper _wbsHelper;

    public EstimateAssembliesHelper(
    ContentSearchPage contentSearchPage, AddAssemblyPage addAssemblyPage, Spinners spinner,
      WBSHelper wbsHelper, WaitHelper waitHelper)
    {
      _contentSearchPage = contentSearchPage;
      _addAssemblyPage = addAssemblyPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
      _wbsHelper = wbsHelper;
    }

    public void AddAssemblyItem()
    {
      _addAssemblyPage.ClickAddButton();
      _addAssemblyPage.WaitforLibraryLinkToBeVisible();
      _waitHelper.WaitUntilUrlContains("assemblytakeoff");
      _addAssemblyPage.WaitForCusomItemLinkToBeClickable();
      _addAssemblyPage.ClickCustomItemLink();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _addAssemblyPage.ClickFirstDataRow();
      _addAssemblyPage.ClickAddCustomItem();
      _addAssemblyPage.ClickClosePanel();
    }

    public void AddItemLibraryToEstimateAssemblies(string contentSource, int index = 0)
    {
      _addAssemblyPage.ClickAddButton();
      _addAssemblyPage.WaitforLibraryLinkToBeVisible();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/assembly/assemblytakeoff");
      _addAssemblyPage.ClickLibraryLink();
      _addAssemblyPage.ClickContentSourcesDropdownArrow();
      _addAssemblyPage.SelectContentSource(contentSource);
      _addAssemblyPage.ClickFavoritesFirstItem(index);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _addAssemblyPage.ClickFirstDataRow();
      _addAssemblyPage.ClickAddItem();
      _addAssemblyPage.WaitForGreenToastMessageToBeInVisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _addAssemblyPage.ClickClosePanel();
    }

    public void AddTradeServiceItemToEstimateAssemblies(string contentSource, string catalogNumber)
    {
      _addAssemblyPage.ClickAddButton();
      _addAssemblyPage.WaitforLibraryLinkToBeVisible();
      _waitHelper.WaitUntilUrlContains("assemblytakeoff");
      _addAssemblyPage.ClickLibraryLink();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/assembly/assemblytakeoff");
      _addAssemblyPage.ClickContentSourcesDropdownArrow();
      _addAssemblyPage.SelectContentSource(contentSource);
      _addAssemblyPage.EnterDataInContentSourceSearchTextbox(catalogNumber);
      _addAssemblyPage.ClickSearchButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _addAssemblyPage.ClickFirstDataRow();
      _addAssemblyPage.ClickAddItem();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _addAssemblyPage.ClickClosePanel();
    }

    public void AddFavoriteToEstimateAssemblies(int index = 0)
    {
      _addAssemblyPage.ClickAddButton();
      _addAssemblyPage.WaitforLibraryLinkToBeVisible();
      _addAssemblyPage.ClickFavoritesLink();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _addAssemblyPage.ClickFavoritesFirstItem(index);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();

      if (index == 0)
      {
        _addAssemblyPage.ClickFirstDataRow();
      }
      else
      {
        _addAssemblyPage.ClickNewFavFirstDataRow();
      }

      _addAssemblyPage.ClickAddItem();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _addAssemblyPage.ClickClosePanel();
    }

    public void MakeEstimateAssembliesDescriptionUnique()
    {
      _contentSearchPage.WaitForNotUniqueDescriptionToBeDisplayed();
      _contentSearchPage.AppendCustomToDescription();
    }

    public void TakeoffEstimateAssemblies(EstimateLineItemData content, string quantity, bool takeoffAssembly = false)
    {
      MakeEstimateAssembliesDescriptionUnique();
      CommonStepsToEnterDataInTakeoffPanel(content, quantity, takeoffAssembly);
      CommonStepsAfterTakeoff();
    }

    private void CommonStepsAfterTakeoff()
    {
      _contentSearchPage.ClickCommitButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickAuditTrailLink();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    private void CommonStepsToEnterDataInTakeoffPanel(EstimateLineItemData content, string quantity, bool takeoffAssembly = false)
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      if (takeoffAssembly == false)
      {
        _contentSearchPage.EnterDataInQuantityTextbox("0");
        _contentSearchPage.EnterDataInQuantityTextbox(quantity);
        _contentSearchPage.WaitForPriceFieldToBeVisible();
      }
      else
      {
        _contentSearchPage.WaitForPriceFieldToBeVisible();

        switch (content.MeasureType)
        {
          case "Count Based":
            _contentSearchPage.EnterDataInCountTextbox(quantity);
            _contentSearchPage.IsLengthQuantityTextBoxDisabled();
            break;

          case "Length Based":
            _contentSearchPage.EnterDataInLengthTextbox(quantity);
            _contentSearchPage.IsCountQuantityTextBoxDisabled();
            break;

          default:
            _contentSearchPage.IsCountQuantityTextBoxEnabled();
            _contentSearchPage.EnterDataInCountTextbox(quantity);
            _contentSearchPage.IsLengthQuantityTextBoxEnabled();
            _contentSearchPage.EnterDataInLengthTextbox(quantity);
            break;
        }
      }
      if (content.WorkBreakdown != "")
      {
        _wbsHelper.SetWBSTag(content.WorkBreakdown);
      }
    }
  }
}
