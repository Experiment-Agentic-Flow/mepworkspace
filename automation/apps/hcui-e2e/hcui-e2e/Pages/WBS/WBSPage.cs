using hcui_e2e.Helpers.Common;
using liveCount_e2e.Pages.Jobs;
using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.WBS
{
  public class WBSPage : BasePageModel
  {
    public WBSPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators
    private By _byCategories = By.CssSelector(".dx-row.dx-data-row.dx-column-lines");
    private By _byCreateTagButton = By.Id("createWbsTag");
    private By _byDeleteTagIcon = By.Id("deleteWbsTag");
    private By _byYesDeleteTagButton = By.Id("modalSubmit");
    private By _byNewRow = By.CssSelector("input[role = 'textbox']");
    private By _byWbsTagName = By.CssSelector("[data-test-field='name']");
    #endregion By locators

    #region methods
    public void ClickAreaCategory() => ActionsHelper.DoubleClick(_byCategories, index: 0);
    public void ClickPhaseCategory() => ActionsHelper.DoubleClick(_byCategories, index: 1);
    public void ClickSystemCategory() => ActionsHelper.DoubleClick(_byCategories, index: 2);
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
    public int ReturnCountOfWbsTags() => ActionsHelper.ReturnCount(_byWbsTagName);
    public bool IsDeleteWbsIconDisabled() => ActionsHelper.IsElementEnabled(_byDeleteTagIcon, Times.THREE_SECONDS);
    public void ClickWbsNameInGrid(int index = 0) => ActionsHelper.Click(_byWbsTagName, index);
    public void WaitUntilCreateTagButtonVisible() => WaitHelper.WaitUntilElementIsVisible(_byCreateTagButton);
    public void WaitUntilTagNameVisible() => WaitHelper.WaitUntilElementIsVisible(_byWbsTagName);
    public bool IsWbsTagDisplayed(string tagName) => ActionsHelper.IsElementDisplayed(By.CssSelector("div[title='" + tagName + "']"));
    #endregion methods
  }
}
