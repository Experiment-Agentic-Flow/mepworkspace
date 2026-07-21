/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { GlobalConstants } from '../../../../feature/src/lib/constants/global-constants';
import { ProjectDataService } from './project-data-service';
import {
  ParamSize,
  Parameters,
} from '../../../../feature/src/lib/components/add-family-information/add-family-information-types';
import { ParamCategory } from '../../../../feature/src/lib/models/add-project-parameter-category';
import { ProjectParameterDataItems } from '../../../../feature/src/lib/models/add-project-parameter-items';
import { ProjectDataParamInfo } from '../../../../feature/src/lib/models/add-project-data-params-info';
import { ProjectParameterInfo } from 'libs/sysque/toolbelt/feature/src/lib/models/add-project-parameter-info';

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
      index: 0,
      isPushedChecked: false,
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
    jest.spyOn(projectServiceMock.messageHandler, 'sendRequestAsync').mockReturnValue(Promise.resolve(paramList));

    projectServiceMock.readParametersFromDocument(selectedCategory).subscribe((data) => {
      expect(data).toEqual(expectedResult);
      expect(projectServiceMock.messageHandler.sendRequestAsync).toHaveBeenCalledWith(
        GlobalConstants.ReadParametersFromDocument,
        [selectedCategory]
      );
    });
  });

  it('should handle modify menu item click', () => {
    const height = 100;
    const width = 200;
    const dialogRoute = 'dialogRoute';
    jest.spyOn(projectServiceMock.messageHandler, 'sendRequestAsync');

    projectServiceMock.onModifyMenuItemClick(dialogRoute, height, width);

    expect(projectServiceMock.messageHandler.sendRequestAsync).toHaveBeenCalledWith(
      GlobalConstants.OnModifyMenuItemClick,
      [dialogRoute, height, width]
    );
  });

  it('should change dialog dimensions', () => {
    const height = 300;
    jest.spyOn(projectServiceMock.messageHandler, 'sendRequestAsync').mockReturnValue(Promise.resolve('OK'));

    projectServiceMock.changeDialogDimensions(height).subscribe((data) => {
      expect(data).toEqual('OK');
      expect(projectServiceMock.messageHandler.sendRequestAsync).toHaveBeenCalledWith(
        GlobalConstants.ChangeDialogDimensions,
        [height]
      );
    });
  });

  it('should handle import excel click', () => {
    jest.spyOn(projectServiceMock.messageHandler, 'sendRequestAsync');

    projectServiceMock.importExcelClick(paramSizes);

    expect(projectServiceMock.messageHandler.sendRequestAsync).toHaveBeenCalledWith('ImportExcelClick', [paramSizes]);
  });

  it('should handle export excel click', () => {
    const fileName = 'file.xlsx';
    jest.spyOn(projectServiceMock.messageHandler, 'sendRequestAsync');

    projectServiceMock.exportExcelClick(paramSizes, fileName);

    expect(projectServiceMock.messageHandler.sendRequestAsync).toHaveBeenCalledWith('ExportExcelClick', [
      paramSizes,
      fileName,
    ]);
  });

  it('should close window', () => {
    jest.spyOn(projectServiceMock.messageHandler, 'sendRequestAsync');

    projectServiceMock.onCloseWindow();

    expect(projectServiceMock.messageHandler.sendRequestAsync).toHaveBeenCalledWith(GlobalConstants.OnCloseWindow);
  });

  it('should get definition group parameters', () => {
    const expectedResult: ProjectDataParamInfo[] = [
      {
        paramKey: 'Parameter 1',
        paramValue: 'Type 1',
      },
      {
        paramKey: 'Parameter 2',
        paramValue: 'Type 2',
      },
    ];
    jest.spyOn(projectServiceMock.messageHandler, 'sendRequestAsync').mockReturnValue(Promise.resolve(expectedResult));

    projectServiceMock.getDefinitionGroupParameters().subscribe((data) => {
      expect(data).toEqual(expectedResult);
      expect(projectServiceMock.messageHandler.sendRequestAsync).toHaveBeenCalledWith(
        GlobalConstants.GetDefinitionGroupParameters
      );
    });
  });

  it('should get built-in group parameters', () => {
    const expectedResult: ProjectDataParamInfo[] = [
      {
        paramKey: 'Parameter 1',
        paramValue: 'Type 1',
      },
      {
        paramKey: 'Parameter 2',
        paramValue: 'Type 2',
      },
    ];
    jest.spyOn(projectServiceMock.messageHandler, 'sendRequestAsync').mockReturnValue(Promise.resolve(expectedResult));

    projectServiceMock.getBuiltInGroupParameters().subscribe((data) => {
      expect(data).toEqual(expectedResult);
      expect(projectServiceMock.messageHandler.sendRequestAsync).toHaveBeenCalledWith(
        GlobalConstants.GetBuiltInGroupParameters
      );
    });
  });

  it('should initialize add project parameters from JSON', () => {
    const mockProjectParametersData: ProjectParameterDataItems = {
      projectParameterDataItems: {
        discipline: ['Common', 'Infrastructure'],
        common: ['Text', 'Integer'],
        structural: ['Force', 'Linear Force'],
        hvac: ['Density', 'Friction'],
        energy: ['Energy', 'Thermal Conductivity'],
        electrical: ['Current', 'Electrical Potential'],
        piping: ['Density', 'Flow', 'Friction', 'Pressure', 'Temperature'],
        infrastructure: ['Stationing'],
      },
    };
    jest
      .spyOn(projectServiceMock.messageHandler, 'sendRequestAsync')
      .mockReturnValue(Promise.resolve(mockProjectParametersData));

    projectServiceMock.initializeAddProjectParametersFromJson().subscribe((data) => {
      expect(data).toEqual(mockProjectParametersData);
    });
  });

  it('should get parameter categories', () => {
    const currentCategory = 'category';
    const expectedResult: ParamCategory[] = [
      {
        isChecked: false,
        name: 'Category 1',
      },
      {
        isChecked: false,
        name: 'Category 2',
      },
    ];
    jest.spyOn(projectServiceMock.messageHandler, 'sendRequestAsync').mockReturnValue(Promise.resolve(expectedResult));

    projectServiceMock.getParamCategory(currentCategory).subscribe((data) => {
      expect(data).toEqual(expectedResult);
      expect(projectServiceMock.messageHandler.sendRequestAsync).toHaveBeenCalledWith(
        GlobalConstants.GetParamCategories,
        [currentCategory]
      );
    });
  });

  it('should add a new project parameter', () => {
    const projectParameterInfo: ProjectParameterInfo = {
      projectParameterName: '',
      categorySet: '',
      parameterCategory: '',
      parameterGroup: '',
      grouping: '',
      isShared: false,
    };

    jest.spyOn(projectServiceMock.messageHandler, 'sendRequestAsync');

    projectServiceMock.addProjectParameter(projectParameterInfo);

    expect(projectServiceMock.messageHandler.sendRequestAsync).toHaveBeenCalledWith(
      GlobalConstants.AddProjectParameter,
      [projectParameterInfo]
    );
  });
});
