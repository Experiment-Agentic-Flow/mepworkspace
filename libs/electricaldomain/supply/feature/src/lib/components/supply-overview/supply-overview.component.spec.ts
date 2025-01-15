import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SupplyFacade } from '@hcworkspace/electricaldomain/supply/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { SupplyOverviewComponent } from './supply-overview.component';

describe('SupplyOverviewComponent', () => {
  let component: SupplyOverviewComponent;
  let fixture: ComponentFixture<SupplyOverviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        SupplyOverviewComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      providers:[provideMockStore({}), SupplyFacade]
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
