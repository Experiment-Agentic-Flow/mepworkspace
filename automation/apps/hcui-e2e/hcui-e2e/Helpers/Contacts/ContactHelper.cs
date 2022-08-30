using hcui_e2e.Pages.Contacts;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using OpenQA.Selenium;

namespace hcui_e2e.Helpers.Contacts
{
  [Binding]
  public class ContactHelper
  {
    WebDriverManager _webDriverManager;
    WaitHelper waitHelper;
    ContactsPage contactsPage;

    private By _byCreateContact = By.Id("sidePanelButton");
    private By _byMenuContacts = By.Id("menuContacts");

    public ContactHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      waitHelper = new WaitHelper(_webDriverManager);
      contactsPage = new ContactsPage(_webDriverManager);
    }


    public void CancelCreateContact()
    {
      Contacts contacts = JsonConvert.DeserializeObject<List<Contacts>>(File.ReadAllText(@"TestData/Contacts.json"))[0];
      NavigateToContactHelper();
      contactsPage.ClickCreateContactButton();
      CreateOrEditContactHelper(contacts);
      contactsPage.ClickCancelEditButton();
      contactsPage.WaitForCreateButtonToBeInvisibile();
    }

    public void CancelUpdateContact()
    {
      Contacts updatedContacts = JsonConvert.DeserializeObject<List<Contacts>>(File.ReadAllText(@"TestData/Contacts.json"))[1];
      NavigateToContactHelper();
      contactsPage.ClickFirstContactName();
      contactsPage.ClickEditButton();
      CreateOrEditContactHelper(updatedContacts);
      contactsPage.ClickCancelEditButton();
      contactsPage.WaitForCreateButtonToBeInvisibile();
    }

    public void CancelDeleteContact()
    {
      NavigateToContactHelper();
      contactsPage.ClickFirstContactName();
      contactsPage.ClickTrashCanButton();
      contactsPage.ClickCancelDeleteButton();
      contactsPage.WaitForCreateButtonToBeInvisibile();
    }

    public void CreateContact()
    {
      Contacts contacts = JsonConvert.DeserializeObject<List<Contacts>>(File.ReadAllText(@"TestData/Contacts.json"))[0];
      NavigateToContactHelper();
      contactsPage.ClickCreateContactButton();
      CreateOrEditContactHelper(contacts);
      contactsPage.ClickCreateButton();
      contactsPage.WaitForCreateButtonToBeInvisibile();
    }

    public void DeleteAllContacts()
    {
      NavigateToContactHelper();
      var count = contactsPage.CountOfAllContactsDisplayed();
      for (int i = 0; i < count; i++)
      {
        contactsPage.ClickFirstContactName();
        contactsPage.ClickDeleteButton();
        contactsPage.ClickYesDeleteButton();
        contactsPage.WaitForNoItemsToBeVisibile();
      }
    }
    public void UpdateContact()
    {
      Contacts updatedContacts = JsonConvert.DeserializeObject<List<Contacts>>(File.ReadAllText(@"TestData/Contacts.json"))[1];
      NavigateToContactHelper();
      contactsPage.ClickFirstContactName();
      contactsPage.ClickEditButton();
      CreateOrEditContactHelper(updatedContacts);
      contactsPage.ClickSaveButton();
      contactsPage.WaitForSaveButtonToBeInvisibile();
    }

    private void CreateOrEditContactHelper(Contacts contacts)
    {
      contactsPage.EnterFirstName(contacts.FirstName);
      contactsPage.EnterLastName(contacts.LastName);
      contactsPage.EnterEmail(contacts.Email);
      contactsPage.EnterTelephoneNumber(contacts.TelephoneNumber);
      contactsPage.EnterCompany(contacts.Company);
      contactsPage.EnterAddressLine1(contacts.AddressLine1);
      contactsPage.EnterAddressLine2(contacts.AddressLine2);
      contactsPage.EnterCity(contacts.City);
      contactsPage.EnterStateProvinceRegion(contacts.StateProvinceRegion);
      contactsPage.EnterZipPostalCode(contacts.ZipPostalCode);
      contactsPage.ClickCountryDropdownArrow();
      contactsPage.SelectCountry(contacts.Country);
    }

    private void NavigateToContactHelper()
    {
      waitHelper.WaitUntilElementIsVisible(_byMenuContacts, Times.MINUTE);
      contactsPage.ClickMenuContacts();
      waitHelper.WaitUntilUrlContains("contacts", Times.MINUTE);
      waitHelper.WaitUntilElementIsVisible(_byCreateContact, Times.MINUTE);
    }
  }
}
