import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';

import { PointStyleTemplateComponent } from './point-style-template.component';

describe('PointStyleTemplateComponent', () => {
  let component: PointStyleTemplateComponent;
  let fixture: ComponentFixture<PointStyleTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PointStyleTemplateComponent, DxTemplateTestDoubleDirective],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PointStyleTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
