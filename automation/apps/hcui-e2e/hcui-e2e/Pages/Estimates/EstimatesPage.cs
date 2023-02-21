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

    private By _byCancelDeleteButton = By.Id("modalCancel");
    private By _byCreateEstimateButton = By.Id("createEstimate");
    private By _byCreateEstimateFromProjectsPage = By.Id("createEstimateFromProjectsPage");
    private By _byDeleteEstimate = By.Id("deleteEstimate");
    private By _byEditButton = By.Id("editButton");
    private By _byEstimatesMenu = By.Id("menuEstimates");
    private By _byEstimateName = By.CssSelector("[data-test-field=\"name\"]");
    private By _byFilterEstimatesTextbox = By.CssSelector(".dx-texteditor-input");
    private By _byNoEstimatesTextDisplayed = By.Id("noItemsMessage");
    private By _byPopUp = By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title");
    private By _byTinyBlueSpinner = By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byYesDeleteButton = By.Id("modalSubmit");

    #endregion

    #region Methods

    public void ClickCancelDeleteButton() => ActionsHelper.Click(_byCancelDeleteButton);

    public void ClickCreateEstimateButton() => ActionsHelper.Click(_byCreateEstimateButton);
        
    public void ClickCreateEstimateButtonFromProjectPage() => ActionsHelper.Click(_byCreateEstimateFromProjectsPage);

    public void ClickDeleteEstimateButton() => ActionsHelper.Click(_byDeleteEstimate);

    public void ClickEditEstimateButton() => ActionsHelper.Click(_byEditButton);

    public void ClickEstimatesLink() => ActionsHelper.Click(_byEstimatesMenu);

    public void ClickFirstEstimateDisplayed(string estimateName) => ActionsHelper.Click(_byEstimateName, index: 0);

    public void ClickYesDeleteButton()=> ActionsHelper.Click(_byYesDeleteButton);

    public void DoubleClickFirstEstimateDisplayed() => ActionsHelper.DoubleClick(_byEstimateName, index: 0);

    public void EnterValueInFilterEstimatesTextbox(string value) => ActionsHelper.SendKeys(_byFilterEstimatesTextbox, value);

    public bool IsCreateEstimateButtonDisplayed() => ActionsHelper.IsElementVisible(_byCreateEstimateButton);

    public bool IsEstimateDisplayedInGrid(string estimateName) => ActionsHelper.IsElementDisplayed(By.CssSelector("[title=\"" + estimateName + "\"]"), Times.FIVE_SECONDs);

    public void IsEstimatesMenuVisible() => WaitHelper.WaitUntilElementIsVisible(_byEstimatesMenu);

    public void IsEstimatesPageVisible() => WaitHelper.WaitUntilElementIsClickable(_byCreateEstimateButton);    

    public bool IsNoEstimatesTextDisplayed()=> ActionsHelper.IsElementDisplayed(_byNoEstimatesTextDisplayed);

    public void WaitForSmallBlueSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byTinyBlueSpinner);

    public void WaitUntilPopUpInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byPopUp);    
    
    #endregion
  }
}
