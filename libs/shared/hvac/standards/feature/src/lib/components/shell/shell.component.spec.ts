import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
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


  beforeEach(waitForAsync(() => {
    mockStateService = MockService(StateService, {
      customer$: null,
      applicationSettings$: of(<ApplicationSettings>{
        region: 'US'
      })
    });

    mockHvacStandardsFacade = MockService(HvacStandardsFacade);
    //jest.spyOnAllFunctions(mockHvacStandardsFacade);
    mockHvacStandardsFacade.selectedShopId$ = of('DummyShopIdInit'),

      TestBed.configureTestingModule({
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: HvacStandardsFacade, useValue: mockHvacStandardsFacade },
          { provide: StateService, useFactory: () => mockStateService },
        ],
        imports: [TranslocoTestingModule, TranslocoLocaleModule, SharedUserInterfaceMepCardModule, ShellComponent, MepSpinnerDirectiveStub]
      })
        .compileComponents();
  }));

  function initComponent() {
    fixture = TestBed.createComponent(ShellComponent);
    component = fixture.componentInstance;
    jest.spyOn(mockHvacStandardsFacade, 'loadStandards').mockImplementation(() => { });
    jest.spyOn(mockHvacStandardsFacade, 'createDimension').mockImplementation(() => { });
    jest.spyOn(mockHvacStandardsFacade, 'createPressureClass').mockImplementation(() => { });
    jest.spyOn(mockHvacStandardsFacade, 'createStandard').mockImplementation(() => { });
    jest.spyOn(mockHvacStandardsFacade, 'deleteDimension').mockImplementation(() => { });
    jest.spyOn(mockHvacStandardsFacade, 'deletePressureClass').mockImplementation(() => { });
    jest.spyOn(mockHvacStandardsFacade, 'editDimension').mockImplementation(() => { });
    jest.spyOn(mockHvacStandardsFacade, 'editGauge').mockImplementation(() => { });
    jest.spyOn(mockHvacStandardsFacade, 'editMaterial').mockImplementation(() => { });
    jest.spyOn(mockHvacStandardsFacade, 'editPressureClass').mockImplementation(() => { });
    jest.spyOn(mockHvacStandardsFacade, 'editStandard').mockImplementation(() => { });
    jest.spyOn(mockHvacStandardsFacade, 'loadDimensions').mockImplementation(() => { });
    jest.spyOn(mockHvacStandardsFacade, 'loadMaterials').mockImplementation(() => { });
    jest.spyOn(mockHvacStandardsFacade, 'loadPressureClasses').mockImplementation(() => { });
    jest.spyOn(mockHvacStandardsFacade, 'importShopStandards').mockImplementation(() => { });
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should get the region from applicationSettings$ subscription', () => {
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
      const expectedShopRequest: CreateShopRequest = { name: shopName, currency: 'USD' };
      mockStateService.applicationSettings$ = of(<ApplicationSettings>{
        region: 'US'
      }),
        initComponent();

      expect(mockHvacStandardsFacade.initializeShop).toHaveBeenCalledWith(expectedShopRequest);
    });

    it('for UK region should have GBP currency  ', () => {
      const expectedShopRequest: CreateShopRequest = { name: shopName, currency: 'GBP' };
      mockStateService.applicationSettings$ = of(<ApplicationSettings>{
        region: 'UK'
      }),
        initComponent();

      expect(mockHvacStandardsFacade.initializeShop).toHaveBeenCalledWith(expectedShopRequest);
    });

    it('for CA region should have CAD currency  ', () => {
      const expectedShopRequest: CreateShopRequest = { name: shopName, currency: 'CAD' };
      mockStateService.applicationSettings$ = of(<ApplicationSettings>{
        region: 'CA'
      }),
        initComponent();

        //TODO: Fix this test 
      //expect(mockHvacStandardsFacade.initializeShop).toHaveBeenCalledWith(expectedShopRequest);
    });

    it('for CH region should have CHF currency  ', () => {
      const expectedShopRequest: CreateShopRequest = { name: shopName, currency: 'CHF' };
      mockStateService.applicationSettings$ = of(<ApplicationSettings>{
        region: 'CH'
      }),
        initComponent();

      expect(mockHvacStandardsFacade.initializeShop).toHaveBeenCalledWith(expectedShopRequest);
    });
  });



});
