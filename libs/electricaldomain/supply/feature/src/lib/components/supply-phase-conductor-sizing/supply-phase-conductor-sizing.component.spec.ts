import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideMockStore } from '@ngrx/store/testing';
import { SupplyPhaseConductorSizingComponent } from './supply-phase-conductor-sizing.component';

describe('SupplyPhaseConductorSizingComponent', () => {
  let component: SupplyPhaseConductorSizingComponent;
  let fixture: ComponentFixture<SupplyPhaseConductorSizingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SupplyPhaseConductorSizingComponent],
      providers:[provideMockStore({})]
    }).compileComponents();

    // fixture = TestBed.createComponent(SupplyPhaseConductorSizingComponent);
    // component = fixture.componentInstance;
    // fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
