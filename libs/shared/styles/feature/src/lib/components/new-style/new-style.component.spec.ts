import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { LinePatternType, Style } from '@hcworkspace/data-models/estimate-models';
import { StylesFacade } from '@hcworkspace/shared/styles/data-access';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockModule } from 'ng-mocks';
import { ColorPickerModule } from 'ngx-color-picker';
import { of } from 'rxjs';
import { NewStyleComponent } from './new-style.component';

@Directive({ selector: '[formGroup]' })
class FormGroupStubDirective {
  @Input() formGroup;
}

describe('NewStyleComponent', () => {
  let component: NewStyleComponent;
  let fixture: ComponentFixture<NewStyleComponent>;
  const formBuilder: FormBuilder = new FormBuilder();

  const stylesFacadeStub = {
    createStyle: () => {},
    toggleCreateStyleDialog() {},
    styles$: of()
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, MockModule(NgSelectModule), MockModule(ColorPickerModule)],
      declarations: [NewStyleComponent,FormGroupStubDirective],
      providers: [FormBuilder,
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: TranslocoService },
        { provide: StylesFacade, useFactory: () => stylesFacadeStub },]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NewStyleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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

  describe('onCreateStyle', () => {
    it('should return if form is invalid on onCreateStyle', () => {
      const style: Style = {
        id: '',
        name: '',
        pointStyle: 1,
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

      component.onCreateStyle();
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
        transparency: 0
      };

      component.createStyleForm.patchValue(style);
      spyOnProperty(component.createStyleForm, 'invalid').and.returnValue(false);
      const stylesFacade = TestBed.inject(StylesFacade);
      const expectedSpy = spyOn(stylesFacade, 'createStyle');

      fixture.detectChanges();
      component.onCreateStyle();
      expect(component.createStyleForm.invalid).toEqual(false);
      expect(expectedSpy).toHaveBeenCalled();
    });
  });
});
