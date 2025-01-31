import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsSelectComponent } from './wbs-select.component';
import { MockService } from 'ng-mocks';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { WbsTagSelectComponent } from '../../components/wbs-tag-select/wbs-tag-select.component';
import { By } from '@angular/platform-browser';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { signal } from '@angular/core';

describe('WbsSelectComponent', () => {
  let component: WbsSelectComponent;
  let fixture: ComponentFixture<WbsSelectComponent>;
  let hcuiEstimatesApi: HcuiEstimatesApi;

  beforeEach(() => {
    hcuiEstimatesApi = MockService(HcuiEstimatesApi);
    hcuiEstimatesApi.estimateWbsTreeList = signal([]);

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
      providers: [{ provide: HcuiEstimatesApi, useValue: hcuiEstimatesApi }],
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
    const notFoundText = 'not found';
    const translocoService = TestBed.inject(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockReturnValue(notFoundText);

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
});
