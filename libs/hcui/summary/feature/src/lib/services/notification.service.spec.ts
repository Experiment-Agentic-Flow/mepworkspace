import { async, TestBed } from '@angular/core/testing';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { NotificationService } from './notification.service';
import { BehaviorSubject, of, ReplaySubject, Subject } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { SummaryNotificationModel } from '../models/summary-notification.model';
import { take, toArray } from 'rxjs/operators';

describe('Notification Service', () => {
  beforeEach(async(() => {
    const translocoServceStub = {
      translate() { },
      config: {
        reRenderOnLangChange: false
      },
    };

    const summaryFacadeStub = {
      summaryNotifications$: new Subject().asObservable()
    }
    const stateServiceStub = {
      isPriceUpdateAvailable$: new Subject().asObservable(),
      isLuckinsPriceUpdateAvailable$: new Subject().asObservable()
    }

    TestBed.configureTestingModule({
      imports: [],
      declarations: [],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServceStub },
        { provide: SummaryFacade, useFactory: () => summaryFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub }
      ]
    });
  }));

  it('should create', () => {
    const summaryFacade = TestBed.inject(SummaryFacade);
    summaryFacade.summaryNotificationLoaded$ = of(true);

    const fixture = TestBed.inject(NotificationService);
    expect(fixture).toBeTruthy();
  });

  it('should return no notifications', () => {
    const stateService = TestBed.inject(StateService);
    stateService.isPriceUpdateAvailable$ = of(false);
    stateService.isLuckinsPriceUpdateAvailable$ = of(false);

    const summaryFacade = TestBed.inject(SummaryFacade);
    summaryFacade.summaryNotificationLoaded$ = of(true);
    summaryFacade.summaryNotifications$ = of();
    const fixture = TestBed.inject(NotificationService);

    fixture.notifications$.pipe().subscribe((d: SummaryNotificationModel[]) => {
      expect(d.length).toEqual(0)
    });
  });

  it('should return one notifications', () => {
    const stateService = TestBed.inject(StateService);
    stateService.isPriceUpdateAvailable$ = of(false);
    stateService.isLuckinsPriceUpdateAvailable$ = of(false);

    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = () => <any>'Price Missing Message';

    const summaryFacade = TestBed.inject(SummaryFacade);
    summaryFacade.summaryNotificationLoaded$ = of(true);
    summaryFacade.summaryNotifications$ = of(<any>{
       missingLaborCount: 0, 
       missingNetPriceCount: 1 
    });
    const fixture = TestBed.inject(NotificationService);

    fixture.notifications$.pipe().subscribe((d: SummaryNotificationModel[]) => {
      expect(d.length).toEqual(1)
    });
  });

  it('should return two notifications (labor and price)', () => {
    const stateService = TestBed.inject(StateService);
    stateService.isPriceUpdateAvailable$ = of(false);
    stateService.isLuckinsPriceUpdateAvailable$ = of(false);

    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = () => <any>'Price Missing Message';

    const summaryFacade = TestBed.inject(SummaryFacade);
    summaryFacade.summaryNotificationLoaded$ = of(true);
    summaryFacade.summaryNotifications$ = of(<any>{
        missingLaborCount: 1, 
        missingNetPriceCount: 1
    });
    const fixture = TestBed.inject(NotificationService);
    expect(fixture).toBeTruthy();

    fixture.notifications$.pipe().subscribe((d: SummaryNotificationModel[]) => {
      expect(d.length).toEqual(2)
    });

  });

  it('should return three notifications (labor, price & price update)', () => {
    const stateService = TestBed.inject(StateService);
    stateService.isPriceUpdateAvailable$ = of(false);
    stateService.isLuckinsPriceUpdateAvailable$ = of(true);

    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = () => <any>'Price Missing Message';

    const summaryFacade = TestBed.inject(SummaryFacade);
    summaryFacade.summaryNotificationLoaded$ = of(true);
    summaryFacade.summaryNotifications$ = of(<any>{
        missingLaborCount: 1, 
        missingNetPriceCount: 1
    });
    const fixture = TestBed.inject(NotificationService);

    fixture.notifications$.pipe().subscribe((d: SummaryNotificationModel[]) => {
      expect(d.length).toEqual(3)
    });
  });

  it('should NOT count items that are the same fitting it and Size more than once', () => {
    const stateService = TestBed.inject(StateService);
    stateService.isPriceUpdateAvailable$ = of(false);
    stateService.isLuckinsPriceUpdateAvailable$ = of(false);

    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = () => <any>'Price Missing Message';

    const summaryFacade = TestBed.inject(SummaryFacade);
    summaryFacade.summaryNotificationLoaded$ = of(true);    
    summaryFacade.summaryNotifications$ = of(<any>{
        missingLaborCount: 0, 
        missingNetPriceCount: 1
    });
    const fixture = TestBed.inject(NotificationService);

    fixture.notifications$.pipe().subscribe((d: SummaryNotificationModel[]) => {
      expect(d.length).toEqual(1);
      expect(d[0].message).toEqual('1 Price Missing Message');
    });
  });

  it('should group notification of same type', () => {
    const stateService = TestBed.inject(StateService);
    stateService.isPriceUpdateAvailable$ = of(false);
    stateService.isLuckinsPriceUpdateAvailable$ = of(false);

    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = () => <any>'Price Missing Message';

    const summaryFacade = TestBed.inject(SummaryFacade);
    summaryFacade.summaryNotificationLoaded$ = of(true);    
    summaryFacade.summaryNotifications$ = of(<any>{
        missingLaborCount: 0, 
        missingNetPriceCount: 2
    });
    const fixture = TestBed.inject(NotificationService);

    fixture.notifications$.pipe().subscribe((d: SummaryNotificationModel[]) => {
      expect(d.length).toEqual(1);
      expect(d[0].message).toEqual('2 Price Missing Message');
    });
  });

  it('should NOT display the notification when there are no prices missing', () => {
    const stateService = TestBed.inject(StateService);
    stateService.isPriceUpdateAvailable$ = of(false);
    stateService.isLuckinsPriceUpdateAvailable$ = of(false);

    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = () => <any>'Price Missing Message';

    const summaryFacade = TestBed.inject(SummaryFacade);
    summaryFacade.summaryNotificationLoaded$ = of(true);
    summaryFacade.summaryNotifications$ = of(<any>{
        missingLaborCount: 0, 
        missingNetPriceCount: 0
    });

    const fixture = TestBed.inject(NotificationService);

    fixture.notifications$.pipe().subscribe((d: SummaryNotificationModel[]) => {
      expect(d.length).toEqual(0);
    });
  });

  it('should ONLY emit once notifications have been loaded', ()=> {
    const stateService = TestBed.inject(StateService);
    stateService.isPriceUpdateAvailable$ = of(false);
    stateService.isLuckinsPriceUpdateAvailable$ = of(false);

    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = () => <any>'Price Missing Message';

    const summaryFacade = TestBed.inject(SummaryFacade);
    const loadedSubject = new BehaviorSubject(false);
    summaryFacade.summaryNotificationLoaded$ = loadedSubject.asObservable();
    summaryFacade.summaryNotifications$ = of(<any>{
       missingLaborCount: 1, 
       missingNetPriceCount: 1 
    });
    const fixture = TestBed.inject(NotificationService);

    const emits = [];
    fixture.notifications$.pipe().subscribe((notification) => {
      emits.push(notification);
    });

    loadedSubject.next(true);
    expect(emits.length).toEqual(1);
  });

});