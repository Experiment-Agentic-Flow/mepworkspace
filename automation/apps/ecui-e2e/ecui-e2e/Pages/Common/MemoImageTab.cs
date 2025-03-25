using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.Common
{
  public class MemoImageTab : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public MemoImageTab(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
    }

    #region // By Locators

    private By _byFileName = By.CssSelector("div[class*='filename']");
    private By _byMemoImageTabHeader = By.CssSelector("div[id*='-tab3'][class*='tab-header']");
    private By _byMemoTextInput = By.Id("exampleFormControlTextarea1");
    private By _byRemoveFile = By.XPath("//a[contains(text(),'Remove')]");
    private By _addImage = By.Id("file");
    #endregion // By Locators

    #region // Methods

    public void AddAMemo(string memo) => ActionsHelper.SendKeys(_byMemoTextInput, memo);

    public void AddImage(string filePath)
    {
      IWebElement fileInput = _webDriverManager.WebDriver.FindElement(_addImage);
      fileInput.SendKeys(Path.GetFullPath(filePath));
    }

    public void ClickMemoImageTab() => ActionsHelper.Click(_byMemoImageTabHeader);
    public void ClickRemove() => ActionsHelper.Click(_byRemoveFile);

    public string GetFileName() => ActionsHelper.ReturnText(_byFileName);

    public string GetMemoText() => ActionsHelper.ReturnText(_byMemoTextInput);
    #endregion // Methods
  }
}
