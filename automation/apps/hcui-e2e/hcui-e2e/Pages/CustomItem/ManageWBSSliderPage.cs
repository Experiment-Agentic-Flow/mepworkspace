using EmptyFiles;
using MEP.automation.core;
using MEP.automation.project.Pages;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;
using System.Numerics;
using System.Threading;

namespace hcui_e2e.Pages.CustomItem
{
  public class ManageWBSSliderPage : BasePageModel
  {
    public WebDriverManager _webDriverManager;
    private IWebElement _addWBSIcon => WebDriver.FindElement(By.Id("Work Breakdown")).FindElement(By.TagName("i"));
    private IWebElement _wbsTagRow => WebDriver.FindElement(By.XPath("//*[@id='manageExtendedWbsDisplaytemplate']/div/span[text()=' Please add a tag to this category ']"));
    private IWebElement _wbsTable => WebDriver.FindElement(By.XPath("//*[@id='mepGrid']/div/div[6]/div/div/div[1]/div/table/tbody"));
    private IWebElement _newWBSRowInputBox => WebDriver.FindElement(By.XPath("//*[@id='mepGrid']/div/div[6]/div/div/div[1]/div/table/tbody/tr[last()-1]/td[2]/div/div/div[1]/input"));
    private IWebElement _wbsNameInputBox => WebDriver.FindElement(By.XPath("/tr[2]/td[2]/div[1]/div/div[1]/input"));
    private IWebElement _sidePanel => WebDriver.FindElement(By.XPath("//*[@id='sidePanel']"));
    private IReadOnlyCollection<IWebElement> _closePanel => WebDriver.FindElements(By.Id("closePanel"));
    private IWebElement _deleteIcon => WebDriver.FindElement(By.Id("deleteButton"));
    private By _byAddTagToCategoryTextbox => By.XPath("//div[@id='manageExtendedWbsDisplaytemplate'and@data-test-field='nodeName']//span[contains(text(), 'Please add a tag to this category')]");
    public ManageWBSSliderPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
    }
    public void ClickAddWBSIcon() => ActionsHelper.Click(_addWBSIcon);
    public void EnterWBSTagName(string wbsTagName) => _newWBSRowInputBox.SendKeys(wbsTagName+Keys.Enter);
    public void ClickWBSTagRow() => ActionsHelper.Click(_wbsTagRow);
    public void addWBSTag(string wbsTagName)
    {
      this.ClickAddWBSIcon();
      this.ClickWBSTagRow();
      this.EnterWBSTagName(wbsTagName);
    }
    public void CloseManageWBSPanel()
    {
      ActionsHelper.Click(_closePanel.ElementAt(1));
    }
    public bool IsWBSTagDisplayed(string tagName)
    {
      CreateAndTakeoffItemSliderPage _createAndTakeoffItemSliderPage = new CreateAndTakeoffItemSliderPage(_webDriverManager);
      bool isDisplayed;
     
      try
      {
        if (_createAndTakeoffItemSliderPage.IsAddWBSIconDisplayed() == true)
        {
          isDisplayed = false;
        }
        else
        {
          _createAndTakeoffItemSliderPage.ClickWbsDropDownList();
          _createAndTakeoffItemSliderPage.ClickManageWbsButton();
          IWebElement TagName = WebDriver.FindElement(By.XPath("//div[@id='manageExtendedWbsDisplaytemplate'and@data-test-field='nodeName']//span[contains(text(), '" + tagName + "')]"));
          isDisplayed = ActionsHelper.IsElementDisplayed(TagName);
          CloseManageWBSPanel();
        }
      }
      catch
      {
        isDisplayed = false;
      }
      return isDisplayed;
    }
    public void SelectWBSTag(string wbsTagName)
    {
      IWebElement element = WebDriver.FindElement(By.XPath("//div[@id='manageExtendedWbsDisplaytemplate'and@data-test-field='nodeName']//span[contains(text(), '" + wbsTagName + "')]"));
      ActionsHelper.Click(element);
    }
    public void ClickDeleteIcon()
    {
      ActionsHelper.Click(_deleteIcon);
    }
    public void WaitForAddTagToCategoryTextVisible() => WaitHelper.WaitUntilElementIsVisible(_byAddTagToCategoryTextbox);
   
  }
}
