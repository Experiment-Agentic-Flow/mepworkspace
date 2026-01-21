import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffAuditTrailMasterDetailFactoryComponent } from './takeoff-audit-trail-master-detail-factory.component';
import { By } from '@angular/platform-browser';
import { MockComponents } from 'ng-mocks';
import { TakeoffAuditTrailAssemblyDetailGridComponent } from '../takeoff-audit-trail-assembly-detail-grid/takeoff-audit-trail-assembly-detail-grid.component';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { TakeoffAuditTrailTypicalDetailGridComponent } from '../takeoff-audit-trail-typical-detail-grid/takeoff-audit-trail-typical-detail-grid.component';
import { ChangeDetectorRef, provideZoneChangeDetection } from '@angular/core';

fdescribe('TakeoffAuditTrailMasterDetailFactoryComponent', () => {
  let component: TakeoffAuditTrailMasterDetailFactoryComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailMasterDetailFactoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        TakeoffAuditTrailMasterDetailFactoryComponent,
        ...MockComponents(TakeoffAuditTrailAssemblyDetailGridComponent, TakeoffAuditTrailTypicalDetailGridComponent),
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAuditTrailMasterDetailFactoryComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('', () => {
    
  })

  it('should ONLY show the assmebly detail grid if the row is an assembly', () => {
    component.rowData = <any>{
      data: {
        isAssembly: true,
      },
    };

    fixture.detectChanges();

    const assemblyDetailGridComponent = queryAssemblyDetailGridElement(fixture);
    const typicalDetailGridComponent = queryTypicalDetailGridElement(fixture);

    expect(assemblyDetailGridComponent).toBeTruthy();
    expect(typicalDetailGridComponent).toBeFalsy();
  });

  it('should ONLY show the typical detail grid if the row is a typical', () => {
    component.rowData = <any>{
      data: {
        isAssembly: false,
        catalog: Catalog.Typical,
      },
    };

    fixture.detectChanges();

    const typicalDetailGridElement = queryTypicalDetailGridElement(fixture);
    const assemblyDetailGridElement = queryAssemblyDetailGridElement(fixture);

    expect(assemblyDetailGridElement).toBeFalsy();
    expect(typicalDetailGridElement).toBeTruthy();

    //expect(typicalDetailGridElement.injector.get(TakeoffAuditTrailTypicalDetailGridComponent)).toBe(component.rowData);
  });

  it('should not show the assmebly detail or the typical grid grid if the row is not an assembly or a typical', () => {
    component.rowData = <any>{
      data: {
        isAssembly: false,
      },
    };

    fixture.detectChanges();
    const assemblyDetailGridComponent = queryAssemblyDetailGridElement(fixture);
    const typicalDetailGridComponent = queryTypicalDetailGridElement(fixture);

    expect(assemblyDetailGridComponent).toBeFalsy();
    expect(typicalDetailGridComponent).toBeFalsy();
  });
});

function queryTypicalDetailGridElement(fixture: ComponentFixture<TakeoffAuditTrailMasterDetailFactoryComponent>) {
  return fixture.debugElement.query(By.directive(TakeoffAuditTrailTypicalDetailGridComponent));
}

function queryAssemblyDetailGridElement(fixture: ComponentFixture<TakeoffAuditTrailMasterDetailFactoryComponent>) {
  return fixture.debugElement.query(By.directive(TakeoffAuditTrailAssemblyDetailGridComponent));
}
