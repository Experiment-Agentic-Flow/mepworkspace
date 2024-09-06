/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { BackendService } from './backend.service';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { FileOrFolder } from '../../../../feature/src/lib/models/fileOrFolder';
import { GlobalConstants } from '../../../../feature/src/lib/constants/global-constants';
import { convertFileOrFolderItemToTreeView } from '../file-folder.utils';
import { DownloadFamiliesReturnCodes } from '../../../../feature/src/lib/models/download-families-return-codes';
import { ElectricalSettingsInformation } from '../../../../feature/src/lib/models/electrical-settings-information';
import { ElectricalSettingsShortcuts } from '../../../../feature/src/lib/models/electrical-settings-shortcuts';
import { ElectricalSettingsStatusChanges } from '../../../../feature/src/lib/models/electrical-settings-return';
import { ElectricalSettingsReturnCodes } from '../../../../feature/src/lib/models/electrical-settings-return-codes';
import { MenuItemProperties } from '../../../../feature/src/lib/models/menu-item-properties';
import { FittingDefaultReturnCodes } from '../../../../feature/src/lib/models/fitting-default-return-codes';
import { AddProjectReturnCodes } from '../../../../feature/src/lib/models/add-project-return-codes';
import { FittingEnableDisableReturnCodes } from '../../../../feature/src/lib/models/fitting-enable-disable-return-codes';
import { ProjectRecords } from 'libs/sysque/toolbelt/feature/src/lib/models/project-records';
import { firstValueFrom, of } from 'rxjs';
import { AddProjectInfo } from '../../../../feature/src/lib/models/add-project-info';
import { DeleteItemReturnCodes } from '../../../../feature/src/lib/models/delete-item-return-codes';

