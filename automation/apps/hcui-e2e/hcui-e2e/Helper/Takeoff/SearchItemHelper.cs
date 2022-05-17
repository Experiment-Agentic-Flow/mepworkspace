using hcui_e2e.Pages.FavoritesLists;
using hcui_e2e.Pages.Takeoff;
using MEP.automation.core;
using MEP.automation.core.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using Shouldly;
using System.Threading;
using TechTalk.SpecFlow;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;
using System.Linq;
using System.Collections;

namespace hcui_e2e.Helper.Takeoff
{
  [Binding]
  public class SearchItemHelper
  {
    WebDriverManager _webDriverManager;
    WaitHelper waitHelper;
    private ScenarioContext _scenarioContext;
    public string ScenarioRegionIndustry;

    public SearchItemHelper(WebDriverManager webDriverManager, ScenarioContext scenarioContext)
    {
      _webDriverManager = webDriverManager;
      waitHelper = new WaitHelper(_webDriverManager);
      _scenarioContext = scenarioContext;
      ScenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }
  

   

  }



}
