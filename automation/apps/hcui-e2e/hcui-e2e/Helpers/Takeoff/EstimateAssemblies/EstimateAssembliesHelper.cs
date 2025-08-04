using hcui_e2e.Helpers.Takeoff.WBS;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.CustomAssembly;
using hcui_e2e.Pages.EstimateAssemblies;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;

namespace hcui_e2e.Helpers.Takeoff.EstimateAssemblies
{
  public class EstimateAssembliesHelper
  {
    private ContentSearchPage _contentSearchPage;
    private EstimateAssembliesPage _estimateAssembliesPage;
    private AddAssemblyPage _addAssemblyPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;
    private WBSHelper _wbsHelper;
    private int favoritesIndex = 1;
    private int itemIndex = 0;

    public EstimateAssembliesHelper(
    ContentSearchPage contentSearchPage, EstimateAssembliesPage estimateAssembliesPage, AddAssemblyPage addAssemblyPage, Spinners spinner,
      WBSHelper wbsHelper, WaitHelper waitHelper)
    {
      _contentSearchPage = contentSearchPage;
      _estimateAssembliesPage = estimateAssembliesPage;
      _addAssemblyPage = addAssemblyPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
      _wbsHelper = wbsHelper;
    }

    public void AddAssemblyItem()
    {
      _addAssemblyPage.ClickAddButton();
      _addAssemblyPage.WaitforLibraryLinkToBeVisible();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff");
      _addAssemblyPage.WaitForCusomItemLinkToBeClickable();
      _addAssemblyPage.ClickCustomItemLink();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _addAssemblyPage.ClickFirstDataRow();
      _addAssemblyPage.ClickAddCustomItem();
      _addAssemblyPage.ClickClosePanel();
    }

    public void AddItemLibraryToEstimateAssemblies(string contentSource)
    {
      _addAssemblyPage.ClickAddButton();
      _addAssemblyPage.WaitforLibraryLinkToBeVisible();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff");
      _addAssemblyPage.ClickLibraryLink();
      _addAssemblyPage.ClickContentSourcesDropdownArrow();
      _addAssemblyPage.SelectContentSource(contentSource);
      _addAssemblyPage.ClickFirstItem(itemIndex);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _addAssemblyPage.ClickFavoritesOrItemFirstDataRow();
      _addAssemblyPage.ClickAddItem();
      _addAssemblyPage.WaitForGreenToastMessageToBeInVisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _addAssemblyPage.ClickClosePanel();
    }

    public void AddTradeServiceItemToEstimateAssemblies(string contentSource, string catalogNumber)
    {
      _addAssemblyPage.ClickAddButton();
      _addAssemblyPage.WaitforLibraryLinkToBeVisible();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff");
      _addAssemblyPage.ClickLibraryLink();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff");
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

    public void AddFavoriteToEstimateAssemblies()
    {
      _addAssemblyPage.ClickAddButton();
      _addAssemblyPage.WaitforLibraryLinkToBeVisible();
      _addAssemblyPage.ClickFavoritesLink();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _addAssemblyPage.ClickFirstItem(favoritesIndex);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _addAssemblyPage.ClickFavoritesOrItemFirstDataRow();
      _addAssemblyPage.ClickAddItem();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _addAssemblyPage.ClickClosePanel();
    }

    public void CommonStepsBeforeTakeoffEstimateAssembly()
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _estimateAssembliesPage.ClickEstimateAssembliesLink();
      _estimateAssembliesPage.ClickRowSelector();
      _estimateAssembliesPage.ClickEstimateAssemblyTakeoffButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _addAssemblyPage.WaitforAssemblyDescriptionToBeVisible();
    }

    public void MakeEstimateAssembliesDescriptionUnique()
    {
      _contentSearchPage.WaitForNotUniqueDescriptionToBeDisplayed();
      _contentSearchPage.AppendCustomToDescription();
    }

    public void TakeoffEstimateAssemblies(EstimateLineItemData content, string quantity, bool takeoffAssembly = false, bool newEstimateAssembly = true)
    {
      if (newEstimateAssembly == true)
      {
        MakeEstimateAssembliesDescriptionUnique();
      }
      CommonStepsToEnterDataInTakeoffPanel(content, quantity, takeoffAssembly);
      CommonStepsAfterTakeoff();
    }

    private void CommonStepsAfterTakeoff()
    {
      _contentSearchPage.ClickCommitButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      //_contentSearchPage.ClickAuditTrailLink();
      //_spinner.WaitForTinyBlueSpinnerToBeInvisible();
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
      if (!string.IsNullOrEmpty(content.Area))
      {
        _wbsHelper.SetWBSTag(content.Area, content);
      }
    }
  }
}
