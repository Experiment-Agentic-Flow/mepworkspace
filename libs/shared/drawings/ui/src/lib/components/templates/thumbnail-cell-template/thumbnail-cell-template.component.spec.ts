import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ThumbnailCellTemplateComponent } from './thumbnail-cell-template.component';

describe('ThumbnailCellTemplateComponent', () => {
  let component: ThumbnailCellTemplateComponent;
  let fixture: ComponentFixture<ThumbnailCellTemplateComponent>;

  @Directive({ selector: '[dxTemplate]' })
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ThumbnailCellTemplateComponent, DxTemplateStubDirective]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ThumbnailCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
