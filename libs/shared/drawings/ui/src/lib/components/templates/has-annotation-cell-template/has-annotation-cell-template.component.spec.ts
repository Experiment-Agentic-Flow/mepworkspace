import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HasAnnotationCellTemplateComponent } from './has-annotation-cell-template.component';

describe('HasAnnotationCellTemplateComponent', () => {
  let component: HasAnnotationCellTemplateComponent;
  let fixture: ComponentFixture<HasAnnotationCellTemplateComponent>;

  @Directive({ selector: '[dxTemplate]' })
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HasAnnotationCellTemplateComponent, DxTemplateStubDirective]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HasAnnotationCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
