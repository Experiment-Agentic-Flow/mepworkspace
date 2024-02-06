using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.CustomAssembly;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;

namespace hcui_e2e.Helpers.Takeoff.Assemblies
{
  public class TakeoffAssembliesHelper
  {
    private AddAssemblyPage _addAssemblyPage;
    private ContentSearchPage _contentSearchPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;

    public TakeoffAssembliesHelper(
       AddAssemblyPage addAssemblyPage, ContentSearchPage contentSearchPage, Spinners spinner,
      WaitHelper waitHelper
      )
    {
      _addAssemblyPage = addAssemblyPage;
      _contentSearchPage = contentSearchPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
    }

    public void CommonStepsBeforeTakeoffAssembly()
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickFirstDataRow();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _addAssemblyPage.WaitforAssemblyDescriptionToBeVisible();
    }

    public void CommonStepsToDrilldownForAssemblies()
    {
      _contentSearchPage.ClickAssembliesLink();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/assembly/assemblytakeoff");
      _contentSearchPage.ClickRow1Drilldown();
      _contentSearchPage.ClickRow2Drilldown();
      _contentSearchPage.ClickRow3Drilldown();
      _contentSearchPage.ClickFirstDataRowForAssemblies();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _addAssemblyPage.WaitforAssemblyDescriptionToBeVisible();
    }

    public void CommonStepsToSearchForAssemblies(string contentSource, string searchString)
    {
      _contentSearchPage.ClickAssembliesLink();
      _contentSearchPage.ClickAssemblySourcesDropdownArrow();
      _contentSearchPage.SelectAssemblySource(contentSource);
      _contentSearchPage.EnterDataInAssemblySourceSearchTextbox(searchString);
      _contentSearchPage.ClickSearchButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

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

    public void DrilldownForAssembly()
    {
      _waitHelper.WaitUntilUrlContains("audit-trail");
      CommonStepsToDrilldownForAssemblies();
    }

    public void SearchForAssembly(string contentSource, string searchString)
    {
      CommonStepsToSearchForAssemblies(contentSource, searchString);
    }

    public void SearchForAssemblyInGraphicalTakeOff(string contentSource, string searchString)
    {
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      CommonStepsToSearchForAssembliesInGraphicalTakeOff(contentSource, searchString);
    }

    public void TakeOffAssemblyContentInGraphicalTakeOff()
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickFirstDataRowForGraphicalAssembly();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }
  }
}
