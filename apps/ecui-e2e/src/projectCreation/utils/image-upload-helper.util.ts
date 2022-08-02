import { browser, by, element, protractor } from 'protractor';
import { ProjectCreationPage } from '../pages/project-creation.page';

const projectCreationPage = new ProjectCreationPage();

export class ImageUploadUtil {
  public async fileUpload(location: string) {
    const path = require('path');
    const fileToUpload = location;
    const absolutePath = path.resolve(__dirname, fileToUpload);
    await projectCreationPage.browseImageUpload.sendKeys(absolutePath);
  }
}