import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { PricingStatusComponent } from './pricing-status.component';
import { PricingStatusService } from '../../services/pricing-status.service';
import { DistributorPricingFacade } from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { PricingStatuses } from '@hcworkspace/shared/content/distributor/pricing/model';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { By } from '@angular/platform-browser';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('PricingStatusComponent', () => {
  let component: PricingStatusComponent;
  let fixture: ComponentFixture<PricingStatusComponent>;

  beforeEach(waitForAsync(() => {
    jest.clearAllMocks();

    const pricingStatusesSubject = new BehaviorSubject<[PricingStatuses, any]>([undefined, undefined]);

    const pricingStatusServiceStub = MockService(PricingStatusService, {
      pricingStatuses$: pricingStatusesSubject.asObservable(),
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
          },
        }),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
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
        provideZoneChangeDetection(),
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
        pricingStatusService.pricingStatuses$ = of([PricingStatuses.DistributorPricesRequested, undefined]);
        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => {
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
        expect(statusInformationHeading.textContent).toContain('DistributorPricesRequestedHeader');
      });

      it('should show appropriate message on overlay panel', () => {
        const statusInformationMessage = fixture.debugElement.query(By.css('.status-information-message'))
          .nativeElement as HTMLDivElement;
        expect(statusInformationMessage.textContent).toContain('DistributorPricesRequestedMessage');
      });

      it('should show progress bar', () => {
        const statusProgressBar = fixture.debugElement.query(By.css('.status-progress-bar'));
        expect(statusProgressBar).not.toBeNull();
      });
    });

    describe('DistributorPricesReceivedProgressUpdated', () => {
      const progress = 72;
      const completeText = 'Terminé';
      const pricingStatusesSubject = new BehaviorSubject<[PricingStatuses, any]>([undefined, undefined]);
      beforeEach(() => {
        const pricingStatusService = TestBed.inject(PricingStatusService);
        pricingStatusService.pricingStatuses$ = pricingStatusesSubject.asObservable();
        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => {
          if (key === 'distributorPricing.pricingStatus.complete') {
            return completeText as any;
          }
        });
        fixture = TestBed.createComponent(PricingStatusComponent);
        jest.spyOn(fixture.componentInstance.hidden, 'emit');
        pricingStatusesSubject.next([PricingStatuses.DistributorPricesReceivedProgressUpdated, progress]);
        fixture.detectChanges();
      });

      it('should show overlay panel', () => {
        const statusContainer = fixture.debugElement.query(By.css('.status-container'));
        expect(statusContainer).not.toBeNull();
      });

      it('should show progress bar', () => {
        const statusProgressBar = fixture.debugElement.query(By.css('.status-progress-bar'));
        expect(statusProgressBar).not.toBeNull();

        const progressBarMessage = fixture.debugElement.query(By.css('.progress-message'))
          .nativeElement as HTMLDivElement;
        expect(progressBarMessage.textContent).toContain(progress + ' %');
      });

      it('should show progress bar and complete text when 100%', () => {
        pricingStatusesSubject.next([PricingStatuses.DistributorPricesReceivedProgressUpdated, 100]);
        fixture.detectChanges();

        const statusProgressBar = fixture.debugElement.query(By.css('.status-progress-bar'));
        expect(statusProgressBar).not.toBeNull();

        const progressBarMessage = fixture.debugElement.query(By.css('.progress-message'))
          .nativeElement as HTMLDivElement;
        expect(progressBarMessage.textContent).toContain(completeText);
      });
    });

    describe('DistributorPricesReceived', () => {
      beforeEach(() => {
        const pricingStatusesSubject = new BehaviorSubject<[PricingStatuses, any]>([undefined, undefined]);
        const pricingStatusService = TestBed.inject(PricingStatusService);
        pricingStatusService.pricingStatuses$ = pricingStatusesSubject.asObservable();
        fixture = TestBed.createComponent(PricingStatusComponent);
        fixture.detectChanges();
        jest.spyOn(fixture.componentInstance.hidden, 'emit');
        pricingStatusesSubject.next([PricingStatuses.DistributorPricesReceived, undefined]);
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
        pricingStatusService.pricingStatuses$ = of([PricingStatuses.AcceptedItemPricesPublished, undefined]);
        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => {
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
        expect(statusInformationHeading.textContent).toContain('AcceptedItemPricesPublishedHeader');
      });

      it('should show appropriate message on overlay panel', () => {
        const statusInformationMessage = fixture.debugElement.query(By.css('.status-information-message'))
          .nativeElement as HTMLDivElement;
        expect(statusInformationMessage.textContent).toContain('AcceptedItemPricesPublishedMessage');
      });

      it('should not show progress bar', () => {
        const statusProgressBar = fixture.debugElement.query(By.css('.status-progress-bar'));
        expect(statusProgressBar).toBeNull();
      });
    });

    describe('ItemPriceUpdatesApplied', () => {
      let distributorPricingFacade: DistributorPricingFacade;
      beforeEach(() => {
        distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
        const pricingStatusesSubject = new BehaviorSubject<[PricingStatuses, any]>([undefined, undefined]);
        const pricingStatusService = TestBed.inject(PricingStatusService);
        pricingStatusService.pricingStatuses$ = pricingStatusesSubject.asObservable();
        jest.spyOn(distributorPricingFacade, 'pricingRequestCompleted');
        fixture = TestBed.createComponent(PricingStatusComponent);
        fixture.detectChanges();
        jest.spyOn(fixture.componentInstance.hidden, 'emit');
        pricingStatusesSubject.next([PricingStatuses.ItemPriceUpdatesApplied, undefined]);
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
        const pricingStatusesSubject = new BehaviorSubject<[PricingStatuses, any]>([undefined, undefined]);
        const pricingStatusService = TestBed.inject(PricingStatusService);
        pricingStatusService.pricingStatuses$ = pricingStatusesSubject.asObservable();
        jest.spyOn(distributorPricingFacade, 'pricingRequestCompleted');
        fixture = TestBed.createComponent(PricingStatusComponent);
        fixture.detectChanges();
        jest.spyOn(fixture.componentInstance.hidden, 'emit');
        pricingStatusesSubject.next([PricingStatuses.ItemPriceUpdatesPartiallyApplied, undefined]);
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
          const pricingStatusesSubject = new BehaviorSubject<[PricingStatuses, any]>([undefined, undefined]);

          beforeEach(() => {
            distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
            const pricingStatusService = TestBed.inject(PricingStatusService);
            pricingStatusService.pricingStatuses$ = pricingStatusesSubject.asObservable();
            jest.spyOn(distributorPricingFacade, 'pricingRequestCompleted');
            fixture = TestBed.createComponent(PricingStatusComponent);
            fixture.detectChanges();
            jest.spyOn(fixture.componentInstance.hidden, 'emit');

            pricingStatusesSubject.next([testCase.status, undefined]);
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
