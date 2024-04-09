import { TestBed } from '@angular/core/testing';
import { WbsTagsGridColumnDefinition } from './wbs-tags-grid-column-definition';
import { TranslocoService } from '@ngneat/transloco';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';

describe('WbsTagsGridColumnDefinition', () => {
  const wbsFacadeStub: WbsFacade = <any>{
    tagsForCategory$: EMPTY,
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        WbsTagsGridColumnDefinition,
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
        {
          provide: TranslocoService,
          useValue: {
            translate: () => {
              return '';
            },
            selectTranslate: () => {
              return new BehaviorSubject('');
            },
          },
        },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: 'wbs',
          },
          multi: true,
        },
      ],
    });
  });

  describe('configure wbs tags grid columns', () => {
    const cases = [
      {
        propertyName: 'name',
        expected: {
          dataField: 'name',
          caption: 'caption',
          cssClass: 'read-only-cell',
          allowSorting: false,
          allowSearch: false,
          allowFiltering: false,
          allowEditing: true,
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => {
          return <any>'caption';
        };
        const columnDefinitions = TestBed.inject(WbsTagsGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(columnDefinitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('validateUserInputTagAlreadyExists', () => {
    it('should return a resolved promise with true when the tag does not exist', async () => {
      wbsFacadeStub.tagsForCategory$ = of<WbsNode[]>([
        { id: '1', treeId: '1', forestId: '1', nodeName: 'tag1' },
        { id: '2', treeId: '2', forestId: '2', nodeName: 'tag2' },
        { id: '3', treeId: '3', forestId: '3', nodeName: 'tag3' },
      ]);
      let component = TestBed.inject(WbsTagsGridColumnDefinition);

      const result = await component.validateUserInputTagAlreadyExists({ value: 'newTag' });
      expect(result).toBe(true);
    });

    it('should return a resolved promise with false when the tag already exists', async () => {
      wbsFacadeStub.tagsForCategory$ = of<WbsNode[]>([
        { id: '1', treeId: '1', forestId: '1', nodeName: 'tag1' },
        { id: '2', treeId: '2', forestId: '2', nodeName: 'tag2' },
        { id: '3', treeId: '3', forestId: '3', nodeName: 'tag3' },
      ]);
      let component = TestBed.inject(WbsTagsGridColumnDefinition);

      const result = await component.validateUserInputTagAlreadyExists({ value: 'tag1' });
      expect(result).toBe(false);
    });

    it('should return a resolved promise with false when the tag already exists and have leading spaces', async () => {
      wbsFacadeStub.tagsForCategory$ = of<WbsNode[]>([
        { id: '1', treeId: '1', forestId: '1', nodeName: 'tag1' },
        { id: '2', treeId: '2', forestId: '2', nodeName: 'tag2' },
        { id: '3', treeId: '3', forestId: '3', nodeName: 'tag3' },
      ]);
      let component = TestBed.inject(WbsTagsGridColumnDefinition);

      const result = await component.validateUserInputTagAlreadyExists({ value: '  tag2' });
      expect(result).toBe(false);
    });

    it('should return a resolved promise with false when the tag already exists and have trailing spaces', async () => {
      wbsFacadeStub.tagsForCategory$ = of<WbsNode[]>([
        { id: '1', treeId: '1', forestId: '1', nodeName: 'tag1' },
        { id: '2', treeId: '2', forestId: '2', nodeName: 'tag2' },
        { id: '3', treeId: '3', forestId: '3', nodeName: 'tag3' },
      ]);
      let component = TestBed.inject(WbsTagsGridColumnDefinition);

      const result = await component.validateUserInputTagAlreadyExists({ value: 'tag3  ' });
      expect(result).toBe(false);
    });
  });
});
