import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffAuditTrailMasterDetailFactoryComponent } from './takeoff-audit-trail-master-detail-factory.component';
import { By } from '@angular/platform-browser';
import { MockComponent } from 'ng-mocks';
import { TakeoffAuditTrailAssemblyDetailGridComponent } from '../takeoff-audit-trail-assembly-detail-grid/takeoff-audit-trail-assembly-detail-grid.component';

describe.only('TakeoffAuditTrailMasterDetailFactoryComponent', () => {
  let component: TakeoffAuditTrailMasterDetailFactoryComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailMasterDetailFactoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TakeoffAuditTrailMasterDetailFactoryComponent, MockComponent(TakeoffAuditTrailAssemblyDetailGridComponent)],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAuditTrailMasterDetailFactoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('expand assembly details grid', () => {
    it('should show the assmebly detail grid if the row is an assembly', () => {
      component.rowData = <any>{
        data: {
          isAssembly: true,
        },
      };

      fixture.detectChanges();
      const debugElement = fixture.debugElement;
      const assemblyDetailGridComponent = debugElement.query(By.css('mep-takeoff-audit-trail-assembly-detail-grid'));
      expect(assemblyDetailGridComponent).toBeTruthy();
    });

    it('should not show the assmebly detail grid if the row is not an assembly', () => {
      component.rowData = <any>{
        data: {
          isAssembly: false,
        },
      };

      fixture.detectChanges();
      const debugElement = fixture.debugElement;
      const assemblyDetailGridComponent = debugElement.query(By.css('mep-takeoff-audit-trail-assembly-detail-grid'));
      expect(assemblyDetailGridComponent).toBeFalsy();
    });
  });
});
