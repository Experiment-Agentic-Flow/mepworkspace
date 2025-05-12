using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.CostLibraries
{
  public class CostLibraryItemTabsPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public CostLibraryItemTabsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
    }
    #region // By Locators
    private By _addImage = By.Id("file");
    private By _byMemoImageTabHeader = By.CssSelector("div[id*='-tab3'][class*='tab-header']");
    private By _byProductivity = By.CssSelector("data-test-field=['edit-item-cost-conversionByUnit']");
    private By _byRate = By.CssSelector("[data-test-field='edit-item-cost-rate']");
    private By _byWBSTabHeader = By.CssSelector("div[id*='-tab2'][class*='tab-header']");
    private By _byWbsDivision = By.CssSelector("[data-test-field='Division']");
    private By _byWbsDivisionItem = By.CssSelector(".wbs-droplist-item");
    #endregion // By Locators

    #region // Methods
    public void AddImage(string filePath)
    {
      IWebElement fileInput = _webDriverManager.WebDriver.FindElement(_addImage);
      fileInput.SendKeys(Path.GetFullPath(filePath));
    }
    public void ClickMemoImageTab() => ActionsHelper.Click(_byMemoImageTabHeader);
    public void ClickWBSTabHeader() => ActionsHelper.Click(_byWBSTabHeader);
    public void EnterProductivity(int index, double value) => ActionsHelper.SendKeys(_byProductivity, value.ToString(), index);
    public void EnterRate(int index, double value) => ActionsHelper.SendKeys(_byRate, value.ToString(), index);
    public void SelectWbsDivision() => ActionsHelper.Click(_byWbsDivision);
    public void SelectWbsDivisionItem() => ActionsHelper.Click(_byWbsDivisionItem, index: 1);

    #endregion // Methods
  }
}
