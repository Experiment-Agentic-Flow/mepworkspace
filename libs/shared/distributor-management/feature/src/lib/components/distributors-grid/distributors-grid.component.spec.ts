import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';

import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DistributorsGridComponent } from './distributors-grid.component';
import { DistributorsGridConfig } from './configuration/distributors-grid.config';
import { By } from '@angular/platform-browser';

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
        declarations: [DistributorsGridComponent, MockComponent(MEPGridComponent)],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: DistributorsGridConfig, useFactory: () => gridConfigStub },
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
});
