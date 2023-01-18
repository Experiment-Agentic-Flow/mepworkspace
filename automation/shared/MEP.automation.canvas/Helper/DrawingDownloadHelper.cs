using System.IO;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class DrawingDownloadHelper
  {
    public bool CheckFileDownloaded(string filename)
    {
      bool exist = false;
      string Path = System.Environment.GetEnvironmentVariable("USERPROFILE") + "\\Downloads";
      string[] filePaths = Directory.GetFiles(Path);
      foreach (string downloadedFileName in filePaths)
      {
        if (downloadedFileName.Contains(filename))
        {
          FileInfo thisFile = new FileInfo(downloadedFileName);
          exist = true;
          File.Delete(downloadedFileName);
          break;
        }
      }
      return exist;
    }
  }
}
