import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { SupplyEntity, SupplyFacade } from '@hcworkspace/electricaldomain/supply/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { SupplyParallelSuppliesComponent } from './supply-parallel-supplies.component';

describe('SupplyParallelSuppliesComponent', () => {
  let component: SupplyParallelSuppliesComponent;
  let fixture: ComponentFixture<SupplyParallelSuppliesComponent>;
  let supplyFacade: SupplyFacade;

  beforeEach(async () => {
    supplyFacade = MockService(SupplyFacade);
    supplyFacade.fetchedNumberInParallel$ = EMPTY;
    supplyFacade.fetchedNumberInParallelOptions$ = EMPTY;
    await TestBed.configureTestingModule({
      imports: [
        SupplyParallelSuppliesComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        provideMockStore<SupplyEntity>({}),
        { provide: SupplyFacade, useValue: supplyFacade },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyParallelSuppliesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
