import { Gauge, Metal } from '@hcworkspace/shared/hvac/standards/model';
import { async, ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DxPopupTestDoubleComponent } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { MaterialsComponent } from './materials.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedUserInterfaceMepCardModule } from '@hcworkspace/shared/user-interface/mep-card';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { DxTemplateModule } from 'devextreme-angular';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('MaterialsComponent', () => {
  let component: MaterialsComponent;
  let fixture: ComponentFixture<MaterialsComponent>;
  let hvacFacade: HvacStandardsFacade;

  beforeEach(async(() => {
    hvacFacade = MockService(HvacStandardsFacade);
    spyOnAllFunctions(hvacFacade);
    hvacFacade.selectedShopId$ = new Observable<string>();
    hvacFacade.selectedMaterialId$ = new Observable<string>();
    hvacFacade.metals$ = new Observable<Metal[]>();

    TestBed.configureTestingModule({
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: HvacStandardsFacade, useValue: hvacFacade },
      ],
      imports: [TranslocoTestingModule, TranslocoLocaleModule, SharedUserInterfaceMepCardModule, DxTemplateModule],
      declarations: [MaterialsComponent, MepSpinnerDirectiveStub, DxPopupTestDoubleComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MaterialsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should call hvacStandardsFacade.setSelectedMaterial with undefined', () => {
      const metalId = 'metalId';
      hvacFacade.selectedMaterialId$ = of(metalId);
      hvacFacade.setSelectedMaterial = (metalId) => { };
      spyOn(hvacFacade, 'setSelectedMaterial');

      component.ngOnInit();

      expect(hvacFacade.setSelectedMaterial).toHaveBeenCalledTimes(1);
      expect(hvacFacade.setSelectedMaterial).toHaveBeenCalledWith(undefined);
    });

    it('should call hvacStandardsFacade.loadMetals with shopId', () => {
      const testShopId = 'shopId';
      hvacFacade.selectedShopId$ = of(testShopId);
      hvacFacade.loadMetals = (shopId) => { };
      spyOn(hvacFacade, 'loadMetals');

      component.ngOnInit();

      expect(hvacFacade.loadMetals).toHaveBeenCalledTimes(1);
      expect(hvacFacade.loadMetals).toHaveBeenCalledWith(testShopId);
    });

    it('should call setupBreadcrumbs once', () => {
      const breadcrumbSpy = spyOn(component, 'setupBreadcrumbs');

      component.ngOnInit();

      expect(breadcrumbSpy).toHaveBeenCalledTimes(1);
    });

    it('should call setToolbarItems once', () => {
      const toolbarSpy = spyOn(component, 'setToolbarItems');

      component.ngOnInit();

      expect(toolbarSpy).toHaveBeenCalledTimes(1);
    });

    it('should set dataSource to data from hvacStandardsFacade.metals$', () => {
      const testValue = [{ metalId: 'testId', name: 'testName' }] as Metal[];
      hvacFacade.selectedMaterialId$ = of(null);
      hvacFacade.metals$ = of(testValue);

      component.ngOnInit();

      expect(component.materialsDataSource).toBe(testValue);
    });

    it(`should set the selectedMaterialItem when the metals list changes and an item is selected, then call the tree's selectItem`, fakeAsync(() => {
      component.mepTree = { treeView: { instance: { selectItem(materialId) { } } } } as any;
      const selectItemSpy = spyOn(component.mepTree.treeView.instance, 'selectItem');
      const testId = 'testId';
      const testName = 'testName';
      const testValue = [{ metalId: testId, name: testName }, { metalId: 'testId2', name: 'testName2' }] as Metal[];
      hvacFacade.selectedMaterialId$ = of(testId);
      hvacFacade.metals$ = of(testValue);
      component.selectedMaterialItem = { metalId: testId, name: 'oldName' };;

      component.ngOnInit();
      tick();

      expect(component.selectedMaterialItem.name).toBe(testName);
      expect(selectItemSpy).toHaveBeenCalledWith(testId);
    }));
  });

  describe('setToolbarItems', () => {
    describe('edit', () => {
      it('should call openManageDialog on item clicked', () => {
        const openDialogSpy = spyOn(component, 'openManageDialog');
        component.setToolbarItems();
        fixture.detectChanges();

        component.toolbarItems.find((t) => t.template === 'editAction').itemClicked();

        expect(openDialogSpy).toHaveBeenCalled();
      });
    });
  });

  describe('setupBreadcrumbs', () => {
    it('should set the breadcrumbs to have two items: landing and materials', () => {
      const expectedBreadcrumbs: Breadcrumb[] = [{
        id: 'landingPageBreadcrumb',
        name: 'en.hvacStandards.navigation.landing',
        path: '/'
      },
      {
        id: 'materialsPageBreadcrumb',
        name: 'en.hvacStandards.navigation.materials',
        path: '/materials'
      }];
      component.breadcrumbs = [];

      component.setupBreadcrumbs();

      expect(component.breadcrumbs).toEqual(expectedBreadcrumbs);
    });
  });

  describe('dialog', () => {
    beforeEach(() => {
      component.dialog = { instance: { show() { }, hide() { } } } as any;
    });

    describe('openManageDialog', () => {
      it('should set the expected dialog parameters and show the dialog', () => {
        const showSpy = spyOn(component.dialog.instance, 'show');
        const selectedMaterialItemName = 'selectedMaterialItemName';
        component.selectedMaterialItem = { name: selectedMaterialItemName };

        const expectedParameters = {
          action: 'edit',
          title: 'en.hvacStandards.materials.manageMaterialDialog.editMaterial',
          cancel: 'en.cancelButton',
          submit: 'en.saveButton',
          inputField: {
            input: selectedMaterialItemName,
            label: 'en.hvacStandards.materials.manageMaterialDialog.materialName',
            maxLength: 50,
            duplicateNameErrorMessage: 'en.hvacStandards.materials.manageMaterialDialog.duplicateNameMessage',
          }
        };

        component.openManageDialog();

        expect(component.dialogParameters.action).toBe(expectedParameters.action);
        expect(component.dialogParameters.title).toBe(expectedParameters.title);
        expect(component.dialogParameters.cancel).toBe(expectedParameters.cancel);
        expect(component.dialogParameters.submit).toBe(expectedParameters.submit);
        expect(component.dialogParameters.inputField.input).toBe(expectedParameters.inputField.input);
        expect(component.dialogParameters.inputField.label).toBe(expectedParameters.inputField.label);
        expect(component.dialogParameters.inputField.maxLength).toBe(expectedParameters.inputField.maxLength);
        expect(component.dialogParameters.inputField.duplicateNameErrorMessage).toBe(expectedParameters.inputField.duplicateNameErrorMessage);
        expect(showSpy).toHaveBeenCalledTimes(1);
      });
    });

    describe('isSubmitButtonEnabled', () => {
      [
        { data : { inputField: { input: 'string' } }, result: true },
        { data : { inputField: { input: '  string  ' } }, result: true },
        { data : { inputField: { input: '    ' } }, result: false },
        { data : { inputField: { input: '' } }, result: false },
      ].forEach((testCase) => {
        it(`should be called with "${testCase.data}" and return ${testCase.result}`, () => {
          expect(component.isSubmitButtonEnabled(testCase.data)).toEqual(testCase.result);
        });
      });
    });

    describe('dialogCallback', () => {
      it('should call editMetal with the input string and call dialogHide', () => {
        const editSpy = spyOn(component, 'editMetal');
        const hideSpy = spyOn(component, 'dialogHide');
        const data = { 
          inputField: { 
            input : 'metalName'
          }
        };

        component.dialogCallback(data);

        expect(editSpy).toHaveBeenCalledWith('metalName');
        expect(hideSpy).toHaveBeenCalledTimes(1);
      });
    });

    describe('dialogHide', () => {
      it('should hide the dialog', () => {
        const hideSpy = spyOn(component.dialog.instance, 'hide');

        component.dialogHide();

        expect(hideSpy).toHaveBeenCalledTimes(1);
      });
    });

    describe('onDialogHidden', () => {
      it('should reset the dialog input parameter', () => {
        component.dialogParameters = { inputField:  { input: 'testInput' } };

        component.onDialogHidden();

        expect(component.dialogParameters.inputField.input).toBeNull();
      });
    });

    describe('getMetalsForUniqueNameCheck', () => {
      it('should return the metals from the facade and filter out the selected metal', () => {
        const metals = [
          { metalId: 'Metal 1', name: 'Metal 1' },
          { metalId: 'Metal 2', name: 'Metal 2' },
          { metalId: 'Metal 3', name: 'Metal 3' },
        ] as Metal[];
        component.selectedMaterialItem = { metalId: 'Metal 2' };

        hvacFacade.metals$ = of(metals);

        component.getMetalsForUniqueNameCheck().subscribe((filteredMetals) => {
          expect(filteredMetals.length).toEqual(2);
          expect(filteredMetals.find((m) => m.metalId == 'Metal 1')).toBeTruthy();
          expect(filteredMetals.find((m) => m.metalId == 'Metal 2')).toBeFalsy();
          expect(filteredMetals.find((m) => m.metalId == 'Metal 3')).toBeTruthy();
        });
      });
    });

    describe('editMetal', () => {
      it('should call editMetal on the facade with the metalId and a metalReplaceRequest', () => {
        const metalId = 'metalId';
        const metalName = 'metalName';
        const request = { name: metalName };
        component.selectedMaterialItem = { metalId: metalId };

        component.editMetal(metalName);

        expect(hvacFacade.editMetal).toHaveBeenCalledWith(metalId, request);
      });
    });

    describe('onItemClick', () => {
      let componentStub;

      beforeEach(() => {
        componentStub = { unselectAll() { }, selectItem(data) { } };
      });

      it('should re-select the item', fakeAsync(() => {
        let event = { itemData: { metalId: 'metalId' }, component: componentStub };

        const unselectSpy = spyOn(event.component, 'unselectAll');
        const selectSpy = spyOn(event.component, 'selectItem');

        component.onItemClick(event);
        tick();

        expect(unselectSpy).toHaveBeenCalledTimes(1);
        expect(selectSpy).toHaveBeenCalledWith(event.itemData);
      }));

      it('should not set selectedMaterialItem when the selectedMaterialItem is undefined and event.metalId is undefined', fakeAsync(() => {
        let event = { itemData: 'testData', component: componentStub };

        component.onItemClick(event);
        tick();

        expect(component.selectedMaterialItem).toBe(undefined);
      }));

      it('should not set selectedMaterialItem when the selectedMaterialItem.metalId and event.metalId have the same value', fakeAsync(() => {
        let event = { itemData: { metalId: 'metalId' }, component: componentStub };

        let metal = { metalId: 'metalId' };
        component.selectedMaterialItem = metal;

        component.onItemClick(event);
        tick();

        // Expecting to keep the previous metal id
        expect(component.selectedMaterialItem).not.toBe(event.itemData);
        expect(component.selectedMaterialItem).toBe(metal);
      }));

      it('should set selectedMaterialItem when selectedMaterialItem is undefined and event.metalId is defined', fakeAsync(() => {
        let event = { itemData: { metalId: 'metalId' }, component: componentStub };

        component.onItemClick(event);
        tick();

        expect(component.selectedMaterialItem).toBe(event.itemData);
      }));

      it('should set selectedMaterialItem when selectedMaterialItem.metalId has a different value than event.metalId', fakeAsync(() => {
        let event = { itemData: { metalId: 'newMetalId' }, component: componentStub };

        component.selectedMaterialItem = { metalId: 'metalId' };

        component.onItemClick(event);
        tick();

        expect(component.selectedMaterialItem).toBe(event.itemData);
      }));

      it('should call setSelectedMaterial on the facade with the selected metalId', fakeAsync(() => {
        let event = { itemData: { metalId: 'metalId' }, component: componentStub };

        component.onItemClick(event);
        tick();

        expect(hvacFacade.setSelectedMaterial).toHaveBeenCalledWith('metalId');
      }));

      it('should set isEditDisabled to false', fakeAsync(() => {
        let event = { itemData: { metalId: 'metalId' }, component: componentStub };

        component.isEditDisabled$.next(true);

        component.onItemClick(event);
        tick();

        expect(component.isEditDisabled$.value).toBeFalse();
      }));
    });
  });

  describe('ngOnDestroy', () => {
    it('should call hvacStandardsFacade.setSelectedMaterial with undefined', () => {
      const metalId = 'metalId';
      hvacFacade.selectedMaterialId$ = of(metalId);
      hvacFacade.setSelectedMaterial = (metalId) => { };
      spyOn(hvacFacade, 'setSelectedMaterial');

      component.ngOnDestroy();

      expect(hvacFacade.setSelectedMaterial).toHaveBeenCalledTimes(1);
      expect(hvacFacade.setSelectedMaterial).toHaveBeenCalledWith(undefined);
    });
  });
});
