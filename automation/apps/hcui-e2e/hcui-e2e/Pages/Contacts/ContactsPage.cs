using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.Contacts
{

  public class ContactsPage : BasePageModel
  {
    public ContactsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    // By Locators
    private By _byAddressLine1Textbox = By.Name("addressLine1");
    private By _byAddressLine2Textbox = By.Name("addressLine2");
    private By _byAllContactNames = By.CssSelector("[data-test-field=\"name\"]");
    private By _byCancelDeleteButton = By.Id("modalCancel");
    private By _byCancelEditButton = By.Id("cancelCreateNewContact");
    private By _byCityTextbox = By.Name("city");
    private By _byCompanylDisplayed = By.CssSelector("[data-test-field=\"company\"]");
    private By _byCompanyTextbox = By.Name("company");
    private By _byCountryDropdownArrow = By.ClassName("ng-arrow-wrapper");
    private By _byCountryToSelect = By.ClassName("country-dropdown");
    private By _byCreateButton = By.Id("createNewContact");
    private By _byCreateContact = By.Id("sidePanelButton");
    private By _byDeleteButton = By.Id("deleteContact");
    private By _byEditButton = By.Id("editButton");
    private By _byEmailDisplayed = By.CssSelector("[data-test-field=\"email\"]");
    private By _byEmailTextbox = By.Name("email");
    private By _byFirstNameTextbox = By.Name("firstName");
    private By _byLastNameTextbox = By.Name("lastName");
    private By _byMenuContacts = By.Id("menuContacts");
    private By _byMenuProjects = By.Id("menuProjects");
    private By _byNameDisplayed = By.CssSelector("[data-test-field=\"name\"]");
    private By _byNoItemsMessage = By.Id("noItemsMessage");
    private By _bySaveButton = By.Id("createNewContact");
    private By _byStateProvinceRegionTextbox = By.Name("stateProvince");
    private By _byTelephoneNumberTextbox = By.Name("phoneNumber");
    private By _byYesDeleteButton = By.Id("modalSubmit");
    private By _byZipPostalCodeTextbox = By.Name("postalCode");


    // methods

    public void ClickCancelDeleteButton() => ActionsHelper.Click(_byCancelDeleteButton);
    public void ClickCancelEditButton() => ActionsHelper.Click(_byCancelEditButton);
    public void ClickCountryDropdownArrow() => ActionsHelper.Click(_byCountryDropdownArrow);
    public void ClickCreateButton() => ActionsHelper.Click(_byCreateButton);
    public void ClickCreateContactButton() => ActionsHelper.Click(_byCreateContact);
    public void ClickDeleteButton() => ActionsHelper.Click(_byDeleteButton);
    public void ClickEditButton() => ActionsHelper.Click(_byEditButton);
    public void ClickFirstContactName() => ActionsHelper.Click(_byAllContactNames, 0);
    public void ClickMenuContacts() => ActionsHelper.Click(_byMenuContacts);
    public void ClickMenuProjects() => ActionsHelper.Click(_byMenuProjects);
    public void ClickSaveButton() => ActionsHelper.Click(_bySaveButton);
    public void ClickYesDeleteButton() => ActionsHelper.Click(_byYesDeleteButton);
    public string CompanyDisplayedValue() => ActionsHelper.ReturnText(_byCompanylDisplayed);
    public int CountOfAllContactsDisplayed() => ActionsHelper.ReturnCount(_byAllContactNames);
    public string EmailDisplayedValue() => ActionsHelper.ReturnText(_byEmailDisplayed);
    public void EnterAddressLine1(string addressLine1)
    {
      ActionsHelper.Clear(_byAddressLine1Textbox);
      ActionsHelper.SendKeys(_byAddressLine1Textbox, addressLine1);
    }
    public void EnterAddressLine2(string addressLine2)
    {
      ActionsHelper.Clear(_byAddressLine2Textbox);
      ActionsHelper.SendKeys(_byAddressLine2Textbox, addressLine2);
    }
    public void EnterCity(string city)
    {
      ActionsHelper.Clear(_byCityTextbox);
      ActionsHelper.SendKeys(_byCityTextbox, city);
    }
    public void EnterCompany(string company)
    {
      ActionsHelper.Clear(_byCompanyTextbox);
      ActionsHelper.SendKeys(_byCompanyTextbox, company);
    }
    public void EnterEmail(string email)
    {
      ActionsHelper.Clear(_byEmailTextbox);
      ActionsHelper.SendKeys(_byEmailTextbox, email);
    }
    public void EnterFirstName(string firstName)
    {
      ActionsHelper.Clear(_byFirstNameTextbox);
      ActionsHelper.SendKeys(_byFirstNameTextbox, firstName);
    }
    public void EnterLastName(string lastName)
    {
      ActionsHelper.Clear(_byLastNameTextbox);
      ActionsHelper.SendKeys(_byLastNameTextbox, lastName);
    }
    public void EnterStateProvinceRegion(string stateProvinceRegion)
    {
      ActionsHelper.Clear(_byStateProvinceRegionTextbox);
      ActionsHelper.SendKeys(_byStateProvinceRegionTextbox, stateProvinceRegion);
    }
    public void EnterTelephoneNumber(string telephoneNumber)
    {
      ActionsHelper.Clear(_byTelephoneNumberTextbox);
      ActionsHelper.SendKeys(_byTelephoneNumberTextbox, telephoneNumber);
    }
    public void EnterZipPostalCode(string zipPostalCode)
    {
      ActionsHelper.Clear(_byZipPostalCodeTextbox);
      ActionsHelper.SendKeys(_byZipPostalCodeTextbox, zipPostalCode);
    }
    public string NoItemsMessageValue() => ActionsHelper.ReturnText(_byNoItemsMessage);
    public void SelectCountry(string country) => ActionsHelper.ClickOnEqualText(_byCountryToSelect, country);
    public void WaitForCreateButtonToBeInvisibile() => WaitHelper.WaitUntilElementIsInvisible(_bySaveButton);
    public bool WaitForNoItemsToBeVisibile() => ActionsHelper.IsElementVisible(_byNoItemsMessage, Times.ONE_SECOND);
    public void WaitForSaveButtonToBeInvisibile() => WaitHelper.WaitUntilElementIsInvisible(_bySaveButton);
    public void WaitForYesDeleteButtonToBeInvisibile() => WaitHelper.WaitUntilElementIsInvisible(By.Id("modalSubmit"));
    public string NameDisplayedValue()
    {
      WaitHelper.WaitUntilElementIsVisible(By.CssSelector("[data-test-field=\"name\"]"));
      return ActionsHelper.ReturnText(_byNameDisplayed);
    }
    public void WaitForCreateContactToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byCreateContact);
    public void WaitForMenuContactsIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byMenuContacts);
  }
}
