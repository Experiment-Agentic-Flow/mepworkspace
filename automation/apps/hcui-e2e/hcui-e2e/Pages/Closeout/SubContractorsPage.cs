using MEP.automation.core;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.Closeout
{
  public class SubContractorsPage : BasePageModel
  {
    public SubContractorsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators

    private By _byAddQuoteButton = By.Id("btnAddSubContractor");
    private By _byAddSubContractorGroupButton = By.Id("btnAddSubContractorGroup");
    private By _byDeleteSubContractorGroupIcon = By.CssSelector(".subgroup-delete i");
    private By _byDeleteSubContractorQuoteIcon = By.Id("iconDeleteSubContractor");
    private By _byEditSubContractorGroupIcon = By.Id("iconEditSubGroup");
    private By _byEditSubContractorGroupTxtBox = By.CssSelector("#subContractor_0 input");
    private By _byLumpSumTxtBox = By.CssSelector("#lumpSum .dx-texteditor-input[aria-valuenow=\"0\"]");
    private By _byMarkupTxtBox = By.CssSelector("#markup .dx-texteditor-input[aria-valuenow=\"0\"]");
    private By _byOverheadTxtBox = By.CssSelector("#overhead .dx-texteditor-input[aria-valuenow=\"0\"]");
    private By _bySubContractorGroupContent = By.ClassName("subgroup-content");
    private By _bySubContractorQuoteNameLink = By.CssSelector(".subcontractor-name");
    private By _bySubContractorQuoteNameTxtBox = By.CssSelector(".subcontractor-name input");
    private By _bySubGroupTotalCost = By.CssSelector(".total-cost-subgroup p");
    private By _bySubQuoteHolder = By.ClassName("subquote-holder");
    private By _byTaxTxtBox = By.CssSelector("#tax .dx-texteditor-input[aria-valuenow=\"0\"]");
    private By _byUseQuoteLink = By.Id("spanUseSubContractorQuote");

    #endregion By locators

    #region methods

    public void ClickAddQuoteButton() => ActionsHelper.Click(_byAddQuoteButton);

    public void ClickDeleteSubContractorGroupIcon()
    {
      try
      {
        ActionsHelper.Click(_byDeleteSubContractorGroupIcon);
      }
      catch (StaleElementReferenceException)
      {
        ActionsHelper.Click(_byDeleteSubContractorGroupIcon);
      }
    }

    public void ClickDeleteSubContractorGroupIcon1() => ActionsHelper.Click(_byDeleteSubContractorGroupIcon);

    public void ClickDeleteSubContractorQuoteIcon()
    {
      ActionsHelper.MoveToElement(_byDeleteSubContractorQuoteIcon);
      ActionsHelper.Click(_byDeleteSubContractorQuoteIcon);
    }

    public void ClickEditSubContractorGroupIcon() => ActionsHelper.Click(_byEditSubContractorGroupIcon);

    public void ClickSubContractorGroupButton() => ActionsHelper.Click(_byAddSubContractorGroupButton);

    public void ClickUseQuoteLink() => ActionsHelper.Click(_byUseQuoteLink);

    public void EnterLumpSum(string lumpSum)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byLumpSumTxtBox);
      ActionsHelper.SendKeys(_byLumpSumTxtBox, lumpSum + Keys.Tab);
    }

    public void EnterMarkup(string markup)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byMarkupTxtBox);
      ActionsHelper.SendKeys(_byMarkupTxtBox, markup + Keys.Tab);
    }

    public void EnterOverhead(string overhead)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byOverheadTxtBox);
      ActionsHelper.SendKeys(_byOverheadTxtBox, overhead + Keys.Tab);
    }

    public void EnterSubContractorGroupName(string groupName)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.SendKeys(_byEditSubContractorGroupTxtBox, groupName + Keys.Enter);
    }

    public void EnterSubContractorQuoteName(string subcontractorQuoteName)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_bySubContractorQuoteNameLink);
      ActionsHelper.SendKeys(_bySubContractorQuoteNameTxtBox, subcontractorQuoteName + Keys.Enter);
    }

    public void EnterTax(string tax)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byTaxTxtBox);
      ActionsHelper.SendKeys(_byTaxTxtBox, tax + Keys.Tab);
    }

    public bool IsAddQuoteButtonNotDisplayed() => ActionsHelper.IsElementInvisible(_byAddQuoteButton);

    public bool IsAddSubContractorGroupButtonVisible() => ActionsHelper.IsElementVisible(_byAddSubContractorGroupButton);

    public bool IsQuoteNameDisplayed(string quoteName) => ActionsHelper.IsElementTextPresent(_bySubContractorQuoteNameLink, quoteName);

    public void MoveToSubContratorQuoteNameLink() => ActionsHelper.MoveToElement(_bySubContractorQuoteNameLink);

    public string ReturnSubGroupTotalCost() => ActionsHelper.ReturnText(_bySubGroupTotalCost);

    public void WaitUntilSubContractorGroupContentIsVisible() => ActionsHelper.IsElementVisible(_bySubContractorGroupContent);

    public void WaitUntilSubContractorQuoteContentIsVisible() => ActionsHelper.IsElementVisible(_bySubQuoteHolder);

    #endregion methods
  }
}
