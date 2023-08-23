using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using MEP.automation.core.Pages;

namespace hcui_e2e.Helpers.AuditTrail
{
  public class AuditTrailHelper
  {
    private AuditTrailPage _auditTrailPage;
    private ContentSearchPage _contentSearchPage;
    private Spinners _spinner;

    public AuditTrailHelper(AuditTrailPage auditTrailPage, ContentSearchPage contentSearchPage, Spinners spinner)
    {
      _auditTrailPage = auditTrailPage;
      _contentSearchPage = contentSearchPage;
      _spinner = spinner;
    }

    public void DeleteItemFromAuditTrail(int index)
    {
      _auditTrailPage.ClickOnLineItem(index);
      _auditTrailPage.WaitForDeleteIconToBeClickableAndVisible();
      _auditTrailPage.ClickOnDeleteIcon();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForGreenToastMessageToBeInVisible();
      _auditTrailPage.WaitForNoDataTextToBeVisible();
    }

    public void EditCountQuantityFromAuditTrail(string quantity, int index)
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _auditTrailPage.ClickOnCountQuantity(index);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.EnterCountInCountQuantityTextbox(quantity);
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void EditLengthQuantityFromAuditTrail(string quantity, int index)
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _auditTrailPage.ClickOnLengthQuantity(index);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.EnterLengthInCountQuantityTextbox(quantity);
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void EditWbsFromAuditTrail(string newWbs)
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _auditTrailPage.SelectWbs(newWbs);
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void EditCountAndLengthQuantityFromAuditTrail(string countQuantity, string lengthQuantity, int index)
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _auditTrailPage.ClickOnCountQuantity(index);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.ClickOnLengthQuantity(index);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.EnterCountInCountQuantityTextbox(countQuantity);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.EnterLengthInCountQuantityTextbox(lengthQuantity);
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void SelectAnItemToReplace(int index)
    {
      _auditTrailPage.ClickOnLineItem(index);
      _auditTrailPage.WaitForReplaceIconToBeClickableAndVisible();
      _auditTrailPage.ClickOnReplaceIcon();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }
  }
}
