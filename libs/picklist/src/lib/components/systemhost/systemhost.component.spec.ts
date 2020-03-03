import * as dialog from 'devextreme/ui/dialog';
import { SystemSetupViewModel, PickListSetupViewModel } from '@hcworkspace/persist';
import { SystemselectorComponent } from './../systemselector/systemselector.component';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SystemhostComponent } from './systemhost.component';
import { RouterTestingModule } from '@angular/router/testing';
import { MockComponent } from 'ng-mocks';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { PicklisteditComponent } from '../picklistedit/picklistsedit.component';
import { ColorselectorComponent } from '@hcworkspace/share';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { ContextSetting, Discriminator } from '@hcworkspace/data-models/estimate-models';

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
    translate() { },
    config: {
      availableLangs: ['ro-ro'],
      defaultLang: 'ro-ro',
      reRenderOnLangChange: false
    },
    getActiveLang() { },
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
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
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

  describe('onSystemSelected', () => {

    it('should set systemSelected to true', () => {
      
      component.onSystemSelected(<any>{color: "blue"});
      fixture.detectChanges();
      expect(component.systemSelected).toEqual(true);
    });

    it('should set the system color to be the nextAvailableColor when the system has no color defined and no color has been selected in the color picked.', () => {
      
      const system = <any>{color: ""}
      component.nextAvailableColor = () => { return "red"}
      component.onSystemSelected(system);
      fixture.detectChanges();
      expect(system).toEqual({color: "red"});
    });

    it('should set the system color to be the color selected in the color picker when the system has no color defined', () => {
      
      const system = <any>{color: ""}
      component.systemSetupViewModel.color = "blue";
      component.nextAvailableColor = jasmine.createSpy('nextAvailableColor');
      component.onSystemSelected(system);
      expect(system).toEqual({color: "blue"});
    });

    it('should set systemSetupViewModel to the system passed in.', () => {
      
      component.onSystemSelected(<any>{color: "blue"});
      fixture.detectChanges();
      expect(component.systemSetupViewModel).toEqual(<any>{color: "blue"});
    });

    it('should set saved to false.', () => {
      component.saved = true;
      component.onSystemSelected(<any>{color: "blue"});
      fixture.detectChanges();
      expect(component.saved).toEqual(false);
    });


  });

  describe('onCreateNewSytem', () => {
    it('should set the systemSetupViewModel picklist items jobitem to true if the systemSetupViewModel has a jobitem', () => {
      component.systemSetupViewModel.jobItem = true;
      component.systemSetupViewModel.pickLists = <any>[
        { id: "PL1", jobItem: false },
        { id: "PL2", jobItem: false }
      ]
      component.onCreateNewSystem({});      
      expect(component.systemSetupViewModel.pickLists).toEqual(<any>[
        { id: "PL1", jobItem: true },
        { id: "PL2", jobItem: true }
      ]);
    });

    it('should not set the systemSetupViewModel picklist items jobitem to true if the systemSetupViewModel has no jobitem', () => {
      component.systemSetupViewModel.jobItem = false;
      component.systemSetupViewModel.pickLists = <any>[
        { id: "PL1", jobItem: false },
        { id: "PL2", jobItem: false }
      ]
      component.onCreateNewSystem({});      
      expect(component.systemSetupViewModel.pickLists).toEqual(<any>[
        { id: "PL1", jobItem: false },
        { id: "PL2", jobItem: false }
      ]);
    });

    it('should set saved to true', () => {
      component.systemSetupViewModel.jobItem = false;
      component.onCreateNewSystem({});      
      expect(component.saved).toEqual(true);
    });
  });

  describe('onSaveSytem', () => {
    it('should emit saveSystem if validation passes', () => {
      const spy = spyOn(component.saveSystem, 'emit');
      component.onSaveSystem({
        validationGroup: {
          validate(){
            return {
              isValid: true
            }
          }
        }
      });
      fixture.detectChanges();
      expect(spy).toHaveBeenCalled();
    });

    it('should not emit if validation fails', () => {
      const spy = spyOn(component.saveSystem, 'emit');
      component.onSaveSystem({
        validationGroup: {
          validate(){
            return {
              isValid: false
            }
          }
        }
      });
      fixture.detectChanges();
      expect(spy).not.toHaveBeenCalled();
    });
    
    it('should set the systemSetupViewModel picklist to the trackPickListSelects if estimate doesnt have a jobitem and validation passed', () => {
      component.trackPicklistSelects = <any>[
        { id: "TPL1"},
        { id: "TPL2"}
      ]
      component.systemSetupViewModel.jobItem = false;
      component.systemSetupViewModel.pickLists = undefined;
      
      component.onSaveSystem({
        validationGroup: {
          validate(){
            return {
              isValid: true
            }
          }
        }
      });      
      expect(component.systemSetupViewModel.pickLists).toEqual(<any>[
        { id: "TPL1"},
        { id: "TPL2"}
      ]);
    });

    it('should set the trackPickListSelects array to empty if validation passed', () => {
      component.trackPicklistSelects = <any>[
        { id: "TPL1"},
        { id: "TPL2"}
      ]
      component.systemSetupViewModel.jobItem = false;
           
      component.onSaveSystem({
        validationGroup: {
          validate(){
            return {
              isValid: true
            }
          }
        }
      });      
      expect(component.trackPicklistSelects).toEqual(<any>[ ]);
    });

    it('should not set the trackPickListSelects array to empty if validation failed', () => {
      component.trackPicklistSelects = <any>[
        { id: "TPL1"},
        { id: "TPL2"}
      ]
      component.systemSetupViewModel.jobItem = false;
           
      component.onSaveSystem({
        validationGroup: {
          validate(){
            return {
              isValid: false
            }
          }
        }
      });      
      expect(component.trackPicklistSelects).toEqual( <any>[
        { id: "TPL1"},
        { id: "TPL2"}
      ]);
    });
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
        validate() {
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
    const func = (name: string, picklistId: string): boolean => true;
    component.beforeSavingSystem = func;
    const res = component.validateCallBackSystemNotTaken({ 'value': 'kaboom' });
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
