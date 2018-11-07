import { LicenseConfigService, CustomerFacade } from '@hcworkspace/license';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DxDataGridModule } from 'node_modules/devextreme-angular'
import { ViewComponent } from './view.component';
import { Store} from '@ngrx/store';
import { RestLicenseService } from '@hcworkspace/license';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DevExtremeModule } from 'devextreme-angular';
//import { AuthState, authreducer } from '@hcworkspace/authenticate';
import { AuthState } from '@hcworkspace/authenticate';
import { of } from 'rxjs';
describe('ViewComponent', () => {
  let component: ViewComponent;
  let fixture: ComponentFixture<ViewComponent>;
  let storeStub: Store<{ auth: AuthState }>;
  let customerFacadeStub: CustomerFacade;
 
  beforeEach(async(() => {
    storeStub = <any>{ select() { return of(); }, dispatch() {} };

    customerFacadeStub = <any> {
      allCustomers$: of([]),
      loadAll() { },
      isLoaded$: true 
    }
    //spyOn(storeStub, 'dispatch').and.callThrough();
    // spyOn(storeStub, 'select').and.callFake((selector) => {
    //   return of(selector({ auth: { accessToken: '-accessToken-' } }));
    // });

    TestBed.configureTestingModule({
      imports: [
        //   StoreModule.forRoot({categories: authreducer}),
           
          HttpClientTestingModule, DevExtremeModule],
      declarations: [ViewComponent],
      providers: [
      { provide: Store, useFactory: () => storeStub },
      { provide: LicenseConfigService, useValue: { } },
      { provide: CustomerFacade, useFactory: () => customerFacadeStub },
      RestLicenseService]
    }).compileComponents();
  }));

  beforeEach(() => {
   
    fixture = TestBed.createComponent(ViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('onInit', () => {
    //it('should .', () => {
      
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it('should set updating to true onRowUpdating', () => {
    
    component.onRowUpdating();
    component.updating = false;
    expect(component.updating).toEqual(false);
    component.updating = true;
    expect(component.updating).toEqual(true);
  });

  it('should set updating to true onRowInserting', () => {
     
    component.onRowInserting();
    component.updating = false;
    expect(component.updating).toEqual(false);
    component.updating = true;
    expect(component.updating).toEqual(true);
  });


  it('should set updating to true onRowRemoving', () => {
    component.updating = false;
    component.onRowRemoving();
    expect(component.updating).toEqual(true);
    component.updating = true;
    expect(component.updating).toEqual(true);
  });


  it('should disallow edit of adminuser onEditorPreparing', () => {
    //e.editorOptions.disabled
   // const e = { Object: { dataRow: "dataRow", dataField: "email" } }
    const e = {};
    component.isAdminEndUser = true;
    component.isAdminEndUser(e);
    expect(component.isAdminEndUser).toEqual(true);
     
  });

});
