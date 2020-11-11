import { MockComponent } from 'ng-mocks';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { of } from 'rxjs';
import { DataGridConfigFactory } from '../../../regional-grid-configurations/data-grid-config-factory';
import { DataGridType } from '../../../regional-grid-configurations/data-grid-type';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { CommonGridTemplatesComponent } from '../shared/common-grid-templates/common-grid-templates.component';
import { GridConfig } from '../../../models/grid-config';
import { TakeoffAuditTrailNorthAmericaMechanicalComponent } from './takeoff-audit-trail-north-america-mechanical.component';

describe('TakeoffAuditTrailNorthAmericaMechanicalComponent', () => {
  let component: TakeoffAuditTrailNorthAmericaMechanicalComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailNorthAmericaMechanicalComponent>;

  const estimatesFacadeStub = <any>{
    get currency$() {
      return of();
    }
  };

  const dataGridConfigFactoryStub = <any>{
    getGridConfig() {
      return {
        columnDefinitions: []
      };
    }
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [TakeoffAuditTrailNorthAmericaMechanicalComponent, MockComponent(CommonGridTemplatesComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: DataGridConfigFactory, useFactory: () => dataGridConfigFactoryStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAuditTrailNorthAmericaMechanicalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should retrive the grid configuration', () => {
    const dataGridConfigFactory: DataGridConfigFactory = TestBed.inject(DataGridConfigFactory);
    const dataGridConfigFactorySpy = spyOn(dataGridConfigFactory, 'getGridConfig').and.returnValue({
      columnDefinitions: []
    } as GridConfig);

    const translocoService: TranslocoService = TestBed.inject(TranslocoService);

    fixture = TestBed.createComponent(TakeoffAuditTrailNorthAmericaMechanicalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(dataGridConfigFactorySpy).toHaveBeenCalledWith(DataGridType.NAMechanical, translocoService);
  });
});
