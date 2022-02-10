using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Text;

namespace MEP.automation.project.Helper
{
    public class ProjectHelper
    {
    private IWebDriver Driver { get; }

    public ProjectHelper(IWebDriver webDriver)
    {
      Driver = webDriver;
    }

    public string GetUrl() => Driver.Url;

  }
}
