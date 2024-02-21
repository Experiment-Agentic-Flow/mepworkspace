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
    private By _byCancelNewList = By.Id("btnCancelNewList");
    private By _byChevron = By.CssSelector(".dx-treelist-icon-container");
    private By _byCreateListButton = By.Id("btnCreateList");
    private By _byDeleteListButton = By.Id("deleteListButton");
    private By _byEditButton = By.Id("editListButton");
    private By _byElectricalFavoritesTab = By.Id("ElectricalBtn");
    private By _byFavoriteList = By.CssSelector("[data-test-field = 'description']");
    private By _byGreenToastMessage = By.Id("toastSuccess");
    private By _byListName = By.Id("listDescription");
    private By _byMechanicalFavoritesTab = By.Id("MechanicalBtn");
    private By _byMenuMyContent = By.Id("menuMycontent");
    private By _byModalCancel = By.Id("modalCancel");
    private By _byModalSubmit = By.Id("modalSubmit");
    private By _byMyContentMenuDownArrow = By.CssSelector(".menu-toggle-arrow.center.ticons.ticons-chevron_down");
    private By _byNewFavoritesMenu = By.Id("menuNewFavorites");
    private By _byNoData = By.CssSelector(".dx-treelist-nodata");
    private By _bySecondFavoriteList = By.CssSelector("[data-test-row = '1']");

    #endregion By locators

    #region Methods

    public void ClickAddListButton() => ActionsHelper.Click(_byAddListButton);

    public void ClickCreateListButton()
    {
      ActionsHelper.MoveToElement(_byCreateListButton);

      ActionsHelper.Click(_byCreateListButton);
    }

    public void ClickDeleteListButton() => ActionsHelper.Click(_byDeleteListButton);

    public void ClickEditButton() => ActionsHelper.Click(_byEditButton);

    public void ClickElectricalFavoritesTab() => ActionsHelper.Click(_byElectricalFavoritesTab);

    public void ClickFavoritesListsMenu() => ActionsHelper.Click(_byNewFavoritesMenu);

    public void ClickMechanicalFavoritesTab() => ActionsHelper.Click(_byMechanicalFavoritesTab);

    public void ClickModalSubmit() => ActionsHelper.Click(_byModalSubmit);

    public void ClickMyContentMenu() => ActionsHelper.Click(_byMenuMyContent);

    public void ClickNameDisplayed(int i)
    {
      try
      {
        ActionsHelper.MoveToElement(_byFavoriteList);
        ActionsHelper.Click(_byFavoriteList, index: i);
      }
      catch (System.Exception)
      {
        ActionsHelper.MoveToElement(_byFavoriteList);
        ActionsHelper.Click(_byFavoriteList, index: i);
      }
    }

    public void ClickOnChevron() => ActionsHelper.Click(_byChevron);

    public void ClickTitleName() => ActionsHelper.Click(_byFavoriteList);

    public int CountNameDisplayed() => ActionsHelper.ReturnCount(_byFavoriteList, Times.FIVE_SECONDS);

    public void DoubleClickTitleName() => ActionsHelper.DoubleClick(_byFavoriteList);

    public void DragAndDropFavoriteList() => ActionsHelper.DragAndDrop(_byFavoriteList, _bySecondFavoriteList);

    public string ElectricalIndustryDisplayed() => ActionsHelper.ReturnText(_byElectricalFavoritesTab, index: 0, Times.FIVE_SECONDS);

    public void EnterFavoriteListName(string listName) => ActionsHelper.SendKeys(_byListName, listName);

    public bool IsCreateListButtonEnabled() => ActionsHelper.IsElementEnabled(_byCreateListButton, Times.ONE_SECOND);

    public bool IsMyContentMenuCollapsed() => ActionsHelper.IsElementDisplayed(_byMyContentMenuDownArrow, Times.FIVE_SECONDS);

    public string MechanicalIndustryDisplayed() => ActionsHelper.ReturnText(_byMechanicalFavoritesTab, index: 0, Times.FIVE_SECONDS);

    public string NameDisplayedValue() => ActionsHelper.ReturnText(_byFavoriteList, index: 0);

    public string NestedFavoriteNameDisplayed() => ActionsHelper.ReturnText(_byFavoriteList, index: 1);

    public void RenameListName(string editedName)
    {
      ActionsHelper.Clear(_byListName);
      ActionsHelper.SendKeys(_byListName, editedName);
    }

    public string ReturnTextForFavoriteListName() => ActionsHelper.ReturnText(_byFavoriteList, index: 0);

    public string ReturnTextForNoData() => ActionsHelper.ReturnText(_byNoData, index: 0);

    public void VerifyGreenToastMessage(string toastmessage) => WaitHelper.WaitUntilElementTextIsEqual(_byGreenToastMessage, toastmessage);

    public void WaitForCancelButtonToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byModalCancel);

    public void WaitForCancelButtonToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byModalCancel);

    public void WaitForCancelNewListButtonToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byCancelNewList);

    public void WaitForCreateButtonToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byCreateListButton);

    public void WaitForEditButtonToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byEditButton);

    public void WaitForFavoriteListDescriptionToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byFavoriteList);

    public void WaitForFavoriteListNameToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byFavoriteList);

    public void WaitForFavoritesListsMenuToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byNewFavoritesMenu);

    public void WaitForFavoritesListsToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byNewFavoritesMenu);

    public void WaitForFavoritesNameInputToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byListName);

    public void WaitForGreenToastMessageToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byGreenToastMessage);

    public void WaitForGreenToastMessageToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byGreenToastMessage);

    #endregion Methods
  }
}
