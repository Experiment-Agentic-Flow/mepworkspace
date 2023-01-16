import { TestBed } from '@angular/core/testing';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { TakeoffWbsBuilderService } from './takeoff-wbs-builder.service';
import { of } from 'rxjs';

describe('TakeoffWbsBuilderService', () => {
  const translocoServiceStub: TranslocoService = <any>{
    translate(item, params, lang) {
      return item;
    },
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        TakeoffWbsBuilderService
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffWbsBuilderService);
    expect(subject).toBeTruthy();
  });

  it('should set wbs properties on setWbsPropertiesForLineItem when nodes list is not empty', () => {
    const estimateLineItem: EstimateLineItem = <any>{
      estimateId: '123',
      wbsMetadata: {},
    };

    const node1: WbsNodeExtended = <any>{
      id: '9999',
      nodeName: 'node1',
      isSelected: true,
      treeName: 'WorkBreakdown2',
      forestId: 'forestId',
      treeId: 'treeId',
    };

    const node2: WbsNodeExtended = <any>{
      id: '2',
      nodeName: 'node2',
      isSelected: true,
      treeName: 'WorkBreakdown3',
      forestId: 'forestId',
      treeId: 'treeId2',
    };

    const nodes: WbsNodeExtended[] = [node1, node2];

    const subject = TestBed.inject(TakeoffWbsBuilderService);
    subject.setWbsPropertiesForLineItem(estimateLineItem, nodes);

    const expectedEstimateLineItem: EstimateLineItem = <any>{
      estimateId: '123',
      wbsMetadata: {
        workBreakdown2: {
          nodeId: '9999',
          forestId: 'forestId',
          treeId: 'treeId',
          categoryNameDefaultTranslation: 'breakdownFactoring.workBreakdown2'
        },
        workBreakdown3: {
          nodeId: '2',
          forestId: 'forestId',
          treeId: 'treeId2',
          categoryNameDefaultTranslation: 'breakdownFactoring.workBreakdown3'
        },
      },
      workBreakdown2: 'node1',
      workBreakdown3: 'node2',
    };

    expect(estimateLineItem).toEqual(expectedEstimateLineItem);
  });

  [null, undefined, []].forEach((nodes) =>
    it('should not set wbs properties on setWbsPropertiesForLineItem when nodes list is null or empty', () => {
      const estimateLineItem: EstimateLineItem = <any>{
        estimateId: '123',
        wbsMetadata: {},
      };

      const expectedEstimateLineItem = estimateLineItem;

      const subject = TestBed.inject(TakeoffWbsBuilderService);
      subject.setWbsPropertiesForLineItem(estimateLineItem, nodes);

      expect(estimateLineItem).toEqual(expectedEstimateLineItem);
    })
  );

  it('should set wbs properties for assemblies items on setWbsPropertiesForLineItem', () => {
    const estimateLineItem: EstimateLineItem = <any>{
      estimateId: '123',
      children: [
        {
          itemDescription: 'description',
          catalogNumber: 'catalog-number',
          sizeString: 'size',
          estimateId: 'estimateId',
          id: 'id1',
        },
        {
          itemDescription: 'description',
          catalogNumber: 'catalog-number',
          sizeString: 'size',
          estimateId: 'estimateId',
          id: 'id2',
        },
      ],
      isAssembly: true,
      wbsMetadata: {},
    };

    const node1: WbsNodeExtended = <any>{
      id: '9999',
      nodeName: 'node1',
      isSelected: true,
      treeName: 'WorkBreakdown2',
      forestId: 'forestId',
      treeId: 'treeId',
    };

    const node2: WbsNodeExtended = <any>{
      id: '2',
      nodeName: 'node2',
      isSelected: true,
      treeName: 'WorkBreakdown3',
      forestId: 'forestId',
      treeId: 'treeId2',
    };

    const nodes: WbsNodeExtended[] = [node1, node2];

    const subject = TestBed.inject(TakeoffWbsBuilderService);
    subject.setWbsPropertiesForLineItem(estimateLineItem, nodes);

    const expectedEstimateLineItem: EstimateLineItem = <any>{
      estimateId: '123',
      children: [
        {
          itemDescription: 'description',
          catalogNumber: 'catalog-number',
          sizeString: 'size',
          estimateId: 'estimateId',
          id: 'id1',
          wbsMetadata: {
            workBreakdown2: {
              nodeId: '9999',
              forestId: 'forestId',
              treeId: 'treeId',
              categoryNameDefaultTranslation: 'breakdownFactoring.workBreakdown2'
            },
            workBreakdown3: {
              nodeId: '2',
              forestId: 'forestId',
              treeId: 'treeId2',
              categoryNameDefaultTranslation: 'breakdownFactoring.workBreakdown3'
            },
          },
          workBreakdown2: 'node1',
          workBreakdown3: 'node2',
        },
        {
          itemDescription: 'description',
          catalogNumber: 'catalog-number',
          sizeString: 'size',
          estimateId: 'estimateId',
          id: 'id2',
          wbsMetadata: {
            workBreakdown2: {
              nodeId: '9999',
              forestId: 'forestId',
              treeId: 'treeId',
              categoryNameDefaultTranslation: 'breakdownFactoring.workBreakdown2'
            },
            workBreakdown3: {
              nodeId: '2',
              forestId: 'forestId',
              treeId: 'treeId2',
              categoryNameDefaultTranslation: 'breakdownFactoring.workBreakdown3'
            },
          },
          workBreakdown2: 'node1',
          workBreakdown3: 'node2',
        },
      ],
      isAssembly: true,
      wbsMetadata: {
        workBreakdown2: {
          nodeId: '9999',
          forestId: 'forestId',
          treeId: 'treeId',
          categoryNameDefaultTranslation: 'breakdownFactoring.workBreakdown2'
        },
        workBreakdown3: {
          nodeId: '2',
          forestId: 'forestId',
          treeId: 'treeId2',
          categoryNameDefaultTranslation: 'breakdownFactoring.workBreakdown3'
        },
      },
      workBreakdown2: 'node1',
      workBreakdown3: 'node2',
    };

    expect(estimateLineItem).toEqual(expectedEstimateLineItem);
  });
});
