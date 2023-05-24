import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CellValidationEditTemplateComponent } from './cell-validation-edit-template.component';

describe('CellValidationEditTemplateComponent', () => {
  let component: CellValidationEditTemplateComponent;
  let fixture: ComponentFixture<CellValidationEditTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CellValidationEditTemplateComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CellValidationEditTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
