import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MEPFormTemplateDirective } from './mep-form-template.directive';

@Component({
    template: `
      <div *mepFormTemplate="let data of 'test'"></div>
    `
})
class WrapperComponent {}
describe('MEPFormTemplateDirective', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [CommonModule],
      declarations: [
        WrapperComponent,
        MEPFormTemplateDirective,
      ],
    })
    .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    const subject = fixture.debugElement.queryAllNodes(By.directive(MEPFormTemplateDirective))[0];
    expect(subject).toBeTruthy();
  });
});
