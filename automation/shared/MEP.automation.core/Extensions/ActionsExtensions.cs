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
      //actions.MoveToElement(webElement, xFromLeft , yFromTop);
      return actions;
    }

    public static Actions MoveToElementWithBends(this Actions actions, IWebElement webElement, int xFromLeft, int yFromTop,int angle)
    {
      var width = int.Parse(webElement.GetDomProperty("width"));
      var height = int.Parse(webElement.GetDomProperty("height"));
      var endPoint = OnPaint(xFromLeft, yFromTop);
      //actions.MoveToElement(webElement, xFromLeft - width / 2, yFromTop - height / 2);
      //actions.MoveToElement(webElement, yFromTop - height / 2, endPoint.Y);
      actions.MoveToElement(webElement, endPoint.X - width / 2, endPoint.Y - height / 2);
      return actions;
    }

    public static double Radian(int angle) { return (Math.PI / 180.0) * angle; }
    public static Point EndPoint(int angle)
    {
      var endPoint = new Point();
      if (angle <= 45)
      {
        endPoint.X = 30;
        endPoint.Y = (int)(30 - 30 * Math.Tan(Radian(angle)));
      }
      else
      {
        endPoint.Y = 0;
        endPoint.X = (int)(30 * Math.Tan(Radian(90 - angle)));
      }
      return endPoint;
    }
    public static Point Rotate(int x, int y, int theta)
    {
      int px = (int)((x * Math.Cos(theta)) - (y * Math.Sin(theta)));
      int py = (int)((y * Math.Cos(theta)) + (x * Math.Sin(theta)));
      return new Point(px, py);
    }

    public static double RadianToDegree(double rad)
    {
      double thetaDegree = rad * (180.0 / Math.PI);

      // Convert negative angles into positive ones
      // https://stackoverflow.com/a/25725005/7671671
      double thetaDegree2 = (thetaDegree + 360) % 360;

      return thetaDegree2;
    }

    public static void Run()
    {
      // Player: (4782, 4172) and Target: (4749, 4157)

      Vector2 player = new Vector2(4782, 4172);
      Vector2 target = new Vector2(4749, 4157);

      Vector2 delta = target - player;

      double theta = Math.Atan2(delta.Y, delta.X);
      double thetaDegree = RadianToDegree(theta);

      // Given cartesian coordinate system
      // positive y is up, negative is down
      // positive x is right, negative is left

      // Falsely assuming up is 0
      // Falsely assuming right is 90
      // Falsely assuming down is 180
      // Falsely assuming left is 270
      Vector2 v0 = new Vector2(0, 1);
      Vector2 v45 = new Vector2(0.5f, 0.5f);
      Vector2 v90 = new Vector2(0.5f, 0);
      Vector2 v180 = new Vector2(0, -1);
      Vector2 v270 = new Vector2(-1, 0);

      double theta0 = Math.Atan2(v0.Y, v0.X);
      double theta45 = Math.Atan2(v45.Y, v45.X);
      double theta90 = Math.Atan2(v90.Y, v90.X);
      double theta180 = Math.Atan2(v180.Y, v180.X);
      double theta270 = Math.Atan2(v270.Y, v270.X);

      double result0 = RadianToDegree(theta0);
      double result45 = RadianToDegree(theta45);
      double resultv90 = RadianToDegree(theta90);
      double resultv180 = RadianToDegree(theta180);
      double resultv270 = RadianToDegree(theta270);

      // result 0 --> 90
      // result 45 --> 45
      // result 90 --> 0
      // result 180 --> 270
      // result 270 --> 180
    }

    public static Point OnPaint(int x, int y)

    {
     
        // Define start point

      //  Point startPoint = new Point(100, 100);



      // Desired angle in degrees

      int angle = 360;



      // Line length

      int lineLength = 100;



      // Convert angle to radians

      double radians = Math.PI * angle / 180;



      // Calculate end point coordinates

      int endX = (int)(x + lineLength * Math.Cos(radians));

      int endY = (int)(y + lineLength * Math.Sin(radians));

      return new Point(endX, endY);




    }

    


  }
}
