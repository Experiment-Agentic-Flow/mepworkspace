import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsSelectComponent } from './wbs-select.component';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { WbsTagSelectComponent } from '../../components/wbs-tag-select/wbs-tag-select.component';
import { By } from '@angular/platform-browser';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { signal } from '@angular/core';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';

describe('WbsSelectComponent', () => {
  let component: WbsSelectComponent;
  let fixture: ComponentFixture<WbsSelectComponent>;
  let hcuiEstimatesApi: HcuiEstimatesApi;
  let wbsFacade: WbsFacade;
  let hcuiWbsApi: HcuiWbsApi;

  beforeEach(() => {
    hcuiEstimatesApi = MockService(HcuiEstimatesApi);
    hcuiEstimatesApi.estimateWbsTreeList = signal([]);

    wbsFacade = MockService(WbsFacade);
    wbsFacade.wbsNodes = signal([]);

    hcuiWbsApi = MockService(HcuiWbsApi, {
      sortTagsByNodeName: jest.fn(),
    });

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
        { provide: HcuiWbsApi, useValue: hcuiWbsApi },
      ],
    }).compileComponents();

    hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi);
    hcuiWbsApi = TestBed.inject(HcuiWbsApi);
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

  describe('ngOnInit', () => {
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

      expect(component.wbsTreeList).toEqual(expectedWbsTreeList);
    });

    it('should get the wbs tags for each wbs tree and sort them', () => {
      const hcuiWbsApiSpy = jest.spyOn(hcuiWbsApi, 'sortTagsByNodeName');

      const wbsTreeList = [{ id: '1' } as WorkBreakdownTree, { id: '2' } as WorkBreakdownTree] as WorkBreakdownTree[];
      hcuiEstimatesApi.estimateWbsTreeList = signal(wbsTreeList);
      const wbsNodes = [{ treeId: '2', nodeName: 'test' } as WbsNode, { treeId: '1', nodeName: 'test 14' } as WbsNode];
      wbsFacade.wbsNodes = signal(wbsNodes);

      initComponent();

      expect(hcuiWbsApiSpy).toHaveBeenCalledTimes(2);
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

    it('should map the nodes of each wbs tree to the wbs tree id', () => {
      const wbsNodes = [{ treeId: '1' } as WbsNode, { treeId: '2' } as WbsNode];
      wbsFacade.wbsNodes = signal(wbsNodes);
      const wbsTreeList = [{ id: '1' } as WorkBreakdownTree, { id: '2' } as WorkBreakdownTree] as WorkBreakdownTree[];
      hcuiEstimatesApi.estimateWbsTreeList = signal(wbsTreeList);

      const expectedWbsTagsByWbsTreeIdMap = new Map();
      expectedWbsTagsByWbsTreeIdMap.set('1', [{ treeId: '1' } as WbsNode]);
      expectedWbsTagsByWbsTreeIdMap.set('2', [{ treeId: '2' } as WbsNode]);

      initComponent();

      expect(component.wbsTagsByWbsTreeId).toEqual(expectedWbsTagsByWbsTreeIdMap);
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
});
