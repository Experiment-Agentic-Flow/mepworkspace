using hcui_e2e.Pages.CustomAssembly;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;

namespace hcui_e2e.Helpers.CustomAssembly
{
  public class CustomAssemblyHelper
  {
    private AddAssemblyPage _addAssemblyPage;

    private Spinners _spinner;

    private WaitHelper _waitHelper;

    public CustomAssemblyHelper(AddAssemblyPage addAssemblyPage, Spinners spinner, WaitHelper waitHelper)
    {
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

    public void AddItemLibraryToCustomAssembly(string contentSource)
    {
      _addAssemblyPage.ClickAddButton();
      _addAssemblyPage.WaitforLibraryLinkToBeVisible();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/assembly/assemblytakeoff");
      _addAssemblyPage.ClickLibraryLink();
      _addAssemblyPage.ClickContentSourcesDropdownArrow();
      _addAssemblyPage.SelectContentSource(contentSource);
      _addAssemblyPage.ClickFirstItemListName();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _addAssemblyPage.ClickFirstDataRow();
      _addAssemblyPage.ClickAddItem();
      _addAssemblyPage.WaitForGreenToastMessageToBeInVisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _addAssemblyPage.ClickClosePanel();
    }

    public void AddTradeServiceItemToCustomAssembly(string contentSource, string catalogNumber)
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

    public void AddFavoriteToCustomAssembly()
    {
      _addAssemblyPage.ClickAddButton();
      _addAssemblyPage.WaitforLibraryLinkToBeVisible();
      _waitHelper.WaitUntilUrlContains("assemblytakeoff");
      _addAssemblyPage.ClickFavoritesLink();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/assembly/assemblytakeoff");
      _addAssemblyPage.ClickFavoritesFirstItem();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _addAssemblyPage.ClickFirstDataRow();
      _addAssemblyPage.ClickAddItem();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _addAssemblyPage.ClickClosePanel();
    }
  }
}
