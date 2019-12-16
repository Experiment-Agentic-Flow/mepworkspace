import * as dialog from 'devextreme/ui/dialog';
import {  ContextSetting, SystemSetupViewModel, PickListSetupViewModel } from '@hcworkspace/persist';
import { SystemselectorComponent } from './../systemselector/systemselector.component';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SystemhostComponent } from './systemhost.component';
import { RouterTestingModule } from '@angular/router/testing';
import { MockComponent } from 'ng-mocks';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { PicklisteditComponent } from '../picklistedit/picklistsedit.component';
import { ColorselectorComponent } from '@hcworkspace/share';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { Discriminator } from '@hcworkspace/adminpicklist';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';

class MockRestServiceStub {
  constructor() {
  }
}

describe('SystemhostComponent', () => {
  let component: SystemhostComponent;
  let fixture: ComponentFixture<SystemhostComponent>;

  const mockRestService = new MockRestServiceStub();
  const translocoServiceStub: TranslocoService = <any>{
    translateObject() { return <any>{ removeSystemTitle: "Remove system", removeSystemQuestion: "Remove system?" } },
    translate() {},
    config: {
      availableLangs: ['ro-ro'],
      defaultLang: 'ro-ro',
      reRenderOnLangChange: false
    },
    getActiveLang() {},
    langChanges$: of()
  }
  
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, HttpClientTestingModule, RouterTestingModule, TranslocoTestingModule],
      declarations: [
        SystemhostComponent,
        // MockSystemSeletorComponent,
        MockComponent(SystemselectorComponent),
        MockComponent(ColorselectorComponent),
        MockComponent(PicklisteditComponent)
      ],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub }
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemhostComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit on cancel', () => {
    let called = false;
    component.cancelSystemEdit.subscribe(() => {
      called = true;
    });
    component.onCancel();
    expect(called).toBe(true);
  });

  it('should select a system', () => {
    const system: SystemSetupViewModel = {
      id: '0',
      context: ContextSetting.Estimate,
      estimateId: null,
      name: null,
      color: 'black',
      measurementSystem: null,
      createdDate: null,
      modifiedDate: null,
      delete: false,
      pickLists: null,
      update: false, // used in app to indicate if this object is in update mode
      jobItem: false,
      originalSeedSystemId: null,
      discriminator: null
    };
    component.onSystemSelected(system);
    fixture.detectChanges();
    expect(component.systemSelected).toBe(true);
  });


  it('should change color', () => {
    component.onColorChange('yellow');
    fixture.detectChanges();
    expect(component.systemSetupViewModel.color).toEqual('yellow');
  });

  it('should remove the pickListSetupViewModel', () => {
    let pickListSetupViewModel: PickListSetupViewModel;
    const translocoService: TranslocoService = TestBed.get(TranslocoService);

    pickListSetupViewModel = {
      id: '123',
      context: ContextSetting.Estimate,
      name: null,
      used: false,
      imageBase64: null,
      estimateId: null,
      tid: null,
      createdDate: null,
      modifiedDate: null,
      jobItem: false,
      discriminator: null
    }
    const confirmSpy = spyOn(dialog, 'custom').and.callThrough();
    const translationSpy = spyOn(translocoService, 'translate');

    const expected = 0;
    component.removeSystemNew();
    fixture.detectChanges();

    expect(confirmSpy).toHaveBeenCalled();
    expect(translationSpy).toHaveBeenCalledTimes(2);
  });

  it('should emit on save', () => {
    const spy = spyOn(component.saveSystem, 'emit');
    component.onSaveSystem({
      validationGroup: {
        validate(){
          return {
            isValid: Boolean
          }
        }
      }
    });
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
  });

  it('should validate name', () => {
    const res = component.isPicklistNameValid('booya');
    fixture.detectChanges();
    expect(res).toBe(true);
  });

  it('should add first material', () => {
    component.addMaterial();
    expect(component.systemSetupViewModel.pickLists.length).toBe(1);
  });

  it('should validate not taken', () => {
    const func =  (name: string, picklistId: string) : boolean => true;
    component.beforeSavingSystem = func;
    const res = component.validateCallBackSystemNotTaken( {'value': 'kaboom'});
    expect(res).toBe(true);
  });

  it('should set the discriminator for picklist based on parent system', () => {
    const system: SystemSetupViewModel = <any>{
      pickLists: null,
      discriminator: Discriminator.US
    };

    component.nextAvailableColor = () => {
      return "blue";
    }
    component.onSystemSelected(system);
    
    component.addMaterial();

    expect(component.systemSetupViewModel.pickLists[0].discriminator).toBe(system.discriminator);
  })

});
