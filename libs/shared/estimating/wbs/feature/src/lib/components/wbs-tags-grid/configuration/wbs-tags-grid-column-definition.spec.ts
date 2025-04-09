import { TestBed } from '@angular/core/testing';
import { WbsTagsGridColumnDefinition } from './wbs-tags-grid-column-definition';
import { TranslocoService } from '@ngneat/transloco';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

describe('WbsTagsGridColumnDefinition', () => {
  const wbsFacadeStub: WbsFacade = <any>{
    wbsNodes$: EMPTY,
    selectedCategory$: EMPTY,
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
    it('should return true when the tag does not exist', () => {
      wbsFacadeStub.wbsNodes$ = of<WbsNode[]>([
        { id: '1', treeId: '1', forestId: '1', nodeName: 'tag1' },
        { id: '2', treeId: '2', forestId: '2', nodeName: 'tag2' },
        { id: '3', treeId: '3', forestId: '3', nodeName: 'tag3' },
      ]);
      wbsFacadeStub.selectedCategory$ = of({
        id: '3',
        name: 'name',
        treeName: 'treeName',
        forestId: 'forestId',
        industry: DiscriminatorIndustry.Electrical,
      });

      let subject = TestBed.inject(WbsTagsGridColumnDefinition);

      const result = subject.validateUserInputTagAlreadyExists({ value: 'newTag' });
      expect(result).toBe(true);
    });

    it('should return false when the tag already exists', () => {
      wbsFacadeStub.wbsNodes$ = of<WbsNode[]>([
        { id: '1', treeId: '1', forestId: '1', nodeName: 'tag1' },
        { id: '2', treeId: '2', forestId: '2', nodeName: 'tag2' },
        { id: '3', treeId: '3', forestId: '3', nodeName: 'tag3' },
      ]);
      wbsFacadeStub.selectedCategory$ = of({
        id: '1',
        name: 'name',
        treeName: 'treeName',
        forestId: 'forestId',
        industry: DiscriminatorIndustry.Electrical,
      });
      let subject = TestBed.inject(WbsTagsGridColumnDefinition);

      const result = subject.validateUserInputTagAlreadyExists({ value: 'tag1' });
      expect(result).toBe(false);
    });

    it('should return false when the tag already exists', () => {
      wbsFacadeStub.wbsNodes$ = of<WbsNode[]>([
        { id: '1', treeId: '1', forestId: '1', nodeName: 'tag1' },
        { id: '2', treeId: '2', forestId: '2', nodeName: 'tag2' },
        { id: '3', treeId: '3', forestId: '3', nodeName: 'tag3' },
      ]);
      wbsFacadeStub.selectedCategory$ = of({
        id: '1',
        name: 'name',
        treeName: 'treeName',
        forestId: 'forestId',
        industry: DiscriminatorIndustry.Electrical,
      });
      let subject = TestBed.inject(WbsTagsGridColumnDefinition);

      const result = subject.validateUserInputTagAlreadyExists({ value: 'tag1' });
      expect(result).toBe(false);
    });

    it('should return false when the tag already exists regardless of case sensitivity', () => {
      wbsFacadeStub.wbsNodes$ = of<WbsNode[]>([
      { id: '1', treeId: '1', forestId: '1', nodeName: 'tag1' },
      { id: '2', treeId: '2', forestId: '2', nodeName: 'tag2' },
      { id: '3', treeId: '3', forestId: '3', nodeName: 'tag3' },
      ]);
      wbsFacadeStub.selectedCategory$ = of({
      id: '1',
      name: 'name',
      treeName: 'treeName',
      forestId: 'forestId',
      industry: DiscriminatorIndustry.Electrical,
      });
      let subject = TestBed.inject(WbsTagsGridColumnDefinition);

      const result = subject.validateUserInputTagAlreadyExists({ value: 'TaG1' });
      expect(result).toBe(false);
    });

    it('should return false when the tag already exists and have leading spaces', () => {
      wbsFacadeStub.wbsNodes$ = of<WbsNode[]>([
        { id: '1', treeId: '1', forestId: '1', nodeName: 'tag1' },
        { id: '2', treeId: '2', forestId: '2', nodeName: 'tag2' },
        { id: '3', treeId: '3', forestId: '3', nodeName: 'tag3' },
      ]);
      wbsFacadeStub.selectedCategory$ = of({
        id: '2',
        name: 'name',
        treeName: 'treeName',
        forestId: 'forestId',
        industry: DiscriminatorIndustry.Electrical,
      });
      let subject = TestBed.inject(WbsTagsGridColumnDefinition);

      const result = subject.validateUserInputTagAlreadyExists({ value: '  tag2' });
      expect(result).toBe(false);
    });

    it('should return false when the tag already exists and have trailing spaces', () => {
      wbsFacadeStub.wbsNodes$ = of<WbsNode[]>([
        { id: '1', treeId: '1', forestId: '1', nodeName: 'tag1' },
        { id: '2', treeId: '2', forestId: '2', nodeName: 'tag2' },
        { id: '3', treeId: '3', forestId: '3', nodeName: 'tag3' },
      ]);
      wbsFacadeStub.selectedCategory$ = of({
        id: '3',
        name: 'name',
        treeName: 'treeName',
        forestId: 'forestId',
        industry: DiscriminatorIndustry.Electrical,
      });

      let subject = TestBed.inject(WbsTagsGridColumnDefinition);

      const result = subject.validateUserInputTagAlreadyExists({ value: 'tag3  ' });
      expect(result).toBe(false);
    });
  });

  [
    {
      tagName: 'tag1',
      existingTags: <any>[
        { treeId: '1', nodeName: 'tag1' },
        { treeId: '1', nodeName: 'tag2' },
      ],
      expected: false,
    },
    {
      tagName: 'tag3',
      existingTags: <any>[
        { treeId: '1', nodeName: 'tag1' },
        { treeId: '1', nodeName: 'tag2' },
      ],
      expected: true,
    },
  ].forEach((testData) => {
    it('should validate the tag name based on the existing tags on name column', () => {
      const wbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.wbsNodes$ = of(testData.existingTags);
      wbsFacadeStub.selectedCategory$ = of({
        id: '1',
        name: 'name',
        treeName: 'treeName',
        forestId: 'forestId',
        industry: DiscriminatorIndustry.Electrical,
      });
      const columnDefinitions = TestBed.inject(WbsTagsGridColumnDefinition);

      const customRule = columnDefinitions['name'].validationRules.filter((rule) => rule.type === 'custom')[0] as any;

      const result = customRule.validationCallback({ value: testData.tagName });

      expect(result).toEqual(testData.expected);
    });
  });
});
