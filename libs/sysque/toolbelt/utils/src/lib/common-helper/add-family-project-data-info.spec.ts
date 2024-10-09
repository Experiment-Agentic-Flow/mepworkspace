/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { IAddFamilyInformationFacade } from '../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-interface';
import { GlobalConstants } from '../../../../feature/src/lib/constants/global-constants';
import {
  IFamilyInformationItem,
  Param,
  Parameters,
} from '../../../../../toolbelt/feature/src/lib/components/add-family-information/add-family-information-types';
import { AddFamilyProjectDataInfo } from './add-family-project-data-info';
import { ImageDescriptionType } from '../../../../../shared/ui/src/lib/enums/image-description-type';

describe('AddFamilyProjectDataInfo', () => {
  let addFamilyProjectDataInfo: AddFamilyProjectDataInfo;
  let mockAddFamilyInformationFacade: Partial<IAddFamilyInformationFacade>;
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
        isPushedChecked: false
      },
    ],
  };
  const mockItem: IFamilyInformationItem = {
    isFromEdit: false,
    isFromDuplicate: false,
    systemName: 'systemName',
    electricalType: 'electricalType',
    isClearence: false,
    partType: 'partType',
    isWall: false,
    connectorCount: 1,
    serviceTypeColor: 'serviceTypeColor',
    lineWeight: 'lineWeight',
    linePattern: 'linePattern',
    length: 'length',
    serviceTypes: [],
    supportDiscipline: 'supportDiscipline',
    parameters: paramList,
    pushParameters: 'pushParameters',
    material: 'material',
    csvName: 'csvName',
    panelCircuitChecked: false,
    totalBendRun: 'totalBendRun',
    addedWireLength: 'addedWireLength',
    isEquipment: false,
    jBoxType: 'jBoxType',
    pdfLocation: 'pdfLocation',
    isUpgradeFieldFabBend: false,
    takeUp: 'takeUp',
    extraField: 'extraField',
    familyCategoryName: 'familyCategoryName',
    descriptionInstance: '',
    descriptionType: '',
    id: '',
    isDefault: false,
    defaultFor: '',
    displayPosition: '',
    position: '',
    image: '',
    isDisabled: false,
    tooltipItems: [],
    specId: '',
    name: '',
    fittingType: '',
    connectors: '',
    shape: '',
    lengthTooltip: '',
    manufacturer: '',
    sizeRange: '',
    serviceType: '',
    bendRadius: '',
    leadLength: '',
    angle: '',
    category: '',
    unit: '',
    spacing: '',
    distFromFittings: '',
    distFromCoupling: '',
    distFromBeam: '',
    diameter: '',
    centerRadius: '',
    depth: '',
    width: '',
    height: '',
    errorHangerRodLength: '',
    errorHangerColor: '',
    rodDiameter: '',
    noOverride: false,
    itemType: '',
    isEditViewSettings: false,
    isHanger: '',
    isSysQueConnectOn: false,
    offsetType: '',
    bendType: '',
    imageDescriptionType: ImageDescriptionType.INN,
    itemPath: '',
    leadOutLength: '',
    guid: '',
    model: '',
    nominalSize: '',
    userCustomFamilyID: '',
    isFromAdd: false
  };
  const param: Param = {
    name: 'param1',
    value: 'oldValue',
    type: 'string',
    category: 'category1',
    group: 'group1',
    groupParameterUnder: 'groupParameterUnder1',
    isInstance: 'isInstance1',
    isShared: 'isShared1',
    lstSizes: [],
    isPushOption: true,
    index: 0,
    isPushedChecked: false
  };
  beforeEach(() => {
    mockAddFamilyInformationFacade = {
      updateLocalStorage: jest.fn(),
      getUpdatedProjectParameters: jest.fn().mockReturnValue({ updatedProjectParameters: [param] }),
      getEditFamilyInformationItem: jest.fn().mockReturnValue(mockItem),
    };
    addFamilyProjectDataInfo = new AddFamilyProjectDataInfo(
      mockAddFamilyInformationFacade as IAddFamilyInformationFacade
    );
  });
  it('should set item.parameters to an empty object if item.parameters is an array', () => {
    const itemWithArrayParams = { ...mockItem, parameters: [] };
    mockItem.parameters = { parameters: [] };
    addFamilyProjectDataInfo.getModifiedProjectParameters(mockItem, false);
    expect(itemWithArrayParams.parameters).toEqual([]);
  });

  it('should set item.pushParameters to an empty string and item.parameters to undefined if isProjectDataBtnDisabled is true', () => {
    addFamilyProjectDataInfo.getModifiedProjectParameters(mockItem, true);
    expect(mockItem.pushParameters).toBe('');
    expect(mockItem.parameters).toBeUndefined();
  });

  it('should call updateLocalStorage with IS_PROJECT_DATA_SAVED and true if result is not null or undefined', () => {
    addFamilyProjectDataInfo.getModifiedProjectParameters(mockItem, false);
    expect(mockAddFamilyInformationFacade.updateLocalStorage).toHaveBeenCalledWith(GlobalConstants.IS_PROJECT_DATA_SAVED, true);
  });

  it('should not update item.parameters and item.pushParameters if result is null or undefined', () => {
    (mockAddFamilyInformationFacade.getUpdatedProjectParameters as jest.Mock).mockReturnValueOnce(null);
    addFamilyProjectDataInfo.getModifiedProjectParameters(mockItem, false);
    expect(mockItem.parameters).toEqual(undefined);
    expect(mockItem.pushParameters).toBe('');
  });


});
