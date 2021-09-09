import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WbsExtendedGroupingCellTemplateComponent } from './wbs-extended-grouping-cell-template.component';

describe('WbsExtendedGroupingCellTemplateComponent', () => {
  let component: WbsExtendedGroupingCellTemplateComponent;
  let fixture: ComponentFixture<WbsExtendedGroupingCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ WbsExtendedGroupingCellTemplateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsExtendedGroupingCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
