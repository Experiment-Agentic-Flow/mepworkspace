import { Component, Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  CIRCLE_STYLES,
  IndustryType,
  LinePatternType,
  Style,
} from '@hcworkspace/shared/estimating/annotation-styles/model';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockModule, MockService } from 'ng-mocks';
import { ColorPickerModule } from 'ngx-color-picker';
import { EMPTY, of } from 'rxjs';
import { NewStyleComponent } from './new-style.component';
import { StateService } from '../../application-services/state.service';
import { By } from '@angular/platform-browser';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';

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
    createStyle: () => {},
    createStyleForNewLayer: () => {},
    toggleCreateStyleDialog() {},
    styles$: of(),
    editStyle: () => {},
    layerIdForNewStyle$: of('layer-id'),
    layerNameForNewStyle$: of('layer-name'),
  };

  const mockSymbolPoints = [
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

  const symbolPointsFacadeStub = {
    selectedSymbolPoints$: of([...mockSymbolPoints]),
  };

  const stateServiceStub = MockService(StateService, {
    isIndustrySelectionEnabled$: EMPTY,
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
    const style = {
      id: '',
      name: 'test',
      pointStyle: CIRCLE_STYLES.circle,
      strokeWidth: 2,
      highlighterWidth: 20,
      linePattern: LinePatternType.Solid,
      pointSize: 3,
      pointText: 'test',
      transparency: 0,
      highlighterColor: '',
      lineColor: '',
      pointColor: '',
      fillColor: '',
      symbolPointId: null,
      industries: [],
    };

    initComponent();
    component.style = style;
    component.ngOnInit();
    expect(component.style).toEqual(style);
  });

  it('style-name should be equal with layer-name-for-new-style', () => {
    stylesFacadeStub.layerNameForNewStyle$ = of('layer-name-for-new-style');

    initComponent();
    expect(component.styleForm.value.name).toEqual('layer-name-for-new-style');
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

  it('should call onTransparencyChange()', () => {
    const event = { target: { value: 30 } };

    initComponent();
    component.onTransparencyChange(event);

    expect(component.transparencyValue).toBe(30);
  });

  describe('onCreateOrEditStyle', () => {
    it('should return if form is invalid on onCreateOrEditStyle', () => {
      const style: Style = {
        id: '',
        name: '',
        pointStyle: CIRCLE_STYLES.circle,
        strokeWidth: 2,
        highlighterWidth: 20,
        linePattern: LinePatternType.Solid,
        pointSize: 3,
        pointText: 'test',
        transparency: 0,
        highlighterColor: '',
        lineColor: '',
        pointColor: '',
        fillColor: '',
        industries: [],
      };

      initComponent();
      component.styleForm.patchValue(style);
      component.onCreateOrEditStyle();

      expect(component.submitted).toBeTruthy();
      expect(component.styleForm.invalid).toEqual(true);
    });

    it('should submitted true and call createStyle() on style facade if form is valid', () => {
      const style: Style = {
        name: 'test',
        pointStyle: '1',
        strokeWidth: 2,
        highlighterWidth: 20,
        linePattern: LinePatternType.Solid,
        pointSize: 3,
        pointText: 'test',
        transparency: 0,
        lineColor: '#002D5B',
        industries: [IndustryType.Electrical],
      } as any;

      initComponent();
      component.styleForm.patchValue(style);
      component.style = null;
      spyOnProperty(component.styleForm, 'invalid').and.returnValue(false);
      const stylesFacade = TestBed.inject(StylesFacade);
      spyOn(stylesFacade, 'createStyle');
      component.onCreateOrEditStyle();

      expect(component.styleForm.invalid).toEqual(false);
      expect(stylesFacade.createStyle).toHaveBeenCalledWith({
        name: 'test',
        pointStyle: undefined,
        symbolPointId: undefined,
        linePattern: LinePatternType.Solid,
        pointSize: 3,
        strokeWidth: 2,
        pointText: 'test',
        highlighterWidth: 20,
        transparency: 0,
        lineColor: '#002D5B',
        highlighterColor: '#FFD200',
        pointColor: '#002D5B',
        fillColor: '#009AD9',
        industries: [IndustryType.Electrical],
        id: null,
      });
    });

    it('should call createStyleForNewLayer() on style facade if layer id for new style is present', () => {
      stylesFacadeStub.layerIdForNewStyle$ = of('layer-id');
      stylesFacadeStub.layerNameForNewStyle$ = of('layer-name');

      const style: Style = {
        name: 'test',
        pointStyle: 1,
        strokeWidth: 2,
        highlighterWidth: 20,
        linePattern: LinePatternType.Solid,
        pointSize: 3,
        pointText: 'test',
        transparency: 0,
        lineColor: '#002D5B',
        industries: [IndustryType.Electrical],
      } as any;

      initComponent();

      component.styleForm.patchValue(style);
      component.style = null;
      spyOnProperty(component.styleForm, 'invalid').and.returnValue(false);
      const stylesFacade = TestBed.inject(StylesFacade);
      spyOn(stylesFacade, 'createStyleForNewLayer');

      component.onCreateOrEditStyle();
      expect(component.styleForm.invalid).toEqual(false);
      expect(stylesFacade.createStyleForNewLayer).toHaveBeenCalledWith(
        {
          name: 'test',
          pointStyle: undefined,
          symbolPointId: undefined,
          linePattern: LinePatternType.Solid,
          pointSize: 3,
          strokeWidth: 2,
          pointText: 'test',
          highlighterWidth: 20,
          transparency: 0,
          lineColor: '#002D5B',
          highlighterColor: '#FFD200',
          pointColor: '#002D5B',
          fillColor: '#009AD9',
          industries: [IndustryType.Electrical],
          id: null,
        },
        'layer-id',
        'layer-name'
      );
    });

    it('should create a duplicate style if "isDuplicateStyle" = true and style is set', () => {
      const style: Style = {
        name: 'test',
        pointStyle: '1',
        strokeWidth: 2,
        highlighterWidth: 20,
        linePattern: LinePatternType.Solid,
        pointSize: 3,
        pointText: 'test',
        transparency: 0,
        lineColor: '#002D5B',
        fillColor: 'fill-color',
        highlighterColor: 'highlighter-color',
        pointColor: 'point-color',
        id: null,
      };

      initComponent();

      component.isDuplicateStyle = true;
      component.style = style;
      component.styleForm.patchValue(style);

      spyOnProperty(component.styleForm, 'invalid').and.returnValue(false);
      const stylesFacade = TestBed.inject(StylesFacade);
      spyOn(stylesFacade, 'createStyle');
      component.onCreateOrEditStyle();

      expect(component.styleForm.invalid).toEqual(false);
      expect(stylesFacade.createStyle).toHaveBeenCalledWith({
        name: 'test',
        pointStyle: undefined,
        symbolPointId: undefined,
        linePattern: LinePatternType.Solid,
        pointSize: 3,
        strokeWidth: 2,
        pointText: 'test',
        highlighterWidth: 20,
        transparency: 0,
        lineColor: '#002D5B',
        highlighterColor: 'highlighter-color',
        pointColor: 'point-color',
        fillColor: 'fill-color',
        industries: null,
        id: null,
      });
    });
  });

  describe('editStyle', () => {
    it('should submitted true and call editStyle() on style facade if form is valid', () => {
      const style: Style = {
        id: 'test123',
        name: 'TestData',
        pointStyle: 1,
        strokeWidth: 2,
        highlighterWidth: 20,
        linePattern: LinePatternType.Solid,
        pointSize: 3,
        pointText: 'test',
        transparency: 0,
        lineColor: '#002D5B',
        industries: [IndustryType.Electrical],
      } as any;

      initComponent();

      component.styleForm.patchValue(style);
      component.style = style;
      const stylesFacade = TestBed.inject(StylesFacade);
      const expectedSpy = spyOn(stylesFacade, 'editStyle');

      component.onCreateOrEditStyle();
      expect(expectedSpy).toHaveBeenCalled();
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
