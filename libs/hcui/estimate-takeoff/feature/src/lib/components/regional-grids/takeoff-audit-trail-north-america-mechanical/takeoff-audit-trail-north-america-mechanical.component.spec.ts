import { MockComponent } from 'ng-mocks';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DataGridConfigFactory } from '../../../regional-grid-configurations/data-grid-config-factory';
import { DataGridRegion } from '../../../regional-grid-configurations/data-grid-region';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { CommonGridTemplatesComponent } from '../shared/common-grid-templates/common-grid-templates.component';
import { GridConfig } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { TakeoffAuditTrailNorthAmericaMechanicalComponent } from './takeoff-audit-trail-north-america-mechanical.component';

describe('TakeoffAuditTrailNorthAmericaMechanicalComponent', () => {
  let component: TakeoffAuditTrailNorthAmericaMechanicalComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailNorthAmericaMechanicalComponent>;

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
      providers: [{ provide: DataGridConfigFactory, useFactory: () => dataGridConfigFactoryStub }]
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

    fixture = TestBed.createComponent(TakeoffAuditTrailNorthAmericaMechanicalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(dataGridConfigFactorySpy).toHaveBeenCalledWith(DataGridRegion.NAMechanical);
  });
});
