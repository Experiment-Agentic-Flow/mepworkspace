using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.Typicals;
using hcui_e2e.TestData;
using MEP.automation.core.Pages;

namespace hcui_e2e.Helpers.Typicals
{
  public class TypicalsHelper
  {
    private TypicalsPage _typicalsPage;
    private AuditTrailPage _auditTrailPage;
    private Spinners _spinners;

    public TypicalsHelper(TypicalsPage typicalsPage, AuditTrailPage auditTrailPage, Spinners spinners)
    {
      _typicalsPage = typicalsPage;
      _auditTrailPage = auditTrailPage;
      _spinners = spinners;
    }

    public void CreateTypical(int noofLineItems, EstimateLineItemData typicalsData)
    {
      _auditTrailPage.ClickOnMultipleLineItem(noofLineItems);
      _typicalsPage.ClickTypicalIcon();
      _typicalsPage.ClickCreateTypicalButton();
      _typicalsPage.EnterTypicalName(typicalsData.TypicalName);
      _typicalsPage.ClickCreateButton();
      _spinners.WaitForTinyBlueSpinnerToBeInvisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
    }
  }
}
