import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HasAnnotationsCellTemplateComponent } from './has-annotations-cell-template.component';

describe('hasAnnotationsCellTemplateComponent', () => {
  let component: HasAnnotationsCellTemplateComponent;
  let fixture: ComponentFixture<HasAnnotationsCellTemplateComponent>;

  @Directive({ selector: '[dxTemplate]' })
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HasAnnotationsCellTemplateComponent, DxTemplateStubDirective]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HasAnnotationsCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
