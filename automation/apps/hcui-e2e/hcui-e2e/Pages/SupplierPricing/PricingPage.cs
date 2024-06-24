using MEP.automation.core.Helpers;
using MEP.automation.core;
using OpenQA.Selenium;
using System;
using MEP.automation.core.Values;

namespace hcui_e2e.Pages.SupplierPricing
{
  public class PricingPage : BasePageModel
  {
    #region By locators

    private By _byAlternatesOFF = By.CssSelector("#toggle[aria-label = \"OFF\"]");
    private By _byAlternatesON = By.CssSelector("#toggle[aria-label = \"ON\"]");
    private By _byAlternatesTitle = By.Id("alternatesTitle");
    private By _byCancelButton = By.Id("btnCancel");
    private By _byGetPricesButton = By.Id("btnGetPrices");
    private By _byProgressMessage = By.CssSelector(".progress-message");
    private By _byRunningPrices = By.Id("runningPricing");
    private By _byRunningPricingProgressUpdated = By.Id("runningPricingProgressUpdated");
    private By _bySelectRow = By.CssSelector(".dx-row.dx-data-row.dx-column-lines");
    private By _byStatusInformationHeading = By.CssSelector(".status-information-heading");

    #endregion By locators

    public PricingPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    public string AriaRowIndex() => ActionsHelper.ReturnAttributeValue(_bySelectRow, "aria-rowindex");

    public void ClickAlternatesONButton() => ActionsHelper.Click(_byAlternatesON);

    public void ClickGetPricesButton() => ActionsHelper.Click(_byGetPricesButton);

    public void IsAlternatesOFFVisible() => ActionsHelper.IsElementVisible(_byAlternatesOFF);

    public void IsAlternatesTitleVisible() => ActionsHelper.IsElementVisible(_byAlternatesTitle);

    public void IsCancelButtonEnabled() => ActionsHelper.IsElementEnabled(_byCancelButton);

    public void IsGetPricesButtonEnabled() => ActionsHelper.IsElementEnabled(_byGetPricesButton, Times.THREE_SECONDS);

    public void IsProgressMessageVisible() => ActionsHelper.IsElementVisible(_byProgressMessage);

    public void IsRunningPricesOverlayGetUpdatedVisible() => ActionsHelper.IsElementVisible(_byRunningPricingProgressUpdated);

    public void IsRunningPricesOverlayVisible() => ActionsHelper.IsElementVisible(_byRunningPrices);

    public void IsStatusInformationHeadingInvisible() => ActionsHelper.IsElementInvisible(_byStatusInformationHeading);

    public void IsStatusInformationHeadingVisible() => ActionsHelper.IsElementVisible(_byStatusInformationHeading);

    public void SelectApprovedSuppliers()
    {
      int rowIndex = Convert.ToInt32(AriaRowIndex());
      By _bySelectRow = By.CssSelector($".dx-row.dx-data-row.dx-column-lines[aria-rowindex='{rowIndex}'] [aria-label =\"Select row\"]");
      while (rowIndex < 3)
      {
        ActionsHelper.Click(_bySelectRow);
      }
    }
  }
}
