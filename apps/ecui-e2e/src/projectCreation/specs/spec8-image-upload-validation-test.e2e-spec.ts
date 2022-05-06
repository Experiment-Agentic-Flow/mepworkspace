import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../pages/project-creation.page';
import { ImageUploadUtil } from '../utils/image-upload-helper.util';
import { ProjectLandingPage } from '../../projectLandingPage/pages/project-landing.page';
import { browser, protractor } from 'protractor';
import { async } from 'q';

const projectLandingPage = new ProjectLandingPage();
const leftNavigationPage = new LeftNavigationPage();
const projectCreationPage = new ProjectCreationPage();
const imageUploadUtil = new ImageUploadUtil();

const jsonProjectPage = require('../testData/data.json');

describe('Project Image upload check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await projectLandingPage.clickCreateProjectButton();
  });

  afterAll(async () => {
    await projectCreationPage.clickEscButton();
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - By default, browse option should be displayed', async () => {
    expect(await projectCreationPage.getBrowseRemoveOptionText()).toBe(jsonProjectPage.projectImage.browseOption);
  });

  it('Test02 - The user should be allowed to upload a project image that belongs to type jpg', async () => {
    await imageUploadUtil.fileUpload('../../common/testData/Images/Moon.jpg');
    expect(await projectCreationPage.getUploadedImageName()).toBe(jsonProjectPage.projectImage.jpgImage);
  });

  it('Test03 - The user should be allowed to upload a project image that belongs to type gif', async () => {
    await imageUploadUtil.fileUpload('../../common/testData/Images/apple.gif');
    expect(await projectCreationPage.getUploadedImageName()).toBe(jsonProjectPage.projectImage.gifImage);
  });

  it('Test04 - The user should be allowed to upload a project image that belongs to type png', async () => {
    await imageUploadUtil.fileUpload('../../common/testData/Images/apple.png');
    expect(await projectCreationPage.getUploadedImageName()).toBe(jsonProjectPage.projectImage.pngImage);
  });

  it('Test05 - As soon as the project image is uploaded, browse option should be replaced by remove option', async () => {
    expect(await projectCreationPage.getBrowseRemoveOptionText()).toBe(jsonProjectPage.projectImage.removeOption);
  });

  it('Test06 - Clicking on the remove option should remove the uploaded image', async () => {
    await projectCreationPage.clickBrowseRemoveOption();
    expect(await projectCreationPage.isDragAndDropHintTextDisplayed()).toBe(true);
  });

  it('Test07 - As soon as the user removes the uploaded image, remove option should be replaced by browse option', async () => {
    expect(await projectCreationPage.getBrowseRemoveOptionText()).toBe(jsonProjectPage.projectImage.browseOption);
  });

});