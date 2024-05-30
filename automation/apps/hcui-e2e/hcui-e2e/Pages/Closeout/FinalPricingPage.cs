using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using Xunit.Sdk;

namespace hcui_e2e.Pages.Closeout
{
  public class FinalPricingPage : BasePageModel
  {
    public FinalPricingPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators
    private By _byDirectLaborViewLink = By.CssSelector(".line-item-title .clickable-text.view-button");
    private By _byBreakdownFactoringViewLink = By.CssSelector(".line-item-title .clickable-text.view-button");
    private By _byIndirectLaborViewLink = By.CssSelector(".line-item-title .clickable-text.view-button");
    private By _bySubContractorsViewLink = By.CssSelector(".final-pricing-title .clickable-text.view-button");
    private By _byAdjustmentTxtbox =   By.Id("adjustment");
    //By.CssSelector("#adjustment[_ngcontent-ng-c148059754] .dx-texteditor-input");
    //By.Id("adjustment");
    //#adjustment .dx-texteditor-input


    private By _TotalGeneralexpenseafterAdjustment = By.CssSelector(".final-pricing-total > p");

    #endregion By locators

    #region methods 
    public void ClickDirectLaborViewLink() => ActionsHelper.Click(_byDirectLaborViewLink,1);
    public void ClickBreakdownFactoringViewLink() => ActionsHelper.Click(_byBreakdownFactoringViewLink, 2);
    public void ClickIndirectLaborViewLink() => ActionsHelper.Click(_byIndirectLaborViewLink, 3);
    public void ClickSubContractorsViewLink() => ActionsHelper.Click(_bySubContractorsViewLink, 2);
    public void EnterAdjustment(string adjustment, int index)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byAdjustmentTxtbox, index);
      WaitHelper.PowerNap("large");
      WaitHelper.PowerNap("large");
      ActionsHelper.IsElementVisible(_byAdjustmentTxtbox, index);
      ActionsHelper.SendKeys(_byAdjustmentTxtbox, adjustment + Keys.Tab, index);
      WaitHelper.PowerNap("small");
    }

    public string ReturnTotalGeneralExpenseAfterAdjustment()
    {
      List<string> averageRatePerManHours = ActionsHelper.ReturnTextFromWebElementsCollection(_TotalGeneralexpenseafterAdjustment);
      return averageRatePerManHours[3];
    }

    #endregion methods
  }
}
