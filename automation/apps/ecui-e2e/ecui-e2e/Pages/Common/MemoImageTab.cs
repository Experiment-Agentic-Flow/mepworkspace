using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Pages.Common
{
  public class MemoImageTab : BasePageModel
  {
    public MemoImageTab(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _byMemoImageTabHeader = By.CssSelector("div[id*='-tab3'][class*='tab-header']");
    private By _byFileName = By.CssSelector("div[class*='filename']");
    private By _byRemoveFile = By.XPath("//a[contains(text(),'Remove')]");
    private By _byMemoTextInput = By.Id("exampleFormControlTextarea1");

    // IWebElement elements

    private IWebElement _memoImageTabHeader => WebDriver.FindElement(_byMemoImageTabHeader);
    private IWebElement _memoTextInput => WebDriver.FindElement(_byMemoTextInput);
    private IWebElement _addImage => WebDriver.FindElement(By.CssSelector("input[id='file']"));
    private IWebElement _fileName => WebDriver.FindElement(_byFileName);
    private IWebElement _removeFile => WebDriver.FindElement(_byRemoveFile);

    public void ClickMemoImageTab() => ActionsHelper.Click(_memoImageTabHeader);

    public void AddAMemo(string memo) => ActionsHelper.SendKeys(_memoTextInput, memo);

    public string GetMemoText() => ActionsHelper.ReturnText(_memoTextInput, _byMemoTextInput);

    public bool IsMemoTabActive()
    {
      string className = ActionsHelper.ReturnAttributeValue(_memoImageTabHeader, _byMemoImageTabHeader, "class");
      if(className.Contains("active"))
      {
        return true;
      }
      else
      {
        return false;
      }
    }

    public void AddImage(string filePath)
    {
      ActionsHelper.UploadFile(_addImage, filePath);
    }

    public string GetFileName() => ActionsHelper.ReturnText(_fileName, _byFileName);

    public void ClickRemove() => ActionsHelper.Click(_byRemoveFile);

    public bool IsRemoveOptionDisplayed() => ActionsHelper.IsElementVisible(_byRemoveFile, 1000);
  }
}
