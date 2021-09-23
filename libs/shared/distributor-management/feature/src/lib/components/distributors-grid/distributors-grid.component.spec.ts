import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';

import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DistributorsGridComponent } from './distributors-grid.component';
import { DistributorsGridConfig } from './configuration/distributors-grid.config';
import { By } from '@angular/platform-browser';
import { NoDistributorsComponent } from '../no-distributors/no-distributors.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('DistributorsGridComponent', () => {
  let component: DistributorsGridComponent;
  let fixture: ComponentFixture<DistributorsGridComponent>;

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
        ],
        schemas: [NO_ERRORS_SCHEMA]
      }).compileComponents();

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    })
  );

  it('should create', () => {
    expect(component).toBeTruthy();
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
      DistributorsGridComponent.prototype.ngOnInit = () => {};

      component.hasDistributors = true;
      fixture.detectChanges();

      const noDistributors = fixture.debugElement.query(By.directive(NoDistributorsComponent));
      expect(noDistributors).toBeNull();
    });
  });
});
