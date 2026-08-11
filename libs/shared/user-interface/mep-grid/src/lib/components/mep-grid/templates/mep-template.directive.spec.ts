import { CommonModule } from '@angular/common';
import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MEPTemplateDirective } from './mep-template.directive';

@Component({
  template: ` <div *mepTemplate="let data of 'customTemplate'"></div> `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class WrapperComponent {}
describe('MEPTemplateDirective', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [CommonModule],
      declarations: [WrapperComponent, MEPTemplateDirective],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    const subject = fixture.debugElement.queryAllNodes(By.directive(MEPTemplateDirective))[0];
    expect(subject).toBeTruthy();
  });
});
