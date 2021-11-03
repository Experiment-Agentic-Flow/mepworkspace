import * as dialog from 'devextreme/ui/dialog';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { SystemUpdateComponent } from './system-update.component';
import { DomSanitizer, By } from '@angular/platform-browser';
import { Component, Input } from '@angular/core';
import { DevextremeTestDoublesModule, DxTextBoxTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
import { ScheduleItemsFacade } from '@hcworkspace/schedule-items';
import { of } from 'rxjs';
import { Discriminator } from '@hcworkspace/data-models/estimate-models';
import { AptrinsicService } from '@hcworkspace/gainsight';
import { TranslocoModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ContextSetting, PickListSetupViewModel, SystemSetupViewModel } from '@hcworkspace/hcui/picklist/data-access';

const originalCustomDialog = dialog.custom;

@Component({ selector: 'mep-materialinstall', template: '' })
class MepMaterialInstallTestDoubleComponent {
  @Input() materialInstallList;
  @Input() selectedMaterial;
  @Input() selectedInstall;
}

@Component({ selector: 'mep-colorselector', template: '' })
class MepColorSelectorTestDoubleComponent {
  @Input() systemColor;
}

@Component({ selector: 'mep-picklistedit', template: '' })
class MeppicklisteditDoubleComponent {
  @Input() tenantPicklistsForEstimate;
  @Input() selectedPicklistId;
  @Input() used;
  @Input() beforeSavingPicklist;
}

@Component({ selector: 'mep-picklisteditjobitem', template: '' })
class MeppicklisteditJobItemDoubleComponent {
  @Input() picklistsForEstimate;
  @Input() selectedSystem;
}

const scheduleItemsFacade: ScheduleItemsFacade = <any>{
  SelectedScheduleItems$: of([])
};

describe('SystemUpdateComponent', () => {
  let component: SystemUpdateComponent;
  let fixture: ComponentFixture<SystemUpdateComponent>;
  let mockAptrinsic: AptrinsicService;

  mockAptrinsic = <AptrinsicService>{
    aptrinsicTrack(event, params) {}
  };

  beforeEach(waitForAsync(() => {
    (dialog as any).custom = originalCustomDialog;

    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, TranslocoModule, TranslocoLocaleModule.init()],
      declarations: [
        SystemUpdateComponent,
        MepMaterialInstallTestDoubleComponent,
        MepColorSelectorTestDoubleComponent,
        MeppicklisteditDoubleComponent,
        MeppicklisteditJobItemDoubleComponent
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ScheduleItemsFacade, useValue: scheduleItemsFacade },
        { provide: AptrinsicService, useFactory: () => mockAptrinsic },
        {
          provide: DomSanitizer,
          useValue: {
            sanitize: () => 'safeString',
            bypassSecurityTrustUrl: () => 'safeString'
          }
        }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemUpdateComponent);
    component = fixture.componentInstance;
    // handle inputs
    component.isUpdate = false;
    component.systemForEstimate = {
      id: '123',
      context: ContextSetting.Estimate,
      estimateId: null,
      name: null,
      color: null,
      measurementSystem: null,
      createdDate: null,
      modifiedDate: null,
      delete: false,
      pickLists: [
        {
          id: '123',
          context: ContextSetting.Estimate,
          name: 'copper',
          used: false,
          imageBase64: null,
          estimateId: null,
          tid: null,
          createdDate: null,
          modifiedDate: null,
          jobItem: false,
          discriminator: Discriminator.US
        }
      ],
      update: false, // used in app to indicate if this object is in update mode
      jobItem: false,
      originalSeedSystemId: null,
      discriminator: Discriminator.US
    };

    const tenantPicklistsForEstimateVar = new Array<PickListSetupViewModel>();
    component.tenantPicklistsForEstimate = tenantPicklistsForEstimateVar;
    component.beforeSavingSystem = (systemName: string, id: string) => false;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('saveChanges', () => {
    it('should save on submit', () => {
      let saved: SystemSetupViewModel = component.systemForEstimate;
      component.saveChanges.subscribe((data: SystemSetupViewModel) => {
        saved = data;
      });
      expect(saved.id).toEqual('123');
    });
  });

  describe('cancelUpdate', () => {
    it('should emit on cancel', () => {
      let cancelled = false;
      component.cancelUpdate.subscribe(() => {
        cancelled = true;
      });
      const event = jasmine.createSpyObj('event', ['stopPropagation']);
      component.onCancel(event);
      fixture.detectChanges();
      expect(component.isHovering === false);
      expect(cancelled).toBe(true);
    });
  });

  describe('onColorChange', () => {
    it('should change color', () => {
      component.onColorChange('yellow');
      fixture.detectChanges();
      expect(component.systemForEstimate.color).toEqual('yellow');
    });
  });

  describe('onRemovePicklistSelected', () => {
    it('should remove the material', () => {
      const expected = 0;
      component.onRemovePicklistSelected(0, 0);
      fixture.detectChanges();
      expect(component.systemForEstimate.pickLists.length).toEqual(expected);
    });
  });

  describe('onSaveSystem ', () => {
    it('should emit if validation passes', () => {
      const spy = spyOn(component.saveChanges, 'emit');
      component.onSaveSystem({
        validationGroup: {
          validate() {
            return {
              isValid: true
            };
          }
        }
      });
      fixture.detectChanges();
      expect(spy).toHaveBeenCalled();
    });

    it('should not emit if validation fails', () => {
      component.systemForEstimate.jobItem = true;
      const spy = spyOn(component.saveChanges, 'emit');
      component.onSaveSystem({
        validationGroup: {
          validate() {
            return {
              isValid: false
            };
          }
        }
      });
      fixture.detectChanges();
      expect(spy).not.toHaveBeenCalled();
    });

    it('should set the estimate picklist  to the trackPickListSelects if estimate doesnt have a jobitem and validation passed', () => {
      component.trackPicklistSelects = <any>[{ id: 'TPL1' }, { id: 'TPL2' }];
      component.systemForEstimate.jobItem = false;
      component.systemForEstimate.pickLists = undefined;

      component.onSaveSystem({
        validationGroup: {
          validate() {
            return {
              isValid: true
            };
          }
        }
      });
      expect(component.systemForEstimate.pickLists).toEqual(<any>[{ id: 'TPL1' }, { id: 'TPL2' }]);
    });

    it('should NOT set the trackPickListSelects array to empty if validation passed (we need that data)', () => {
      component.trackPicklistSelects = <any>[{ id: 'TPL1' }, { id: 'TPL2' }];
      component.systemForEstimate.jobItem = false;

      component.onSaveSystem({
        validationGroup: {
          validate() {
            return {
              isValid: true
            };
          }
        }
      });
      expect(component.trackPicklistSelects).toEqual(<any>[{ id: 'TPL1' }, { id: 'TPL2' }]);
    });

    it('should not set the trackPickListSelects array to empty if validation failed', () => {
      component.trackPicklistSelects = <any>[{ id: 'TPL1' }, { id: 'TPL2' }];
      component.systemForEstimate.jobItem = false;

      component.onSaveSystem({
        validationGroup: {
          validate() {
            return {
              isValid: false
            };
          }
        }
      });
      expect(component.trackPicklistSelects).toEqual(<any>[{ id: 'TPL1' }, { id: 'TPL2' }]);
    });
  });

  describe('removeSystemForEstimate', () => {
    it('should delete the system when click remove from dialog', (done) => {
      const confirmSpy = ((dialog as any).custom = jasmine.createSpy('custom').and.callFake(() => {
        return {
          show: () => {
            return Promise.resolve(true);
          },
        };
      }));
      const deleteSystemSpy = spyOn(component.deleteSystem, 'emit');
      component.isUpdate = true;
      fixture.detectChanges();

      const btnRemoveSystemTop = fixture.debugElement.query(By.css('#btnRemoveSystemTop'))
        .nativeElement as HTMLButtonElement;
      btnRemoveSystemTop.click();
      fixture.detectChanges();

      const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
      expect(confirmSpy).toHaveBeenCalled();
      expect(dialogButtons[0].onClick(null)).toBeFalsy();
      expect(dialogButtons[1].elementAttr).toEqual({ class: 'modal-delete-button' });
      expect(dialogButtons[1].onClick(null)).toBeTruthy();

      component.systemForEstimate.id = '1';
      const showFunc = {
        show: (): Promise<boolean> => {
          return Promise.resolve(true);
        }
      };
      confirmSpy.and.returnValue(showFunc);
      const showSpyOn = spyOn(showFunc, 'show').and.callThrough();

      btnRemoveSystemTop.click();
      fixture.detectChanges();

      expect(showSpyOn).toHaveBeenCalled();
      showSpyOn.calls.mostRecent().returnValue.then(() => {
        fixture.detectChanges();
        expect(deleteSystemSpy).toHaveBeenCalledWith('1');
        done();
      });
    });

    it('should not delete the system when click cancel from dialog', (done) => {
      const confirmSpy = ((dialog as any).custom = jasmine.createSpy('custom').and.callFake(() => {
        return {
          show: () => {
            return Promise.resolve(false);
          },
        };
      }));
      const deleteSystemSpy = spyOn(component.deleteSystem, 'emit');
      component.isUpdate = true;
      fixture.detectChanges();

      const btnRemoveSystemTop = fixture.debugElement.query(By.css('#btnRemoveSystemTop'))
        .nativeElement as HTMLButtonElement;
      btnRemoveSystemTop.click();
      fixture.detectChanges();

      component.systemForEstimate.id = '1';
      const showFunc = {
        show: (): Promise<boolean> => {
          return Promise.resolve(false);
        }
      };
      confirmSpy.and.returnValue(showFunc);
      const showSpyOn = spyOn(showFunc, 'show').and.callThrough();

      btnRemoveSystemTop.click();
      fixture.detectChanges();

      expect(showSpyOn).toHaveBeenCalled();
      showSpyOn.calls.mostRecent().returnValue.then(() => {
        fixture.detectChanges();
        expect(deleteSystemSpy).not.toHaveBeenCalled();
        done();
      });
    });
  });

  describe('validateCallBackSystemNotTaken', () => {
    it('should validate not taken', () => {
      const func = (name: string, picklistId: string): boolean => true;
      component.beforeSavingSystem = func;
      const res = component.validateCallBackSystemNotTaken({ value: 'a' });
      fixture.detectChanges();
      expect(res).toBe(true);
    });
  });

  describe('addMaterial', () => {
    it('should set the discriminator for picklist based on parent system', () => {
      component.addMaterial(null);
      expect(component.systemForEstimate.pickLists[0].discriminator).toBe(component.systemForEstimate.discriminator);
      expect(component.systemForEstimate.pickLists[1].discriminator).toBe(component.systemForEstimate.discriminator);
    });
  });

  describe('moveSelectedScheduleItems', () => {
    it('moveSelectedScheduleItems should emit', () => {
      const testModel: SystemSetupViewModel = {
        id: 'id',
        context: ContextSetting.Estimate,
        estimateId: 'est id',
        name: 'string',
        color: 'string',
        createdDate: null,
        modifiedDate: null,
        delete: false,
        pickLists: [],
        update: false, // used in app to indicate if this object is in update mode
        jobItem: false,
        measurementSystem: null,
        originalSeedSystemId: 'string',
        discriminator: Discriminator.US
      };
      component.systemForEstimate = testModel;

      spyOn(component.moveScheduleItems, 'emit');
      component.moveSelectedScheduleItems(testModel);

      expect(component.moveScheduleItems.emit).toHaveBeenCalledWith(testModel);
    });

    it('moveSelectedScheduleItems should stop event propogation on mouse event', () => {
      const event: MouseEvent = new MouseEvent('mouseup', { bubbles: true });
      const event2: any = {
        stopPropagation() {}
      };
      const aptrinsicService = TestBed.inject(AptrinsicService) as AptrinsicService;
      aptrinsicService.SI_MoveScheduleItems = 'SI_MoveScheduleItems';
      aptrinsicService.ListNum = 'ListNum';
      aptrinsicService.Action = 'Action';
      component.selectedScheduleItems = [];
      spyOn(event, 'stopPropagation');
      spyOn(event2, 'stopPropagation');
      spyOn(aptrinsicService, 'aptrinsicTrack');

      component.moveSelectedScheduleItems(event);
      expect(event.stopPropagation).toHaveBeenCalled();
      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith('SI_MoveScheduleItems', {
        ['ListNum']: 0,
        ['Action']: 'Click'
      });

      component.moveSelectedScheduleItems(event2);
      expect(event2.stopPropagation).not.toHaveBeenCalled();
      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith('SI_MoveScheduleItems', {
        ['ListNum']: 0,
        ['Action']: 'Drag'
      });
    });
  });

  describe('ngAfterContentChecked', () => {
    it('should page scroll to the remove button position', () => {
      component.isUpdate = true;
      component.scrolledRemoveBtn = false;
      const removeButton = document.createElement('button');
      document.getElementById = jasmine
        .createSpy('getElementById')
        .withArgs('btnRemoveSystemTop')
        .and.returnValue(removeButton);
      removeButton.scrollIntoView = jasmine.createSpy('scrollIntoView');

      component.ngAfterContentChecked();

      expect(component.scrolledRemoveBtn).toBeTruthy();
      expect(removeButton.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'center' });
    });
  });

  describe('determineSystemUsed', () => {
    it('should disable the remove button and make system name textbox as readonly', () => {
      fixture = TestBed.createComponent(SystemUpdateComponent);
      component = fixture.componentInstance;
      component.isUpdate = true;
      component.systemForEstimate = <SystemSetupViewModel>{
        id: '123',
        context: ContextSetting.Estimate,
        estimateId: null,
        name: null,
        color: null,
        measurementSystem: null,
        createdDate: null,
        modifiedDate: null,
        delete: false,
        pickLists: [
          {
            id: '123',
            context: ContextSetting.Estimate,
            name: 'copper',
            used: true,
            imageBase64: null,
            estimateId: null,
            tid: null,
            createdDate: null,
            modifiedDate: null,
            jobItem: false,
            discriminator: Discriminator.US
          }
        ],
        update: false, // used in app to indicate if this object is in update mode
        jobItem: false,
        originalSeedSystemId: null,
        discriminator: Discriminator.US
      };
      component.tenantPicklistsForEstimate = new Array<PickListSetupViewModel>();
      component.beforeSavingSystem = (systemName: string, id: string) => false;

      //ngOnInit
      fixture.detectChanges();

      //systemUsed
      fixture.detectChanges();

      expect(
        fixture.debugElement.query(By.css('#txtSystemName')).injector.get(DxTextBoxTestDoubleComponent).readOnly
      ).toBeTruthy();
      expect(
        (fixture.debugElement.query(By.css('#btnRemoveSystemTop')).nativeElement as HTMLButtonElement).disabled
      ).toBeTruthy();
    });
  });

  describe('onPicklistSelectedChanged', () => {
    it('should select picklist', () => {
      const newPicklist: PickListSetupViewModel = {
        id: '123',
        context: ContextSetting.Estimate,
        name: 'iron',
        used: null,
        imageBase64: null,
        estimateId: null,
        tid: null,
        createdDate: null,
        modifiedDate: null,
        jobItem: false,
        discriminator: null
      };

      component.onPicklistSelectedChanged(newPicklist, newPicklist, 0);

      expect(component.trackPicklistSelects[0].name).toEqual('iron');
    });

    it('should push the picklist to track', () => {
      const newPicklist: PickListSetupViewModel = {
        id: '123',
        context: ContextSetting.Estimate,
        name: 'iron',
        used: null,
        imageBase64: null,
        estimateId: null,
        tid: null,
        createdDate: null,
        modifiedDate: null,
        jobItem: false,
        discriminator: null
      };
      component.invalidValidationGroup = { validate: () => {} };
      component.invalidValidationGroup.validate = jasmine.createSpy('validate');

      component.onPicklistSelectedChanged(newPicklist, newPicklist, 1);

      expect(component.trackPicklistSelects.length).toEqual(2);
      expect(component.trackPicklistSelects[0].name).toEqual('copper');
      expect(component.trackPicklistSelects[1].name).toEqual('iron');
      expect(component.invalidValidationGroup.validate).toHaveBeenCalled();
    });
  });

  describe('isPicklistNameValid', () => {
    it('should validate picklist name', () => {
      const res = component.isPicklistNameValid('booya');
      fixture.detectChanges();
      expect(res).toBe(true);
    });

    it('should return invalid when have more than one picklist', () => {
      component.trackPicklistSelects = [<PickListSetupViewModel>{ tid: '1' }, <PickListSetupViewModel>{ tid: '1' }];
      expect(component.isValidPicklist('1')).toBeFalsy();
    });
  });

  describe('synchronizeTrackPicklists', () => {
    it('synchronizeTrackPicklists should set trackPicklists to the current set of picklists', () => {
      const expected = 2;
      const newPicklist = { ...component.systemForEstimate[0], id: '456' };
      component.systemForEstimate.pickLists.push(newPicklist);
      component.synchronizeTrackPicklists(false);
      fixture.detectChanges();
      expect(component.systemForEstimate.pickLists.length).toEqual(expected);
    });

    it('synchronizeTrackPicklists should set isCancelInProgress to false if called with false', () => {
      const expected = false;
      component.isCancelInProgress = true;
      component.synchronizeTrackPicklists(false);
      fixture.detectChanges();
      expect(component.isCancelInProgress).toEqual(expected);
    });

    it('should not change the cancel progress status when synchronize picklists cancel in progress', () => {
      component.isCancelInProgress = true;
      component.synchronizeTrackPicklists(true);
      expect(component.isCancelInProgress).toBeTruthy();
    });
  });
});
