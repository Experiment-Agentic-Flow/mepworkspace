using hcui_e2e.Helpers.Takeoff.WBS;
using hcui_e2e.Pages.ContentSearch;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;

namespace hcui_e2e.Helpers.Content
{
  public class ContentSearchHelper
  {
    private ContentSearchPage _contentSearchPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;
    private WBSHelper _wbsHelper;

    public ContentSearchHelper(
       ContentSearchPage contentSearchPage, Spinners spinner,
      WaitHelper waitHelper, WBSHelper wbsHelper
      )
    {
      _contentSearchPage = contentSearchPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
      _wbsHelper = wbsHelper;
    }

    // takeoff content has some common steps for all the content types
    // see the diff of TakeoffContent

    //split

    #region Graphical cases

    //***********Graphical Search for fav ***********//
    public void SearchForFavoritesInGraphical()
    {
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _contentSearchPage.ClickFavoritesLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _contentSearchPage.ClickFavoritesFirstItem();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    //***********Graphical Takeoff***********//
    public void SearchForAssemblyInGraphicalTakeOff(string contentSource, string searchString)
    {
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      CommonStepsToSearchForAssembliesInGraphicalTakeOff(contentSource, searchString);
    }

    //***********Graphical Takeoff***********//
    public void CommonStepsToSearchForAssembliesInGraphicalTakeOff(string contentSource, string searchString)
    {
      _contentSearchPage.ClickAssembliesLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _contentSearchPage.ClickAssemblySourcesDropdownArrow();
      _contentSearchPage.SelectAssemblySource(contentSource);
      _contentSearchPage.EnterDataInAssemblySourceSearchTextbox(searchString);
      _contentSearchPage.ClickSearchButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    //***********Graphical Takeoff***********//
    public void SearchForLibraryInGraphicalTakeOff(string contentSource, string catalogNumber)
    {
      CommonStepsToSearchForLibrariesInGraphicalTakeOff(contentSource);
      _contentSearchPage.EnterDataInContentSourceSearchTextbox(catalogNumber);
      _contentSearchPage.ClickSearchButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    //***********Graphical Takeoff***********//
    public void CommonStepsToSearchForLibrariesInGraphicalTakeOff(string contentSource)
    {
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _contentSearchPage.ClickLibraryLink();
      _contentSearchPage.ClickContentSourcesDropdownArrow();
      _contentSearchPage.SelectContentSource(contentSource);
    }

    //***********Graphical Takeoff***********//
    public void TakeOffAssemblyContentInGraphicalTakeOff()
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickFirstDataRowForGraphicalAssembly();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    //***********Graphical Takeoff***********//
    public void TakeOffLibraryContentInGraphicalTakeOff()
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickFirstDataRowForGraphicalLibrary();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    //***********Graphical Takeoff***********//

    public void TakeOffMyContentInGraphicalTakeOff()
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickFirstDataRowForGraphicalMyContent();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    #endregion Graphical cases
  }
}
