using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.Common
{
  public class MemoImageTab : BasePageModel
  {
    public MemoImageTab(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators

    private By _byFileName = By.CssSelector("div[class*='filename']");
    private By _byMemoImageTabHeader = By.CssSelector("div[id*='-tab3'][class*='tab-header']");
    private By _byMemoTextInput = By.Id("exampleFormControlTextarea1");
    private By _byRemoveFile = By.XPath("//a[contains(text(),'Remove')]");
    #endregion // By Locators

    #region // Methods

    public void AddAMemo(string memo) => ActionsHelper.SendKeys(_byMemoTextInput, memo);

    public void AddImage(string filePath)
    {
      //ActionsHelper.UploadFile(_addImage, filePath);
    }

    public void ClickMemoImageTab() => ActionsHelper.Click(_byMemoImageTabHeader);
    public void ClickRemove() => ActionsHelper.Click(_byRemoveFile);

    public string GetFileName() => ActionsHelper.ReturnText(_byFileName);

    public string GetMemoText() => ActionsHelper.ReturnText(_byMemoTextInput);

    public bool IsMemoTabActive()
    {
      string className = ActionsHelper.ReturnAttributeValue(_byMemoImageTabHeader, "class");
      if (className.Contains("active"))
      {
        return true;
      }
      else
      {
        return false;
      }
    }
    public bool IsRemoveOptionDisplayed() => ActionsHelper.IsElementDisplayed(_byRemoveFile, 1000);

    #endregion // Methods
  }
}
