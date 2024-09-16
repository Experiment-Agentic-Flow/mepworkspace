using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.Estimates
{
  public class EstimatesPage : BasePageModel
  {
    public EstimatesPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By Elements

    private By _byAllEstimatesMenu = By.Id("menuAllEstimates");
    private By _byCancelDeleteButton = By.Id("modalCancel");
    private By _byCreateEstimateButton = By.Id("createEstimate");
    private By _byCreateEstimateFromProjectsPage = By.Id("createEstimateFromProjectsPage");
    private By _byCreateFromEstimateDropDown = By.Id("copyEstimate");
    private By _byDeleteEstimate = By.Id("deleteEstimate");
    private By _byEditButton = By.Id("editEstimate");
    private By _byEstimateId = By.CssSelector("[data-test-field='estimateid']");
    private By _byEstimateName = By.CssSelector("[data-test-field='name']");
    private By _byEstimatesMenu = By.CssSelector("#left-sidebar #menuEstimates");
    private By _byEstimateStatus = By.CssSelector("[data-test-field='status']");
    private By _byFilterEstimatesTextbox = By.CssSelector(".dx-texteditor-input");
    private By _byNoEstimatesTextDisplayed = By.Id("noItemsMessage");
    private By _byPopUp = By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title");
    private By _byProjectName = By.CssSelector("[data-test-field='projectName']");
    private By _byYesDeleteButton = By.Id("modalSubmit");
    private By _byEstimateIndustry = By.CssSelector("[data-test-field='industry']");
    private By _byEstimateSubmitDateTime = By.CssSelector("[data-test-field='dueDate']");

    #endregion By Elements

    #region Methods

    public void ClickAllEstimatesLink()
    {
      try
      {
        ActionsHelper.Click(_byAllEstimatesMenu);
      }
      catch (System.Exception)
      {
        ActionsHelper.Click(_byAllEstimatesMenu);
      }
    }

    public void ClickCancelDeleteButton() => ActionsHelper.Click(_byCancelDeleteButton);

    public void ClickCreateEstimateButton() => ActionsHelper.Click(_byCreateEstimateButton);

    public void ClickCreateEstimateButtonFromProjectPage() => ActionsHelper.Click(_byCreateEstimateFromProjectsPage);

    public void ClickCreateFromEstimateDropDown() => ActionsHelper.Click(_byCreateFromEstimateDropDown);

    public void ClickDeleteEstimateButton() => ActionsHelper.Click(_byDeleteEstimate);

    public void ClickEditEstimateButton() => ActionsHelper.Click(_byEditButton);

    public void ClickEstimatesLink()
    {
      try
      {
        ActionsHelper.Click(_byEstimatesMenu);
      }
      catch (System.Exception)
      {
        ActionsHelper.Click(_byEstimatesMenu);
      }
    }

    public void ClickFirstEstimateDisplayed() => ActionsHelper.Click(_byEstimateName, index: 0);

    public void ClickYesDeleteButton() => ActionsHelper.Click(_byYesDeleteButton);

    public void DoubleClickFirstEstimateDisplayed() => ActionsHelper.DoubleClick(_byEstimateName, index: 0);

    public void EnterValueInFilterEstimatesTextbox(string value) => ActionsHelper.SendKeys(_byFilterEstimatesTextbox, value);

    public string EstimateNameDisplayedValue() => ActionsHelper.ReturnText(_byEstimateName);

    public void IsAllEstimatesMenuVisible() => WaitHelper.WaitUntilElementIsVisible(_byAllEstimatesMenu);

    public bool IsCreateEstimateButtonDisplayed() => ActionsHelper.IsElementVisible(_byCreateEstimateButton);

    public void IsCreateEstimateButtonVisible() => WaitHelper.WaitUntilElementIsVisible(_byCreateEstimateButton);

    public void IsDeleteEstimateButtonVisible() => WaitHelper.WaitUntilElementIsVisible(_byDeleteEstimate);

    public void IsEditEstimateButtonVisible() => WaitHelper.WaitUntilElementIsVisible(_byEditButton);

    public bool IsEstimateDisplayedInGrid(string estimateName) => ActionsHelper.IsElementDisplayed(By.CssSelector("[title=\"" + estimateName + "\"]"), Times.THREE_SECONDS); // Time has given, since it is expected to fail

    public void IsEstimatesMenuVisible() => WaitHelper.WaitUntilElementIsVisible(_byEstimatesMenu);

    public void IsEstimatesPageVisible() => WaitHelper.WaitUntilElementIsClickable(_byCreateEstimateButton);

    public bool IsNoEstimatesTextDisplayed() => ActionsHelper.IsElementDisplayed(_byNoEstimatesTextDisplayed);

    public string ReturnTextForEstimateId(int index) => ActionsHelper.ReturnText(_byEstimateId, index: index);

    public string ReturnTextForEstimateName(int index) => ActionsHelper.ReturnText(_byEstimateName, index: index);

    public string ReturnTextForProjectName(int index) => ActionsHelper.ReturnText(_byProjectName, index: index);

    public string ReturnTextForEstimateStatus(int index) => ActionsHelper.ReturnText(_byEstimateStatus, index: index);

    public string ReturnTextForEstimateIndustry(int index) => ActionsHelper.ReturnText(_byEstimateIndustry, index: index);

    public string ReturnTextForEstimateSubmitDateTime(int index) => ActionsHelper.ReturnText(_byEstimateSubmitDateTime, index: index);

    public void WaitUntilCreateEstimateButtonVisible() => WaitHelper.WaitUntilElementIsVisible(_byCreateEstimateButton);

    public void WaitUntilEstimateNameVisible() => WaitHelper.WaitUntilElementIsVisible(_byEstimateName);

    public void WaitUntilEstimateIdVisible() => WaitHelper.WaitUntilElementIsVisible(_byEstimateId);

    public void WaitUntilPopUpInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byPopUp);
    public bool IsCreateEstimateButtonNotDisplayed() => ActionsHelper.IsElementVisible(_byCreateEstimateButton,Times.FIVE_SECONDS);

    #endregion Methods
  }
}
