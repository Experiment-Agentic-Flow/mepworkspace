using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace hcui_e2e.Pages.WBS
{
  public class CompanyWBSPage : BasePageModel
  {
    public CompanyWBSPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }
    private By _byCategories = By.CssSelector(".dx-row.dx-data-row.dx-column-lines");
    private By _byCreateTagButton = By.Id("createWbsTag");
    private By _byDeleteTagIcon = By.Id("deleteWbsTag");
    private By _byYesDeleteTagButton = By.Id("modalSubmit");
    private By _byNewRow = By.CssSelector("input[role = 'textbox']");
    public void ClickCategory() => ActionsHelper.DoubleClick(_byCategories, index: 0);
    public void ClickCreateTagButton() => ActionsHelper.Click(_byCreateTagButton);
    public void ClickDeleteTagIcon() => ActionsHelper.Click(_byDeleteTagIcon);
    public void ClickYesDeleteTagButton() => ActionsHelper.Click(_byYesDeleteTagButton);
    public void EnterTagName(string tagName)
    {
      ActionsHelper.Click(_byNewRow);
      ActionsHelper.SendKeys(_byNewRow, tagName + Keys.Enter);
    }
    public bool IsTagDisplayedInGrid(string tagName) => ActionsHelper.IsElementDisplayed(By.CssSelector("[title=\"" + tagName + "\"]"), Times.FIVE_SECONDS);
    public bool IsNoTagsFoundPlaceholderDisplayed() => ActionsHelper.IsElementDisplayed(By.CssSelector(".infographic-container"));
    public void ClickOnWBSTagName(string tagName) => ActionsHelper.Click(By.CssSelector("div[title='" + tagName + "']"));
  }
}
