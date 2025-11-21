using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.CustomAssembly;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using Xunit;

namespace hcui_e2e.Helpers.Takeoff.Assemblies
{
  public class AssembliesHelper
  {
    private AddAssemblyPage _addAssemblyPage;
    private AuditTrailHelper _auditTrailHelper;
    private AuditTrailPage _auditTrailPage;
    private ContentSearchPage _contentSearchPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;

    public AssembliesHelper(
       AddAssemblyPage addAssemblyPage, AuditTrailPage auditTrailPage, AuditTrailHelper auditTrailHelper, ContentSearchPage contentSearchPage, Spinners spinner,
      WaitHelper waitHelper
      )
    {
      _addAssemblyPage = addAssemblyPage;
      _auditTrailHelper = auditTrailHelper;
      _auditTrailPage = auditTrailPage;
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
      _waitHelper.WaitUntilUrlContains("estimate-takeoff");
      _contentSearchPage.ClickRow1Drilldown();
      _contentSearchPage.Click3RowDrilldown();
      _contentSearchPage.Click4RowDrilldown();
      _contentSearchPage.ClickFirstDataRowForAssemblies();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _addAssemblyPage.WaitforAssemblyDescriptionToBeVisible();
    }

    public void CommonStepsToSearchForAssemblies(string contentSource, string searchString, bool useDrilldown = false)
    {
      _contentSearchPage.ClickAssembliesLink();
      _contentSearchPage.ClickAssemblySourcesDropdownArrow();
      _contentSearchPage.SelectAssemblySource(contentSource);
      _waitHelper.PowerNap("large");
      if (useDrilldown)
      {
        _contentSearchPage.ClickRow1Drilldown();
      }
      else
      {
        _contentSearchPage.EnterDataInAssemblySourceSearchTextbox(searchString);
        _contentSearchPage.ClickSearchButton();
      }
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void CommonStepsToSearchForAssembliesInGraphicalTakeOff(string contentSource, string searchString)
    {
      _contentSearchPage.WaitForAssembliesLinkToBeVisible();
      _contentSearchPage.ClickAssembliesLink();
      _contentSearchPage.WaitForAssemblySourcesDropdownArrowToBeVisible();
      _contentSearchPage.ClickAssemblySourcesDropdownArrow();
      _contentSearchPage.SelectAssemblySource(contentSource);
      _contentSearchPage.EnterDataInAssemblySourceSearchTextbox(searchString);
      _contentSearchPage.ClickSearchButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void DrilldownForAssembly()
    {
      _waitHelper.WaitUntilUrlContains("estimate-takeoff");
      CommonStepsToDrilldownForAssemblies();
    }

    public void DrilldownToUKAssembly()
    {
      _waitHelper.WaitUntilUrlContains("estimate-takeoff");
      _contentSearchPage.ClickAssembliesLink();
      _contentSearchPage.ClickRow1Drilldown();
      _contentSearchPage.ClickLevel2Drilldown();
      _contentSearchPage.ClickLevel3Row5Drilldown();
    }

    public void EditAssemblyQuantity(string quantity, int index, string measureType)
    {
      _auditTrailHelper.SelectAnAssemblyToEdit(index);

      _contentSearchPage.WaitForPriceFieldToBeVisible();

      switch (measureType)
      {
        case "Count Based":
          _contentSearchPage.ReplaceDataInCountTextbox(quantity);
          _spinner.WaitForTinyBlueSpinnerToBeInvisible();
          _contentSearchPage.IsLengthQuantityTextBoxDisabled();
          break;

        case "Length Based":
          _contentSearchPage.ReplaceDataInLengthTextbox(quantity);
          _spinner.WaitForTinyBlueSpinnerToBeInvisible();
          _contentSearchPage.IsCountQuantityTextBoxDisabled();
          break;

        default:
          _contentSearchPage.IsCountQuantityTextBoxEnabled();
          _contentSearchPage.ReplaceDataInCountTextbox(quantity);
          _spinner.WaitForTinyBlueSpinnerToBeInvisible();
          _contentSearchPage.IsLengthQuantityTextBoxEnabled();
          _contentSearchPage.ReplaceDataInLengthTextbox(quantity);
          _spinner.WaitForTinyBlueSpinnerToBeInvisible();
          break;
      }
      _contentSearchPage.ClickCommitButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void EditAssemblyHowMany(string HowMany)
    {
      _contentSearchPage.ReplaceDataInHowMany(HowMany);
      _spinner.WaitForWhiteBlueSpinnerToBeVisible(Times.THREE_SECONDS);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickHowOftenCell();
    }

    public void OpenAssemblyInSlider(int index, bool inGraphical = false)
    {
      if (inGraphical)
      {
        _contentSearchPage.ClickAuditTrailLink();
      }

      _auditTrailHelper.SelectAnAssemblyToEdit(index);

      _spinner.WaitForTinyBlueSpinnerToBeInvisible();

      _contentSearchPage.WaitForPriceFieldToBeVisible();
    }

    public void SearchForAssembly(string contentSource, string searchString)
    {
      CommonStepsToSearchForAssemblies(contentSource, searchString);
    }

    public void SearchForAssemblyInGraphicalTakeOff(string contentSource, string searchString)
    {
      CommonStepsToSearchForAssembliesInGraphicalTakeOff(contentSource, searchString);
    }

    public void TakeOffAssemblyContentInGraphicalTakeOff()
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickFirstDataRowForGraphicalAssembly();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void ValidateInputFieldsDisabled()
    {
      Assert.False(_contentSearchPage.IsLengthQuantityTextBoxEnabled());
      Assert.False(_contentSearchPage.IsCountQuantityTextBoxEnabled());
    }

    public void ValidateTheValuesCanOnlyBeEditedOnDrawingMessageIsDisplayed(string validationMessage)
    {
      Assert.Equal(validationMessage, _contentSearchPage.ReturnTextAssemblyEditValidationMessage());
    }
  }
}
