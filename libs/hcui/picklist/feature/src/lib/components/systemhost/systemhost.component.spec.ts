import * as dialog from 'devextreme/ui/dialog';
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
import { Discriminator } from '@hcworkspace/data-models/estimate-models';
import { ContextSetting, PickListSetupViewModel, SystemSetupViewModel } from '@hcworkspace/hcui/picklist/data-access';
import { By } from '@angular/platform-browser';

describe('SystemhostComponent', () => {
  let component: SystemhostComponent;
  let fixture: ComponentFixture<SystemhostComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, HttpClientTestingModule, RouterTestingModule, TranslocoTestingModule],
      declarations: [
        SystemhostComponent,
        MockComponent(SystemselectorComponent),
        MockComponent(ColorselectorComponent),
        MockComponent(PicklisteditComponent)
      ],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }]
    }).compileComponents();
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
      component.onSystemSelected(<any>{ color: 'blue' });
      fixture.detectChanges();
      expect(component.systemSelected).toEqual(true);
    });

    it('should set the system color to be the nextAvailableColor when the system has no color defined and no color has been selected in the color picked.', () => {
      const system = <any>{ color: '' };
      component.nextAvailableColor = () => 'red';
      component.onSystemSelected(system);
      fixture.detectChanges();
      expect(system).toEqual({ color: 'red' });
    });

    it('should set the system color to be the color selected in the color picker when the system has no color defined', () => {
      const system = <any>{ color: '' };
      component.systemSetupViewModel.color = 'blue';
      component.nextAvailableColor = jasmine.createSpy('nextAvailableColor');
      component.onSystemSelected(system);
      expect(system).toEqual({ color: 'blue' });
    });

    it('should set systemSetupViewModel to the system passed in.', () => {
      component.onSystemSelected(<any>{ color: 'blue' });
      fixture.detectChanges();
      expect(component.systemSetupViewModel).toEqual(<any>{ color: 'blue' });
    });

    it('should set saved to false.', () => {
      component.saved = true;
      component.onSystemSelected(<any>{ color: 'blue' });
      fixture.detectChanges();
      expect(component.saved).toEqual(false);
    });
  });

  describe('onCreateNewSytem', () => {
    it('should set the systemSetupViewModel picklist items jobitem to true if the systemSetupViewModel has a jobitem', () => {
      component.systemSetupViewModel.jobItem = true;
      component.systemSetupViewModel.pickLists = [
        <PickListSetupViewModel>{ id: 'PL1', jobItem: false },
        <PickListSetupViewModel>{ id: 'PL2', jobItem: false }
      ];
      component.onCreateNewSystem({});
      fixture.detectChanges();

      expect(component.systemSetupViewModel.pickLists).toEqual([
        <PickListSetupViewModel>{ id: 'PL1', jobItem: true },
        <PickListSetupViewModel>{ id: 'PL2', jobItem: true }
      ]);
      expect(fixture.debugElement.queryAll(By.css('.materials-edit')).length).toEqual(1);
      expect(fixture.debugElement.queryAll(By.css('mep-picklistedit')).length).toEqual(2);
    });

    it('should not set the systemSetupViewModel picklist items jobitem to true if the systemSetupViewModel has no jobitem', () => {
      component.systemSetupViewModel.jobItem = false;
      component.systemSetupViewModel.pickLists = [
        <PickListSetupViewModel>{ id: 'PL1', jobItem: false },
        <PickListSetupViewModel>{ id: 'PL2', jobItem: false }
      ];

      component.onCreateNewSystem({});
      fixture.detectChanges();

      expect(component.systemSetupViewModel.pickLists).toEqual([
        <PickListSetupViewModel>{ id: 'PL1', jobItem: false },
        <PickListSetupViewModel>{ id: 'PL2', jobItem: false }
      ]);
      expect(fixture.debugElement.queryAll(By.css('.materials-edit')).length).toEqual(1);
      expect(fixture.debugElement.queryAll(By.css('mep-picklistedit')).length).toEqual(2);
    });

    it('should not visible picklist edit component when there is not picklists in system', () => {
      component.systemSetupViewModel.jobItem = false;

      component.onCreateNewSystem({});
      fixture.detectChanges();

      expect(component.saved).toEqual(true);
      expect(fixture.debugElement.queryAll(By.css('.materials-edit')).length).toEqual(0);
      expect(fixture.debugElement.queryAll(By.css('mep-picklistedit')).length).toEqual(0);
      expect(fixture.debugElement.query(By.css('#btnSaveSystem'))).toBeDefined();
      expect(fixture.debugElement.query(By.css('#btnCancelSystem'))).toBeDefined();
    });
  });

  describe('onSaveSytem', () => {
    it('should not save system if system is invalid', () => {
      spyOn(component.saveSystem, 'emit');

      component.onSaveSystem({
        validationGroup: {
          validate() {
            return {
              isValid: false
            };
          }
        }
      });

      expect(component.saveSystem.emit).not.toHaveBeenCalled();
    });

    it('should save system if system is valid', () => {
      spyOn(component.saveSystem, 'emit');
      component.systemSetupViewModel = <SystemSetupViewModel>{ id: '1', pickLists: [], jobItem: false };
      component.trackPicklistSelects = [
        <PickListSetupViewModel>{ id: '1', jobItem: true },
        <PickListSetupViewModel>{ id: '1', jobItem: false }
      ];

      component.onSaveSystem({
        validationGroup: {
          validate() {
            return {
              isValid: true
            };
          }
        }
      });

      expect(component.saveSystem.emit).toHaveBeenCalledWith(<SystemSetupViewModel>{
        id: '1',
        pickLists: [
          <PickListSetupViewModel>{ id: '1', jobItem: true },
          <PickListSetupViewModel>{ id: '1', jobItem: false }
        ],
        jobItem: false
      });
      expect(component.trackPicklistSelects).toEqual([]);
    });

    it('should save system with all picklists as jobitem when system as jobitem', () => {
      spyOn(component.saveSystem, 'emit');
      component.systemSetupViewModel = <SystemSetupViewModel>{
        id: '1',
        pickLists: [
          <PickListSetupViewModel>{ id: '1', jobItem: true },
          <PickListSetupViewModel>{ id: '1', jobItem: false }
        ],
        jobItem: true
      };

      component.onSaveSystem({
        validationGroup: {
          validate() {
            return {
              isValid: true
            };
          }
        }
      });

      expect(component.saveSystem.emit).toHaveBeenCalledWith(<SystemSetupViewModel>{
        id: '1',
        pickLists: [
          <PickListSetupViewModel>{ id: '1', jobItem: true },
          <PickListSetupViewModel>{ id: '1', jobItem: true }
        ],
        jobItem: true
      });
    });
  });

  it('should change color', () => {
    component.onColorChange('yellow');
    fixture.detectChanges();
    expect(component.systemSetupViewModel.color).toEqual('yellow');
  });

  it('should validate not taken', () => {
    const func = (name: string, picklistId: string): boolean => true;
    component.beforeSavingSystem = func;
    const res = component.validateCallBackSystemNotTaken({ value: 'kaboom' });
    expect(res).toBe(true);
  });

  describe('addMaterial', () => {
    it('should add first material', () => {
      component.addMaterial();
      expect(component.systemSetupViewModel.pickLists.length).toBe(1);
    });

    it('should set the discriminator for picklist based on parent system', () => {
      const system: SystemSetupViewModel = <any>{
        pickLists: null,
        discriminator: Discriminator.US
      };
      component.nextAvailableColor = () => {
        return 'blue';
      };
      component.onSystemSelected(system);
      component.saved = true;
      fixture.detectChanges();

      (fixture.debugElement.query(By.css('#btnAddMaterialNew')).nativeElement as HTMLButtonElement).click();
      fixture.detectChanges();

      expect(component.systemSetupViewModel.pickLists[0].discriminator).toBe(system.discriminator);
    });
  });

  describe('onRemovePicklistSelected', () => {
    it('should remove selected picklist', () => {
      component.systemSetupViewModel.pickLists = [
        <PickListSetupViewModel>{ id: '1' },
        <PickListSetupViewModel>{ id: '2' }
      ];
      component.trackPicklistSelects = [<PickListSetupViewModel>{ id: '1' }, <PickListSetupViewModel>{ id: '2' }];

      component.onRemovePicklistSelected({}, 1);

      expect(component.systemSetupViewModel.pickLists.length).toEqual(1);
      expect(component.systemSetupViewModel.pickLists[0].id).toEqual('1');
      expect(component.trackPicklistSelects.length).toEqual(1);
      expect(component.trackPicklistSelects[0].id).toEqual('1');
    });
  });

  describe('isPicklistNameValid', () => {
    it('should validate name', () => {
      const res = component.isPicklistNameValid('booya');
      fixture.detectChanges();
      expect(res).toBe(true);
    });

    it('should return invalid when more than one picklist', () => {
      component.trackPicklistSelects = [
        <PickListSetupViewModel>{ id: '1', name: '1' },
        <PickListSetupViewModel>{ id: '1', name: '2' },
        <PickListSetupViewModel>{ id: '2', name: '2' }
      ];

      expect(component.isValidPicklist('1')).toBeFalsy();
    });
  });

  describe('onPicklistSelectedChanged', () => {
    it('should update picklist when already selected picklist', () => {
      component.trackPicklistSelects = [<PickListSetupViewModel>{ id: '1' }, <PickListSetupViewModel>{ id: '2' }];
      const picklist = <PickListSetupViewModel>{ id: '1', name: '1', tid: '1' };

      component.onPicklistSelectedChanged(picklist, picklist, 0);

      expect(component.trackPicklistSelects[0]).toEqual(picklist);
    });

    it('should add picklist when new selected picklist', () => {
      component.trackPicklistSelects = [<PickListSetupViewModel>{ id: '1' }, <PickListSetupViewModel>{ id: '2' }];
      const picklist = <PickListSetupViewModel>{ id: '3', name: '3', tid: '3' };

      component.onPicklistSelectedChanged(picklist, picklist, 2);

      expect(component.trackPicklistSelects.length).toEqual(3);
      expect(component.trackPicklistSelects[2]).toEqual(picklist);
    });
  });
});
