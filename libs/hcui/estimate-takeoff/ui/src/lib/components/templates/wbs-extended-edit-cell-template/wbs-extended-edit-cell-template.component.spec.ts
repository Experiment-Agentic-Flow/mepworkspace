import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WbsExtendedEditCellTemplateComponent } from './wbs-extended-edit-cell-template.component';

describe('WbsExtendedEditCellTemplateComponentComponent', () => {
  let component: WbsExtendedEditCellTemplateComponent;
  let fixture: ComponentFixture<WbsExtendedEditCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [WbsExtendedEditCellTemplateComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsExtendedEditCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
