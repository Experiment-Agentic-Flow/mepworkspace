import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ScalesWithoutDropdownCellTemplateComponent } from './scales-without-dropdown-cell-template.component';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';

describe('ScalesWithoutDropdownCellTemplateComponent', () => {
  let component: ScalesWithoutDropdownCellTemplateComponent;
  let fixture: ComponentFixture<ScalesWithoutDropdownCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        ScalesWithoutDropdownCellTemplateComponent,
        DxTemplateTestDoubleDirective,
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ScalesWithoutDropdownCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
