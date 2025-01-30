import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsSelectComponent } from './wbs-select.component';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { MockService } from 'ng-mocks';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { WbsTagSelectComponent } from '../../components/wbs-tag-select/wbs-tag-select.component';
import { By } from '@angular/platform-browser';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { signal } from '@angular/core';

describe('WbsSelectComponent', () => {
  let component: WbsSelectComponent;
  let fixture: ComponentFixture<WbsSelectComponent>;
  let hcuiEstimatesApi: HcuiEstimatesApi;
  let wbsFacade: WbsFacade;

  beforeEach(() => {
    hcuiEstimatesApi = MockService(HcuiEstimatesApi);
    hcuiEstimatesApi.estimateWbsTreeList = signal([]);

    wbsFacade = MockService(WbsFacade);
    wbsFacade.wbsNodes = signal([]);

    TestBed.configureTestingModule({
      imports: [
        WbsSelectComponent,
        //workaround till Angular bug is fixed: "Incompatibility of MockComponent with new viewChild signal":
        // https://github.com/help-me-mom/ng-mocks/issues/8634
        WbsTagSelectComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApi },
        { provide: WbsFacade, useValue: wbsFacade },
      ],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(WbsSelectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  it('should translate notFoundText of the ng-select if no wbs nodes found', () => {
    const wbsNodes = [];
    const notFoundText = 'not found';
    const translocoService = TestBed.inject(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockReturnValue(notFoundText);
    wbsFacade.wbsNodes = signal(wbsNodes);
    const wbsTreeList = [{ id: '1' } as WorkBreakdownTree, { id: '2' } as WorkBreakdownTree] as WorkBreakdownTree[];
    hcuiEstimatesApi.estimateWbsTreeList = signal(wbsTreeList);

    initComponent();

    expect(component.noWbsTagsFoundText).toEqual(notFoundText);
  });

  describe('wbsTreeList', () => {
    it('should get the wbs tree list of the estimate and sort them alphabetically', () => {
      const wbsTreeList = [
        { name: 'system' } as WorkBreakdownTree,
        { name: 'phase' } as WorkBreakdownTree,
        { name: 'area' } as WorkBreakdownTree,
      ] as WorkBreakdownTree[];
      const expectedWbsTreeList = [
        { name: 'area' } as WorkBreakdownTree,
        { name: 'phase' } as WorkBreakdownTree,
        { name: 'system' } as WorkBreakdownTree,
      ];
      const translocoService = TestBed.inject(TranslocoService);
      jest
        .spyOn(translocoService, 'translate')
        .mockImplementationOnce(() => 'area')
        .mockImplementationOnce(() => 'phase')
        .mockImplementationOnce(() => 'system');
      hcuiEstimatesApi.estimateWbsTreeList = signal(wbsTreeList);

      initComponent();

      expect(component.wbsTreeList()).toEqual(expectedWbsTreeList);
    });

    it('should render wbs trees with translations', () => {
      const systemName = 'system';
      const phaseName = 'phase';
      const areaName = 'area';
      const wbsTreeList = [
        { name: systemName } as WorkBreakdownTree,
        { name: phaseName } as WorkBreakdownTree,
        { name: areaName } as WorkBreakdownTree,
      ];
      hcuiEstimatesApi.estimateWbsTreeList = signal(wbsTreeList);

      initComponent();

      const labels = fixture.debugElement.queryAll(By.css('.theme-input-label'));
      expect(labels.length).toBe(3);
      expect(labels[0].nativeElement.textContent).toBe('workBreakdownStructure.treeNames.area');
      expect(labels[1].nativeElement.textContent).toBe('workBreakdownStructure.treeNames.phase');
      expect(labels[2].nativeElement.textContent).toBe('workBreakdownStructure.treeNames.system');
    });
  });

  describe('wbsTagsByWbsTreeId', () => {
    it('should map the nodes of each wbs tree to the wbs tree id', () => {
      const wbsNodes = [{ treeId: '1', nodeName: "" } as WbsNode, { treeId: '2', nodeName: "" } as WbsNode];
      wbsFacade.wbsNodes = signal(wbsNodes);
      const wbsTreeList = [{ id: '1' } as WorkBreakdownTree, { id: '2' } as WorkBreakdownTree] as WorkBreakdownTree[];
      hcuiEstimatesApi.estimateWbsTreeList = signal(wbsTreeList);
      const expectedWbsTagsByWbsTreeIdMap = new Map();
      expectedWbsTagsByWbsTreeIdMap.set('1', [{ treeId: '1', nodeName: "" } as WbsNode]);
      expectedWbsTagsByWbsTreeIdMap.set('2', [{ treeId: '2', nodeName: "" } as WbsNode]);

      initComponent();
      expect(component.wbsTagsByWbsTreeId()).toEqual(expectedWbsTagsByWbsTreeIdMap);
    });
  });

  describe('selectedWbsTagByTreeId', () => {
    it('should map the selected wbs tags to the wbs tree id', () => {
      const wbsTreeList = [
        { id: '1', name: 'Wbs1' } as WorkBreakdownTree,
        { id: '2', name: 'Wbs2' } as WorkBreakdownTree,
      ] as WorkBreakdownTree[];
      hcuiEstimatesApi.estimateWbsTreeList = signal(wbsTreeList);
      initComponent();
      const selectedTagByTreeName = new Map<string, string>([
        ['wbs1', 'tag1'],
        ['wbs2', 'tag2'],
      ]);
      fixture.componentRef.setInput('selectedTagByTreeName', selectedTagByTreeName);
      fixture.detectChanges();

      expect(component.selectedWbsTagByTreeId()).toEqual(
        new Map<string, string>([
          ['1', 'tag1'],
          ['2', 'tag2'],
        ])
      );
    });
  });
});
