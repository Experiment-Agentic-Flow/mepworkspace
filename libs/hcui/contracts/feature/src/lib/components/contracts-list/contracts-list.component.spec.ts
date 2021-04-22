import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MEPGridComponent } from '@hcworkspace/hcui/shared/ui';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MEPGridOptionsDirective } from 'libs/hcui/shared/ui/src/lib/components/mep-grid/configuration/mep-grid-options.directive';
import { ContractsListColumnDefinition } from './configuration/contracts-list-column-definition';
import { ContractsListComponent } from './contracts-list.component';
import { MockComponent, MockService } from 'ng-mocks';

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
        imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
        declarations: [ContractsListComponent, MockComponent(MEPGridComponent)],
        providers: [{ provide: ContractsListColumnDefinition, useFactory: () => contractsListColumnDefinitionStub }],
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
