import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcurmentListsPanelComponent } from './procurment-lists-panel.component';

describe('ProcurmentListsPanelComponent', () => {
  let component: ProcurmentListsPanelComponent;
  let fixture: ComponentFixture<ProcurmentListsPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProcurmentListsPanelComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProcurmentListsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
