using System;
using System.IO;
using MEP.automation.core;
using OpenQA.Selenium;
using ImageMagick;
using System.Reflection;
using MEP.automation.core.SauceLabs;

namespace liveCount_e2e.Helper
{
  public class ImageComparisonHelper
  {
    private readonly string _baseDirectory;
    private readonly WebDriverManager _webDriverManager;
    private readonly bool _isRemoteExecution;

    public ImageComparisonHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _isRemoteExecution = SauceLabsExecutionTypeHelper.GetExecutionType().Equals("remote");
      _baseDirectory = Path.GetFullPath(Path.Combine(
        AppDomain.CurrentDomain.BaseDirectory,
        "..", "..", "..", "TestData", "ComparisonImages"
      ));
    }

    public bool TakeScreenshotAndCompare(string baselineFileName, string actualFileName, string croppedFileName)
    {
      try
      {
        // Define file paths
        string baselinePath = Path.Combine(_baseDirectory, "BaselineImage", baselineFileName);
        string actualImagePath = Path.Combine(_baseDirectory, "ActualImage", actualFileName);
        string croppedImagePath = Path.Combine(_baseDirectory, "ActualCroppedImage", croppedFileName);
        string diffImagePath = Path.Combine(_baseDirectory, "DiffImage", $"Diff-{actualFileName}");

        // Ensure output directories exist
        EnsureDirectoryExists(Path.GetDirectoryName(actualImagePath));
        EnsureDirectoryExists(Path.GetDirectoryName(croppedImagePath));
        EnsureDirectoryExists(Path.GetDirectoryName(diffImagePath));

        // Step 1: Capture and save screenshot
        CaptureAndSaveScreenshot(actualImagePath);

        // Step 2: Crop the image
        CropImage(actualImagePath, croppedImagePath, 1804, 810);

        // Step 3: Compare images
        bool imagesAreIdentical = CompareImages(baselinePath, croppedImagePath, diffImagePath);

        // Step 4: Conditional cleanup based on execution mode and result
        if (imagesAreIdentical)
        {
          // Clean up all temporary files when images match
          CleanupFiles(croppedImagePath, actualImagePath, diffImagePath);
          Console.WriteLine("Images matched - temporary files cleaned up");
        }
        else
        {
          // Only clean up cropped image on failure, keep actual and diff for debugging
          CleanupFiles(croppedImagePath);
          Console.WriteLine($"Images did not match - keeping actual and diff images for analysis");
          Console.WriteLine($"Actual image: {actualImagePath}");
          Console.WriteLine($"Diff image: {diffImagePath}");
        }

        return imagesAreIdentical;
      }
      catch (Exception ex)
      {
        Console.WriteLine($"Error in TakeScreenshotAndCompare: {ex.Message}");
        Console.WriteLine($"Stack trace: {ex.StackTrace}");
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
      try
      {
        Screenshot screenshot = ((ITakesScreenshot)_webDriverManager.WebDriver).GetScreenshot();
        var screenshotImage = new MagickImage(screenshot.AsByteArray);
        screenshotImage.Format = MagickFormat.WebP;
        screenshotImage.Write(imagePath);
        Console.WriteLine($"Screenshot captured and saved to: {imagePath}");
      }
      catch (Exception ex)
      {
        Console.WriteLine($"Error capturing screenshot: {ex.Message}");
        throw;
      }
    }

    // Helper method to clean up temporary files
    private void CleanupFiles(params string[] filePaths)
    {
      foreach (var filePath in filePaths)
      {
        try
        {
          if (File.Exists(filePath))
          {
            File.Delete(filePath);
            Console.WriteLine($"Deleted temporary file: {filePath}");
          }
        }
        catch (Exception ex)
        {
          Console.WriteLine($"Warning: Could not delete file {filePath}: {ex.Message}");
          // Don't throw - cleanup failures shouldn't fail the test
        }
      }
    }

    private bool CompareImages(string baselinePath, string actualImagePath, string diffImagePath)
    {
      try
      {
        Console.WriteLine($"Comparing baseline: {baselinePath} with actual: {actualImagePath}");

        using (var baselineImage = LoadImage(baselinePath))
        using (var actualImage = LoadImage(actualImagePath))
        {
          // Log image dimensions for debugging
          Console.WriteLine($"Baseline dimensions: {baselineImage.Width}x{baselineImage.Height}");
          Console.WriteLine($"Actual dimensions: {actualImage.Width}x{actualImage.Height}");

          if (!AreImagesOfSameSize(baselineImage, actualImage))
          {
            Console.WriteLine("Images have different dimensions. They are not identical.");
            SaveDifferenceImage(baselineImage, actualImage, diffImagePath);
            return false;
          }

          double similarity = CompareImageSimilarity(baselineImage, actualImage);
          Console.WriteLine($"Image similarity score: {similarity:F6}");
          bool imagesAreIdentical = similarity >= 0.99; // 99% similarity threshold

          if (!imagesAreIdentical)
          {
            Console.WriteLine($"Images are not identical. Similarity: {similarity:P2}");
            SaveDifferenceImage(baselineImage, actualImage, diffImagePath);
          }
          else
          {
            Console.WriteLine("Images are identical!");
          }

          return imagesAreIdentical;
        }
      }
      catch (Exception ex)
      {
        Console.WriteLine($"Error comparing images: {ex.Message}");
        Console.WriteLine($"Stack trace: {ex.StackTrace}");
        return false;
      }
    }

    private double CompareImageSimilarity(MagickImage baselineImage, MagickImage actualImage)
    {
      try
      {
        // Note: ImageMagick.Compare with StructuralSimilarity returns a value where:
        // 0.0 = identical images
        // Higher values = more different
        // So we need to invert it for similarity
        double dissimilarity = baselineImage.Compare(actualImage, ErrorMetric.StructuralSimilarity);
        double similarity = 1.0 - dissimilarity;
        return similarity;
      }
      catch (Exception ex)
      {
        Console.WriteLine($"Error during image comparison: {ex.Message}");
        return double.NaN;
      }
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
          Console.WriteLine($"Original image size: {image.Width}x{image.Height}");
          var cropGeometry = new MagickGeometry(startX, startY, width, height);
          image.Crop(cropGeometry);
          Console.WriteLine($"Cropped image size: {image.Width}x{image.Height}");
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
        Console.WriteLine($"Created directory: {path}");
      }
    }

