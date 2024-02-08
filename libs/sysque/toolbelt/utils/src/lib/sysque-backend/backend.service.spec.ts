/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { BackendService } from './backend.service';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { FileOrFolder } from '@hcworkspace/sysque/toolbelt/feature';
import { convertFileOrFolderItemToTreeView } from '../file-folder.utils';
import { DownloadFamiliesReturnCodes } from '../../../../feature/src/lib/models/download-families-return-codes';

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
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should not set the popupRoutingValue', () => {
    service.sendPopupRouting('unknown-Key', 10, 10);
    expect(service.popupRoutingValue).toEqual('');
  });

  it('should call sendRequest with "ShowWindow" when onShowWindow is called', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.onShowWindow();
    expect(spy).toHaveBeenCalledWith('ShowWindow');
  });

  it('should send close popup notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.sendClosePopupAction();
    expect(spy).toHaveBeenCalledWith('OnClosePopupAction');
  });

  it('should send selection exists notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.selectionExists();
    expect(spy).toHaveBeenCalledWith('SelectionExists');
  });

  it('should send change dialog dimensions notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.changeDialogDimensions(10, 10);
    expect(spy).toHaveBeenCalledWith('ChangeDialogDimensions', [10, 10]);
  });

  it('should send validate selection notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.validateSelection();
    expect(spy).toHaveBeenCalledWith('ValidateSelection');
  });

  it('should send apply button click notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.applyButtonClick('id');
    expect(spy).toHaveBeenCalledWith('OnApplyButtonClick', ['id']);
  });

  it('should send GetCurateGroups notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.getCurateGroups();
    expect(spy).toHaveBeenCalledWith('GetCurateGroups');
  });

  it('should send GetInstallTypes notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.getInstallTypes();
    expect(spy).toHaveBeenCalledWith('GetInstallTypes');
  });

  it('should send GetCurateGroups notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.getCurateGroups();
    expect(spy).toHaveBeenCalledWith('GetCurateGroups');
  });

  it('should send GetManufacturers notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.getManufacturers();
    expect(spy).toHaveBeenCalledWith('GetManufacturers');
  });

  it('should send GetProductTypes notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.getProductTypes();
    expect(spy).toHaveBeenCalledWith('GetProductTypes');
  });


  it('should send GetSubProductTypes notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.getSubProductTypes();
    expect(spy).toHaveBeenCalledWith('GetSubProductTypes');
  });

  it('should send GetMaterialTypes notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.getMaterialTypes();
    expect(spy).toHaveBeenCalledWith('GetMaterialTypes');
  });

  it('should call messageHandler.sendRequest with the correct arguments when downloadFitting is called', () => {
    const itemId : string= ''; 
    
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');

    service.downloadFitting(itemId);

    expect(spy).toHaveBeenCalledWith('DownloadFitting', [itemId]);
  });

  it('should send ChangeHeight notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.changeDialogHeight(0);
    expect(spy).toHaveBeenCalledWith('ChangeHeight', [0]);
  });

  it('should send OnBrowseClick notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.browseClick();
    expect(spy).toHaveBeenCalledWith('OnBrowseClick');
  });

  it('should send OnImportClick notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.importScheduleClick('name');
    expect(spy).toHaveBeenCalledWith('OnImportClick', ['name']);
  });

  it('should send GetTreeViewRootDirectory notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.getTreeViewRootDirectory();
    expect(spy).toHaveBeenCalledWith('GetTreeViewRootDirectory');
  });

  it('should send UpdateNodeOnExpansionChanged notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest').mockReturnValue(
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
      } as FileOrFolder);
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

  it('should send checkIfMissingCustomFamilies notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');

    service.checkIfMissingCustomFamilies();

    expect(spy).toHaveBeenCalled();
  });

  it('should send DownloadCustomContentFamilies notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');

    service.downloadMissingFamilies();

    expect(spy).toHaveBeenCalled();
  });

  it('should send DownloadMissingFamilies notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest').mockReturnValue(true);

    const result = service.downloadMissingFamilies();

    expect(spy).toHaveBeenCalledWith('DownloadMissingFamilies');
    expect(result).toEqual(true);
  });

  it('should send DownloadMissingFamilies notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest').mockReturnValue(false);

    const result = service.downloadMissingFamilies();

    expect(spy).toHaveBeenCalledWith('DownloadMissingFamilies');
    expect(result).toEqual(false);
  });
  
  it('should send CheckIfMissingFamilies notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest').mockReturnValue(DownloadFamiliesReturnCodes.Download);

    const result = service.checkIfMissingFamilies();

    expect(spy).toHaveBeenCalledWith('CheckIfMissingFamilies');
    expect(result).toEqual(DownloadFamiliesReturnCodes.Download);
  });
  
  it('should send CheckIfMissingFamilies notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest').mockReturnValue(DownloadFamiliesReturnCodes.NotDownload);

    const result = service.checkIfMissingFamilies();

    expect(spy).toHaveBeenCalledWith('CheckIfMissingFamilies');
    expect(result).toEqual(DownloadFamiliesReturnCodes.NotDownload);
  });
  
  it('should send CheckIfMissingFamilies notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest').mockReturnValue(DownloadFamiliesReturnCodes.Error);

    const result = service.checkIfMissingFamilies();

    expect(spy).toHaveBeenCalledWith('CheckIfMissingFamilies');
    expect(result).toEqual(DownloadFamiliesReturnCodes.Error);
  });
  
  it('should send CheckIfUnreferencedFamilies notification with the correct system', () => {
    const system = 'TestSystem';
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest').mockReturnValue(DownloadFamiliesReturnCodes.Download);

    const result = service.checkIfUnreferencedFamilies(system);

    expect(spy).toHaveBeenCalledWith('CheckIfUnreferencedFamilies', [system]);
    expect(result).toEqual(DownloadFamiliesReturnCodes.Download);
  });
  
  it('should send CheckIfUnreferencedFamilies notification with the correct system', () => {
    const system = 'TestSystem';
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest').mockReturnValue(DownloadFamiliesReturnCodes.NotDownload);

    const result = service.checkIfUnreferencedFamilies(system);

    expect(spy).toHaveBeenCalledWith('CheckIfUnreferencedFamilies', [system]);
    expect(result).toEqual(DownloadFamiliesReturnCodes.NotDownload);
  });
  
  it('should send CheckIfUnreferencedFamilies notification with the correct system', () => {
    const system = 'TestSystem';
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest').mockReturnValue(DownloadFamiliesReturnCodes.Error);

    const result = service.checkIfUnreferencedFamilies(system);

    expect(spy).toHaveBeenCalledWith('CheckIfUnreferencedFamilies', [system]);
    expect(result).toEqual(DownloadFamiliesReturnCodes.Error);
  });
  
  it('should send DownloadUnreferencedFamilies notification with the correct system', () => {
    const system = 'TestSystem';
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest').mockReturnValue(true);

    const result = service.downloadUnreferencedFamilies(system);

    expect(spy).toHaveBeenCalledWith('DownloadUnreferencedFamilies', [system]);
    expect(result).toEqual(true);
  });  
  
  it('should send DownloadUnreferencedFamilies notification with the correct system', () => {
    const system = 'TestSystem';
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest').mockReturnValue(false);

    const result = service.downloadUnreferencedFamilies(system);

    expect(spy).toHaveBeenCalledWith('DownloadUnreferencedFamilies', [system]);
    expect(result).toEqual(false);
  });  
});
