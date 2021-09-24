import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { By } from '@angular/platform-browser';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DistributorsGridComponent } from './distributors-grid.component';
import { DistributorsGridConfig } from './configuration/distributors-grid.config';
import { Router } from '@angular/router';
import { defaultPrimaryButtonToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { Distributor, DistributorManagementFacade } from '@hcworkspace/shared/distributor-management/data-access';
import { EMPTY, of } from 'rxjs';

describe('DistributorsGridComponent', () => {
  let component: DistributorsGridComponent;
  let fixture: ComponentFixture<DistributorsGridComponent>;
  let distributorManagementFacadeStub: DistributorManagementFacade;

  beforeEach(
    waitForAsync(() => {
      const mockGridOptions = <MEPGridOptions>{
        columns: [{ dataField: 'distributorId' }],
        editing: {},
      };

      const gridConfigStub = MockService(DistributorsGridConfig, {
        getGridOptions: () => {
          return mockGridOptions;
        },
      });

      const routerStub = MockService(Router);
      
      distributorManagementFacadeStub = <any>{
        myDistributors$: EMPTY,
        loadMyDistributors() {},
      };

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule],
        declarations: [DistributorsGridComponent, MockComponent(MEPGridComponent)],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: DistributorsGridConfig, useFactory: () => gridConfigStub },
          { provide: Router, useFactory: () => routerStub },
          { provide: DistributorManagementFacade, useFactory: () => distributorManagementFacadeStub },
        ],
      }).compileComponents();

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    })
  );

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load all MyDistributors', (done) => {
    const dummyDistributors: Distributor[] = <any>[
      {
        distributorId: '1',
        distributorName: 'Distributor one',
      },
      {
        distributorId: '2',
        distributorName: 'Distributor two',
      },
    ];
    distributorManagementFacadeStub.myDistributors$ = of(<any>dummyDistributors);

    const fixture = TestBed.createComponent(DistributorsGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    fixture.whenStable().then(() => {
      expect(component.gridOptions.dataSource).toEqual(dummyDistributors);
      done();
    });
  });

  describe('Grid configuration', () => {
    it('should not allow grid editing', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.editing.allowUpdating).toBeFalsy();
    });

    it('should show no data text if grid is empty', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.noDataText).toEqual('No data found.');
    });
  });

  describe('add distributor', () => {
    it('should display the add distributor button in the toolbar', () => {
      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.items).toEqual(
        jasmine.arrayContaining([jasmine.objectContaining({ ...defaultPrimaryButtonToolbarItem })])
      );
    });

    it('should route to the add distributor page when the add distributor button is clicked', () => {
      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      component.gridOptions.toolbarOptions.items[0].itemClicked(null);

      expect(router.navigate).toHaveBeenCalledWith(['mydistributors/add']);
    });
  });
});
