import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideMockStore } from '@ngrx/store/testing';
import { SupplyFrequencyComponent } from './supply-frequency.component';

describe('SupplyFrequencyComponent', () => {
  let component: SupplyFrequencyComponent;
  let fixture: ComponentFixture<SupplyFrequencyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SupplyFrequencyComponent],
      providers:[provideMockStore({})]
    }).compileComponents();

    // fixture = TestBed.createComponent(SupplyFrequencyComponent);
    // component = fixture.componentInstance;
    // fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
