/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { GlobalConstants } from '../../../../feature/src/lib/constants/global-constants';
import { ProjectDataService } from './project-data-service';
import { ParamSize, Parameters } from 'libs/sysque/toolbelt/feature/src/lib/components/add-family-information/add-family-information-types';

const paramList: Parameters = {
  parameters: [
    {
      name: 'name',
      value: 'value',
      type: 'type',
      category: 'category',
      group: 'group',
      groupParameterUnder: 'groupParameterUnder',
      isInstance: 'isInstance',
      isShared: 'isShared',
      lstSizes: [],
      isPushOption: true,
      index: 0
    },
  ],
};

const paramSizes: ParamSize[] = [
  {
    id: 'A',
    value: 'Text1',
  },
  {
    id: 'B',
    value: 'Text2',
  },
  {
    id: 'C',
    value: 'Text3',
  },
];

describe('ProjectDataService', () => {
  let projectServiceMock: ProjectDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({});

    projectServiceMock = TestBed.inject(ProjectDataService);
  });

  it('should be created', () => {
    expect(projectServiceMock).toBeTruthy();
  });

  it('should read parameters from document', () => {
    const selectedCategory = 'category';
    const expectedResult = paramList;
    jest.spyOn(projectServiceMock.messageHandler, 'sendRequest').mockReturnValue(paramList);

    projectServiceMock.readParametersFromDocument(selectedCategory).subscribe((data) => {
      expect(data).toEqual(expectedResult);
      expect(projectServiceMock.messageHandler.sendRequest).toHaveBeenCalledWith(
        GlobalConstants.ReadParametersFromDocument,
        [selectedCategory]
      );
    });
  });

  it('should handle modify menu item click', () => {
    const height = 100;
    const width = 200;
    const dialogRoute = 'dialogRoute';
    jest.spyOn(projectServiceMock.messageHandler, 'sendRequest');

    projectServiceMock.onModifyMenuItemClick(dialogRoute, height, width);

    expect(projectServiceMock.messageHandler.sendRequest).toHaveBeenCalledWith(GlobalConstants.OnModifyMenuItemClick, [
      dialogRoute,
      height,
      width,
    ]);
  });

  it('should change dialog dimensions', () => {
    const height = 300;
    jest.spyOn(projectServiceMock.messageHandler, 'sendRequest').mockReturnValue('OK');

    projectServiceMock.changeDialogDimensions(height).subscribe((data) => {
      expect(data).toEqual('OK');
      expect(projectServiceMock.messageHandler.sendRequest).toHaveBeenCalledWith(
        GlobalConstants.ChangeDialogDimensions,
        [height]
      );
    });
  });

  it('should handle import excel click', () => {
    jest.spyOn(projectServiceMock.messageHandler, 'sendRequest');

    projectServiceMock.importExcelClick(paramSizes);

    expect(projectServiceMock.messageHandler.sendRequest).toHaveBeenCalledWith('ImportExcelClick', [paramSizes]);
  });

  it('should handle export excel click', () => {
    const fileName = 'file.xlsx';
    jest.spyOn(projectServiceMock.messageHandler, 'sendRequest');

    projectServiceMock.exportExcelClick(paramSizes, fileName);

    expect(projectServiceMock.messageHandler.sendRequest).toHaveBeenCalledWith('ExportExcelClick', [
      paramSizes,
      fileName,
    ]);
  });

  it('should close window', () => {
    jest.spyOn(projectServiceMock.messageHandler, 'sendRequest');

    projectServiceMock.onCloseWindow();

    expect(projectServiceMock.messageHandler.sendRequest).toHaveBeenCalledWith(GlobalConstants.OnCloseWindow);
  });
});
