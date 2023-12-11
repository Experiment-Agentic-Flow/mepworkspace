import { Material } from '@hcworkspace/shared/hvac/standards/model';
import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxPopupTestDoubleComponent } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { MaterialsComponent } from './materials.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedUserInterfaceMepCardModule } from '@hcworkspace/shared/user-interface/mep-card';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { DxTemplateModule } from 'devextreme-angular';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';

@Directive({
  selector: '[mepSpinner]',
  standalone: true
})
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('MaterialsComponent', () => {
  let component: MaterialsComponent;
  let fixture: ComponentFixture<MaterialsComponent>;
  let hvacFacade: HvacStandardsFacade;

  beforeEach(waitForAsync(() => {
   // hvacFacade = MockService(HvacStandardsFacade);
  // hvacFacade = jest.mock('../../../../../data-access/src/lib/+state/hvac-standards.facade')
    // jest.mocked(HvacStandardsFacade).mockImplementation(() => {
    //   return {
       
    //   };
    // });
   // jest.spyOnAllFunctions(hvacFacade);
    hvacFacade.selectedShopId$ = new Observable<string>();
    hvacFacade.selectedMaterialId$ = new Observable<string>();
    hvacFacade.materials$ = new Observable<Material[]>();

    const translocoServiceStub = MockService(TranslocoService, <any>{
      selectTranslate(key) {
        return of(key);
      },
      translate(key) {
        return key;
      },
      config: {
        availableLangs: ['en-en'],
        defaultLang: 'en-en',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: TranslocoService, useFactory: () => MockService(TranslocoService, translocoServiceStub) },
        { provide: HvacStandardsFacade, useValue: hvacFacade },
      ],
      imports: [TranslocoTestingModule, TranslocoLocaleModule, SharedUserInterfaceMepCardModule, DxTemplateModule, MaterialsComponent, MepSpinnerDirectiveStub],
      declarations: [DxPopupTestDoubleComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MaterialsComponent);
    component = fixture.componentInstance;
    jest.spyOn(hvacFacade, 'loadStandards').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'createDimension').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'createPressureClass').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'createStandard').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'deleteDimension').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'deletePressureClass').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'editDimension').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'editGauge').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'editMaterial').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'editPressureClass').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'editStandard').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'loadDimensions').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'loadMaterials').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'loadPressureClasses').mockImplementation(() => { });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should call hvacStandardsFacade.setSelectedMaterial with undefined', () => {
      const materialId = 'materialId';
      hvacFacade.selectedMaterialId$ = of(materialId);
      hvacFacade.setSelectedMaterial = (materialId) => { };
      jest.spyOn(hvacFacade, 'setSelectedMaterial');

      component.ngOnInit();

      expect(hvacFacade.setSelectedMaterial).toHaveBeenCalledTimes(1);
      expect(hvacFacade.setSelectedMaterial).toHaveBeenCalledWith(undefined);
    });

    it('should call hvacStandardsFacade.loadMaterials with shopId', () => {
      const testShopId = 'shopId';
      hvacFacade.selectedShopId$ = of(testShopId);
      hvacFacade.loadMaterials = (shopId) => { };
      jest.spyOn(hvacFacade, 'loadMaterials');

      component.ngOnInit();

      expect(hvacFacade.loadMaterials).toHaveBeenCalledTimes(1);
      expect(hvacFacade.loadMaterials).toHaveBeenCalledWith(testShopId);
    });

    it('should call setupBreadcrumbs once', () => {
      const breadcrumbSpy = jest.spyOn(component, 'setupBreadcrumbs');

      component.ngOnInit();

      expect(breadcrumbSpy).toHaveBeenCalledTimes(1);
    });

    it('should call setToolbarItems once', () => {
      const toolbarSpy = jest.spyOn(component, 'setToolbarItems');

      component.ngOnInit();

      expect(toolbarSpy).toHaveBeenCalledTimes(1);
    });

    it('should set dataSource to data from hvacStandardsFacade.materials$', () => {
      const testValue = [{ id: 'testId', name: 'testName' }] as Material[];
      hvacFacade.selectedMaterialId$ = of(null);
      hvacFacade.materials$ = of(testValue);

      component.ngOnInit();

      expect(component.materialsDataSource).toEqual(testValue);
    });

    it(`should set the selectedMaterialItem when the materials list changes and an item is selected, then call the tree's selectItem`, fakeAsync(() => {
      component.mepTree = { treeView: { instance: { selectItem(materialId) { } } } } as any;
      const selectItemSpy = jest.spyOn(component.mepTree.treeView.instance, 'selectItem');
      const testId = 'testId';
      const testName = 'testName';
      const testValue = [{ id: testId, name: testName }, { id: 'testId2', name: 'testName2' }] as Material[];
      hvacFacade.selectedMaterialId$ = of(testId);
      hvacFacade.materials$ = of(testValue);
      component.selectedMaterialItem = { id: testId, name: 'oldName' };;

      component.ngOnInit();
      tick();

      expect(component.selectedMaterialItem.name).toBe(testName);
      expect(selectItemSpy).toHaveBeenCalledWith(testId);
    }));
  });

  describe('setToolbarItems', () => {
    describe('edit', () => {
      it('should call openManageDialog on item clicked', () => {
        const openDialogSpy = jest.spyOn(component, 'openManageDialog');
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
        name: 'hvacStandards.navigation.landing',
        path: '/'
      },
      {
        id: 'materialsPageBreadcrumb',
        name: 'hvacStandards.navigation.materials',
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
        const showSpy = jest.spyOn(component.dialog.instance, 'show');
        const selectedMaterialItemName = 'selectedMaterialItemName';
        component.selectedMaterialItem = { name: selectedMaterialItemName, id: "DummyId" };

        const expectedParameters = {
          action: 'edit',
          title: 'hvacStandards.materials.manageMaterialDialog.editMaterial',
          cancel: 'cancelButton',
          submit: 'saveButton',
          inputField: {
            input: selectedMaterialItemName,
            label: 'hvacStandards.materials.manageMaterialDialog.materialName',
            maxLength: 50,
            duplicateNameErrorMessage: 'hvacStandards.materials.manageMaterialDialog.duplicateNameMessage',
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
        { data: { inputField: { input: 'string' } }, result: true },
        { data: { inputField: { input: '  string  ' } }, result: true },
        { data: { inputField: { input: '    ' } }, result: false },
        { data: { inputField: { input: '' } }, result: false },
      ].forEach((testCase) => {
        it(`should be called with "${testCase.data}" and return ${testCase.result}`, () => {
          expect(component.isSubmitButtonEnabled(testCase.data)).toEqual(testCase.result);
        });
      });
    });

    describe('dialogCallback', () => {
      it('should call editMaterial with the input string and call dialogHide', () => {
        const editSpy = jest.spyOn(component, 'editMaterial');
        const hideSpy = jest.spyOn(component, 'dialogHide');
        const data = {
          inputField: {
            input: 'materialName'
          }
        };

        component.dialogCallback(data);

        expect(editSpy).toHaveBeenCalledWith('materialName');
        expect(hideSpy).toHaveBeenCalledTimes(1);
      });
    });

    describe('dialogHide', () => {
      it('should hide the dialog', () => {
        const hideSpy = jest.spyOn(component.dialog.instance, 'hide');

        component.dialogHide();

        expect(hideSpy).toHaveBeenCalledTimes(1);
      });
    });

    describe('onDialogHidden', () => {
      it('should reset the dialog input parameter', () => {
        component.dialogParameters = { inputField: { input: 'testInput' } };

        component.onDialogHidden();

        expect(component.dialogParameters.inputField.input).toBeNull();
      });
    });

    describe('getMaterialsForUniqueNameCheck', () => {
      it('should return the materials from the facade and filter out the selected material', () => {
        const materials = [
          { id: 'Material 1', name: 'Material 1' },
          { id: 'Material 2', name: 'Material 2' },
          { id: 'Material 3', name: 'Material 3' },
        ] as Material[];
        component.selectedMaterialItem = { id: 'Material 2', name: "DummyMaterial" };

        hvacFacade.materials$ = of(materials);

        component.getMaterialsForUniqueNameCheck().subscribe((filteredMaterials) => {
          expect(filteredMaterials.length).toEqual(2);
          expect(filteredMaterials.find((m) => m.id == 'Material 1')).toBeTruthy();
          expect(filteredMaterials.find((m) => m.id == 'Material 2')).toBeFalsy();
          expect(filteredMaterials.find((m) => m.id == 'Material 3')).toBeTruthy();
        });
      });
    });

    describe('editMaterial', () => {
      it('should call editMaterial on the facade with the materialId and a materialReplaceRequest', () => {
        const materialId = 'materialId';
        const materialName = 'materialName';
        const request = { name: materialName };
        component.selectedMaterialItem = { id: materialId, name: "DummyMaterial" };

        component.editMaterial(materialName);

        expect(hvacFacade.editMaterial).toHaveBeenCalledWith(materialId, request);
      });
    });

    describe('onItemClick', () => {
      let componentStub;

      beforeEach(() => {
        componentStub = { unselectAll() { }, selectItem(data) { } };
      });

      it('should re-select the item', fakeAsync(() => {
        let event = { itemData: { id: 'materialId' }, component: componentStub };

        const unselectSpy = jest.spyOn(event.component, 'unselectAll');
        const selectSpy = jest.spyOn(event.component, 'selectItem');

        component.onItemClick(event);
        tick();

        expect(unselectSpy).toHaveBeenCalledTimes(1);
        expect(selectSpy).toHaveBeenCalledWith(event.itemData);
      }));

      it('should not set selectedMaterialItem when the selectedMaterialItem is undefined and event.materialId is undefined', fakeAsync(() => {
        let event = { itemData: 'testData', component: componentStub };

        component.onItemClick(event);
        tick();

        expect(component.selectedMaterialItem).toBe(undefined);
      }));

      it('should not set selectedMaterialItem when the selectedMaterialItem.materialId and event.materialId have the same value', fakeAsync(() => {
        let event = { itemData: { id: 'materialId', name: "DummyMaterialItem" }, component: componentStub };

        let material = { id: 'materialId', name: "DummyMaterial" };
        component.selectedMaterialItem = material;

        component.onItemClick(event);
        tick();

        // Expecting to keep the previous material id
        expect(component.selectedMaterialItem).not.toBe(event.itemData);
        expect(component.selectedMaterialItem).toBe(material);
      }));

      it('should set selectedMaterialItem when selectedMaterialItem is undefined and event.materialId is defined', fakeAsync(() => {
        let event = { itemData: { id: 'materialId' }, component: componentStub };

        component.onItemClick(event);
        tick();

        expect(component.selectedMaterialItem.id).toBe(event.itemData.id);
      }));

      it('should set selectedMaterialItem when selectedMaterialItem.materialId has a different value than event.materialId', fakeAsync(() => {
        let event = { itemData: { id: 'newMaterialId' }, component: componentStub };

        component.selectedMaterialItem = { id: 'materialId', name: "DummyMaterial" };

        component.onItemClick(event);
        tick();

        expect(component.selectedMaterialItem.id).toBe(event.itemData.id);
      }));

      it('should call setSelectedMaterial on the facade with the selected materialId', fakeAsync(() => {
        let event = { itemData: { id: 'materialId' }, component: componentStub };

        component.onItemClick(event);
        tick();

        expect(hvacFacade.setSelectedMaterial).toHaveBeenCalledWith('materialId');
      }));

      it('should set isEditDisabled to false', fakeAsync(() => {
        let event = { itemData: { id: 'materialId' }, component: componentStub };

        component.isEditDisabled$.next(true);

        component.onItemClick(event);
        tick();

        expect(component.isEditDisabled$.value).toBeFalsy();
      }));
    });
  });

  describe('ngOnDestroy', () => {
    it('should call hvacStandardsFacade.setSelectedMaterial with undefined', () => {
      const materialId = 'materialId';
      hvacFacade.selectedMaterialId$ = of(materialId);
      hvacFacade.setSelectedMaterial = (materialId) => { };
      jest.spyOn(hvacFacade, 'setSelectedMaterial');

      component.ngOnDestroy();

      expect(hvacFacade.setSelectedMaterial).toHaveBeenCalledTimes(1);
      expect(hvacFacade.setSelectedMaterial).toHaveBeenCalledWith(undefined);
    });
  });
});
