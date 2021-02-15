import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ClearButtonDirective } from './clear-button.directive';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';

@Component({
  template: `<input id='inputId' type="text" clearButton />`,
})
class TestClearButtonComponent {
  $clearButton: HTMLElement;
  $hostField: HTMLInputElement;
  isAlive = true;
}

fdescribe('ClearButtonDirective', () => {
  let component: TestClearButtonComponent;
  let fixture: ComponentFixture<TestClearButtonComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [FormsModule, ReactiveFormsModule],
      declarations: [TestClearButtonComponent, ClearButtonDirective],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TestClearButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should not display clear button', () => {
    const clearButton = fixture.debugElement.nativeElement.querySelector('#inputIdClearBtn');

    fixture.detectChanges();

    expect(clearButton.classList).toContain('hide-button');
  });

  // it('should display clear button', () => {
  //   const clearButton = fixture.debugElement.nativeElement.querySelector('#inputIdClearBtn');
  //   const hostField = fixture.debugElement.nativeElement.querySelector('#inputId');
   
  //   hostField.value= "dddd";
    
  //   fixture.detectChanges();

  //   expect(clearButton.classList).toContain('hide-button');
  // });
});