describe('BackendService', () => {
  let service: BackendService;
  let dotNetRequestMessageService: DotNetRequestMessageService;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [BackendService],
    });
    service = TestBed.inject(BackendService);
    dotNetRequestMessageService = TestBed.inject(DotNetRequestMessageService);
    service.getProjectsList = () => of([]);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should not set the popupRoutingValue', () => {
    service.sendPopupRouting('unknown-Key', 10, 10);
    expect(service.popupRoutingValue).toEqual('');
  });

  it('should send close popup notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    service.sendClosePopupAction();
    expect(spy).toHaveBeenCalledWith('OnClosePopupAction');
  });

  it('should send selection exists notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    service.selectionExists();
    expect(spy).toHaveBeenCalledWith('SelectionExists');
  });

  it('should send change dialog dimensions notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    service.changeDialogDimensions(10, 10);
    expect(spy).toHaveBeenCalledWith('ChangeDialogDimensions', [10, 10]);
  });

  it('should send validate selection notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    service.validateSelection();
    expect(spy).toHaveBeenCalledWith('ValidateSelection');
  });

  it('should send apply button click notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    service.applyButtonClick('id');
    expect(spy).toHaveBeenCalledWith('OnApplyButtonClick', ['id']);
  });

  it('should send GetCurateGroups notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    service.getCurateGroups();
    expect(spy).toHaveBeenCalledWith('GetCurateGroups');
  });

  it('should send GetInstallTypes notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    service.getInstallTypes();
    expect(spy).toHaveBeenCalledWith('GetInstallTypes');
  });

  it('should send GetCurateGroups notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    service.getCurateGroups();
    expect(spy).toHaveBeenCalledWith('GetCurateGroups');
  });

  it('should send GetManufacturers notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    service.getManufacturers();
    expect(spy).toHaveBeenCalledWith('GetManufacturers');
  });

  it('should send GetProductTypes notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    service.getProductTypes();
    expect(spy).toHaveBeenCalledWith('GetProductTypes');
  });

  it('should send getConfigurationLocation notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    service.getConfigurationLocation();
    expect(spy).toHaveBeenCalledWith(GlobalConstants.GetConfigurationLocation);
  });

  it('should send GetSubProductTypes notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    service.getSubProductTypes();
    expect(spy).toHaveBeenCalledWith('GetSubProductTypes');
  });

  it('should send GetMaterialTypes notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    service.getMaterialTypes();
    expect(spy).toHaveBeenCalledWith('GetMaterialTypes');
  });

  it('should call messageHandler.sendRequest with the correct arguments when downloadFitting is called', () => {
    const itemId: string = '';

    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');

    service.downloadFitting(itemId);

    expect(spy).toHaveBeenCalledWith('DownloadFitting', [itemId]);
  });

  it('should send ChangeHeight notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    service.changeDialogHeight(0);
    expect(spy).toHaveBeenCalledWith('ChangeHeight', [0]);
  });

  it('should send OnBrowseClick notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    service.browseClick();
    expect(spy).toHaveBeenCalledWith('OnBrowseClick');
  });

  it('should send OnImportClick notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    service.importScheduleClick('name');
    expect(spy).toHaveBeenCalledWith('OnImportClick', ['name']);
  });

  it('should send GetTreeViewRootDirectory notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    service.getTreeViewRootDirectory();
    expect(spy).toHaveBeenCalledWith('GetTreeViewRootDirectory');
  });

  it('should send UpdateNodeOnExpansionChanged notification', () => {
    const responseExpected: FileOrFolder = 
    {
      fullPath: '1',
      label: 'label1',
      isFolder: true,
      scheduleID: '123',
      image: 'image1',
      fittingIDNumber: '123',
      fittingEntryID: 1,
      manufacturerName: 'manufacturer1',
      fileOrDirectory: [
        {
          fullPath: '1_1',
          label: 'label1_1',
          isFolder: false,
          scheduleID: '123',
          image: 'image1',
          fittingIDNumber: '123',
          fittingEntryID: 1,
          manufacturerName: 'manufacturer1',
          fileOrDirectory: [],
        },
      ],
    };
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync').mockReturnValue(Promise.resolve(responseExpected));
    const fileFolderItem = {
      fullPath: '1',
      label: 'label1',
      isFolder: true,
      scheduleID: '123',
      image: 'image1',
      fittingIDNumber: '123',
      fittingEntryID: 1,
      manufacturerName: 'manufacturer1',
      fileOrDirectory: [
        {
          fullPath: '1_1',
          label: 'label1_1',
          isFolder: false,
          scheduleID: '123',
          image: 'image1',
          fittingIDNumber: '123',
          fittingEntryID: 1,
          manufacturerName: 'manufacturer1',
          fileOrDirectory: [],
        },
      ],
    } as FileOrFolder;
    service.updateTreeViewNodeOnExpansionChanged(convertFileOrFolderItemToTreeView(fileFolderItem));
    expect(spy).toHaveBeenCalledWith('UpdateNodeOnExpansionChanged', [fileFolderItem]);
  });

  it('should send DownloadMissingFamilies notification', async () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync').mockReturnValue(Promise.resolve(true));

    const result = await firstValueFrom(service.downloadMissingFamilies());

    expect(spy).toHaveBeenCalledWith('DownloadMissingFamilies');
    expect(result).toEqual(true);
  });

  it('should send DownloadMissingFamilies notification', async () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync').mockReturnValue(Promise.resolve(false));

    const result = await firstValueFrom(service.downloadMissingFamilies());

    expect(spy).toHaveBeenCalledWith('DownloadMissingFamilies');
    expect(result).toEqual(false);
  });

  it('should send CheckIfMissingFamilies notification', async () => {
    const spy = jest
      .spyOn(dotNetRequestMessageService, 'sendRequestAsync')
      .mockReturnValue(Promise.resolve(DownloadFamiliesReturnCodes.Download));

    const result = await firstValueFrom(service.checkIfMissingFamilies());

    expect(spy).toHaveBeenCalledWith('CheckIfMissingFamilies');
    expect(result).toEqual(DownloadFamiliesReturnCodes.Download);
  });

  it('should send CheckIfMissingFamilies notification', async () => {
    const spy = jest
      .spyOn(dotNetRequestMessageService, 'sendRequestAsync')
      .mockReturnValue(Promise.resolve(DownloadFamiliesReturnCodes.NotDownload));

    const result = await firstValueFrom(service.checkIfMissingFamilies());

    expect(spy).toHaveBeenCalledWith('CheckIfMissingFamilies');
    expect(result).toEqual(DownloadFamiliesReturnCodes.NotDownload);
  });

  it('should send CheckIfMissingFamilies notification', async () => {
    const spy = jest
      .spyOn(dotNetRequestMessageService, 'sendRequestAsync')
      .mockReturnValue(Promise.resolve(DownloadFamiliesReturnCodes.Error));

    const result = await firstValueFrom(service.checkIfMissingFamilies());

    expect(spy).toHaveBeenCalledWith('CheckIfMissingFamilies');
    expect(result).toEqual(DownloadFamiliesReturnCodes.Error);
  });

  it('should send CheckIfUnreferencedFamilies notification with the correct system', async () => {
    const system = 'TestSystem';
    const spy = jest
      .spyOn(dotNetRequestMessageService, 'sendRequestAsync')
      .mockReturnValue(Promise.resolve(DownloadFamiliesReturnCodes.Download));

    const result = await service.checkIfUnreferencedFamilies(system);

    expect(spy).toHaveBeenCalledWith('CheckIfUnreferencedFamilies', [system]);
    expect(result).toEqual(DownloadFamiliesReturnCodes.Download);
  });

  it('should send CheckIfUnreferencedFamilies notification with the correct system', async () => {
    const system = 'TestSystem';
    const spy = jest
      .spyOn(dotNetRequestMessageService, 'sendRequestAsync')
      .mockReturnValue(Promise.resolve(DownloadFamiliesReturnCodes.NotDownload));

    const result = await service.checkIfUnreferencedFamilies(system);

    expect(spy).toHaveBeenCalledWith('CheckIfUnreferencedFamilies', [system]);
    expect(result).toEqual(DownloadFamiliesReturnCodes.NotDownload);
  });

  it('should send CheckIfUnreferencedFamilies notification with the correct system', async () => {
    const system = 'TestSystem';
    const spy = jest
      .spyOn(dotNetRequestMessageService, 'sendRequestAsync')
      .mockReturnValue(Promise.resolve(DownloadFamiliesReturnCodes.Error));

    const result = await service.checkIfUnreferencedFamilies(system);

    expect(spy).toHaveBeenCalledWith('CheckIfUnreferencedFamilies', [system]);
    expect(result).toEqual(DownloadFamiliesReturnCodes.Error);
  });

  it('should send DownloadUnreferencedFamilies notification with the correct system', async () => {
    const system = 'TestSystem';
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync').mockReturnValue(Promise.resolve(true));

    const result = await firstValueFrom(service.downloadUnreferencedFamilies(system));

    expect(spy).toHaveBeenCalledWith('DownloadUnreferencedFamilies', [system]);
    expect(result).toEqual(true);
  });

  it('should send DownloadUnreferencedFamilies notification with the correct system', async () => {
    const system = 'TestSystem';
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync').mockReturnValue(Promise.resolve(false));

    const result = await firstValueFrom(service.downloadUnreferencedFamilies(system));

    expect(spy).toHaveBeenCalledWith('DownloadUnreferencedFamilies', [system]);
    expect(result).toEqual(false);
  });

  it('should return an Observable of ElectricalSettingsInformation when getElectricalSystemsInformation is called', (done) => {
    const result: ElectricalSettingsInformation = {
      editDeleteAddFitting: false,
      rotationAngle: '',
      imageDescription: '',
      alternateDescription: '',
      tooltips: false,
      worksharingNotification: false,
      connectSize: '',
      nominalSize: false,
      menuInfo: [],
    };
    const mockResult = result;
    jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync').mockReturnValue(Promise.resolve(mockResult));

    service.getElectricalSystemsInformation().subscribe((info) => {
      expect(info).toEqual(mockResult);
      done();
    });
  }, 20000);

  it('should return an Observable of ElectricalSettingsShortcuts when getElectricalShortcutsModifiersInformation is called', (done) => {
    const result: ElectricalSettingsShortcuts = {
      shortcutsKeyOne: [],
      shortcutsKeyTwo: [],
      shortcutsKeyThree: [],
    };
    const mockResult = result;
    jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync').mockReturnValue(Promise.resolve(mockResult));

    service.getElectricalShortcutsModifiersInformation().subscribe((info) => {
      expect(info).toEqual(mockResult);
      done();
    });
  }, 20000);

  it('should return an Observable of ElectricalSettingsStatusChanges array when onApplyClick is called', (done) => {
    const mockElectricalSettings: ElectricalSettingsInformation = {
      editDeleteAddFitting: false,
      rotationAngle: '',
      imageDescription: '',
      alternateDescription: '',
      tooltips: false,
      worksharingNotification: false,
      connectSize: '',
      nominalSize: false,
      menuInfo: [],
    };
    const result: ElectricalSettingsStatusChanges = {
      settingName: '',
      returnCodes: ElectricalSettingsReturnCodes.Success,
      applicationName: '',
      settingNameDuplicate: '',
    };
    const mockResult = result;
    jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync').mockReturnValue(Promise.resolve(mockResult));

    service.onApplyClick(mockElectricalSettings).subscribe((statusChanges) => {
      expect(statusChanges).toEqual(mockResult);
      done();
    });
  }, 20000);

  it('should call sendRequest with correct parameters when onApplyPreferencesClick is called', () => {
    const mockElectricalSettings: ElectricalSettingsInformation = {
      editDeleteAddFitting: false,
      rotationAngle: '',
      imageDescription: '',
      alternateDescription: '',
      tooltips: false,
      worksharingNotification: false,
      connectSize: '',
      nominalSize: false,
      menuInfo: [],
    };
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    service.onApplyPreferencesClick(mockElectricalSettings);

    expect(spy).toHaveBeenCalled();
  });

  it('should return an Observable of ElectricalSettingsReturnCodes when checkInvalidShortcutsOnOpening is called', (done) => {
    const mockResult = ElectricalSettingsReturnCodes.InvalidShortcutsOpening;
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync').mockReturnValue(Promise.resolve(mockResult));

    service.checkInvalidShortcutsOnOpening().subscribe((code) => {
      expect(code).toEqual(mockResult);
      done();
    });

    expect(spy).toHaveBeenCalled();
  });

  it('should return an array of ProjectRecords when getProjectsList is called', () => {
    const projectsMock: ProjectRecords[] = [{ id: '1', project_Name: 'test' }];
    jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync').mockReturnValue(Promise.resolve(projectsMock));

    service.getProjectsList().subscribe((projects) => {
      expect(projects).toEqual(projectsMock);
    });
  });

  it('should return a return code when addProject is called', async () => {
    jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync').mockReturnValue(Promise.resolve(AddProjectReturnCodes.Success));
    const addProjectInfo: AddProjectInfo = {
      isRename: false,
      newProjectName: 'newProjectName',
      oldProjectName: '',
    };

    const result = await firstValueFrom(service.addProject(addProjectInfo));

    expect(result).toEqual(AddProjectReturnCodes.Success);
  });

  it('should send setRemoveDefaultFitting notification with the correct parameters', async () => {
    const menuItemProperties: MenuItemProperties = {
      systemName: 'system',
      categoryName: 'category',
      itemName: 'item',
    };
    const isDefault: boolean = true;
    const spy = jest
      .spyOn(service.messageHandler, 'sendRequestAsync')
      .mockReturnValue(Promise.resolve(FittingDefaultReturnCodes.SetAsDefault));

    const result = await firstValueFrom(of(service.setRemoveDefaultFitting(menuItemProperties, isDefault)));

    expect(spy).toHaveBeenCalledWith('SetRemoveDefaultFitting', [menuItemProperties, isDefault]);
    expect(result).toBe(FittingDefaultReturnCodes.SetAsDefault);
  });

  it('should send enableDisableFitting notification with the correct parameters', async () => {
    const menuItemProperties: MenuItemProperties = {
      systemName: 'system',
      categoryName: 'category',
      itemName: 'item',
    };
    const spy = jest
      .spyOn(service.messageHandler, 'sendRequestAsync')
      .mockReturnValue(Promise.resolve(FittingEnableDisableReturnCodes.Enable));

    const result = await firstValueFrom(of(service.enableDisableFitting(menuItemProperties)));

    expect(spy).toHaveBeenCalledWith(GlobalConstants.EnableDisableFitting, [menuItemProperties]);
    expect(result).toBe(FittingEnableDisableReturnCodes.Enable);
  });

  it('should send deleteFitting notification with the correct parameters', async () => {
    const menuItemProperties: MenuItemProperties = {
      systemName: 'system',
      categoryName: 'category',
      itemName: 'item',
    };
    const spy = jest.spyOn(service.messageHandler, 'sendRequestAsync').mockReturnValue(Promise.resolve(DeleteItemReturnCodes.Success));

    const result = await firstValueFrom(service.deleteItem(menuItemProperties));

    expect(spy).toHaveBeenCalledWith(GlobalConstants.DeleteItem, [menuItemProperties]);
    expect(result).toBe(DeleteItemReturnCodes.Success);
  });

  it('should send request for onAddProjectClick', () => {
    const spy = jest.spyOn(service.messageHandler, 'sendRequestAsync');
    const width: number = 123;
    const height: number = 123;

    service.onAddProjectClick(width, height);

    expect(spy).toHaveBeenCalledWith(GlobalConstants.OnAddProjectClick, [width, height]);
  });

  it('should send request for getVisibleInvisibleSystems', () => {
    const spy = jest.spyOn(service.messageHandler, 'sendRequestAsync');

    service.getVisibleInvisibleSystems();

    expect(spy).toHaveBeenCalledWith(GlobalConstants.GetVisibleInvisibleSystems);
  });

  it('should send request for onExportButtonClicked', () => {
    const selectedSystems = ['test', 'test1', 'test2'];
    const spy = jest.spyOn(service.messageHandler, 'sendRequestAsync');

    service.onExportButtonClicked(selectedSystems);

    expect(spy).toHaveBeenCalledWith(GlobalConstants.OnExportButtonClicked, [selectedSystems]);
  });

  it('should send DownloadGenericFamilies notification with the correct system', async () => {
    // Arrange
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync').mockReturnValue(Promise.resolve(true));

    // Act
    const result = await firstValueFrom(service.downloadGenericFamilies());

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.DownloadGenericFamilies);
    expect(result).toEqual(true);
  });

  it('should send UpdateGenericFittings notification', async () => {
    // Arrange
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync').mockReturnValue(Promise.resolve(DownloadFamiliesReturnCodes.Download));

    const result = await firstValueFrom(service.updateGenericFittings());

    expect(spy).toHaveBeenCalledWith(GlobalConstants.UpdateGenericFittings);
    expect(result).toEqual(DownloadFamiliesReturnCodes.Download);
  });
});
