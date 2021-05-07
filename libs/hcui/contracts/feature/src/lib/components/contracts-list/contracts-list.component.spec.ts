import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MEPGridComponent } from '@hcworkspace/hcui/shared/ui';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ContractsListColumnDefinition } from './configuration/contracts-list-column-definition';
import { ContractsListComponent } from './contracts-list.component';
import { MockComponent } from 'ng-mocks';
import { ContractsDataAccessConfig } from '@hcworkspace/hcui/contracts/data-access';
import { HttpClientTestingModule } from '@angular/common/http/testing';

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
        creationDate: {
          dataField: 'creationDate',
        },
        status: {
          dataField: 'status',
        },
      };

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule, TranslocoLocaleModule.init(), HttpClientTestingModule],
        declarations: [ContractsListComponent, MockComponent(MEPGridComponent)],
        providers: [
          { provide: ContractsListColumnDefinition, useFactory: () => contractsListColumnDefinitionStub },
          { provide: ContractsDataAccessConfig, useValue: {} },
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
});
