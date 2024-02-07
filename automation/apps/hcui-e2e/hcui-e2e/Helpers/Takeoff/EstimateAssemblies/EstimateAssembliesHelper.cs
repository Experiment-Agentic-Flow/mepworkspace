using hcui_e2e.Helpers.Common;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.CustomAssembly;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;

namespace hcui_e2e.Helpers.Takeoff.EstimateAssemblies
{
  public class EstimateAssembliesHelper
  {
    private CommonHelper _commonHelper;
    private ContentSearchPage _contentSearchPage;
    private AddAssemblyPage _addAssemblyPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;

    public EstimateAssembliesHelper(
      CommonHelper commonHelper, ContentSearchPage contentSearchPage, AddAssemblyPage addAssemblyPage, Spinners spinner, WaitHelper waitHelper)
    {
      _contentSearchPage = contentSearchPage;
      _commonHelper = commonHelper;
      _addAssemblyPage = addAssemblyPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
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

    public void AddItemLibraryToEstimateAssemblies(string contentSource)
    {
      _addAssemblyPage.ClickAddButton();
      _addAssemblyPage.WaitforLibraryLinkToBeVisible();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/assembly/assemblytakeoff");
      _addAssemblyPage.ClickLibraryLink();
      _addAssemblyPage.ClickContentSourcesDropdownArrow();
      _addAssemblyPage.SelectContentSource(contentSource);
      _addAssemblyPage.ClickFavoritesFirstItem();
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

    public void AddFavoriteToEstimateAssemblies()
    {
      _addAssemblyPage.ClickAddButton();
      _addAssemblyPage.WaitforLibraryLinkToBeVisible();
      _addAssemblyPage.ClickFavoritesLink();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _addAssemblyPage.ClickFavoritesFirstItem();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _addAssemblyPage.ClickFirstDataRow();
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
      _commonHelper.CommonStepsToEnterDataInTakeoffPanel(content, quantity, takeoffAssembly);
      _commonHelper.CommonStepsAfterTakeoff();
    }
  }
}
