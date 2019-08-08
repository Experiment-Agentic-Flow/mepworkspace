import { ContextSetting, PersistConfigService } from '@hcworkspace/persist';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SystemselectorComponent } from './systemselector.component';
import { NgSelectComponent } from '@ng-select/ng-select';
import { MockComponent } from 'ng-mocks';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RestSystemService } from '@hcworkspace/persist';
import { RouterTestingModule } from '@angular/router/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { LogsFacade } from '@hcworkspace/logger';
 class MockRestServiceStub {
  constructor() {   }
 }

describe('SystemselectorComponent', () => {
  let component: SystemselectorComponent;
  let fixture: ComponentFixture<SystemselectorComponent>;

  const mockRestService = new MockRestServiceStub();

  beforeEach(async(() => {

    const logsFacade: LogsFacade = <any> {
      get allLogs$() {return;},
      loadUserLogs() {},
      saveLog(op, msg) {}
    }

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, FormsModule, ReactiveFormsModule, RouterTestingModule, DevextremeTestDoublesModule],
      declarations: [
        SystemselectorComponent,
        MockComponent(NgSelectComponent)
      ],
      providers: [
        { provide: RestSystemService, useValue: mockRestService },
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: LogsFacade, useFactory: () => logsFacade},
        { provide: PersistConfigService, useValue: {} }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemselectorComponent);
    component = fixture.componentInstance;
    component.systems = [{
      id: '123',
      context: ContextSetting.Estimate,
      estimateId: null,
      name: null,
      color: null,
      measurementSystem: null,
      createdDate: null,
      modifiedDate: null,
      delete: false,
      pickLists: null,
      update: false, // used in app to indicate if this object is in update mode
      jobItem: false,
      originalSeedSystemId: null
    }]
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit on change', () => {
    let called = false;
    component.systemSelected.subscribe( x => {
      called = true;
    });
    component.onChange('cookies');
    expect(called).toBe(true);
  });

  it('should set system name on search', () => {
    const changeArgs = {"term": "cookies", "items": {} }
    component.onSearch(changeArgs);
    fixture.detectChanges();
    expect(component.newSystemName).toEqual('cookies');
  });

  it('should hide the popup on cancel', () => {
    component.form = <any>{ instance: { resetValues() {} } };
    component.onCancel();
    fixture.detectChanges();
    expect(component.popupVisible).toBeFalsy();
  });

  it('if the form submit it must emit', () => {
    let called = false;
    component.newSystem = {name: 'cookies'};
    component.form = <any>{ instance: { resetValues() {} } };

    component.systemSelected.subscribe(x => {
      called = true;
      expect(called).toBe(true);
    });
    component.onFormSubmit();

  });


});
