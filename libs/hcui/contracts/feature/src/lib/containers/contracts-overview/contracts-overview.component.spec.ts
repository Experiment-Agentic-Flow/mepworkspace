import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Contract, ContractStatus, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ContractsFacade } from '@hcworkspace/hcui/contracts/data-access';
import { ContractPanelComponent } from '@hcworkspace/hcui/contracts/ui';
import { Currency, StateService } from '@hcworkspace/utils-common';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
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
    createContract(contract: any) {},
  };

  beforeEach(
    waitForAsync(() => {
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
      const fixture = TestBed.createComponent(ContractsOverviewComponent);
      fixture.detectChanges();
      const contractsFacade = TestBed.inject(ContractsFacade);
      spyOn(contractsFacade, 'createContract');

      const contract: Contract = {
        id: '1',
        contractId: 'Contract 1',
        description: 'Description 1',
        name: 'Name 1',
        createdDate: new Date(),
        status: ContractStatus.InProgress,
        currency: Currency.USD,
        industry: DiscriminatorIndustry.Mechanical
      };
      const contractPanelComponent = fixture.debugElement
        .query(By.directive(ContractPanelComponent))
        .injector.get(ContractPanelComponent);
      contractPanelComponent.createContract.emit(contract);

      expect(contractsFacade.createContract).toHaveBeenCalledWith(contract);
    });
    it('should set GBP currency when contract is created in UK company'), () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
    stateServiceStub.isUkLicense$ = of(true);

    const fixture = TestBed.createComponent(ContractsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.contract.currency).toEqual(Currency.GBP.toString());
    }
  });
});
