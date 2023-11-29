using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.NewFavoritesLists
{
  public class NewFavoritesListsPage : BasePageModel
  {
    public NewFavoritesListsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators

    private By _byAddListButton = By.Id("addListButton");
    private By _byCreateListButton = By.Id("btnCreateList");
    private By _byDeleteListButton = By.Id("deleteListButton");
    private By _byDescription = By.CssSelector("[data-test-field = 'description']");
    private By _byElectricalFavoritesTab = By.Id("ElectricalBtn");
    private By _byGreenToastMessage = By.Id("toastSuccess");
    private By _byListName = By.Id("listDescription");
    private By _byMechanicalFavoritesTab = By.Id("MechanicalBtn");
    private By _byMenuMyContent = By.Id("menuMycontent");
    private By _byModalCancel = By.Id("modalCancel");
    private By _byModalSubmit = By.Id("modalSubmit");
    private By _byMyContentMenuDownArrow = By.CssSelector(".menu-toggle-arrow.center.ticons.ticons-chevron_down");
    private By _byNewFavoritesMenu = By.Id("menuNewFavorites");
    private By _byNoData = By.CssSelector(".dx-treelist-nodata");

    #endregion By locators

    #region Methods

    public void DragAndDropFavoriteList() => ActionsHelper.DragAndDrop(_byDescription, _byDescription, indexSource: 0, indexTarget: 1);

    public void ClickAddListButton() => ActionsHelper.Click(_byAddListButton);

    public void ClickCreateListButton()
    {
      ActionsHelper.MoveToElement(_byCreateListButton);

      ActionsHelper.Click(_byCreateListButton);
    }

    public void ClickDeleteListButton() => ActionsHelper.Click(_byDeleteListButton);

    public void ClickElectricalFavoritesTab() => ActionsHelper.Click(_byElectricalFavoritesTab);

    public void ClickFavoritesListsLink() => ActionsHelper.Click(_byNewFavoritesMenu);

    public void ClickMechanicalFavoritesTab() => ActionsHelper.Click(_byMechanicalFavoritesTab);

    public void ClickMenuMyContent() => ActionsHelper.Click(_byMenuMyContent);

    public void ClickModalSubmit() => ActionsHelper.Click(_byModalSubmit);

    public void ClickNameDisplayed(int i)
    {
      try
      {
        ActionsHelper.MoveToElement(_byDescription);
        ActionsHelper.Click(_byDescription, index: i);
      }
      catch (System.Exception)
      {
        ActionsHelper.MoveToElement(_byDescription);
        ActionsHelper.Click(_byDescription, index: i);
      }
    }

    public void ClickTitleName() => ActionsHelper.Click(_byDescription);

    public int CountNameDisplayed() => ActionsHelper.ReturnCount(_byDescription, Times.FIVE_SECONDS);

    public void DoubleClickTitleName() => ActionsHelper.DoubleClick(_byDescription);

    public string ElectricalIndustryDisplayed() => ActionsHelper.ReturnText(_byElectricalFavoritesTab, index: 0, Times.FIVE_SECONDS);

    public void EnterFavoriteListName(string listName) => ActionsHelper.SendKeys(_byListName, listName);

    public bool IsCreateListButtonEnabled() => ActionsHelper.IsElementEnabled(_byCreateListButton, Times.ONE_SECOND);

    public bool IsMyContentMenuIsCollapsed() => ActionsHelper.IsElementDisplayed(_byMyContentMenuDownArrow, Times.FIVE_SECONDS);

    public string MechanicalIndustryDisplayed() => ActionsHelper.ReturnText(_byMechanicalFavoritesTab, index: 0, Times.FIVE_SECONDS);

    public string NameDisplayedValue() => ActionsHelper.ReturnText(_byDescription, index: 0, Times.FIVE_SECONDS);

    public string ReturnTextForFavoriteListName() => ActionsHelper.ReturnText(_byDescription, index: 0, Times.FIVE_SECONDS);

    public string ReturnTextForNoData() => ActionsHelper.ReturnText(_byNoData, index: 0, Times.FIVE_SECONDS);

    public void VerifyGreenToastMessage(string toastmessage) => WaitHelper.WaitUntilElementTextIsEqual(_byGreenToastMessage, toastmessage);

    public void WaitForCancelButtonToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byModalCancel);

    public void WaitForCancelButtonToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byModalCancel);

    public void WaitForFavoriteListDescriptionToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byDescription);

    public void WaitForFavoritesListsToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byNewFavoritesMenu);

    public void WaitForFavoritesMenuToBeDisplayed() => WaitHelper.WaitUntilElementIsClickable(_byNewFavoritesMenu);

    public void WaitForFavoritesNameInputToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byListName);

    public void WaitForGreenToastMessageToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byGreenToastMessage);

    #endregion Methods
  }
}
