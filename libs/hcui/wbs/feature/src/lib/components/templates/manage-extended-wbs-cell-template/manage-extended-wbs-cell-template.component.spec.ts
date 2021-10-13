import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageExtendedCellTemplateComponent } from './manage-extended-cell-template.component';

describe('ManageExtendedCellTemplateComponent', () => {
  let component: ManageExtendedCellTemplateComponent;
  let fixture: ComponentFixture<ManageExtendedCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ManageExtendedCellTemplateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageExtendedCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
