import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsSelectComponent } from './wbs-select.component';
import { MockComponent, MockService } from 'ng-mocks';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { WbsTagSelectComponent } from '../../components/wbs-tag-select/wbs-tag-select.component';
import { By } from '@angular/platform-browser';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';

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
        MockComponent(WbsTagSelectComponent),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [{ provide: HcuiEstimatesApi, useValue: hcuiEstimatesApi },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  function initComponent(inputs: { isTitleVisible?: boolean; form?: FormGroup } = {}) {
    fixture = TestBed.createComponent(WbsSelectComponent);
    component = fixture.componentInstance;

    Object.keys(inputs).forEach((key) => {
      fixture.componentRef.setInput(key, inputs[key]);
    });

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

  describe('isTitleVisible', () => {
    it('should show title if isTitleVisible is true', () => {
      initComponent({ isTitleVisible: true });

      const title = fixture.debugElement.query(By.css('.wbs-title-section'));
      expect(title).toBeTruthy();
    });

    it('should not show title if isTitleVisible is false', () => {
      initComponent();

      const title = fixture.debugElement.query(By.css('.wbs-title-section'));
      expect(title).toBeFalsy();
    });
  });

  describe('onWbsTagSelectionChanged', () => {
    it('should mark the form as dirty and update its validity when onWbsTagSelectionChanged is called', () => {
      initComponent({
        form: new FormGroup({
          workBreakDown: new FormControl(''),
        }),
      });

      const formInstance = component.form();
      const markAsDirtySpy = jest.spyOn(formInstance, 'markAsDirty');
      const updateValueAndValiditySpy = jest.spyOn(formInstance, 'updateValueAndValidity');

      component.onWbsTagSelectionChanged();

      expect(markAsDirtySpy).toHaveBeenCalled();
      expect(updateValueAndValiditySpy).toHaveBeenCalled();
    });
  });
});
