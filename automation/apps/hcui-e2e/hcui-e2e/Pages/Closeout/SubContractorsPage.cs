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
    private By _byLumpSum = By.CssSelector("[id=\"lumpSum\"] > input");
    private By _byMarkupTxtBox = By.CssSelector("#markup .dx-texteditor-input[aria-valuenow=\"0\"]");
    private By _byMarkup = By.CssSelector("[id=\"markup\"] > input");
    private By _byOverheadTxtBox = By.CssSelector("#overhead .dx-texteditor-input[aria-valuenow=\"0\"]");
    private By _byOverhead = By.CssSelector("[id=\"overhead\"] > input");
    private By _bySubContractorGroupContent = By.ClassName("subgroup-content");
    private By _bySubContractorGroup = By.Id("subContractor_0");
    private By _bySubContractorQuoteNameLink = By.CssSelector(".subcontractor-name");
    private By _bySubContractorQuoteNameTxtBox = By.CssSelector(".subcontractor-name input");
    private By _bySubContractorQuoteName = By.ClassName("subcontractor-name");
    private By _bySubGroupTotalCost = By.CssSelector(".total-cost-subgroup p");
    private By _bySubQuoteHolder = By.ClassName("subquote-holder");
    private By _byTaxTxtBox = By.CssSelector("#tax .dx-texteditor-input[aria-valuenow=\"0\"]");
    private By _byTax = By.CssSelector("[id=\"tax\"] > input");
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
      WaitHelper.PowerNap("medium");
    }

    public void EnterMarkup(string markup)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byMarkupTxtBox);
      ActionsHelper.SendKeys(_byMarkupTxtBox, markup + Keys.Tab);
      WaitHelper.PowerNap("medium");
    }

    public void EnterOverhead(string overhead)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byOverheadTxtBox);
      ActionsHelper.SendKeys(_byOverheadTxtBox, overhead + Keys.Tab);
      WaitHelper.PowerNap("large");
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

    public string ReturnSubContractorName() => ActionsHelper.ReturnText(_bySubContractorQuoteName);
    public string ReturnSubContractorGroup() => ActionsHelper.ReturnText(_bySubContractorGroup);
    public string ReturnMarkup(int index)
    {
      string markup = ActionsHelper.ReturnAttributeValue(_byMarkup, "value", index);
      return markup;
    }
    public string ReturnOverhead(int index)
    {
      string overhead = ActionsHelper.ReturnAttributeValue(_byOverhead, "value", index);
      return overhead;
    }
    public string ReturnTax(int index)
    {
      string tax = ActionsHelper.ReturnAttributeValue(_byTax, "value", index);
      return tax;
    }
    public string ReturnLumpsum(int index)
    {
      string lumsum = ActionsHelper.ReturnAttributeValue(_byLumpSum, "value", index);
      return lumsum;
    }
    #endregion methods
  }
}
