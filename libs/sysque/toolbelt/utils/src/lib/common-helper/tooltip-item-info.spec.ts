/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TooltipItem } from "libs/sysque/toolbelt/data-access/src/lib/domain/tooltip-item";
import { TooltipItemInfo } from "./tooltip-item-info";
import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item";
import { ImageDescriptionType } from "../../../../../shared/ui/src/lib/enums/image-description-type";

describe('TooltipItemInfo', () => {
  let tooltipItemInfo: TooltipItemInfo;

  beforeEach(() => {
    tooltipItemInfo = new TooltipItemInfo();
  });

  it('should return tooltipItems for electrical item FieldFabConduit', () => {
    const tooltipItems: TooltipItem[] = [
      { header: 'Connectors', value: 'Connectors', valueAsArray: [] },
      { header: 'Shape', value: 'FieldFabConduit', valueAsArray: [] },
      { header: 'Length', value: 'Length', valueAsArray: [] },
      { header: 'Manufacturer', value: 'Manufacturer', valueAsArray: [] },
      { header: 'Sizes', value: '10, 20, 30', valueAsArray: ['10', ' 20', ' 30'] },
      { header: 'Bend Radii', value: '5, 10, 15', valueAsArray: ['5', ' 10', ' 15'] },
      { header: 'Lead Length', value: '5, 10, 15', valueAsArray: ['5', ' 10', ' 15'] },
      { header: 'Service Type', value: 'ServiceType', valueAsArray: [] },
      { header: 'Service Color', value: 'ServiceColor', valueAsArray: [] }
    ];
    const item: Item = {
      itemType: 'ElectricalTypeItems',
      shape: 'FieldFabConduit',
      sizeRange: '10, 20, 30',
      bendRadius: '5, 10, 15',
      leadLength: '5, 10, 15',
      serviceType: 'ServiceType',
      serviceColor: 'ServiceColor',
      descriptionInstance: "",
      descriptionType: "",
      id: "",
      isDefault: false,
      defaultFor: "",
      displayPosition: "",
      position: "",
      image: "",
      isDisabled: false,
      tooltipItems: [],
      specId: "",
      name: "Name",
      fittingType: "",
      connectors: "Connectors",
      lengthTooltip: "Length",
      manufacturer: "Manufacturer",
      angle: "",
      category: "",
      unit: "",
      spacing: "",
      distFromFittings: "",
      distFromCouplings: "",
      distFromBeam: "",
      diameter: "",
      depth: "",
      width: "",
      errorRodLength: "",
      errorHangerColor: "",
      rodDiameter: "",
      noOverride: false,
      isEditViewSettings: false,
      isHanger: "",
      isSysQueConnectOn: false,
      offSetType: "",
      bendType: "",
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      systemName: "",
      isFromEdit: false,
      isFromDuplicate: false,
      electricalType: "",
      isClearence: false,
      partType: "",
      isWall: false,
      connectorCount: 0,
      serviceTypeColor: "",
      lineWeight: "",
      linePattern: "",
      length: "",
      serviceTypes: [],
      supportDiscipline: "",
      oldMaterial: '',
      parameters: {parameters: []}
    };

    const result = tooltipItemInfo.getTooltipItemInfo(item, '');

    expect(result).toEqual(tooltipItems);
  });

  it('should return tooltipItems for default item Conduit category', () => {
    const tooltipItems: TooltipItem[] = [
      { header: 'Fitting Type', value: 'Fitting Type', valueAsArray: [] },
      { header: 'Connectors', value: 'Connectors', valueAsArray: [] },
      { header: 'Angle', value: '90', valueAsArray: [] },
      { header: 'Position', value: '1', valueAsArray: [] },
      { header: 'Shape', value: 'FieldFabConduit', valueAsArray: [] },
      { header: 'Manufacturer', value: 'Manufacturer', valueAsArray: [] },
      { header: 'Sizes', value: '10, 20, 30', valueAsArray: ['10', ' 20', ' 30'] }
    ];
    const item: Item = {
      itemType: 'AddDefaultItems',
      shape: 'FieldFabConduit',
      sizeRange: '10, 20, 30',
      bendRadius: '5, 10, 15',
      leadLength: '5, 10, 15',
      serviceType: 'ServiceType',
      serviceColor: 'ServiceColor',
      descriptionInstance: "",
      descriptionType: "",
      id: "",
      isDefault: false,
      defaultFor: "",
      displayPosition: "",
      position: "1",
      image: "",
      isDisabled: false,
      tooltipItems: [],
      specId: "",
      name: "Name",
      fittingType: "Fitting Type",
      connectors: "Connectors",
      lengthTooltip: "Length",
      manufacturer: "Manufacturer",
      angle: "90",
      category: "",
      unit: "",
      spacing: "",
      distFromFittings: "",
      distFromCouplings: "",
      distFromBeam: "",
      diameter: "",
      depth: "",
      width: "",
      errorRodLength: "",
      errorHangerColor: "",
      rodDiameter: "",
      noOverride: false,
      isEditViewSettings: false,
      isHanger: "",
      isSysQueConnectOn: false,
      offSetType: "",
      bendType: "",
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      systemName: "",
      isFromEdit: false,
      isFromDuplicate: false,
      electricalType: "",
      isClearence: false,
      partType: "",
      isWall: false,
      connectorCount: 0,
      serviceTypeColor: "",
      lineWeight: "",
      linePattern: "",
      length: "",
      serviceTypes: [],
      supportDiscipline: "",
      oldMaterial: '',
      parameters: {parameters: []}
    };

    const result = tooltipItemInfo.getTooltipItemInfo(item, 'Conduit');

    expect(result).toEqual(tooltipItems);
  });

  it('should return tooltipItems for electrical item Cable Tray', () => {
    const tooltipItems: TooltipItem[] = [
      { header: 'Connectors', value: 'Connectors', valueAsArray: [] },
      { header: 'Shape', value: 'CableTray', valueAsArray: [] },
      { header: 'Length', value: 'Length', valueAsArray: [] },
      { header: 'Manufacturer', value: 'Manufacturer', valueAsArray: [] },
      { header: 'Sizes', value: '10, 20, 30', valueAsArray: ['10', ' 20', ' 30'] },
      { header: 'Service Type', value: 'ServiceType', valueAsArray: [] },
      { header: 'Service Color', value: 'ServiceColor', valueAsArray: [] }
    ];
    const item: Item = {
      itemType: 'ElectricalTypeItems',
      shape: 'CableTray',
      sizeRange: '10, 20, 30',
      bendRadius: '5, 10, 15',
      leadLength: '5, 10, 15',
      serviceType: 'ServiceType',
      serviceColor: 'ServiceColor',
      descriptionInstance: "",
      descriptionType: "",
      id: "",
      isDefault: false,
      defaultFor: "",
      displayPosition: "",
      position: "",
      image: "",
      isDisabled: false,
      tooltipItems: [],
      specId: "",
      name: "Name",
      fittingType: "",
      connectors: "Connectors",
      lengthTooltip: "Length",
      manufacturer: "Manufacturer",
      angle: "",
      category: "",
      unit: "",
      spacing: "",
      distFromFittings: "",
      distFromCouplings: "",
      distFromBeam: "",
      diameter: "",
      depth: "",
      width: "",
      errorRodLength: "",
      errorHangerColor: "",
      rodDiameter: "",
      noOverride: false,
      isEditViewSettings: false,
      isHanger: "",
      isSysQueConnectOn: false,
      offSetType: "",
      bendType: "",
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      systemName: "",
      isFromEdit: false,
      isFromDuplicate: false,
      electricalType: "",
      isClearence: false,
      partType: "",
      isWall: false,
      connectorCount: 0,
      serviceTypeColor: "",
      lineWeight: "",
      linePattern: "",
      length: "",
      serviceTypes: [],
      supportDiscipline: "",
      oldMaterial: '',
      parameters: {parameters: []}
    };

    const result = tooltipItemInfo.getTooltipItemInfo(item, '');
    
    expect(result).toEqual(tooltipItems);
  });

  it('should return tooltipItems for default item Conduit category with vertical tee', () => {
    const tooltipItems: TooltipItem[] = [
      { header: 'Fitting Type', value: 'LadderCableTrayTee', valueAsArray: [] },
      { header: 'Connectors', value: 'Connectors', valueAsArray: [] },
      { header: 'Angle', value: '90', valueAsArray: [] },
      { header: 'TeeType', value: 'BendType', valueAsArray: [] },
      { header: 'Shape', value: 'FieldFabConduit', valueAsArray: [] },
      { header: 'Manufacturer', value: 'Manufacturer', valueAsArray: [] },
      { header: 'Sizes', value: '10, 20, 30', valueAsArray: ['10', ' 20', ' 30'] }
    ];
    const item: Item = {
      itemType: 'AddDefaultItems',
      shape: 'FieldFabConduit',
      sizeRange: '10, 20, 30',
      bendRadius: '5, 10, 15',
      leadLength: '5, 10, 15',
      serviceType: 'ServiceType',
      serviceColor: 'ServiceColor',
      descriptionInstance: "",
      descriptionType: "",
      id: "",
      isDefault: false,
      defaultFor: "",
      displayPosition: "",
      position: "1",
      image: "",
      isDisabled: false,
      tooltipItems: [],
      specId: "",
      name: "Name",
      fittingType: "LadderCableTrayTee",
      connectors: "Connectors",
      lengthTooltip: "Length",
      manufacturer: "Manufacturer",
      angle: "90",
      category: "",
      unit: "",
      spacing: "",
      distFromFittings: "",
      distFromCouplings: "",
      distFromBeam: "",
      diameter: "",
      depth: "",
      width: "",
      errorRodLength: "",
      errorHangerColor: "",
      rodDiameter: "",
      noOverride: false,
      isEditViewSettings: false,
      isHanger: "",
      isSysQueConnectOn: false,
      offSetType: "",
      bendType: "BendType",
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      systemName: "",
      isFromEdit: false,
      isFromDuplicate: false,
      electricalType: "",
      isClearence: false,
      partType: "",
      isWall: false,
      connectorCount: 0,
      serviceTypeColor: "",
      lineWeight: "",
      linePattern: "",
      length: "",
      serviceTypes: [],
      supportDiscipline: "",
      oldMaterial: '',
      parameters: {parameters: []}
    };

    const result = tooltipItemInfo.getTooltipItemInfo(item, 'Conduit');

    expect(result).toEqual(tooltipItems);
  });

  it('should return tooltipItems for default item Custom Content', () => {
    const tooltipItems: TooltipItem[] = [
      { header: 'Fitting Type', value: 'LadderCableTrayTee', valueAsArray: [] },
      { header: 'Connectors', value: 'Connectors', valueAsArray: [] },
      { header: 'Manufacturer', value: 'Manufacturer', valueAsArray: [] },
      { header: 'Category', value: 'Category', valueAsArray: [] }
    ];
    const item: Item = {
      itemType: 'AddDefaultItems',
      shape: 'CustomContent',
      sizeRange: '10, 20, 30',
      bendRadius: '5, 10, 15',
      leadLength: '5, 10, 15',
      serviceType: 'ServiceType',
      serviceColor: 'ServiceColor',
      descriptionInstance: "",
      descriptionType: "",
      id: "",
      isDefault: false,
      defaultFor: "",
      displayPosition: "",
      position: "1",
      image: "",
      isDisabled: false,
      tooltipItems: [],
      specId: "",
      name: "Name",
      fittingType: "LadderCableTrayTee",
      connectors: "Connectors",
      lengthTooltip: "Length",
      manufacturer: "Manufacturer",
      angle: "90",
      category: "Category",
      unit: "",
      spacing: "",
      distFromFittings: "",
      distFromCouplings: "",
      distFromBeam: "",
      diameter: "",
      depth: "",
      width: "",
      errorRodLength: "",
      errorHangerColor: "",
      rodDiameter: "",
      noOverride: false,
      isEditViewSettings: false,
      isHanger: "",
      isSysQueConnectOn: false,
      offSetType: "",
      bendType: "BendType",
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      systemName: "",
      isFromEdit: false,
      isFromDuplicate: false,
      electricalType: "",
      isClearence: false,
      partType: "",
      isWall: false,
      connectorCount: 0,
      serviceTypeColor: "",
      lineWeight: "",
      linePattern: "",
      length: "",
      serviceTypes: [],
      supportDiscipline: "",
      oldMaterial: '',
      parameters: {parameters: []}
    };

    const result = tooltipItemInfo.getTooltipItemInfo(item, 'Conduit');

    expect(result).toEqual(tooltipItems);
  });
});