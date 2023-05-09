using hcui_e2e.Pages.AuditTrail;
using MEP.automation.core.Pages;

namespace hcui_e2e.Helpers.AuditTrail
{
  public class AuditTrailHelper
  {
    private AuditTrailPage _auditTrailPage;
    private Spinners _spinner;

    public AuditTrailHelper(AuditTrailPage auditTrailPage, Spinners spinner)
    {
      _auditTrailPage = auditTrailPage;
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

    public void SelectAnItemToReplace(int index)
    {
      _auditTrailPage.ClickOnLineItem(index);
      _auditTrailPage.WaitForReplaceIconToBeClickableAndVisible();
      _auditTrailPage.ClickOnReplaceIcon();
    }
  }
}
