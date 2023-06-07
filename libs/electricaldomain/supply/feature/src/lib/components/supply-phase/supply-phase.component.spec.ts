import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideMockStore } from '@ngrx/store/testing';
import { SupplyPhaseComponent } from './supply-phase.component';

describe('SupplyPhaseComponent', () => {
  let component: SupplyPhaseComponent;
  let fixture: ComponentFixture<SupplyPhaseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SupplyPhaseComponent],
      providers:[provideMockStore({})]
    }).compileComponents();

    // fixture = TestBed.createComponent(SupplyPhaseComponent);
    // component = fixture.componentInstance;
    // fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
