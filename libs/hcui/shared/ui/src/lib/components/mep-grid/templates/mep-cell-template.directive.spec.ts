import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { async, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MEPCellTemplateDirective } from './mep-cell-template.directive';

@Component({
    template: `
      <div *mepCellTemplate="let cell of 'customCellTemplate'"></div>
    `
})
class WrapperComponent {}
describe('MEPCellTemplateDirective', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [CommonModule],
      declarations: [
        WrapperComponent,
        MEPCellTemplateDirective,
      ],
    })
    .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    const subject = fixture.debugElement.queryAllNodes(By.directive(MEPCellTemplateDirective))[0];
    expect(subject).toBeTruthy();
  });
});
