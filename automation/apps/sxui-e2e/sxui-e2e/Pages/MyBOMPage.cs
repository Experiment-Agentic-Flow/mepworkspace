using MEP.automation.core;
using OpenQA.Selenium;
// ReSharper disable IdentifierTypo
// ReSharper disable FieldCanBeMadeReadOnly.Local
// ReSharper disable InconsistentNaming

namespace sxui_e2e.Pages;

public class MyBOMPage : BasePageModel
{
  public MyBOMPage(WebDriverManager webDriverManager) : base(webDriverManager)
  {
  }

  #region By Locators

  private By _byNameHeader = By.CssSelector("[data-test-header='name']");
  private By _byDescriptionHeader = By.CssSelector("[data-test-header='description']");
  private By _bySourceTypeHeader = By.CssSelector("[data-test-header='applicationName']");
  private By _byProjectNameHeader = By.CssSelector("[data-test-header='projectName']");
  private By _byDateCreatedHeader = By.CssSelector("[data-test-header='createdDate']");
  private By _byCreatedByHeader = By.CssSelector("[data-test-header='createdByName']");
  private By _byDateLastUpdatedHeader = By.CssSelector("[data-test-header='lastUpdatedDate']");

  #endregion

  #region Methods

  public string ReturnNameHeader() => ActionsHelper.ReturnText(_byNameHeader);
  public string ReturnDescriptionHeader() => ActionsHelper.ReturnText(_byDescriptionHeader);
  public string ReturnSourceTypeHeader() => ActionsHelper.ReturnText(_bySourceTypeHeader);
  public string ReturnProjectNameHeader() => ActionsHelper.ReturnText(_byProjectNameHeader);
  public string ReturnDateCreatedHeader() => ActionsHelper.ReturnText(_byDateCreatedHeader);
  public string ReturnCreatedByHeader() => ActionsHelper.ReturnText(_byCreatedByHeader);
  public string ReturnDateLastUpdatedHeader() => ActionsHelper.ReturnText(_byDateLastUpdatedHeader);

  #endregion
}
