import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { ShellComponent } from './shell.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedUserInterfaceMepCardModule } from '@hcworkspace/shared/user-interface/mep-card';
import { MockService } from 'ng-mocks';
import { StateService } from '../../application-services/state.service';
import { Directive, Input } from '@angular/core';
import { of } from 'rxjs';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { CreateShopRequest } from '@hcworkspace/shared/hvac/standards/model';

@Directive({
  selector: '[mepSpinner]',
  standalone: true
})
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('ShellComponent', () => {
  let component: ShellComponent;
  let fixture: ComponentFixture<ShellComponent>;
  let mockStateService: StateService;
  let mockHvacStandardsFacade: HvacStandardsFacade;
  const translocoServiceStub: TranslocoService = <any>{
    translateObject() {
      return {};
    },
    translate(item) {
      return item;
    },
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  beforeEach(waitForAsync(() => {
    mockStateService = MockService(StateService, {
      customer$: null,
      applicationSettings$: of(<ApplicationSettings>{
        region: 'US'
      })
    });

    mockHvacStandardsFacade = MockService(HvacStandardsFacade);
    mockHvacStandardsFacade.selectedShopId$ = of('DummyShopIdInit'),

      TestBed.configureTestingModule({
        providers: [
          { provide: TranslocoService, useFactory: () => translocoServiceStub },
          { provide: HvacStandardsFacade, useValue: mockHvacStandardsFacade },
          { provide: StateService, useFactory: () => mockStateService },
        ],
        imports: [TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
              defaultLang: 'en',
            }
          }), 
          TranslocoLocaleModule, SharedUserInterfaceMepCardModule, ShellComponent, MepSpinnerDirectiveStub
        ]
      }).compileComponents();
  }));

  function initComponent() {
    fixture = TestBed.createComponent(ShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should get the region from applicationSettings$ subscription', () => {
      jest.spyOn(mockHvacStandardsFacade, 'initializeShop').mockImplementation ();
      mockStateService.applicationSettings$ = of(<ApplicationSettings>{
        region: "CA"
      }),
        initComponent();

      expect(component.region).toBe('CA');
    });
  });

  describe('ngOnInit', () => {
    const shopName = "My First Shop"
    it('for US region should have USD currency  ', () => {
      jest.spyOn(mockHvacStandardsFacade, 'initializeShop').mockImplementation ();
      const expectedShopRequest: CreateShopRequest = { name: shopName, currency: 'USD' };
      mockStateService.applicationSettings$ = of(<ApplicationSettings>{
        region: 'US'
      }),
        initComponent();

      expect(mockHvacStandardsFacade.initializeShop).toHaveBeenCalledWith(expectedShopRequest);
    });

    it('for UK region should have GBP currency  ', () => {
      jest.spyOn(mockHvacStandardsFacade, 'initializeShop').mockImplementation ();
      const expectedShopRequest: CreateShopRequest = { name: shopName, currency: 'GBP' };
      mockStateService.applicationSettings$ = of(<ApplicationSettings>{
        region: 'UK'
      }),
        initComponent();

      expect(mockHvacStandardsFacade.initializeShop).toHaveBeenCalledWith(expectedShopRequest);
    });

    it('for CA region should have CAD currency  ', () => {
      jest.spyOn(mockHvacStandardsFacade, 'initializeShop').mockImplementation ();
      const expectedShopRequest: CreateShopRequest = { name: shopName, currency: 'CAD' };
      mockStateService.applicationSettings$ = of(<ApplicationSettings>{
        region: 'CA'
      }),
        initComponent();

      expect(mockHvacStandardsFacade.initializeShop).toHaveBeenCalledWith(expectedShopRequest);
    });

    it('for CH region should have CHF currency  ', () => {
      jest.spyOn(mockHvacStandardsFacade, 'initializeShop').mockImplementation ();
      const expectedShopRequest: CreateShopRequest = { name: shopName, currency: 'CHF' };
      mockStateService.applicationSettings$ = of(<ApplicationSettings>{
        region: 'CH'
      }),
        initComponent();

      expect(mockHvacStandardsFacade.initializeShop).toHaveBeenCalledWith(expectedShopRequest);
    });
  });



});
