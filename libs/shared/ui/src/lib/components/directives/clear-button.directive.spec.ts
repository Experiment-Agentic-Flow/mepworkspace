import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ClearButtonDirective } from './clear-button.directive';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';

@Component({
  template: `<input id='inputId' type="text" clearButton />`,
})
class TestClearButtonComponent {}

fdescribe('ClearButtonDirective', () => {
  let component: TestClearButtonComponent;
  let fixture: ComponentFixture<TestClearButtonComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [FormsModule, ReactiveFormsModule],
      declarations: [TestClearButtonComponent, ClearButtonDirective]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TestClearButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should have hide-button class by default', () => {
    const clearButton = fixture.debugElement.nativeElement.querySelector('#inputIdClearBtn');

    fixture.detectChanges();

    expect(clearButton.classList).toContain('hide-button');
  });

  it('should display clear button when input has value', () => {
    const clearButton = fixture.debugElement.nativeElement.querySelector('#inputIdClearBtn');
    const hostField = fixture.debugElement.nativeElement.querySelector('#inputId');

    hostField.value= "testValue";
    const event = new Event('input', {bubbles: true});
    hostField.dispatchEvent(event);
    
    fixture.detectChanges();

    expect(clearButton.classList).not.toContain('hide-button');
  });

  //test cases
  it('should not display clear button when input value is empty', () => {
    const clearButton = fixture.debugElement.nativeElement.querySelector('#inputIdClearBtn');
    const hostField = fixture.debugElement.nativeElement.querySelector('#inputId');
    hostField.value= "";

    const event = new Event('input', {bubbles: true});
    hostField.dispatchEvent(event);

    fixture.detectChanges();

    expect(clearButton.classList).toContain('hide-button');
  });

  // it('should hide clear button when click on clearButton', () => {
  //   const clearButton = fixture.debugElement.nativeElement.querySelector('#inputIdClearBtn');
  //   const hostField = fixture.debugElement.nativeElement.querySelector('#inputId');
  //   hostField.value= "testValue";

  //   const event = new Event('input', {bubbles: true});
  //   hostField.dispatchEvent(event);

  //   clearButton.click();
    
  //   fixture.detectChanges();

  //   expect(clearButton.classList).toContain('hide-button');
  // });
});
