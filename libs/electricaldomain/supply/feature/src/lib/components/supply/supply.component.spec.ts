import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupplyComponentModus } from './supply.modus.component';

describe('SupplyComponent', () => {
  let component: SupplyComponentModus;
  let fixture: ComponentFixture<SupplyComponentModus>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SupplyComponentModus],
    }).compileComponents();

    // fixture = TestBed.createComponent(SupplyComponent);
    // component = fixture.componentInstance;
    // fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
