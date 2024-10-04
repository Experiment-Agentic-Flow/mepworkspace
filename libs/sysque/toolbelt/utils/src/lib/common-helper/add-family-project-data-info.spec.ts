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
    isUpgradeFieldFabBend: 'isUpgradeFieldFabBend',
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
      getEditFamilyInformationItem: jest.fn().mockReturnValue({ pushParameters: [{ key: 'editValue' }] }),
    };
    addFamilyProjectDataInfo = new AddFamilyProjectDataInfo(
      mockAddFamilyInformationFacade as IAddFamilyInformationFacade
    );
  });

  it('should update item.parameters and item.pushParameters correctly', () => {
    addFamilyProjectDataInfo.getModifiedProjectParameters(mockItem, false);
    expect(mockItem.parameters).toEqual([param]);
    expect(mockItem.pushParameters).toEqual([{ key: 'editValue' }]);
  });

  it('should call updateLocalStorage with empty array when isProjectDataBtnDisabled is true', () => {
    addFamilyProjectDataInfo.getModifiedProjectParameters(mockItem, true);
    expect(mockAddFamilyInformationFacade.updateLocalStorage).toHaveBeenCalledWith(GlobalConstants.PROJECT_PARAMS, []);
  });
});
