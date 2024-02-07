using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;

namespace hcui_e2e.Helpers.EditAssembly
{
  public class EditAssemblyHelper
  {
    private AuditTrailHelper _auditTrailHelper;
    private AuditTrailPage _auditTrailPage;
    private ContentSearchPage _contentSearchPage;

    private Spinners _spinner;

    public EditAssemblyHelper(AuditTrailPage auditTrailPage, AuditTrailHelper auditTrailHelper, ContentSearchPage contentSearchPage, Spinners spinner, WaitHelper waitHelper, ProjectHelper projectHelper)
    {
      _auditTrailPage = auditTrailPage;
      _auditTrailHelper = auditTrailHelper;
      _contentSearchPage = contentSearchPage;
      _spinner = spinner;
    }

    public void NavigateToAuditTrailAndSelectAnAssemblyToEdit(int index)
    {
      _contentSearchPage.ClickAuditTrailLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _auditTrailHelper.SelectAnAssemblyToEdit(index);
    }

    public void EditAssemblyCount(string quantity, int index, string measureType)
    {
      NavigateToAuditTrailAndSelectAnAssemblyToEdit(index);

      _spinner.WaitForTinyBlueSpinnerToBeInvisible();

      _contentSearchPage.WaitForPriceFieldToBeVisible();

      switch (measureType)
      {
        case "Count Based":
          _contentSearchPage.ReplaceDataInCountTextbox(quantity);
          _contentSearchPage.IsLengthQuantityTextBoxDisabled();
          break;

        case "Length Based":
          _contentSearchPage.ReplaceDataInLengthTextbox(quantity);
          _contentSearchPage.IsCountQuantityTextBoxDisabled();
          break;

        default:
          _contentSearchPage.ReplaceDataInCountTextbox(quantity);
          _contentSearchPage.ReplaceDataInLengthTextbox(quantity);
          break;
      }
      _contentSearchPage.ClickCommitButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickAuditTrailLink();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void SelectAnItemToEdit(int index)
    {
      _auditTrailPage.ClickOnLineItem(index);
      _auditTrailPage.WaitForEditAssemblyIconToBeClickableAndVisible();
      _auditTrailPage.ClickEditAssemblyIcon();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }
  }
}
