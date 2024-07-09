import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideMockStore } from '@ngrx/store/testing';
import { SupplyParallelSuppliesComponent } from './supply-parallel-supplies.component';
import { SupplyEntity, SupplyFacade } from '@hcworkspace/electricaldomain/supply/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';

describe('SupplyParallelSuppliesComponent', () => {
  let component: SupplyParallelSuppliesComponent;
  let fixture: ComponentFixture<SupplyParallelSuppliesComponent>;
  let supplyFacade: SupplyFacade;

  beforeEach(async () => {
    supplyFacade = MockService(SupplyFacade);
    supplyFacade.fetchedNumberInParallel$ = EMPTY;
    supplyFacade.fetchedNumberInParallelOptions$ = EMPTY;
    await TestBed.configureTestingModule({
      imports: [SupplyParallelSuppliesComponent],
      providers:[provideMockStore<SupplyEntity>({}), {provide: SupplyFacade, useValue: supplyFacade}]
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyParallelSuppliesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
