using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;
using System;
using System.Drawing;
using System.Numerics;

namespace MEP.automation.core.Extensions
{
  public static class ActionsExtensions
  {
    public static Actions MoveToElementFromTopLeft(this Actions actions, IWebElement webElement, int xFromLeft, int yFromTop)
    {
      var width = int.Parse(webElement.GetDomProperty("width"));
      var height = int.Parse(webElement.GetDomProperty("height"));
      actions.MoveToElement(webElement, xFromLeft - width / 2, yFromTop - height / 2);
      return actions;
    }
  }
}
