import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';
import { ImageUploadUtil } from '../../projectCreation/utils/image-upload-helper.util';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const imageUploadUtil = new ImageUploadUtil();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();

const jsonAssemblyData = require('../testData/data.json');

describe('Assembly Image upload check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await createNewAssembliesUtil.createNewAssembly();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - By default, browse option should be displayed', async () => {
    expect(await createAssemblyPage.getBrowseOptionText()).toBe(jsonAssemblyData.assemblyImage.browseOption);
  });

  it('Test02 - The user should be allowed to upload an assembly image that belongs to type jpg', async () => {
    await imageUploadUtil.fileUpload('../../common/testData/Images/Moon.jpg');
    expect(await createAssemblyPage.getUploadedImageName()).toBe(jsonAssemblyData.assemblyImage.jpgImage);
  });

  it('Test03 - The user should be allowed to upload an assembly image that belongs to type gif', async () => {
    await imageUploadUtil.fileUpload('../../common/testData/Images/apple.gif');
    expect(await createAssemblyPage.getUploadedImageName()).toBe(jsonAssemblyData.assemblyImage.gifImage);
  });

  it('Test04 - The user should be allowed to upload a assembly image that belongs to type png', async () => {
    await imageUploadUtil.fileUpload('../../common/testData/Images/apple.png');
    expect(await createAssemblyPage.getUploadedImageName()).toBe(jsonAssemblyData.assemblyImage.pngImage);
  });

  it('Test05 - The user should be allowed to upload a project image that belongs to type bmp', async () => {
    await imageUploadUtil.fileUpload('../../common/testData/Images/colour.bmp');
    expect(await createAssemblyPage.getUploadedImageName()).toBe(jsonAssemblyData.assemblyImage.bmpImage);
  });

  it('Test06 - The user should be allowed to upload a project image that belongs to type jpeg', async () => {
    await imageUploadUtil.fileUpload('../../common/testData/Images/nature.jpeg');
    expect(await createAssemblyPage.getUploadedImageName()).toBe(jsonAssemblyData.assemblyImage.jpegImage);
  });

  it('Test07 - The user should be allowed to upload a project image that belongs to type tif/tiff', async () => {
    await imageUploadUtil.fileUpload('../../common/testData/Images/zoom.tiff');
    expect(await createAssemblyPage.getUploadedImageName()).toBe(jsonAssemblyData.assemblyImage.tiffImage);
  });

  it('Test08 - As soon as the assembly image is uploaded, browse option should be replaced by remove option', async () => {
    expect(await createAssemblyPage.getRemoveOptionText()).toBe(jsonAssemblyData.assemblyImage.removeOption);
  });

  it('Test09 - As soon as the user removes the uploaded image, remove option should be replaced by browse option', async () => {
    await createAssemblyPage.clickBrowseRemoveOption();
    expect(await createAssemblyPage.getBrowseOptionText()).toBe(jsonAssemblyData.assemblyImage.browseOption);
  });
});
