import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { Contract, ContractStatus } from '@hcworkspace/data-models/estimate-models';
import { ContractsFacade } from '@hcworkspace/hcui/contracts/data-access';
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
      };
      const contractPanelComponent = fixture.debugElement
        .query(By.directive(ContractPanelComponent))
        .injector.get(ContractPanelComponent);
      contractPanelComponent.createContract.emit(contract);

      expect(contractsFacade.createContract).toHaveBeenCalledWith(contract);
    });
  });
});
