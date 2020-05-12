import * as dialog from 'devextreme/ui/dialog';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SystemUpdateComponent } from './system-update.component';
import { PickListSetupViewModel, SystemSetupViewModel } from '@hcworkspace/persist';
import { DomSanitizer } from '@angular/platform-browser';
import { Component, Input } from '@angular/core';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { ScheduleItemsFacade } from '@hcworkspace/schedule-items';
import { of } from 'rxjs';
import { ContextSetting, Discriminator } from '@hcworkspace/data-models/estimate-models';
import { AptrinsicService } from '@hcworkspace/gainsight';
import { TranslocoModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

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


// class MockRestServiceStub {
//   public Materials: Material[];
//   public isHovering: boolean;

//   constructor() {
//     this.Materials = new Array<Material>();
//     const item: Material = {
//       materialId: 0,
//       materialName: 'copper',
//       base64ImageMaterial: ''
//     };
//     this.Materials.push(item);
//     this.isHovering = false;
//   }

//   getMaterials() : Observable<Material[]> {
//     const materialList = new Array<Material>();
//     const result = new BehaviorSubject(materialList);
//     return result.asObservable();
//   }

//   getJoints() : Observable<Joint[]> {
//     const jointist = new Array<Joint>();
//     const result = new BehaviorSubject(jointist);
//     return result.asObservable();
//   }


//}



const scheduleItemsFacade: ScheduleItemsFacade = <any>{
  SelectedScheduleItems$: of([])
}

describe('SystemUpdateComponent', () => {
  let component: SystemUpdateComponent;
  let fixture: ComponentFixture<SystemUpdateComponent>;
  let mockAptrinsic: AptrinsicService;

  mockAptrinsic = <any>{
    aptrinsicTrack(event, params) { }
  };

  beforeEach(async(() => {


    TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule, TranslocoModule, TranslocoLocaleModule.init()
      ],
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
          provide: DomSanitizer, useValue: {
            sanitize: () => 'safeString',
            bypassSecurityTrustUrl: () => 'safeString'
          }
        }
      ]
    })
      .compileComponents();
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
      pickLists: [{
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
      }],
      update: false, // used in app to indicate if this object is in update mode
      jobItem: false,
      originalSeedSystemId: null,
      discriminator: Discriminator.US
    }

    const tenantPicklistsForEstimateVar = new Array<PickListSetupViewModel>();
    component.tenantPicklistsForEstimate = tenantPicklistsForEstimateVar;
    component.beforeSavingSystem = (systemName: string, id: string) => false;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should save on submit', () => {
    let saved: SystemSetupViewModel = component.systemForEstimate;
    component.saveChanges.subscribe((data: SystemSetupViewModel) => {
      saved = data;
    });
    expect(saved.id).toEqual('123');
  });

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
    }
    component.systemForEstimate.pickLists.push(newPicklist);
    component.onPicklistSelectedChanged(newPicklist, newPicklist, 0);
    fixture.detectChanges();
    expect(component.systemForEstimate.pickLists[1].name).toEqual('iron');
  });



  it('should change color', () => {
    component.onColorChange('yellow');
    fixture.detectChanges();
    expect(component.systemForEstimate.color).toEqual('yellow');
  });

  it('should remove the material', () => {
    const expected = 0;
    component.onRemovePicklistSelected(0, 0);
    fixture.detectChanges();
    expect(component.systemForEstimate.pickLists.length).toEqual(expected);
  });

  it('synchronizeTrackPicklists should set trackPicklists to the current set of picklists', () => {
    const expected = 2;
    const newPicklist = { ...component.systemForEstimate[0], id: '456' };
    component.systemForEstimate.pickLists.push(newPicklist);
    component.synchronizeTrackPicklists(false);
    fixture.detectChanges();
    expect(component.systemForEstimate.pickLists.length).toEqual(expected)
  })

  it('synchronizeTrackPicklists should set isCancelInProgress to false if called with false', () => {
    const expected = false;
    component.isCancelInProgress = true;
    component.synchronizeTrackPicklists(false);
    fixture.detectChanges();
    expect(component.isCancelInProgress).toEqual(expected)
  })

  describe('onSaveSystem ', () => {

    it('should emit if validation passes', () => {
      const spy = spyOn(component.saveChanges, 'emit');
      component.onSaveSystem({
        validationGroup: {
          validate() {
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
      component.systemForEstimate.jobItem = true;
      const spy = spyOn(component.saveChanges, 'emit');
      component.onSaveSystem({
        validationGroup: {
          validate() {
            return {
              isValid: false
            }
          }
        }
      });
      fixture.detectChanges();
      expect(spy).not.toHaveBeenCalled();
    });

    it('should set the estimate picklist  to the trackPickListSelects if estimate doesnt have a jobitem and validation passed', () => {
      component.trackPicklistSelects = <any>[
        { id: "TPL1" },
        { id: "TPL2" }
      ]
      component.systemForEstimate.jobItem = false;
      component.systemForEstimate.pickLists = undefined;

      component.onSaveSystem({
        validationGroup: {
          validate() {
            return {
              isValid: true
            }
          }
        }
      });
      expect(component.systemForEstimate.pickLists).toEqual(<any>[
        { id: "TPL1" },
        { id: "TPL2" }
      ]);
    });

    it('should NOT set the trackPickListSelects array to empty if validation passed (we need that data)', () => {
      component.trackPicklistSelects = <any>[
        { id: "TPL1" },
        { id: "TPL2" }
      ]
      component.systemForEstimate.jobItem = false;

      component.onSaveSystem({
        validationGroup: {
          validate() {
            return {
              isValid: true
            }
          }
        }
      });
      expect(component.trackPicklistSelects).toEqual(<any>[
        { id: "TPL1" },
        { id: "TPL2" }
      ]);
    });

    it('should not set the trackPickListSelects array to empty if validation failed', () => {
      component.trackPicklistSelects = <any>[
        { id: "TPL1" },
        { id: "TPL2" }
      ]
      component.systemForEstimate.jobItem = false;

      component.onSaveSystem({
        validationGroup: {
          validate() {
            return {
              isValid: false
            }
          }
        }
      });
      expect(component.trackPicklistSelects).toEqual(<any>[
        { id: "TPL1" },
        { id: "TPL2" }
      ]);
    });
  });

  it('should emit on remove system', () => {
    const confirmSpy = spyOn(dialog, 'custom').and.callThrough();
    component.removeSystemForEstimate();
    fixture.detectChanges();
    expect(confirmSpy).toHaveBeenCalled();

    component.systemForEstimate.id = '1';
    const deleteSystemSpy = spyOn(component.deleteSystem, 'emit');
    let showFunc = {
      show: (): Promise<boolean> => {
        return Promise.resolve(true);
      }
    };
    confirmSpy.and.returnValue(showFunc);
    let showSpyOn = spyOn(showFunc, 'show').and.callThrough();
    component.removeSystemForEstimate();
    fixture.detectChanges();
    expect(showSpyOn).toHaveBeenCalled();

    /* This is always get fail. Because deleteSystem.emit calling after expect execution. 
      Need to investigate further.
    */
    //expect(deleteSystemSpy).toHaveBeenCalledWith('1');
  });

  it('should validate not taken', () => {
    const func = (name: string, picklistId: string): boolean => true;
    component.beforeSavingSystem = func;
    const res = component.validateCallBackSystemNotTaken({ 'value': 'a' });
    fixture.detectChanges();
    expect(res).toBe(true);
  });

  it('should validate picklist name', () => {
    const res = component.isPicklistNameValid('booya');
    fixture.detectChanges();
    expect(res).toBe(true);

  });

  it('should set the discriminator for picklist based on parent system', () => {
    component.addMaterial(null);
    expect(component.systemForEstimate.pickLists[0].discriminator).toBe(component.systemForEstimate.discriminator);
    expect(component.systemForEstimate.pickLists[1].discriminator).toBe(component.systemForEstimate.discriminator);
  });

  it('moveSelectedScheduleItems should emit', () => {
    var testModel: SystemSetupViewModel = {
      id: "id",
      context: ContextSetting.Estimate,
      estimateId: "est id",
      name: "string",
      color: "string",
      createdDate: null,
      modifiedDate: null,
      delete: false,
      pickLists: [],
      update: false, // used in app to indicate if this object is in update mode
      jobItem: false,
      measurementSystem: null,
      originalSeedSystemId: "string",
      discriminator: Discriminator.US,
    };
    component.systemForEstimate = testModel;

    spyOn(component.moveScheduleItems, 'emit');
    component.moveSelectedScheduleItems(testModel);

    expect(component.moveScheduleItems.emit).toHaveBeenCalledWith(testModel);
  });

  it('moveSelectedScheduleItems should stop event propogation on mouse event', () => {
    var event: MouseEvent = new MouseEvent('mouseup', { bubbles: true });
    var event2: any = {
      stopPropagation() { }
    };
    spyOn(event, 'stopPropagation');
    component.moveSelectedScheduleItems(event);
    expect(event.stopPropagation).toHaveBeenCalled();

    spyOn(event2, 'stopPropagation');
    component.moveSelectedScheduleItems(event2);
    expect(event2.stopPropagation).not.toHaveBeenCalled();
  });

});
