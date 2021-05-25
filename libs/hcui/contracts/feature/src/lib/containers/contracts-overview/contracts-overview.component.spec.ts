import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Contract, ContractStatus, DiscriminatorIndustry, Region } from '@hcworkspace/data-models/estimate-models';
import { ContractsFacade } from '@hcworkspace/hcui/contracts/data-access';
import { Currency } from '@hcworkspace/utils-common';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ContractPanelComponent } from '../../components/contract-panel/contract-panel.component';
import { ContractsListComponent } from '../../components/contracts-list/contracts-list.component';
import { ContractsOverviewComponent } from './contracts-overview.component';

describe('ContractsOverviewComponent', () => {
  let contractsFacadeStub: ContractsFacade;

  contractsFacadeStub = <any>{
    openPanel() {},
    closePanel() {},
    get isBusy$() {
      return of();
    },
    get isPanelOpen$() {
      return of(true);
    },
    get alterActionContactStatus$() {
      return of();
    },
    createContract(contract: Contract) {},
  };

  beforeEach(
    waitForAsync(() => {
      const stateServiceStub = MockService(StateService);

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule],
        declarations: [
          ContractsOverviewComponent,
          MockComponent(ContractsListComponent),
          MockComponent(ContractPanelComponent),
        ],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: ContractsFacade, useValue: contractsFacadeStub },
          { provide: StateService, useValue: stateServiceStub },
        ],
      }).compileComponents();
    })
  );

  it('should create', () => {
    spyOnProperty(contractsFacadeStub, 'isBusy$').and.returnValue(of(false));
    spyOnProperty(contractsFacadeStub, 'isPanelOpen$').and.returnValue(of(false));

    const fixture = TestBed.createComponent(ContractsOverviewComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should display the create contract panel when the create contract button is clicked', () => {
    const stateService = TestBed.inject(StateService);
    stateService.industry$ = EMPTY;
    stateService.region$ = EMPTY;
    spyOnProperty(contractsFacadeStub, 'isPanelOpen$').and.returnValue(of(true));
    const fixture = TestBed.createComponent(ContractsOverviewComponent);
    fixture.detectChanges();

    const createNewContract = fixture.debugElement.query(By.css('#createNewContract'))
      .nativeElement as HTMLButtonElement;
    createNewContract.click();
    fixture.detectChanges();

    const createContractPanel = fixture.debugElement.query(By.directive(ContractPanelComponent))
      .componentInstance as ContractPanelComponent;

    expect(createContractPanel.opened).toBeTruthy();
  });

  it('should close the contacts side panel', () => {
    const fixture = TestBed.createComponent(ContractsOverviewComponent);
    spyOn(contractsFacadeStub, 'closePanel');
    fixture.componentInstance.onPanelClosed();
    expect(contractsFacadeStub.closePanel).toHaveBeenCalledTimes(1);
  });

  describe('onCreateContract', () => {
    it('should create new contract', () => {
      const stateService = TestBed.inject(StateService);
      stateService.industry$ = of(DiscriminatorIndustry.Mechanical);
      stateService.region$ = of('US');
      const fixture = TestBed.createComponent(ContractsOverviewComponent);
      fixture.detectChanges();
      const contractsFacade = TestBed.inject(ContractsFacade);
      spyOn(contractsFacade, 'createContract');

      const contract = {
        id: '1',
        contractId: 'Contract 1',
        description: 'Description 1',
        name: 'Name 1',
        createdDate: new Date(),
        status: ContractStatus.InProgress,
        currency: Currency.USD,
        industry: DiscriminatorIndustry.Mechanical,
      };
      const contractPanelComponent = fixture.debugElement.query(By.directive(ContractPanelComponent)).componentInstance;
      contractPanelComponent.createContract.emit(contract);

      expect(contractsFacade.createContract).toHaveBeenCalledWith(contract);
    });

    describe('Contract Currency', () => {
      [
        { region: 'UK', expectedCurrency: Currency.GBP },
        { region: 'US', expectedCurrency: Currency.USD },
        { region: 'CH', expectedCurrency: Currency.CHF },
      ].forEach((testCase) => {
        it(`should set the contract currency for the correct region`, () => {
          const stateService = TestBed.inject(StateService);
          stateService.industry$ = of(undefined);
          stateService.region$ = of(<Region>testCase.region);
          const contractsFacade = TestBed.inject(ContractsFacade);
          spyOn(contractsFacade, 'createContract');

          const fixture = TestBed.createComponent(ContractsOverviewComponent);
          fixture.detectChanges();

          const contract = {
            currency: undefined,
            industry: undefined,
          };
          const contractPanelComponent = fixture.debugElement.query(By.directive(ContractPanelComponent))
            .componentInstance;

          contractPanelComponent.createContract.emit(contract);

          expect(contractsFacade.createContract).toHaveBeenCalledWith(
            jasmine.objectContaining({ currency: testCase.expectedCurrency })
          );
        });
      });
    });

    it(`should set the contract industry`, () => {
      const stateService = TestBed.inject(StateService);
      stateService.industry$ = of(DiscriminatorIndustry.Electrical);
      stateService.region$ = of(undefined);
      const contractsFacade = TestBed.inject(ContractsFacade);
      spyOn(contractsFacade, 'createContract');

      const fixture = TestBed.createComponent(ContractsOverviewComponent);
      fixture.detectChanges();

      const contract = {
        currency: undefined,
        industry: undefined,
      };
      const contractPanelComponent = fixture.debugElement.query(By.directive(ContractPanelComponent)).componentInstance;

      contractPanelComponent.createContract.emit(contract);

      expect(contractsFacade.createContract).toHaveBeenCalledWith(
        jasmine.objectContaining({ industry: DiscriminatorIndustry.Electrical })
      );
    });
  });
});
