import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';

import { LinePreviewTemplateComponent } from './line-preview-template.component';

describe('LinePreviewTemplateComponent', () => {
  let component: LinePreviewTemplateComponent;
  let fixture: ComponentFixture<LinePreviewTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LinePreviewTemplateComponent, DxTemplateTestDoubleDirective ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LinePreviewTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
