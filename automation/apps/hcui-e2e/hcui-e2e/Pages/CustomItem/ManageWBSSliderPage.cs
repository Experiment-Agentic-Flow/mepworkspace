using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.CustomItem
{
  public class ManageWBSSliderPage : BasePageModel
  {
    private IWebElement _addWBSIcon => WebDriver.FindElement(By.Id("Work Breakdown")).FindElement(By.TagName("i"));
    private IWebElement _wbsTagRow => WebDriver.FindElement(By.XPath("//*[@id='manageExtendedWbsDisplaytemplate']/div/span[text()=' Please add a tag to this category ']"));
    private IWebElement _wbsTable => WebDriver.FindElement(By.XPath("//*[@id='mepGrid']/div/div[6]/div/div/div[1]/div/table/tbody"));
    private IWebElement _newWBSRowInputBox => WebDriver.FindElement(By.XPath("//*[@id='mepGrid']/div/div[6]/div/div/div[1]/div/table/tbody/tr[last()-1]/td[2]/div/div/div[1]/input"));
    private IWebElement _wbsNameInputBox => WebDriver.FindElement(By.XPath("/tr[2]/td[2]/div[1]/div/div[1]/input"));
    private IWebElement _sidePanel => WebDriver.FindElement(By.XPath("//*[@id='sidePanel']"));
    private IWebElement _closePanel => _sidePanel.FindElement(By.XPath("//*[@id='closePanel']/i"));
    public ManageWBSSliderPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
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
      ActionsHelper.Click(_closePanel);
    }
  }
}