    // Helper method to get the image path
    private string GetImagePath(string folderName, string fileName)
    {
      return Path.Combine(_baseDirectory, folderName, fileName);
    }

    private MagickImage LoadImage(string path)
    {
      // Check if the path is for a baseline image (embedded resource)
      if (path.Contains(Path.Combine("BaselineImage", "")))
      {
        // Get the full name of the embedded resource
        string resourceName = GetResourceNameFromPath(path);

        // Get the assembly where the test is running (and the resources are embedded)
        var assembly = Assembly.GetExecutingAssembly();

        using (Stream resourceStream = assembly.GetManifestResourceStream(resourceName))
        {
          if (resourceStream == null)
          {
            // List all resources to help debugging if this fails
            string[] resourceNames = assembly.GetManifestResourceNames();
            Console.WriteLine($"Failed to find embedded resource: {resourceName}");
            Console.WriteLine($"Available resources: {string.Join(", ", resourceNames)}");
            throw new FileNotFoundException($"Embedded resource not found. Expected: {resourceName}");
          }
          Console.WriteLine($"Loaded baseline image from embedded resource: {resourceName}");
          return new MagickImage(resourceStream);
        }
      }

      // Existing file loading for Actual/Cropped/Diff images (which are written locally on the remote VM)
      if (!File.Exists(path))
      {
        throw new FileNotFoundException($"Image file not found: {path}");
      }
      Console.WriteLine($"Loaded image from file: {path}");
      return new MagickImage(path);
    }

    private string GetResourceNameFromPath(string path)
    {
      // 1. Get just the file name with extension from the full path
      string fileName = Path.GetFileName(path);

      // 2. Define the path structure *relative* to the project root for the embedded resource
      // The path defined by you: TestData\ComparisonImages\BaselineImage\
      string relativePath = Path.Combine("TestData", "ComparisonImages", "BaselineImage");

      // 3. Remove the file extension and replace all path separators with dots ('.')
      // This is necessary because embedded resource names use dots as separators
      string pathBase = Path.Combine(relativePath, Path.GetFileNameWithoutExtension(fileName));

      // Embedded resource names use the project's default namespace as a prefix.
      // Replace system path separators with dots ('.')
      string resourceNameBase = pathBase.Replace(Path.DirectorySeparatorChar, '.').Replace(Path.AltDirectorySeparatorChar, '.');

      // 4. Construct the full resource name (assuming liveCount_e2e is your Default Namespace)
      string fullResourceName = $"liveCount_e2e.{resourceNameBase}.{Path.GetExtension(fileName).TrimStart('.')}";

      // Example output: liveCount_e2e.TestData.ComparisonImages.BaselineImage.file.webp

      return fullResourceName;
    }

    private void SaveDifferenceImage(MagickImage baselineImage, MagickImage actualImage, string diffImagePath)
    {
      try
      {
        using (var diffImage = new MagickImage(baselineImage))
        {
          diffImage.Composite(actualImage, CompositeOperator.Difference);
          EnsureDirectoryExists(Path.GetDirectoryName(diffImagePath));
          diffImage.Write(diffImagePath);
          Console.WriteLine($"Diff image saved at: {diffImagePath}");
        }
      }
      catch (Exception ex)
      {
        Console.WriteLine($"Error saving difference image: {ex.Message}");
        throw;
      }
    }


  }
}
