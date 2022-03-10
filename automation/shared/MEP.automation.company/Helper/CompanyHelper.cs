using MEP.automation.company.Pages;
using MEP.automation.core;

namespace MEP.automation.company.Helper
{
  public class CompanyHelper
  {
    private readonly CompanyPage _companyPage;
    public CompanyHelper(WebDriverManager webDriverManager)
    {
      _companyPage = new CompanyPage(webDriverManager);
    }
    public void SelectCompany(string company)
    {
      _companyPage.ClickCustomerDropdownArrow();
      _companyPage.SelectCompany(company);
      _companyPage.ClickContinueButton();
    }
  }
}
