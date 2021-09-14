import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WbsExtendedCellTemplateComponent } from './wbs-extended-cell-template.component';

describe('WbsExtendedCellTemplateComponent', () => {
  let component: WbsExtendedCellTemplateComponent;
  let fixture: ComponentFixture<WbsExtendedCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ WbsExtendedCellTemplateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsExtendedCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
