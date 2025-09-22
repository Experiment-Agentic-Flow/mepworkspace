import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';

import { LinePreviewTemplateComponent } from './line-preview-template.component';
import { MockComponent } from 'ng-mocks';
import { LineStyleViewerComponent } from '@hcworkspace/shared/canvas-framework/feature';

describe('LinePreviewTemplateComponent', () => {
  let component: LinePreviewTemplateComponent;
  let fixture: ComponentFixture<LinePreviewTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        LinePreviewTemplateComponent,
        DxTemplateTestDoubleDirective,
        MockComponent(LineStyleViewerComponent),
      ],
    }).compileComponents();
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
