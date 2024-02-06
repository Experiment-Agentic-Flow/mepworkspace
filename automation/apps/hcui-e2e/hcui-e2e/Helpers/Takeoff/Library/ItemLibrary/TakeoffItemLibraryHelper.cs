using hcui_e2e.Pages.ContentSearch;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;

namespace hcui_e2e.Helpers.Takeoff.Library.ItemLibrary
{
  public class TakeoffItemLibraryHelper
  {
    private ContentSearchPage _contentSearchPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;

    public TakeoffItemLibraryHelper(
        ContentSearchPage contentSearchPage, Spinners spinner,
       WaitHelper waitHelper
       )
    {
      _contentSearchPage = contentSearchPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
    }

    public void CommonStepsToSelectContentSourceFromLibrary(string contentSource)
    {
      _waitHelper.WaitUntilUrlContains("audit-trail");
      _contentSearchPage.ClickLibraryLink();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/library/library-takeoff");
      _contentSearchPage.ClickContentSourcesDropdownArrow();
      _contentSearchPage.SelectContentSource(contentSource);
    }

    public void SearchForItemLibrary(string contentSource)
    {
      CommonStepsToSelectContentSourceFromLibrary(contentSource);
      _contentSearchPage.ClickFirstItemListName();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }
  }
}
