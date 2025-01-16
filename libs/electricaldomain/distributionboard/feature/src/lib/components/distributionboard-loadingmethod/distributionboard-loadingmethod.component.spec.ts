import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionBoardFacade } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { StoreModule } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { DistributionBoardLoadingMethodComponent } from './distributionboard-loadingmethod.component';

describe('DistributionboardLoadingMethodComponent', () => {
  let component: DistributionBoardLoadingMethodComponent;
  let fixture: ComponentFixture<DistributionBoardLoadingMethodComponent>;
  const dbFacadeStub = MockService(DistributionBoardFacade);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DistributionBoardLoadingMethodComponent,
        StoreModule.forRoot({}),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      providers: [ { provide: DistributionBoardFacade, useFactory: () => dbFacadeStub } ]
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionBoardLoadingMethodComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
