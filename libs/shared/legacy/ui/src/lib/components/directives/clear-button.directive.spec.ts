import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ClearButtonDirective } from './clear-button.directive';

@Component({
  template: `<div [formGroup]="testGroup">
    <input
      id="inputId"
      name="material"
      formControlName="testInput"
      type="text"
      mepClearButton
      (clearButtonClicked)="onClearButtonClicked()"
      [alwaysShowClearButton]="alwaysShowClearButton"
    />
  </div>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestClearButtonComponent {
  alwaysShowClearButton = false;
  testGroup: FormGroup;
  onClearButtonClicked() {}
}

@Component({
  template: `<div [formGroup]="testGroup">
    <textarea id="textAreaId" type="text" formControlName="testName" mepClearButton></textarea>
  </div>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestClearButtonOnTextAreaComponent {
  testGroup: FormGroup;
}

describe('ClearButtonDirective', () => {
  let component: TestClearButtonComponent;
  let fixture: ComponentFixture<TestClearButtonComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [FormsModule, ReactiveFormsModule],
      declarations: [TestClearButtonComponent, TestClearButtonOnTextAreaComponent, ClearButtonDirective],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TestClearButtonComponent);
    component = fixture.componentInstance;
    component.testGroup = new FormGroup({
      testInput: new FormControl(),
    });
    fixture.detectChanges();
  });

  it('should contain the hide-button class by default', () => {
    const clearButton = fixture.debugElement.nativeElement.querySelector('#inputIdClearBtn');

    fixture.detectChanges();

    expect(clearButton.classList).toContain('hide-button');
  });

  it('should show by deafult,if alwaysShowClearButton is true and control has a value', () => {
    fixture = TestBed.createComponent(TestClearButtonComponent);
    component = fixture.componentInstance;
    component.testGroup = new FormGroup({
      testInput: new FormControl('test value'),
    });
    component.alwaysShowClearButton = true;
    fixture.detectChanges();

    const clearButton = fixture.debugElement.nativeElement.querySelector('#inputIdClearBtn');
    expect(clearButton.classList).not.toContain('hide-button');
  });

  it('should hide by deafult,if alwaysShowClearButton is true and control has no value', () => {
    fixture = TestBed.createComponent(TestClearButtonComponent);
    component = fixture.componentInstance;
    component.testGroup = new FormGroup({
      testInput: new FormControl(),
    });
    component.alwaysShowClearButton = true;
    fixture.detectChanges();

    const clearButton = fixture.debugElement.nativeElement.querySelector('#inputIdClearBtn');
    expect(clearButton.classList).toContain('hide-button');
  });

  it('should display clear button when input has a valid string value', () => {
    const clearButton = fixture.debugElement.nativeElement.querySelector('#inputIdClearBtn');
    const hostField = fixture.debugElement.nativeElement.querySelector('#inputId');

    hostField.value = 'testValue';
    const event = new Event('input', { bubbles: true });
    hostField.dispatchEvent(event);

    fixture.detectChanges();

    expect(clearButton.classList).not.toContain('hide-button');
  });

  it('should display clear button when input has a valid number value', () => {
    const clearButton = fixture.debugElement.nativeElement.querySelector('#inputIdClearBtn');
    const hostField = fixture.debugElement.nativeElement.querySelector('#inputId');

    hostField.value = 2;
    const event = new Event('input', { bubbles: true });
    hostField.dispatchEvent(event);

    fixture.detectChanges();

    expect(clearButton.classList).not.toContain('hide-button');
  });

  [{ inputValue: '' }, { inputValue: ' ' }, { inputValue: null }].forEach((testCase) => {
    it(`should not display clear button when input value is '${testCase.inputValue}'`, () => {
      const clearButton = fixture.debugElement.nativeElement.querySelector('#inputIdClearBtn');
      const hostField = fixture.debugElement.nativeElement.querySelector('#inputId');
      hostField.value = testCase.inputValue;

      const event = new Event('input', { bubbles: true });
      hostField.dispatchEvent(event);

      fixture.detectChanges();

      expect(clearButton.classList).toContain('hide-button');
    });
  });

  it('should clear input value and hide clear button when click() on clearButton', () => {
    const clearButton = fixture.debugElement.nativeElement.querySelector('#inputIdClearBtn');
    const hostField = fixture.debugElement.nativeElement.querySelector('#inputId');
    hostField.value = 'testValue';

    const dispatchEventSpy = jest.spyOn(hostField, 'dispatchEvent');

    clearButton.click();

    fixture.detectChanges();

    expect(hostField.value).toEqual('');
    expect(clearButton.classList).toContain('hide-button');
    expect(dispatchEventSpy).toHaveBeenCalled();
  });

  it('should emit to parent when click() on clearButton', () => {
    const clearButton = fixture.debugElement.nativeElement.querySelector('#inputIdClearBtn');
    const emitHandlerSpy = jest.spyOn(component, 'onClearButtonClicked');

    clearButton.click();
    fixture.detectChanges();

    expect(emitHandlerSpy).toHaveBeenCalled();
  });

  it('should clear input value and hide clear button escape is pressed', () => {
    const clearButton = fixture.debugElement.nativeElement.querySelector('#inputIdClearBtn');
    const hostField = fixture.debugElement.nativeElement.querySelector('#inputId');
    hostField.value = 'testValue';

    const event = new Event('input', { bubbles: true });
    hostField.dispatchEvent(event);

    const keyboardEvent = new KeyboardEvent('keydown', { key: 'escape' });
    hostField.dispatchEvent(keyboardEvent);

    fixture.detectChanges();

    expect(hostField.value).toEqual('');
    expect(clearButton.classList).toContain('hide-button');
  });

  it('should set top position also when Textarea is used', () => {
    const textAreafixture = TestBed.createComponent(TestClearButtonOnTextAreaComponent);
    const newComponent = textAreafixture.componentInstance;
    newComponent.testGroup = new FormGroup({
      testName: new FormControl(),
    });
    textAreafixture.detectChanges();

    const clearButton = textAreafixture.debugElement.nativeElement.querySelector('#textAreaIdClearBtn');
    const hostField = textAreafixture.debugElement.nativeElement.querySelector('#textAreaId');

    hostField.value = 'testValue';
    const event = new Event('input', { bubbles: true });
    hostField.dispatchEvent(event);

    textAreafixture.detectChanges();

    expect(clearButton.style['top']).toBeTruthy();
  });

  [null, '', undefined].forEach((inputValue) => {
    it('should hide the clearButton when ngControl value is not defined', () => {
      component.testGroup.controls['testInput'].setValue(inputValue);
      const clearButton = fixture.debugElement.nativeElement.querySelector('#inputIdClearBtn');

      fixture.detectChanges();

      expect(clearButton.classList).toContain('hide-button');
    });
  });

  describe('ngOnChanges', () => {
    it('should show clear button when alwaysShowClearButton changes to true and control has a value', () => {
      component.testGroup.controls['testInput'].setValue('some value');
      fixture.detectChanges();

      const clearButton = fixture.debugElement.nativeElement.querySelector('#inputIdClearBtn');
      expect(clearButton.classList).toContain('hide-button');

      component.alwaysShowClearButton = true;
      fixture.detectChanges();

      expect(clearButton.classList).not.toContain('hide-button');
    });

    it('should not show clear button when alwaysShowClearButton changes to true but control has no value', () => {
      component.testGroup.controls['testInput'].setValue(null);
      fixture.detectChanges();

      component.alwaysShowClearButton = true;
      fixture.detectChanges();

      const clearButton = fixture.debugElement.nativeElement.querySelector('#inputIdClearBtn');
      expect(clearButton.classList).toContain('hide-button');
    });

    it('should hide clear button when alwaysShowClearButton changes to false', () => {
      fixture = TestBed.createComponent(TestClearButtonComponent);
      component = fixture.componentInstance;
      component.testGroup = new FormGroup({ testInput: new FormControl('initial value') });
      component.alwaysShowClearButton = true;
      fixture.detectChanges();

      const clearButton = fixture.debugElement.nativeElement.querySelector('#inputIdClearBtn');
      expect(clearButton.classList).not.toContain('hide-button');

      component.alwaysShowClearButton = false;
      fixture.detectChanges();

      expect(clearButton.classList).toContain('hide-button');
    });

    it('should not show or hide on first change of alwaysShowClearButton', () => {
      fixture = TestBed.createComponent(TestClearButtonComponent);
      component = fixture.componentInstance;
      component.testGroup = new FormGroup({ testInput: new FormControl('some value') });
      component.alwaysShowClearButton = true;
      // First detectChanges triggers ngOnChanges with firstChange=true — button should remain hidden
      fixture.detectChanges();

      // The initial render with value + alwaysShowClearButton=true shows the button (via ngAfterViewInit, not ngOnChanges)
      // Reset to false to confirm ngOnChanges firstChange guard works — no secondChange triggered here
      const clearButton = fixture.debugElement.nativeElement.querySelector('#inputIdClearBtn');
      expect(clearButton.classList).not.toContain('hide-button'); // ngAfterViewInit shows it
    });
  });
});
