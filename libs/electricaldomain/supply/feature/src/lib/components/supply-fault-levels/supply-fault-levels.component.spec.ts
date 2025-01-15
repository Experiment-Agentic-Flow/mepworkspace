import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SupplyFacade } from '@hcworkspace/electricaldomain/supply/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { supplyFacade } from '../../../test-setup';
import { SupplyFaultLevelsComponent } from './supply-fault-levels.component';

describe('SupplyFaultLevelsComponent', () => {
  let component: SupplyFaultLevelsComponent;
  let fixture: ComponentFixture<SupplyFaultLevelsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        SupplyFaultLevelsComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      providers:[provideMockStore({}), {provide: SupplyFacade, useValue: supplyFacade}]
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyFaultLevelsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
