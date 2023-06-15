import { Component, Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import {
  IndustryType,
  LinePatternType,
  Style,
  StyleLevel,
} from '@hcworkspace/shared/estimating/annotation-styles/model';
import { CircleStyle } from '@hcworkspace/shared/estimating/annotations/model';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockModule, MockService } from 'ng-mocks';
import { ColorPickerModule } from 'ngx-color-picker';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { NewStyleComponent } from './new-style.component';

@Directive({ selector: '[formGroup]' })
class FormGroupStubDirective {
  @Input() formGroup;
}

@Directive({ selector: '[mepUniqueItemName]' })
class UniqueItemNameStubDirective {
  @Input('mepUniqueItemName') originalName;
  @Input('sourceListToCompare') sourceList$;

  validate() {
    return true;
  }
}

@Component({ selector: 'mep-point-style-viewer', template: '' })
class PointStyleViewerStubComponent {
  @Input() circleStyle;
  @Input() symbolPointId;
  @Input() fill;
  @Input() strokeColor;
  @Input() vertexStroke;
  @Input() strokeWidth;
  @Input() radius;
  @Input() linePattern;
  @Input() height;
  @Input() width;
}

describe('NewStyleComponent', () => {
  let component: NewStyleComponent;
  let fixture: ComponentFixture<NewStyleComponent>;
  const formBuilder: FormBuilder = new FormBuilder();

  const stylesFacadeStub = {
    createCompanyStyle: () => {},
    createJobStyle: () => {},
    createCompanyStyleForNewLayer: () => {},
    createJobStyleForNewLayer: () => {},
    toggleCreateStyleDialog() {},
    editCompanyStyle: () => {},
    editJobStyle: () => {},
    companyStyles$: of(),
    jobStyles$: of(),
    layerIdForNewStyle$: of('layer-id'),
    layerNameForNewStyle$: of('layer-name'),
  };

  const SYMBOL_POINTS_MOCK = [
    {
      id: 'mock-symbol1',
      name: 'mock-symbol1',
      fileType: 'svg',
      tags: [],
      url: 'mockUrl',
    },
    {
      id: 'mock-symbol2',
      name: 'mock-symbol2',
      fileType: 'svg',
      tags: [],
      url: 'mockUrl',
    },
  ];

  const NEW_COMPANY_STYLE_MOCK: Style = {
    id: null,
    jobId: null,
    name: 'test',
    strokeWidth: 2,
    symbolPointId: 'symbol-point-id',
    highlighterWidth: 20,
    highlighterColor: '#002D5B',
    fillColor: '#002D5B',
    linePattern: LinePatternType.Solid,
    pointStyle: CircleStyle.circle,
    pointSize: 3,
    pointText: 'test',
    pointColor: '#002D5B',
    transparency: 0,
    lineColor: '#002D5B',
    industries: [IndustryType.Electrical],
  };

  const NEW_COMPANY_STYLE_FORM_DATA_MOCK = {
    ...NEW_COMPANY_STYLE_MOCK,
    pointStyle: { pointStyle: 'circle', symbolPointId: 'symbol-point-id' },
  };

  const INVALID_COMPANY_STYLE_MOCK: Style = {
    id: '',
    jobId: null,
    name: '',
    symbolPointId: 'symbol-point-id',
    strokeWidth: 2,
    highlighterWidth: 20,
    linePattern: LinePatternType.Solid,
    pointStyle: CircleStyle.circle,
    pointSize: 3,
    pointText: 'test',
    transparency: 0,
    highlighterColor: '',
    lineColor: '',
    pointColor: '',
    fillColor: '',
    industries: [],
  };

  const EXISTING_COMPANY_STYLE_MOCK: Style = {
    id: 'id',
    jobId: null,
    name: 'test',
    strokeWidth: 2,
    symbolPointId: 'symbol-point-id',
    highlighterWidth: 20,
    highlighterColor: '#002D5B',
    fillColor: '#002D5B',
    linePattern: LinePatternType.Solid,
    pointStyle: CircleStyle.circle,
    pointSize: 3,
    pointText: 'test',
    pointColor: '#002D5B',
    transparency: 0,
    lineColor: '#002D5B',
    industries: [IndustryType.Electrical],
  };

  const EXISTING_COMPANY_STYLE_FORM_DATA_MOCK = {
    ...EXISTING_COMPANY_STYLE_MOCK,
    pointStyle: { pointStyle: 'circle', symbolPointId: 'symbol-point-id' },
  };

  const EXISTING_JOB_STYLE_MOCK: Style = {
    id: 'id',
    jobId: 'job-id',
    name: 'test',
    strokeWidth: 2,
    symbolPointId: 'symbol-point-id',
    highlighterWidth: 20,
    highlighterColor: '#002D5B',
    fillColor: '#002D5B',
    linePattern: LinePatternType.Solid,
    pointStyle: CircleStyle.circle,
    pointSize: 3,
    pointText: 'test',
    pointColor: '#002D5B',
    transparency: 0,
    lineColor: '#002D5B',
    industries: [IndustryType.Electrical],
  };

  const EXISTING_JOB_STYLE_FORM_DATA_MOCK = {
    ...EXISTING_JOB_STYLE_MOCK,
    pointStyle: { pointStyle: 'circle', symbolPointId: 'symbol-point-id' },
  };

  const NEW_JOB_STYLE_MOCK: Style = {
    id: null,
    jobId: 'job-id',
    name: 'test',
    strokeWidth: 2,
    highlighterWidth: 20,
    highlighterColor: '#002D5B',
    fillColor: '#002D5B',
    linePattern: LinePatternType.Solid,
    symbolPointId: 'symbol-point-id',
    pointStyle: CircleStyle.circle,
    pointSize: 3,
    pointText: 'test',
    pointColor: '#002D5B',
    transparency: 0,
    lineColor: '#002D5B',
    industries: [IndustryType.Electrical],
  };

  const NEW_JOB_STYLE_FORM_DATA_MOCK = {
    ...NEW_JOB_STYLE_MOCK,
    pointStyle: { pointStyle: 'circle', symbolPointId: 'symbol-point-id' },
  };

  const INVALID_JOB_STYLE_MOCK: Style = {
    id: '',
    jobId: 'job-id',
    name: '',
    strokeWidth: 2,
    highlighterWidth: 20,
    linePattern: LinePatternType.Solid,
    symbolPointId: 'symbol-point-id',
    pointStyle: CircleStyle.circle,
    pointSize: 3,
    pointText: 'test',
    transparency: 0,
    highlighterColor: '',
    lineColor: '',
    pointColor: '',
    fillColor: '',
    industries: [],
  };

  const symbolPointsFacadeStub = {
    selectedSymbolPoints$: of([...SYMBOL_POINTS_MOCK]),
  };

  const stateServiceStub = MockService(StateService, {
    isIndustrySelectionEnabled$: EMPTY,
    estimateId$: EMPTY,
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        MockModule(ColorPickerModule),
        DevextremeTestDoublesModule,
        TranslocoTestingModule,
        FormsModule,
        ReactiveFormsModule.withConfig({ warnOnNgModelWithFormControl: 'never' }),
      ],
      declarations: [
        NewStyleComponent,
        FormGroupStubDirective,
        UniqueItemNameStubDirective,
        PointStyleViewerStubComponent,
      ],
      providers: [
        FormBuilder,
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: TranslocoService },
        { provide: StylesFacade, useFactory: () => stylesFacadeStub },
        { provide: SymbolPointsFacade, useFactory: () => symbolPointsFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();

    stylesFacadeStub.layerIdForNewStyle$ = of(null);
    stylesFacadeStub.layerNameForNewStyle$ = of(null);
  });

  function initComponent() {
    fixture = TestBed.createComponent(NewStyleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  it('should call ngOnInit', () => {
    initComponent();
    component.style = NEW_COMPANY_STYLE_MOCK;
    component.ngOnInit();
    expect(component.style).toEqual(NEW_COMPANY_STYLE_MOCK);
  });

  it('style name should be equal with laye name for new style', () => {
    stylesFacadeStub.layerNameForNewStyle$ = of('layer-name-for-new-style');

    initComponent();
    expect(component.styleForm.value.name).toEqual('layer-name-for-new-style');
  });

  it('should call onTransparencyChange()', () => {
    const event = { target: { value: 30 } };

    initComponent();
    component.onTransparencyChange(event);

    expect(component.transparencyValue).toBe(30);
  });

  describe('onClose', () => {
    it('should call toggleCreateStyleDialog() on style facade when user clicks on cancel', () => {
      const stylesFacade = TestBed.inject(StylesFacade);
      const expectedSpy = spyOn(stylesFacade, 'toggleCreateStyleDialog');

      initComponent();
      component.onClose();

      expect(expectedSpy).toHaveBeenCalled();
    });
  });

  describe('getters', () => {
    [
      { style: NEW_COMPANY_STYLE_MOCK, isDuplicateStyle: true, result: false },
      { style: NEW_COMPANY_STYLE_MOCK, isDuplicateStyle: false, result: false },
      { style: null, isDuplicateStyle: true, result: false },
      { style: null, isDuplicateStyle: false, result: true },
    ].forEach((testData) =>
      it('isCreateStyleMode() should decide whether style creation mode is active', () => {
        initComponent();
        component.style = testData.style;
        component.isDuplicateStyle = testData.isDuplicateStyle;

        fixture.detectChanges();

        expect(component.isCreateStyleMode).toEqual(testData.result);
      })
    );

    [
      { style: NEW_COMPANY_STYLE_MOCK, isDuplicateStyle: true, result: true },
      { style: NEW_COMPANY_STYLE_MOCK, isDuplicateStyle: false, result: false },
      { style: null, isDuplicateStyle: true, result: false },
      { style: null, isDuplicateStyle: false, result: false },
    ].forEach((testData) =>
      it('isDuplicateStyleMode() should decide whether style duplication mode is active', () => {
        initComponent();
        component.style = testData.style;
        component.isDuplicateStyle = testData.isDuplicateStyle;

        fixture.detectChanges();

        expect(component.isDuplicateStyleMode).toEqual(testData.result);
      })
    );

    [
      { style: NEW_COMPANY_STYLE_MOCK, isDuplicateStyle: true, result: false },
      { style: NEW_COMPANY_STYLE_MOCK, isDuplicateStyle: false, result: true },
      { style: null, isDuplicateStyle: true, result: false },
      { style: null, isDuplicateStyle: false, result: false },
    ].forEach((testData) =>
      it('isEditStyleMode() should decide whether style edit mode is active', () => {
        initComponent();
        component.style = testData.style;
        component.isDuplicateStyle = testData.isDuplicateStyle;

        fixture.detectChanges();

        expect(component.isEditStyleMode).toEqual(testData.result);
      })
    );

    [
      { level: StyleLevel.Company, result: false },
      { level: StyleLevel.Job, result: true },
    ].forEach((testData) =>
      it('jobId() should decide whether a job style is active', () => {
        initComponent();
        component.styleLevel = testData.level;

        fixture.detectChanges();

        expect(component.isJobStyleLevel).toEqual(testData.result);
      })
    );

    [
      { level: StyleLevel.Company, result: null },
      { level: StyleLevel.Job, result: 'estimate-id' },
    ].forEach((testData) =>
      it('jobId() should decide which job id to use for the active style', () => {
        const stateService = TestBed.inject(StateService);
        stateService.estimateId$ = of('estimate-id');
        initComponent();
        component.styleLevel = testData.level;

        fixture.detectChanges();

        expect(component.jobId).toEqual(testData.result);
      })
    );

    [
      { level: StyleLevel.Company, isIndustrySelectionEnabled: true, isDuplicateStyle: false, result: true },
      { level: StyleLevel.Company, isIndustrySelectionEnabled: true, isDuplicateStyle: true, result: false },
      { level: StyleLevel.Company, isIndustrySelectionEnabled: false, isDuplicateStyle: true, result: false },
      { level: StyleLevel.Company, isIndustrySelectionEnabled: false, isDuplicateStyle: false, result: false },
      { level: StyleLevel.Job, isIndustrySelectionEnabled: false, isDuplicateStyle: false, result: false },
      { level: StyleLevel.Job, isIndustrySelectionEnabled: true, isDuplicateStyle: false, result: false },
      { level: StyleLevel.Job, isIndustrySelectionEnabled: true, isDuplicateStyle: true, result: false },
      { level: StyleLevel.Job, isIndustrySelectionEnabled: false, isDuplicateStyle: true, result: false },
    ].forEach((testData) =>
      it('shouldShowWarning() should decide if the warning is shown when editing a style', () => {
        const stateService = TestBed.inject(StateService);
        stateService.isIndustrySelectionEnabled$ = of(testData.isIndustrySelectionEnabled);

        initComponent();

        component.style = NEW_JOB_STYLE_MOCK;
        component.styleLevel = testData.level;
        component.isDuplicateStyle = testData.isDuplicateStyle;

        expect(component.shouldShowWarning).toEqual(testData.result);
      })
    );
  });

  describe('onCreateStyle', () => {
    [INVALID_COMPANY_STYLE_MOCK, INVALID_JOB_STYLE_MOCK].forEach((invalidStyle) =>
      it('should not create style when form is invalid', () => {
        initComponent();
        component.styleForm.patchValue(invalidStyle);
        component.onCreateStyle();

        expect(component.submitted).toBeTruthy();
        expect(component.styleForm.invalid).toEqual(true);
      })
    );

    it('should create a company style when form is valid', () => {
      initComponent();
      component.styleForm.patchValue(NEW_COMPANY_STYLE_FORM_DATA_MOCK);
      component.style = null;
      component.styleLevel = StyleLevel.Company;
      spyOnProperty(component.styleForm, 'invalid').and.returnValue(false);
      const stylesFacade = TestBed.inject(StylesFacade);
      spyOn(stylesFacade, 'createCompanyStyle');
      component.onCreateStyle();

      expect(component.styleForm.invalid).toEqual(false);
      expect(stylesFacade.createCompanyStyle).toHaveBeenCalledWith(NEW_COMPANY_STYLE_MOCK);
    });

    it('should create a job style when form is valid', () => {
      const stateService = TestBed.inject(StateService);
      stateService.estimateId$ = of('job-id');

      initComponent();
      component.styleForm.patchValue(NEW_JOB_STYLE_FORM_DATA_MOCK);
      component.style = null;
      component.styleLevel = StyleLevel.Job;
      spyOnProperty(component.styleForm, 'invalid').and.returnValue(false);
      const stylesFacade = TestBed.inject(StylesFacade);
      spyOn(stylesFacade, 'createJobStyle');
      component.onCreateStyle();

      expect(component.styleForm.invalid).toEqual(false);
      expect(stylesFacade.createJobStyle).toHaveBeenCalledWith(NEW_JOB_STYLE_MOCK);
    });

    it('should create company style for new layer when layer id is provided', () => {
      stylesFacadeStub.layerIdForNewStyle$ = of('layer-id');
      stylesFacadeStub.layerNameForNewStyle$ = of('layer-name');

      initComponent();

      component.styleForm.patchValue(NEW_COMPANY_STYLE_FORM_DATA_MOCK);
      component.style = null;
      spyOnProperty(component.styleForm, 'invalid').and.returnValue(false);
      const stylesFacade = TestBed.inject(StylesFacade);
      spyOn(stylesFacade, 'createCompanyStyleForNewLayer');

      component.onCreateStyle();
      expect(component.styleForm.invalid).toEqual(false);
      expect(stylesFacade.createCompanyStyleForNewLayer).toHaveBeenCalledWith(
        NEW_COMPANY_STYLE_MOCK,
        'layer-id',
        'layer-name'
      );
    });

    it('should create job style for new layer when layer id is provided', () => {
      stylesFacadeStub.layerIdForNewStyle$ = of('layer-id');
      stylesFacadeStub.layerNameForNewStyle$ = of('layer-name');
      stateServiceStub.estimateId$ = of('job-id');

      initComponent();

      component.styleForm.patchValue(NEW_JOB_STYLE_FORM_DATA_MOCK);
      component.style = null;
      component.styleLevel = StyleLevel.Job;

      spyOnProperty(component.styleForm, 'invalid').and.returnValue(false);
      const stylesFacade = TestBed.inject(StylesFacade);
      spyOn(stylesFacade, 'createJobStyleForNewLayer');

      component.onCreateStyle();
      expect(component.styleForm.invalid).toEqual(false);
      expect(stylesFacade.createJobStyleForNewLayer).toHaveBeenCalledWith(NEW_JOB_STYLE_MOCK, 'layer-id', 'layer-name');
    });

    it('should create a duplicate company style if the corresponding input is set', () => {
      initComponent();
      component.isDuplicateStyle = true;
      component.style = EXISTING_COMPANY_STYLE_MOCK;
      component.styleForm.patchValue(EXISTING_COMPANY_STYLE_FORM_DATA_MOCK);

      spyOnProperty(component.styleForm, 'invalid').and.returnValue(false);
      const stylesFacade = TestBed.inject(StylesFacade);
      spyOn(stylesFacade, 'createCompanyStyle');
      component.onCreateStyle();

      expect(component.styleForm.invalid).toEqual(false);
      expect(stylesFacade.createCompanyStyle).toHaveBeenCalledWith(EXISTING_COMPANY_STYLE_MOCK);
    });

    it('should create a duplicate job style if the corresponding input is set', () => {
      initComponent();
      component.isDuplicateStyle = true;
      component.style = EXISTING_JOB_STYLE_MOCK;
      component.styleLevel = StyleLevel.Job;
      component.styleForm.patchValue(EXISTING_JOB_STYLE_FORM_DATA_MOCK);

      spyOnProperty(component.styleForm, 'invalid').and.returnValue(false);
      const stylesFacade = TestBed.inject(StylesFacade);
      spyOn(stylesFacade, 'createJobStyle');
      component.onCreateStyle();

      expect(component.styleForm.invalid).toEqual(false);
      expect(stylesFacade.createJobStyle).toHaveBeenCalledWith(EXISTING_JOB_STYLE_MOCK);
    });

    it('should not create style if when no context for create/duplicate is found', () => {
      initComponent();
      component.styleForm.patchValue(EXISTING_COMPANY_STYLE_FORM_DATA_MOCK);
      component.style = EXISTING_COMPANY_STYLE_MOCK;
      const stylesFacade = TestBed.inject(StylesFacade);
      const expectedSpy = spyOn(stylesFacade, 'createCompanyStyle');

      component.onCreateStyle();

      expect(expectedSpy).not.toHaveBeenCalled();
    });
  });

  describe('onEditStyle', () => {
    it('should not edit the style when form is invalid', () => {
      initComponent();
      component.style = INVALID_COMPANY_STYLE_MOCK;
      component.styleForm.patchValue(INVALID_COMPANY_STYLE_MOCK);
      component.onEditStyle();

      expect(component.submitted).toBeTruthy();
      expect(component.styleForm.invalid).toEqual(true);
    });

    it('should edit the company style when form is valid', () => {
      initComponent();
      component.styleForm.patchValue(EXISTING_COMPANY_STYLE_FORM_DATA_MOCK);
      component.style = EXISTING_COMPANY_STYLE_MOCK;
      const stylesFacade = TestBed.inject(StylesFacade);
      const expectedSpy = spyOn(stylesFacade, 'editCompanyStyle');

      component.onEditStyle();

      expect(expectedSpy).toHaveBeenCalledWith(EXISTING_COMPANY_STYLE_MOCK);
    });

    it('should edit the job style when form is valid', () => {
      initComponent();
      component.styleForm.patchValue(EXISTING_JOB_STYLE_FORM_DATA_MOCK);
      component.style = EXISTING_JOB_STYLE_MOCK;
      component.styleLevel = StyleLevel.Job;
      const stylesFacade = TestBed.inject(StylesFacade);
      const expectedSpy = spyOn(stylesFacade, 'editJobStyle');

      component.onEditStyle();

      expect(expectedSpy).toHaveBeenCalledWith(EXISTING_JOB_STYLE_MOCK);
    });

    it('should appear a warning when a company style is edited with the warning flag on', () => {
      initComponent();

      spyOnProperty(component, 'shouldShowWarning').and.returnValue(true);

      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('.warning-text-container'))).toBeTruthy();
    });

    it('should not appear a warning when a company style is edited with the warning flag off', () => {
      initComponent();

      spyOnProperty(component, 'shouldShowWarning').and.returnValue(false);

      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('.warning-text-container'))).toBeFalsy();
    });
  });

  describe('Industry selection', () => {
    it('style form should have the industry selection control present when this feature is enabled', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isIndustrySelectionEnabled$ = of(true);

      initComponent();

      expect(fixture.debugElement.query(By.css('#industry-selector'))).toBeTruthy();
    });

    it('style form should not have the industry selection control present when this feature is not enabled', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isIndustrySelectionEnabled$ = of(false);

      initComponent();

      expect(fixture.debugElement.query(By.css('#industry-selector'))).toBeFalsy();
    });

    it('industry selection control should have valid data source items', () => {
      initComponent();

      const industries = [];
      component.industriesDataSource
        .store()
        .load()
        .then((data) => industries.push(...data));

      expect(component.industriesDataSource.store().key()).toEqual('key');
      expect(industries).toEqual([
        { key: 'Mechanical', value: 'en.stylesFeature.style.mechanical' },
        { key: 'Electrical', value: 'en.stylesFeature.style.electrical' },
        { key: 'HVAC', value: 'en.stylesFeature.style.hvac' },
        { key: 'ICT', value: 'en.stylesFeature.style.ict' },
      ]);
    });

    [null, []].forEach((emptyIndustry) =>
      it('industries validator should return required warning when industries are empty and industry selection feature is enabled', () => {
        const stateService = TestBed.inject(StateService);
        stateService.isIndustrySelectionEnabled$ = of(true);
        const control = <any>{ value: emptyIndustry };
        initComponent();

        const warning = component.industriesValidator(control);

        expect(warning).toEqual({ required: true });
      })
    );

    it('industries validator should return no warning when industries are not empty and industry selection feature is enabled', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isIndustrySelectionEnabled$ = of(true);
      const control = <any>{ value: ['Electrical', 'Mechanical'] };
      initComponent();

      const warning = component.industriesValidator(control);

      expect(warning).toEqual(null);
    });

    [null, [], ['Electrical']].forEach((industries) =>
      it('industries validator should return no warning when industry selection feature is not enabled', () => {
        const stateService = TestBed.inject(StateService);
        stateService.isIndustrySelectionEnabled$ = of(false);
        const control = <any>{ value: industries };
        initComponent();

        const warning = component.industriesValidator(control);

        expect(warning).toEqual(null);
      })
    );
  });
});
