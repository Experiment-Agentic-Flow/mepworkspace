using hcui_e2e.Pages.ContentSearch;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;

namespace hcui_e2e.Helpers.Takeoff.TakeoffFavoritesHelper
{
  public class TakeoffFavoritesHelper
  {
    private ContentSearchPage _contentSearchPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;

    public TakeoffFavoritesHelper(
       ContentSearchPage contentSearchPage, Spinners spinner,
      WaitHelper waitHelper
      )
    {
      _contentSearchPage = contentSearchPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
    }

    public void SearchForFavorites()
    {
      _waitHelper.WaitUntilUrlContains("audit-trail");
      _contentSearchPage.ClickFavoritesLink();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/favorite/favorite-takeoff");
      _contentSearchPage.ClickFavoritesFirstItem();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void SearchForFavoritesInGraphical()
    {
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _contentSearchPage.ClickFavoritesLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _contentSearchPage.ClickFavoritesFirstItem();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }
  }
}
