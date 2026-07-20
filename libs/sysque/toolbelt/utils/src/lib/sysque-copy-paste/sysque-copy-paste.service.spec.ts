/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { SysQueCopyPasteService } from './sysque-copy-paste.service';
import { PastedItemsInfo } from '../../../../feature/src/lib/models/pasted-items-info';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { ImageDescriptionType } from '../../../../../shared/ui/src/lib/enums/image-description-type';

describe('SysQueCopyPasteService', () => {
  let service: SysQueCopyPasteService;

  const item: Item = {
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
    serviceTypeColor: '',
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
  };

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SysQueCopyPasteService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should set and get duplicate items list', () => {
    const duplicateItems: PastedItemsInfo[] = [
      {
        srcSystemName: '',
        destSystemName: '',
        category: '',
        copiedItem: item,
        isDuplicate: false,
        isReplace: false,
        isReplaceAll: false,
        isCancel: false,
        destCategory: '',
        isDestCustomContent: '',
      },
    ];

    service.setDuplicateItemsList(duplicateItems);

    expect(service.getDuplicateItemsList()).toEqual(duplicateItems);
  });

  it('should set and get copied items name', () => {
    const copiedItemsName: string[] = ['item1', 'item2'];

    service.setCopiedItemsName(copiedItemsName);

    expect(service.getCopiedItemsName()).toEqual(copiedItemsName);
  });

  it('should set and get copied items list', () => {
    service.setCopiedItemsList([item]);

    expect(service.getCopiedItemsList()).toEqual([item]);
  });

  it('should set and get copied items name', () => {
    const copiedItemsName: PastedItemsInfo[] = [
      {
        srcSystemName: '',
        destSystemName: '',
        category: '',
        copiedItem: item,
        isDuplicate: false,
        isReplace: false,
        isReplaceAll: false,
        isCancel: false,
        destCategory: '',
        isDestCustomContent: '',
      },
    ];

    service.setUniqueCopiedItemsList(copiedItemsName);

    expect(service.getUniqueCopiedItemsList()).toEqual(copiedItemsName);
  });

  it('should set and get copied items list', () => {
    const copiedItemsName: PastedItemsInfo[] = [
      {
        srcSystemName: '',
        destSystemName: '',
        category: '',
        copiedItem: item,
        isDuplicate: false,
        isReplace: false,
        isReplaceAll: false,
        isCancel: false,
        destCategory: '',
        isDestCustomContent: '',
      },
    ];
    service.setUniqueCopiedItemsList(copiedItemsName);

    expect(service.getUniqueCopiedItemsList()).toEqual(copiedItemsName);
  });
});
