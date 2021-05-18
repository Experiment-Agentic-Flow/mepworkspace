import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MEPGridComponent } from '@hcworkspace/hcui/shared/ui';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ContractsListColumnDefinition } from './configuration/contracts-list-column-definition';
import { ContractsListComponent } from './contracts-list.component';
import { MockComponent, MockService } from 'ng-mocks';
import { ContractsFacade } from '@hcworkspace/hcui/contracts/data-access';
import { EMPTY, of, Subject } from 'rxjs';
import { Contract, ContractStatus } from '@hcworkspace/data-models/estimate-models';

describe('ContractsListComponent', () => {
  beforeEach(
    waitForAsync(() => {
      const contractsListColumnDefinitionStub = {
        id: {
          dataField: 'id',
        },
        name: {
          dataField: 'name',
        },
        description: {
          dataField: 'description',
        },
        createdDate: {
          dataField: 'createdDate',
        },
        status: {
          dataField: 'status',
        },
      };

      const contractsFacadeStub = MockService(ContractsFacade, {
        contracts$: EMPTY,
        selectContract(id: string) {},
      });

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
        declarations: [ContractsListComponent, MockComponent(MEPGridComponent)],
        providers: [
          { provide: ContractsListColumnDefinition, useFactory: () => contractsListColumnDefinitionStub },
          { provide: ContractsFacade, useFactory: () => contractsFacadeStub },
        ],
      });
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(ContractsListComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('Grid Configuration', () => {
    it('should prevent sorting, reordering, and resizing', () => {
      const fixture = TestBed.createComponent(ContractsListComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid.gridOptions.sorting.mode).toBe('none');
      expect(mepGrid.gridOptions.allowColumnReordering).toBe(false);
      expect(mepGrid.gridOptions.allowColumnResizing).toBe(false);
    });
  });

  describe('Grid DataSource', () => {
    it('should show no data text if there is empty datasource', () => {
      const fixture = TestBed.createComponent(ContractsListComponent);
      fixture.detectChanges();

      expect(fixture.componentInstance.gridOptions.noDataText).toEqual('No data found.');
    });

    it('should load datasource', () => {
      const contractsFacade = TestBed.inject(ContractsFacade);
      const contracts: Contract[] = [
        {
          id: '1',
          contractId: 'Contract 1',
          description: 'Description 1',
          name: 'Name 1',
          createdDate: new Date(),
          status: ContractStatus.InProgress,
        },
        {
          id: '2',
          contractId: 'Contract 2',
          description: 'Description 2',
          name: 'Name 2',
          createdDate: new Date(),
          status: ContractStatus.Complete,
        },
      ];
      contractsFacade.contracts$ = of(contracts);

      const fixture = TestBed.createComponent(ContractsListComponent);
      fixture.detectChanges();

      expect(fixture.componentInstance.gridOptions.dataSource).toEqual(contracts);
    });

    it('should stop load datasource stream on component destroy', () => {
      const contracts: Contract[] = [
        {
          id: '1',
          contractId: 'Contract 1',
          description: 'Description 1',
          name: 'Name 1',
          createdDate: new Date(),
          status: ContractStatus.InProgress,
        },
        {
          id: '2',
          contractId: 'Contract 2',
          description: 'Description 2',
          name: 'Name 2',
          createdDate: new Date(),
          status: ContractStatus.Complete,
        },
      ];
      const contractsFacade = TestBed.inject(ContractsFacade);
      const contractsSubject = new Subject<Contract[]>();
      contractsFacade.contracts$ = contractsSubject.asObservable();

      const fixture = TestBed.createComponent(ContractsListComponent);
      fixture.detectChanges();

      contractsSubject.next([contracts[0]]);

      fixture.destroy();
      contractsSubject.next(contracts);

      expect((fixture.componentInstance.gridOptions.dataSource as any[]).length).toEqual(1);
    });
  });

  describe('Select Contract', () => {
    it('should clear the selected contract when component initialize', () => {
      //Arrange
      const contractFacade = TestBed.inject(ContractsFacade);
      spyOn(contractFacade, 'selectContract');

      //Act
      const fixture = TestBed.createComponent(ContractsListComponent);
      fixture.detectChanges();

      //Assert
      expect(contractFacade.selectContract).toHaveBeenCalledWith(undefined);
    });

    it('should set the selected contract when grid row selection change', () => {
      //Arrange
      const contractFacade = TestBed.inject(ContractsFacade);
      spyOn(contractFacade, 'selectContract');

      //Act
      const fixture = TestBed.createComponent(ContractsListComponent);
      fixture.detectChanges();
      fixture.componentInstance.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] });

      //Assert
      expect(contractFacade.selectContract).toHaveBeenCalledWith('1');
    });
  });
});
