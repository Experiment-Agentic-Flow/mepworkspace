import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { defaultPrimaryButtonToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';

import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DistributorsGridComponent } from './distributors-grid.component';
import { DistributorsGridConfig } from './configuration/distributors-grid.config';
import { NoDistributorsComponent } from '../no-distributors/no-distributors.component';
import { Distributor, DistributorManagementFacade } from '@hcworkspace/shared/distributor-management/data-access';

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
        declarations: [
          DistributorsGridComponent,
          MockComponent(MEPGridComponent),
          MockComponent(NoDistributorsComponent),
        ],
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

    it('should show info graphic when there is no data in the grid', () => {
      const translation: TranslocoService = TestBed.inject(TranslocoService);
      spyOn(translation, 'translate');

      component.hasDistributors = false;
      fixture.detectChanges();

      const noDistributors = fixture.debugElement
        .query(By.directive(NoDistributorsComponent))
        .injector.get(NoDistributorsComponent);
      expect(noDistributors).toBeDefined();
      expect(noDistributors.title).toEqual('en.distributorManagement.noDistributorConnections.title');
      expect(noDistributors.message).toEqual('en.distributorManagement.noDistributorConnections.message');
    });

    it('should not show info graphic when data exists in the grid', () => {
      component.hasDistributors = true;
      fixture.detectChanges();

      const noDistributors = fixture.debugElement.query(By.directive(NoDistributorsComponent));
      expect(noDistributors).toBeNull();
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
