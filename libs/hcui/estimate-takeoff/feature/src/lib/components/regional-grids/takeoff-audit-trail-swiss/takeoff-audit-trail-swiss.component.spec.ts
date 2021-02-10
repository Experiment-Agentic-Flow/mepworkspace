import { MockComponent } from 'ng-mocks';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DataGridConfigFactory } from '../../../regional-grid-configurations/data-grid-config-factory';
import { DataGridRegion } from '../../../regional-grid-configurations/data-grid-region';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { TakeoffAuditTrailSwissComponent } from './takeoff-audit-trail-swiss.component';
import { CommonGridTemplatesComponent } from '../shared/common-grid-templates/common-grid-templates.component';
import { GridConfig } from '@hcworkspace/hcui/estimate-takeoff/data-access';

describe('TakeoffAuditTrailChComponent', () => {
  let component: TakeoffAuditTrailSwissComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailSwissComponent>;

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
      declarations: [TakeoffAuditTrailSwissComponent, MockComponent(CommonGridTemplatesComponent)],
      providers: [{ provide: DataGridConfigFactory, useFactory: () => dataGridConfigFactoryStub }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAuditTrailSwissComponent);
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

    fixture = TestBed.createComponent(TakeoffAuditTrailSwissComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(dataGridConfigFactorySpy).toHaveBeenCalledWith(DataGridRegion.Swiss);
  });
});
