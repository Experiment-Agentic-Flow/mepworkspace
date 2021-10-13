import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageExtendedWbsCellTemplateComponent } from './manage-extended-wbs-cell-template.component';

describe('ManageExtendedCellTemplateComponent', () => {
  let component: ManageExtendedWbsCellTemplateComponent;
  let fixture: ComponentFixture<ManageExtendedWbsCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ManageExtendedWbsCellTemplateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageExtendedWbsCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
