import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { hasAnnotationsCellTemplateComponent } from './has-annotations-cell-template.component';

describe('hasAnnotationsCellTemplateComponent', () => {
  let component: hasAnnotationsCellTemplateComponent;
  let fixture: ComponentFixture<hasAnnotationsCellTemplateComponent>;

  @Directive({ selector: '[dxTemplate]' })
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [hasAnnotationsCellTemplateComponent, DxTemplateStubDirective]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(hasAnnotationsCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
