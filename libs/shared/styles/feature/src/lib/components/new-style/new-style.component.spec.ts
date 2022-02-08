import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {CIRCLE_STYLES, LinePatternType, Style} from '@hcworkspace/data-models/estimate-models';
import { StylesFacade } from '@hcworkspace/shared/styles/data-access';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxScrollViewModule } from 'devextreme-angular';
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

describe('NewStyleComponent', () => {
  let component: NewStyleComponent;
  let fixture: ComponentFixture<NewStyleComponent>;
  const formBuilder: FormBuilder = new FormBuilder();

  const stylesFacadeStub = {
    createStyle: () => {},
    toggleCreateStyleDialog() {},
    styles$: of(),
    editStyle:() => {}
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, MockModule(NgSelectModule), MockModule(ColorPickerModule), DxScrollViewModule, FormsModule, ReactiveFormsModule.withConfig({ warnOnNgModelWithFormControl: 'never' }),],
      declarations: [NewStyleComponent, FormGroupStubDirective, UniqueItemNameStubDirective],
      providers: [FormBuilder,
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: TranslocoService },
        { provide: StylesFacade, useFactory: () => stylesFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NewStyleComponent);
    component = fixture.componentInstance;
    component.style = null;
    fixture.detectChanges();
  });

  it('should create', () => {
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
      fillColor: ''
    }
    component.style = style;
    component.ngOnInit();
    expect(component.style).toEqual(style);
  });

  describe('onClose', () => {
    it('should call toggleCreateStyleDialog() on style facade when user clicks on cancel', () => {
      const stylesFacade = TestBed.inject(StylesFacade);
      const expectedSpy = spyOn(stylesFacade, 'toggleCreateStyleDialog');

      component.onClose();
      fixture.detectChanges();
      expect(expectedSpy).toHaveBeenCalled();
    });
  });

  it('should call onTransparencyChange()', () => {
    const event = { target: { value: 30 } };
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
        fillColor: ''
      };

      component.createStyleForm.patchValue(style);
      fixture.detectChanges();

      component.onCreateOrEditStyle();
      expect(component.submitted).toBeTruthy();
      expect(component.createStyleForm.invalid).toEqual(true);
    });

    it('should submitted true and call createStyle() on style facade if form is not invalid', () => {
      const style: Style = <any>{
        name: 'test',
        pointStyle: 1,
        strokeWidth: 2,
        highlighterWidth: 20,
        linePattern: 'solid',
        pointSize: 3,
        pointText: 'test',
        transparency: 0,
        lineColor: '#002D5B'
      };

      component.createStyleForm.patchValue(style);
      component.style = null;
      spyOnProperty(component.createStyleForm, 'invalid').and.returnValue(false);
      const stylesFacade = TestBed.inject(StylesFacade);
      const expectedSpy = spyOn(stylesFacade, 'createStyle');

      fixture.detectChanges();
      component.onCreateOrEditStyle();
      expect(component.createStyleForm.invalid).toEqual(false);
      expect(expectedSpy).toHaveBeenCalled();
    });

    it('should not call createStyle if form required field contains only blank spaces', () => {

      const style: Style = <any>{
        name: '   ',
        pointStyle: 1,
        strokeWidth: 2,
        highlighterWidth: 20,
        linePattern: 'solid',
        pointSize: 3,
        pointText: 'test',
        transparency: 0,
        lineColor: '#002D5B'
      };

      component.createStyleForm.patchValue(style);
  
      const stylesFacade = TestBed.inject(StylesFacade);
      const expectedSpy = spyOn(stylesFacade, 'createStyle');
  
      fixture.detectChanges();
      component.onCreateOrEditStyle();
  
      expect(component.createStyleForm.invalid).toBeTruthy();
      expect(expectedSpy).not.toHaveBeenCalled();
    });
  
  });

  describe('editStyle', () => {
    it('should submitted true and call editStyle() on style facade if form is valid', () => {
      const style: Style = <any>{
        id: 'test123',
        name: 'TestData',
        pointStyle: 1,
        strokeWidth: 2,
        highlighterWidth: 20,
        linePattern: 'solid',
        pointSize: 3,
        pointText: 'test',
        transparency: 0,
        lineColor: '#002D5B'
      };

      component.createStyleForm.patchValue(style);
      component.style = style;
      const stylesFacade = TestBed.inject(StylesFacade);
      const expectedSpy = spyOn(stylesFacade, 'editStyle');
      fixture.detectChanges();

      component.onCreateOrEditStyle();
      expect(expectedSpy).toHaveBeenCalled();
    });
  });
});
