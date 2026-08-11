import { CommonModule } from '@angular/common';
import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MEPFormTemplateDirective } from './mep-form-template.directive';

@Component({
  template: ` <div *mepFormTemplate="let data of 'test'"></div> `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class WrapperComponent {}
describe('MEPFormTemplateDirective', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonModule],
      declarations: [WrapperComponent, MEPFormTemplateDirective],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    const subject = fixture.debugElement.queryAllNodes(By.directive(MEPFormTemplateDirective))[0];
    expect(subject).toBeTruthy();
  });
});
