using System;
using System.IO;
using MEP.automation.core;
using OpenQA.Selenium;
using ImageMagick;

namespace liveCount_e2e.Helper
{
  public class ImageComparisonHelper
  {
    private readonly string _baseDirectory;
    private readonly WebDriverManager _webDriverManager;

    public ImageComparisonHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _baseDirectory = Path.GetFullPath(Path.Combine(
        AppDomain.CurrentDomain.BaseDirectory,
        "..", "..", "..", "TestData", "ComparisonImages"
    ));
      //_baseDirectory = Path.GetFullPath(_baseDirectory);
    }

    public bool TakeScreenshotAndCompare(string baselineFileName, string actualFileName, string croppedFileName)
    {
      try
      {
        // Define file paths
        string baselinePath = GetImagePath("BaseLineImage", baselineFileName);
        string actualImagePath = GetImagePath("ActualImage", actualFileName);
        string croppedImagePath = GetImagePath("ActualCroppedImage", croppedFileName);
        string diffImagePath = GetImagePath("DiffImage", $"Diff-{actualFileName}");

        // Step 1: Capture and save screenshot
        CaptureAndSaveScreenshot(actualImagePath);

        // Step 2: Crop the image
        CropImage(actualImagePath, croppedImagePath, 1804, 810);

        // Step 3: Compare images
        bool imagesAreIdentical = CompareImages(baselinePath, croppedImagePath, diffImagePath);

        // Step 4: Clean up temporary files
        CleanupFiles(croppedImagePath, actualImagePath, diffImagePath);

        return imagesAreIdentical;
      }
      catch (Exception ex)
      {
        Console.WriteLine($"Error in TakeScreenshotAndCompare: {ex.Message}");
        throw;
      }
    }

    private bool AreImagesOfSameSize(MagickImage image1, MagickImage image2)
    {
      return image1.Width == image2.Width && image1.Height == image2.Height;
    }

    // Helper method to capture and save a screenshot
    private void CaptureAndSaveScreenshot(string imagePath)
    {
      Screenshot screenshot = ((ITakesScreenshot)_webDriverManager.WebDriver).GetScreenshot();
      var screenshotImage = new MagickImage(screenshot.AsByteArray);
      screenshotImage.Format = MagickFormat.WebP;
      screenshotImage.Write(imagePath);
    }

    // Helper method to clean up temporary files
    private void CleanupFiles(params string[] filePaths)
    {
      foreach (var filePath in filePaths)
      {
        if (File.Exists(filePath))
        {
          File.Delete(filePath);
        }
      }
    }

    private bool CompareImages(string baselinePath, string actualImagePath, string diffImagePath)
    {
      // reference link : https://csharp.hotexamples.com/examples/-/MagickImage/Compare/php-magickimage-compare-method-examples.html
      try
      {
        using (var baselineImage = LoadImage(baselinePath))
        using (var actualImage = LoadImage(actualImagePath))
        {
          if (!AreImagesOfSameSize(baselineImage, actualImage))
          {
            return false; // Images of different sizes are not identical
          }

          double similarity = CompareImageSimilarity(baselineImage, actualImage);

          if (similarity < 0.99) // 99% similarity threshold
          {
            Console.WriteLine($"Images are not identical. Similarity: {similarity:P2}");
            SaveDifferenceImage(baselineImage, actualImage, diffImagePath);
          }

          return similarity >= 0.99;
        }
      }
      catch (Exception ex)
      {
        Console.WriteLine($"Error comparing images: {ex.Message}");
        return false;
      }
    }

    private double CompareImageSimilarity(MagickImage baselineImage, MagickImage actualImage)
    {
      return baselineImage.Compare(actualImage, ErrorMetric.StructuralSimilarity);
    }

    // Crop the image to the specified width and height
    private void CropImage(string inputImagePath, string outputImagePath, uint width, uint height)
    {
      // reference link : https://csharp.hotexamples.com/examples/-/MagickImage/Crop/php-magickimage-crop-method-examples.html

      int startX = 56; // X-coordinate of the top-left corner of the cropped area - excluding left, top and side toolbars, only canvas captured
      int startY = 115; // Y-coordinate of the top-left corner of the cropped area - excluding left, top and side toolbars, only canvas captured
      try
      {
        using (var image = new MagickImage(inputImagePath))
        {
          var cropGeometry = new MagickGeometry(startX, startY, width, height);
          image.Crop(cropGeometry);
          image.Write(outputImagePath);
        }
      }
      catch (Exception ex)
      {
        Console.WriteLine($"Error cropping image: {ex.Message}");
        throw;
      }
    }

    private void EnsureDirectoryExists(string path)
    {
      if (!Directory.Exists(path))
      {
        Directory.CreateDirectory(path);
      }
    }

    // Helper method to get the image path
    private string GetImagePath(string folderName, string fileName)
    {
      return Path.Combine(_baseDirectory, folderName, fileName);
    }

    private MagickImage LoadImage(string path)
    {
      if (!File.Exists(path))
      {
        throw new FileNotFoundException($"Image not found: {path}");
      }
      return new MagickImage(path);
    }

    private void SaveDifferenceImage(MagickImage baselineImage, MagickImage actualImage, string diffImagePath)
    {
      try
      {
        EnsureDirectoryExists(Path.GetDirectoryName(diffImagePath));

        baselineImage.Composite(actualImage, CompositeOperator.Difference);
        EnsureDirectoryExists(Path.GetDirectoryName(diffImagePath));
        baselineImage.Write(diffImagePath);

        Console.WriteLine($"Diff image saved at: {diffImagePath}");
      }
      catch (Exception ex)
      {
        Console.WriteLine($"Error saving difference image: {ex.Message}");
        throw;
      }
    }
  }
}
