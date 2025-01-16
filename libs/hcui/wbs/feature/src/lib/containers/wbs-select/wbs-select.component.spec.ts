import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsSelectComponent } from './wbs-select.component';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { WbsTagSelectComponent } from '../../components/wbs-tag-select/wbs-tag-select.component';
import { By } from '@angular/platform-browser';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { signal, SimpleChange } from '@angular/core';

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
      declarations: [MockComponent(WbsTagSelectComponent)],
      imports: [
        WbsSelectComponent,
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
    hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi);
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

  describe('ngOnChanges', () => {
    it('should get the wbs tree list of the estimate and sort them alphabetically', () => {
      initComponent();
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

      component.ngOnChanges({ selectedTagByTreeName: new SimpleChange(null, new Map(), true) });

      expect(component.wbsTreeList).toEqual(expectedWbsTreeList);
    });

    it('should render wbs trees with translations', () => {
      initComponent();
      const systemName = 'system';
      const phaseName = 'phase';
      const areaName = 'area';
      const wbsTreeList = [
        { name: systemName } as WorkBreakdownTree,
        { name: phaseName } as WorkBreakdownTree,
        { name: areaName } as WorkBreakdownTree,
      ];
      hcuiEstimatesApi.estimateWbsTreeList = signal(wbsTreeList);

      component.ngOnChanges({ selectedTagByTreeName: new SimpleChange(null, new Map(), true) });
      fixture.detectChanges();

      const labels = fixture.debugElement.queryAll(By.css('.theme-input-label'));
      expect(labels.length).toBe(3);
      expect(labels[0].nativeElement.textContent).toBe('workBreakdownStructure.treeNames.area');
      expect(labels[1].nativeElement.textContent).toBe('workBreakdownStructure.treeNames.phase');
      expect(labels[2].nativeElement.textContent).toBe('workBreakdownStructure.treeNames.system');
    });

    it('should not get the wbs tree list of the estimate if the tree was already fetched', () => {
      initComponent();
      const wbsTreeList = [
        { name: 'area' } as WorkBreakdownTree,
        { name: 'phase' } as WorkBreakdownTree,
        { name: 'system' } as WorkBreakdownTree,
      ];
      jest.spyOn(hcuiEstimatesApi, 'estimateWbsTreeList');

      component.wbsTreeList = wbsTreeList;
      fixture.detectChanges();

      component.ngOnChanges({ selectedTagByTreeName: new SimpleChange(null, new Map(), true) });

      expect(hcuiEstimatesApi.estimateWbsTreeList).not.toHaveBeenCalled();
    });

    it('should map the nodes of each wbs tree to the wbs tree id', () => {
      const wbsNodes = [{ treeId: '1' } as WbsNode, { treeId: '2' } as WbsNode];
      wbsFacade.wbsNodes = signal(wbsNodes);
      const wbsTreeList = [{ id: '1' } as WorkBreakdownTree, { id: '2' } as WorkBreakdownTree] as WorkBreakdownTree[];
      hcuiEstimatesApi.estimateWbsTreeList = signal(wbsTreeList);

      const expectedWbsTagsByWbsTreeIdMap = new Map();
      expectedWbsTagsByWbsTreeIdMap.set('1', [{ treeId: '1' } as WbsNode]);
      expectedWbsTagsByWbsTreeIdMap.set('2', [{ treeId: '2' } as WbsNode]);

      initComponent();

      component.ngOnChanges({ selectedTagByTreeName: new SimpleChange(null, new Map(), true) });

      expect(component.wbsTagsByWbsTreeId).toEqual(expectedWbsTagsByWbsTreeIdMap);
    });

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

      component.ngOnChanges({ selectedTagByTreeName: new SimpleChange(null, selectedTagByTreeName, true) });

      expect(component.selectedWbsTagByTreeId).toEqual(
        new Map<string, string>([
          ['1', 'tag1'],
          ['2', 'tag2'],
        ])
      );
    });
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
});
