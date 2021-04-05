import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DirectCostsPanelComponent } from './direct-costs-panel.component';

describe('DirectCostsPanelComponent', () => {
  let component: DirectCostsPanelComponent;
  let fixture: ComponentFixture<DirectCostsPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DirectCostsPanelComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DirectCostsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
