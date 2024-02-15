import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { PricingStatusComponent } from './pricing-status.component';
import { PricingStatusService } from '../../services/pricing-status.service';
import { DistributorPricingFacade } from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { PricingStatuses } from '@hcworkspace/shared/content/distributor/pricing/model';
import { TranslocoService, TranslocoTestingModule} from '@ngneat/transloco';
import { By } from '@angular/platform-browser';

describe('PricingStatusComponent', () => {
  let component: PricingStatusComponent;
  let fixture: ComponentFixture<PricingStatusComponent>;

  beforeEach(waitForAsync(() => {
    const pricingStatusServiceStub = MockService(PricingStatusService, {
      pricingStatuses$: of(undefined),
    });

    const distributorPricingFacadeStub = MockService(DistributorPricingFacade, {
      pricingRequestCompleted: () => {},
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
      ],
      declarations: [PricingStatusComponent],
      providers: [
        {
          provide: PricingStatusService,
          useFactory: () => pricingStatusServiceStub,
        },
        {
          provide: DistributorPricingFacade,
          useFactory: () => distributorPricingFacadeStub,
        },
      ],
    });
  }));

  it('should create', () => {
    fixture = TestBed.createComponent(PricingStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('Pricing Statuses', () => {
    describe('DistributorPricesRequested', () => {
      beforeEach(() => {
        const pricingStatusService = TestBed.inject(PricingStatusService);
        pricingStatusService.pricingStatuses$ = of(PricingStatuses.DistributorPricesRequested);
        const translocoService = TestBed.inject(TranslocoService);
        spyOn(translocoService, 'translate').and.callFake((key: string) => {
          if (key === 'distributorPricing.pricingStatus.priceReceivingHeader') {
            return 'DistributorPricesRequestedHeader' as any;
          }

          if (key === 'distributorPricing.pricingStatus.priceReceivingMessage') {
            return 'DistributorPricesRequestedMessage' as any;
          }
        });
        fixture = TestBed.createComponent(PricingStatusComponent);
        fixture.detectChanges();
      });

      it('should show overlay panel', () => {
        const statusContainer = fixture.debugElement.query(By.css('.status-container'));
        expect(statusContainer).not.toBeNull();
      });

      it('should show appropriate header on overlay panel', () => {
        const statusInformationHeading = fixture.debugElement.query(By.css('.status-information-heading'))
          .nativeElement as HTMLDivElement;
        expect(statusInformationHeading.innerText).toEqual('DistributorPricesRequestedHeader');
      });

      it('should show appropriate message on overlay panel', () => {
        const statusInformationMessage = fixture.debugElement.query(By.css('.status-information-message'))
          .nativeElement as HTMLDivElement;
        expect(statusInformationMessage.innerText).toEqual('DistributorPricesRequestedMessage');
      });
    });

    describe('DistributorPricesReceived', () => {
      beforeEach(() => {
        const pricingStatusesSubject = new BehaviorSubject(PricingStatuses.DistributorPricesRequested);
        const pricingStatusService = TestBed.inject(PricingStatusService);
        pricingStatusService.pricingStatuses$ = pricingStatusesSubject.asObservable();
        fixture = TestBed.createComponent(PricingStatusComponent);
        fixture.detectChanges();
        spyOn(fixture.componentInstance.hidden, 'emit');
        pricingStatusesSubject.next(PricingStatuses.DistributorPricesReceived);
        fixture.detectChanges();
      });

      it('should not show overlay panel', () => {
        const statusContainer = fixture.debugElement.query(By.css('.status-container'));
        expect(statusContainer).toBeNull();
      });

      it('should emit hidden event with success and not final', () => {
        expect(fixture.componentInstance.hidden.emit).toHaveBeenCalledWith({
          isSuccess: true,
          isPartialSuccess: undefined,
          isFinal: false,
        });
      });
    });

    describe('AcceptedItemPricesPublished', () => {
      beforeEach(() => {
        const pricingStatusService = TestBed.inject(PricingStatusService);
        pricingStatusService.pricingStatuses$ = of(PricingStatuses.AcceptedItemPricesPublished);
        const translocoService = TestBed.inject(TranslocoService);
        spyOn(translocoService, 'translate').and.callFake((key: string) => {
          if (key === 'distributorPricing.pricingStatus.updatingPricingHeader') {
            return 'AcceptedItemPricesPublishedHeader' as any;
          }

          if (key === 'distributorPricing.pricingStatus.updatingPricingMessage') {
            return 'AcceptedItemPricesPublishedMessage' as any;
          }
        });
        fixture = TestBed.createComponent(PricingStatusComponent);
        fixture.detectChanges();
      });

      it('should show overlay panel', () => {
        const statusContainer = fixture.debugElement.query(By.css('.status-container'));
        expect(statusContainer).not.toBeNull();
      });

      it('should show appropriate header on overlay panel', () => {
        const statusInformationHeading = fixture.debugElement.query(By.css('.status-information-heading'))
          .nativeElement as HTMLDivElement;
        expect(statusInformationHeading.innerText).toEqual('AcceptedItemPricesPublishedHeader');
      });

      it('should show appropriate message on overlay panel', () => {
        const statusInformationMessage = fixture.debugElement.query(By.css('.status-information-message'))
          .nativeElement as HTMLDivElement;
        expect(statusInformationMessage.innerText).toEqual('AcceptedItemPricesPublishedMessage');
      });
    });

    describe('ItemPriceUpdatesApplied', () => {
      let distributorPricingFacade: DistributorPricingFacade;
      beforeEach(() => {
        distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
        const pricingStatusesSubject = new BehaviorSubject(PricingStatuses.DistributorPricesRequested);
        const pricingStatusService = TestBed.inject(PricingStatusService);
        pricingStatusService.pricingStatuses$ = pricingStatusesSubject.asObservable();
        spyOn(distributorPricingFacade, 'pricingRequestCompleted');
        fixture = TestBed.createComponent(PricingStatusComponent);
        fixture.detectChanges();
        spyOn(fixture.componentInstance.hidden, 'emit');
        pricingStatusesSubject.next(PricingStatuses.ItemPriceUpdatesApplied);
        fixture.detectChanges();
      });

      it('should not show overlay panel', () => {
        const statusContainer = fixture.debugElement.query(By.css('.status-container'));
        expect(statusContainer).toBeNull();
      });

      it('should emit a hidden event with success and final', () => {
        expect(fixture.componentInstance.hidden.emit).toHaveBeenCalledWith({
          isSuccess: true,
          isPartialSuccess: undefined,
          isFinal: true,
        });
      });

      it('should send pricing request is completed', () => {
        expect(distributorPricingFacade.pricingRequestCompleted).toHaveBeenCalled();
      });
    });

    describe('ItemPriceUpdatesPartiallyApplied', () => {
      let distributorPricingFacade: DistributorPricingFacade;
      beforeEach(() => {
        distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
        const pricingStatusesSubject = new BehaviorSubject(PricingStatuses.DistributorPricesRequested);
        const pricingStatusService = TestBed.inject(PricingStatusService);
        pricingStatusService.pricingStatuses$ = pricingStatusesSubject.asObservable();
        spyOn(distributorPricingFacade, 'pricingRequestCompleted');
        fixture = TestBed.createComponent(PricingStatusComponent);
        fixture.detectChanges();
        spyOn(fixture.componentInstance.hidden, 'emit');
        pricingStatusesSubject.next(PricingStatuses.ItemPriceUpdatesPartiallyApplied);
        fixture.detectChanges();
      });

      it('should not show overlay panel', () => {
        const statusContainer = fixture.debugElement.query(By.css('.status-container'));
        expect(statusContainer).toBeNull();
      });

      it('should emit a hidden event with partial success and final', () => {
        expect(fixture.componentInstance.hidden.emit).toHaveBeenCalledWith({
          isSuccess: false,
          isPartialSuccess: true,
          isFinal: true,
        });
      });

      it('should send pricing request is completed', () => {
        expect(distributorPricingFacade.pricingRequestCompleted).toHaveBeenCalled();
      });
    });

    [{ status: PricingStatuses.ItemPriceUpdatesExpired }, { status: PricingStatuses.ItemPriceUpdatesFailed }].forEach(
      (testCase) => {
        describe(`${testCase.status}`, () => {
          let distributorPricingFacade: DistributorPricingFacade;
          const pricingStatusesSubject = new BehaviorSubject(null);

          beforeEach(() => {
            distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
            const pricingStatusService = TestBed.inject(PricingStatusService);
            pricingStatusService.pricingStatuses$ = pricingStatusesSubject.asObservable();
            spyOn(distributorPricingFacade, 'pricingRequestCompleted');
            fixture = TestBed.createComponent(PricingStatusComponent);
            fixture.detectChanges();
            spyOn(fixture.componentInstance.hidden, 'emit');

            pricingStatusesSubject.next(testCase.status);
            fixture.detectChanges();
          });

          it('should not show the overlay panel', () => {
            const statusContainer = fixture.debugElement.query(By.css('.status-container'));
            expect(statusContainer).toBeNull();
          });

          it('should emit hidden event with failure and final', () => {
            expect(fixture.componentInstance.hidden.emit).toHaveBeenCalledWith({
              isSuccess: false,
              isPartialSuccess: undefined,
              isFinal: true,
            });
          });

          it('should update the pricing request as being completed', () => {
            expect(distributorPricingFacade.pricingRequestCompleted).toHaveBeenCalled();
          });
        });
      }
    );
  });
});
