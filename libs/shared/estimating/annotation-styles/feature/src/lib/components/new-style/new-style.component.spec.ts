import {
  Component,
  DebugElement,
  Directive,
  Input,
  provideZoneChangeDetection,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { LinePatternType, Style, StyleLevel } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { CircleStyle } from '@hcworkspace/shared/estimating/annotations/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockDirective, MockService } from 'ng-mocks';
import { ColorPickerDirective } from 'ngx-color-picker';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { NewStyleComponent } from './new-style.component';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { IndustriesApi } from '@hcworkspace/shared/estimating/industries/api';

@Directive({
  selector: '[formGroup]',
  standalone: false,
})
class FormGroupStubDirective {
  @Input() formGroup;
}

@Directive({
  selector: '[mepUniqueItemName]',
  standalone: false,
})
class UniqueItemNameStubDirective {
  @Input('mepUniqueItemName') originalName;
  @Input('sourceListToCompare') sourceList$;

  validate() {
    return true;
  }
}

@Component({
  selector: 'mep-point-style-viewer',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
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

  let stylesFacade: StylesFacade;
  let industriesApi: IndustriesApi;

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
    annotationDescription: 'test-description',
    transparency: 0,
    lineColor: '#002D5B',
    industries: [Industry.Electrical],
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
    annotationDescription: 'test-description',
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
    annotationDescription: 'test-description',
    transparency: 0,
    lineColor: '#002D5B',
    industries: [Industry.Electrical],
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
    annotationDescription: 'test-description',
    transparency: 0,
    lineColor: '#002D5B',
    industries: [Industry.Electrical],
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
    annotationDescription: 'test-description',
    pointColor: '#002D5B',
    transparency: 0,
    lineColor: '#002D5B',
    industries: [Industry.Electrical],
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
    annotationDescription: 'test-description',
    transparency: 0,
    highlighterColor: '',
    lineColor: '',
    pointColor: '',
    fillColor: '',
    industries: [],
  };

  const symbolPointsFacadeStub = {
    allSelectedSymbolPoints$: of([...SYMBOL_POINTS_MOCK]),
  };

  const stateService = MockService(StateService, {
    selectedEstimate$: EMPTY,
  });

  industriesApi = {
    getIndustries: () => [
      { type: Industry.Mechanical, name: 'sharedIndustries.industry.mechanical' },
      { type: Industry.Electrical, name: 'sharedIndustries.industry.electrical' },
    ],
  };

  beforeEach(async () => {
    stylesFacade = MockService(StylesFacade, {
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
    });
    spyOnAllFunctions(stylesFacade);

    await TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        FormsModule,
        ReactiveFormsModule.withConfig({ warnOnNgModelWithFormControl: 'never' }),
      ],
      declarations: [
        NewStyleComponent,
        FormGroupStubDirective,
        UniqueItemNameStubDirective,
        PointStyleViewerStubComponent,
        MockDirective(ColorPickerDirective),
      ],
      providers: [
        FormBuilder,
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: TranslocoService },
        { provide: StylesFacade, useValue: stylesFacade },
        { provide: SymbolPointsFacade, useFactory: () => symbolPointsFacadeStub },
        { provide: StateService, useValue: stateService },
        { provide: IndustriesApi, useValue: industriesApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  afterEach(() => jest.restoreAllMocks());

  function createComponent() {
    fixture = TestBed.createComponent(NewStyleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('color-picker should not display AlphaChannel input', async () => {
    createComponent();

    fixture.whenStable().then(() => {
      const debugElement: DebugElement = fixture.debugElement.query(By.css('.colorPicker.color-picker-box'));
      const attributes = debugElement.attributes;

      const alphaChannelAttributeName = Object.keys(attributes).find((attr) => attr.includes('cp-alpha-channel'));
      expect(alphaChannelAttributeName).toBeTruthy();

      const alphaChannelAttributeValue = attributes[alphaChannelAttributeName];
      expect(alphaChannelAttributeValue).toEqual('disabled');
    });
  });

  it('should call ngOnInit', () => {
    createComponent();
    component.style = NEW_COMPANY_STYLE_MOCK;
    component.ngOnInit();
    expect(component.style).toEqual(NEW_COMPANY_STYLE_MOCK);
  });

  it('style name should be equal with layer name for new style', () => {
    stylesFacade.layerNameForNewStyle$ = of('layer-name-for-new-style');

    createComponent();
    expect(component.styleForm.value.name).toEqual('layer-name-for-new-style');
  });

  it('should call onTransparencyChange()', () => {
    const event = { target: { value: 30 } };

    createComponent();
    component.onTransparencyChange(event);

    expect(component.transparencyValue).toBe(30);
  });

  describe('onClose', () => {
    it('should call toggleCreateStyleDialog() on style facade when user clicks on cancel', () => {
      const expectedSpy = jest.spyOn(stylesFacade, 'toggleCreateStyleDialog').mockImplementation();

      createComponent().onClose();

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
        createComponent();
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
        createComponent();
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
        createComponent();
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
        createComponent();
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
        stateService.selectedEstimate$ = of({ id: 'estimate-id' } as Estimate);
        createComponent();
        component.styleLevel = testData.level;

        fixture.detectChanges();

        expect(component.jobId).toEqual(testData.result);
      })
    );

    [
      { level: StyleLevel.Company, isDuplicateStyle: false, result: true },
      { level: StyleLevel.Company, isDuplicateStyle: true, result: false },
      { level: StyleLevel.Job, isDuplicateStyle: false, result: false },
      { level: StyleLevel.Job, isDuplicateStyle: true, result: false },
    ].forEach((testData) =>
      it('shouldShowWarning() should decide if the warning is shown when editing a style', () => {
        createComponent();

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
        createComponent();
        component.styleForm.patchValue(invalidStyle);
        component.onCreateStyle();

        expect(component.submitted).toBeTruthy();
        expect(component.styleForm.invalid).toEqual(true);
      })
    );

    it('should create a company style when form is valid', () => {
      stylesFacade.layerIdForNewStyle$ = of(null);
      jest.spyOn(stylesFacade, 'createCompanyStyle');

      createComponent();
      component.styleForm.patchValue(NEW_COMPANY_STYLE_FORM_DATA_MOCK);
      component.style = null;
      component.styleLevel = StyleLevel.Company;
      jest.spyOn(component.styleForm, 'invalid', 'get').mockReturnValue(false);

      component.onCreateStyle();

      expect(component.styleForm.invalid).toEqual(false);
      expect(stylesFacade.createCompanyStyle).toHaveBeenCalledWith(NEW_COMPANY_STYLE_MOCK);
    });

    it('should create a job style when form is valid', () => {
      stylesFacade.layerIdForNewStyle$ = of(null);
      jest.spyOn(stylesFacade, 'createCompanyStyle');

      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimate$ = of({ id: 'job-id' } as Estimate);

      createComponent();
      component.styleForm.patchValue(NEW_JOB_STYLE_FORM_DATA_MOCK);
      component.style = null;
      component.styleLevel = StyleLevel.Job;
      jest.spyOn(component.styleForm, 'invalid', 'get').mockReturnValue(false);

      component.onCreateStyle();

      expect(component.styleForm.invalid).toEqual(false);
      expect(stylesFacade.createJobStyle).toHaveBeenCalledWith(NEW_JOB_STYLE_MOCK);
    });

    it('should create company style for new layer when layer id is provided', () => {
      createComponent();

      component.styleForm.patchValue(NEW_COMPANY_STYLE_FORM_DATA_MOCK);
      component.style = null;
      jest.spyOn(component.styleForm, 'invalid', 'get').mockReturnValue(false);
      const stylesFacade = TestBed.inject(StylesFacade);
      jest.spyOn(stylesFacade, 'createCompanyStyleForNewLayer');

      component.onCreateStyle();
      expect(component.styleForm.invalid).toEqual(false);
      expect(stylesFacade.createCompanyStyleForNewLayer).toHaveBeenCalledWith(
        NEW_COMPANY_STYLE_MOCK,
        'layer-id',
        'layer-name'
      );
    });

    it('should create job style for new layer when layer id is provided', () => {
      stateService.selectedEstimate$ = of({ id: 'job-id' } as Estimate);

      createComponent();

      component.styleForm.patchValue(NEW_JOB_STYLE_FORM_DATA_MOCK);
      component.style = null;
      component.styleLevel = StyleLevel.Job;

      jest.spyOn(component.styleForm, 'invalid', 'get').mockReturnValue(false);
      const stylesFacade = TestBed.inject(StylesFacade);
      jest.spyOn(stylesFacade, 'createJobStyleForNewLayer');

      component.onCreateStyle();
      expect(component.styleForm.invalid).toEqual(false);
      expect(stylesFacade.createJobStyleForNewLayer).toHaveBeenCalledWith(NEW_JOB_STYLE_MOCK, 'layer-id', 'layer-name');
    });

    it('should create a duplicate company style if the corresponding input is set', () => {
      createComponent();
      component.isDuplicateStyle = true;
      component.style = EXISTING_COMPANY_STYLE_MOCK;
      component.styleForm.patchValue(EXISTING_COMPANY_STYLE_FORM_DATA_MOCK);

      jest.spyOn(component.styleForm, 'invalid', 'get').mockReturnValue(false);
      const stylesFacade = TestBed.inject(StylesFacade);
      jest.spyOn(stylesFacade, 'createCompanyStyle');
      component.onCreateStyle();

      expect(component.styleForm.invalid).toEqual(false);
      expect(stylesFacade.createCompanyStyle).toHaveBeenCalledWith(EXISTING_COMPANY_STYLE_MOCK);
    });

    it('should create a duplicate job style if the corresponding input is set', () => {
      createComponent();
      component.isDuplicateStyle = true;
      component.style = EXISTING_JOB_STYLE_MOCK;
      component.styleLevel = StyleLevel.Job;
      component.styleForm.patchValue(EXISTING_JOB_STYLE_FORM_DATA_MOCK);

      jest.spyOn(component.styleForm, 'invalid', 'get').mockReturnValue(false);
      const stylesFacade = TestBed.inject(StylesFacade);
      jest.spyOn(stylesFacade, 'createJobStyle');
      component.onCreateStyle();

      expect(component.styleForm.invalid).toEqual(false);
      expect(stylesFacade.createJobStyle).toHaveBeenCalledWith(EXISTING_JOB_STYLE_MOCK);
    });

    it('should not create style if when no context for create/duplicate is found', () => {
      createComponent();
      component.styleForm.patchValue(EXISTING_COMPANY_STYLE_FORM_DATA_MOCK);
      component.style = EXISTING_COMPANY_STYLE_MOCK;
      const stylesFacade = TestBed.inject(StylesFacade);
      const expectedSpy = jest.spyOn(stylesFacade, 'createCompanyStyle');

      component.onCreateStyle();

      expect(expectedSpy).not.toHaveBeenCalled();
    });
  });

  describe('onEditStyle', () => {
    it('should not edit the style when form is invalid', () => {
      createComponent();
      component.style = INVALID_COMPANY_STYLE_MOCK;
      component.styleForm.patchValue(INVALID_COMPANY_STYLE_MOCK);
      component.onEditStyle();

      expect(component.submitted).toBeTruthy();
      expect(component.styleForm.invalid).toEqual(true);
    });

    it('should edit the company style when form is valid', () => {
      createComponent();
      component.styleForm.patchValue(EXISTING_COMPANY_STYLE_FORM_DATA_MOCK);
      component.style = EXISTING_COMPANY_STYLE_MOCK;
      const stylesFacade = TestBed.inject(StylesFacade);
      const expectedSpy = jest.spyOn(stylesFacade, 'editCompanyStyle');

      component.onEditStyle();

      expect(expectedSpy).toHaveBeenCalledWith(EXISTING_COMPANY_STYLE_MOCK);
    });

    it('should edit the job style when form is valid', () => {
      createComponent();
      component.styleForm.patchValue(EXISTING_JOB_STYLE_FORM_DATA_MOCK);
      component.style = EXISTING_JOB_STYLE_MOCK;
      component.styleLevel = StyleLevel.Job;
      const stylesFacade = TestBed.inject(StylesFacade);
      const expectedSpy = jest.spyOn(stylesFacade, 'editJobStyle');

      component.onEditStyle();

      expect(expectedSpy).toHaveBeenCalledWith(EXISTING_JOB_STYLE_MOCK);
    });

    it('should appear a warning when a company style is edited with the warning flag on', () => {
      createComponent();

      jest.spyOn(component, 'shouldShowWarning', 'get').mockReturnValue(true);

      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('.warning-text-container'))).toBeTruthy();
    });

    it('should not appear a warning when a company style is edited with the warning flag off', () => {
      createComponent();

      jest.spyOn(component, 'shouldShowWarning', 'get').mockReturnValue(false);

      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('.warning-text-container'))).toBeFalsy();
    });
  });

  describe('Industry selection', () => {
    it('style form should have the industry selection control present', () => {
      createComponent();

      expect(fixture.debugElement.query(By.css('#industry-selector'))).toBeTruthy();
    });

    it('industry selection control should have valid data source items', () => {
      createComponent();

      const industries = [];
      component.industriesDataSource
        .store()
        .load()
        .then((data) => industries.push(...data));

      expect(component.industriesDataSource.store().key()).toEqual('key');
      expect(industries).toEqual([
        { key: 'Mechanical', value: 'sharedIndustries.industry.mechanical' },
        { key: 'Electrical', value: 'sharedIndustries.industry.electrical' },
      ]);
    });

    [null, []].forEach((emptyIndustry) =>
      it('industries validator should return required warning when industries are empty', () => {
        const control = <any>{ value: emptyIndustry };
        createComponent();

        const warning = component.industriesValidator(control);

        expect(warning).toEqual({ required: true });
      })
    );

    it('industries validator should return no warning when industries are not empty', () => {
      const control = <any>{ value: ['Electrical', 'Mechanical'] };
      createComponent();

      const warning = component.industriesValidator(control);

      expect(warning).toEqual(null);
    });
  });
});
