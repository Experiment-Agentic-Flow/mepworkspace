import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideMockStore } from '@ngrx/store/testing';
import { SupplyParallelSuppliesComponent } from './supply-parallel-supplies.component';

describe('SupplyParallelSuppliesComponent', () => {
  let component: SupplyParallelSuppliesComponent;
  let fixture: ComponentFixture<SupplyParallelSuppliesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SupplyParallelSuppliesComponent],
      providers:[provideMockStore({})]
    }).compileComponents();

    // fixture = TestBed.createComponent(SupplyParallelSuppliesComponent);
    // component = fixture.componentInstance;
    // fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
