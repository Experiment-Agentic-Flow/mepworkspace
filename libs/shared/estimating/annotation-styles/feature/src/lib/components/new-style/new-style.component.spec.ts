import { Component, Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { CIRCLE_STYLES, LinePatternType, Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxScrollViewModule, DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { MockModule } from 'ng-mocks';
import { ColorPickerModule } from 'ngx-color-picker';
import { of } from 'rxjs';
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

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        MockModule(DxSelectBoxModule),
        MockModule(ColorPickerModule),
        DxTemplateModule,
        DxScrollViewModule,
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
    };

    initComponent();
    component.style = style;
    component.ngOnInit();
    expect(component.style).toEqual(style);
  });

  it('style-name should be equal with layer-name-for-new-style', () => {
    stylesFacadeStub.layerNameForNewStyle$ = of('layer-name-for-new-style');

    initComponent();
    expect(component.createStyleForm.value.name).toEqual('layer-name-for-new-style');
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
      };

      initComponent();
      component.createStyleForm.patchValue(style);
      component.onCreateOrEditStyle();

      expect(component.submitted).toBeTruthy();
      expect(component.createStyleForm.invalid).toEqual(true);
    });

    it('should submitted true and call createStyle() on style facade if form is not invalid', () => {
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
      } as any;

      initComponent();
      component.createStyleForm.patchValue(style);
      component.style = null;
      spyOnProperty(component.createStyleForm, 'invalid').and.returnValue(false);
      const stylesFacade = TestBed.inject(StylesFacade);
      spyOn(stylesFacade, 'createStyle');
      component.onCreateOrEditStyle();

      expect(component.createStyleForm.invalid).toEqual(false);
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
      } as any;

      initComponent();

      component.createStyleForm.patchValue(style);
      component.style = null;
      spyOnProperty(component.createStyleForm, 'invalid').and.returnValue(false);
      const stylesFacade = TestBed.inject(StylesFacade);
      spyOn(stylesFacade, 'createStyleForNewLayer');

      component.onCreateOrEditStyle();
      expect(component.createStyleForm.invalid).toEqual(false);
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
      component.createStyleForm.patchValue(style);

      spyOnProperty(component.createStyleForm, 'invalid').and.returnValue(false);
      const stylesFacade = TestBed.inject(StylesFacade);
      spyOn(stylesFacade, 'createStyle');
      component.onCreateOrEditStyle();

      expect(component.createStyleForm.invalid).toEqual(false);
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
      } as any;

      initComponent();

      component.createStyleForm.patchValue(style);
      component.style = style;
      const stylesFacade = TestBed.inject(StylesFacade);
      const expectedSpy = spyOn(stylesFacade, 'editStyle');

      component.onCreateOrEditStyle();
      expect(expectedSpy).toHaveBeenCalled();
    });
  });
});
