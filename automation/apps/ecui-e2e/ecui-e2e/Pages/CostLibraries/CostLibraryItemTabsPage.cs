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
    private By _byCostLabels = By.CssSelector("span[id*=':tab1']");
    private By _byMemoImageTabHeader = By.CssSelector("div[id*='-tab3'][class*='tab-header']");
    private By _byProductivity = By.CssSelector("input[id*=':conversionByUnit']");
    private By _byRate = By.CssSelector("input[id*=':rate']");
    private By _byWBSTabHeader = By.CssSelector("div[id*='-tab2'][class*='tab-header']");
    private By _byWbsDivision = By.CssSelector(".wbs-combo-inner");
    private By _byWbsDivision2 = By.CssSelector(".wbs-droplist-item");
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
    public void SelectWbsDivision2() => ActionsHelper.Click(_byWbsDivision2, index: 1);

    #endregion // Methods
  }
}
