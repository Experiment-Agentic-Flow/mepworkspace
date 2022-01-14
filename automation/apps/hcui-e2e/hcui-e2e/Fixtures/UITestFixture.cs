using OpenQA.Selenium;
using OpenQA.Selenium.Chrome;
using System;
using System.Collections.Generic;
using System.Text;
using WebDriverManager;
using WebDriverManager.DriverConfigs.Impl;

namespace hcui_e2e.Fixtures
{
  public class UITestFixture : IDisposable
  {
    public IWebDriver WebDriver { get; private set; }

    public UITestFixture()
    {
      WebDriver = new ChromeDriver();
    }

    public void Dispose()
    {
      WebDriver.Quit();
      WebDriver.Dispose();
    }
  }
}
