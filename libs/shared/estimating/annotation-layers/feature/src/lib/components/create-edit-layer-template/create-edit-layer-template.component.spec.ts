import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { AbstractControl, FormArray, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerNode, LayerTemplate } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { IndustriesApi } from '@hcworkspace/shared/estimating/industries/api';
import { UniqueItemNameDirective } from '@hcworkspace/shared/legacy/ui';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { CreateEditLayerTemplateComponent } from './create-edit-layer-template.component';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';

describe('CreateEditLayerTemplateComponent', () => {
  let component: CreateEditLayerTemplateComponent;
  let fixture: ComponentFixture<CreateEditLayerTemplateComponent>;
  let layersFacade: LayersFacade;
  let stateService: StateService;
  let industriesApi: IndustriesApi;

  beforeEach(async () => {
    layersFacade = MockService(LayersFacade, {
      createLayerTemplate: () => {},
      toggleSaveLayerTemplateDialog: () => {},
    });
    spyOnAllFunctions(layersFacade);

    stateService = MockService(StateService, {
      jobStyles$: EMPTY,
      companyStyles$: EMPTY,
    });

    industriesApi = {
      getIndustries: () => [
        { type: Industry.Mechanical, name: 'sharedIndustries.industry.mechanical' },
        { type: Industry.Electrical, name: 'sharedIndustries.industry.electrical' },
      ],
    };

    await TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        FormsModule,
        ReactiveFormsModule.withConfig({ warnOnNgModelWithFormControl: 'never' }),
      ],
      declarations: [CreateEditLayerTemplateComponent, UniqueItemNameDirective],
      providers: [
        { provide: LayersFacade, useValue: layersFacade },
        { provide: TranslocoService },
        { provide: StateService, useValue: stateService },
        { provide: IndustriesApi, useValue: industriesApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(CreateEditLayerTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  describe('ngOnInit', () => {
    it('industry selection control should have valid data source items', () => {
      createComponent();

      component.ngOnInit();

      const industries = [];
      component.industriesDataSource
        .store()
        .load()
        .then((data) => industries.push(...(data as [])));

      expect(component.industriesDataSource.store().key()).toEqual('key');
      expect(industries).toEqual([
        { key: 'Mechanical', value: 'sharedIndustries.industry.mechanical' },
        { key: 'Electrical', value: 'sharedIndustries.industry.electrical' },
      ]);
    });

    describe('setupForm', () => {
      describe('on create layer template', () => {
        it('should have empty values for all inputs and added layer node with empty values', () => {
          createComponent();

          expect(component.layerTemplateForm).toBeDefined();
          expect(component.layerTemplateForm.value.name).toEqual('');
          expect(component.layerTemplateForm.value.industries).toEqual(null);
          expect(component.layerTemplateForm.value.description).toEqual('');
          expect(component.layerTemplateForm.value.layers).toBeDefined();
          expect(component.layerTemplateForm.value.layers).toEqual([{ layerId: '', layerName: '', layerStyle: null }]);
        });
      });
      describe('on edit layer template', () => {
        it('should have values for all inputs and layers', () => {
          const layerTemplate: LayerTemplate = {
            id: 'layerTemplateId',
            name: 'layerTemplateName',
            description: 'layerTemplateDescription',
            industries: ['industry'],
            layers: [
              { id: 'layerId1', nodeName: 'layerName1', metadata: { styleReferenceId: 'layerStyle' } } as LayerNode,
              { id: 'layerId2', nodeName: 'layerName2', metadata: { styleReferenceId: null } } as LayerNode,
            ],
          };

          createComponent().layerTemplate = layerTemplate;

          component.ngOnInit();

          expect(component.layerTemplateForm).toBeDefined();
          expect(component.layerTemplateForm.value.name).toEqual(layerTemplate.name);
          expect(component.layerTemplateForm.value.industries).toEqual(layerTemplate.industries);
          expect(component.layerTemplateForm.value.description).toEqual(layerTemplate.description);
          expect(component.layerTemplateForm.value.layers).toBeDefined();
          expect(component.layerTemplateForm.value.layers).toEqual([
            { layerId: 'layerId1', layerName: 'layerName1', layerStyle: 'layerStyle' },
            { layerId: 'layerId2', layerName: 'layerName2', layerStyle: null },
          ]);
        });

        it('should add default layer node on layer template when they are not defined', () => {
          const layerTemplate: LayerTemplate = {
            id: 'layerTemplateId',
            name: 'layerTemplateName',
            description: 'layerTemplateDescription',
            industries: ['industry'],
            layers: [],
          };

          createComponent().layerTemplate = layerTemplate;

          component.ngOnInit();

          expect(component.layerTemplateForm).toBeDefined();
          expect(component.layerTemplateForm.value.name).toEqual(layerTemplate.name);
          expect(component.layerTemplateForm.value.industries).toEqual(layerTemplate.industries);
          expect(component.layerTemplateForm.value.description).toEqual(layerTemplate.description);
          expect(component.layerTemplateForm.value.layers).toBeDefined();
          expect(component.layerTemplateForm.value.layers).toEqual([{ layerId: '', layerName: '', layerStyle: null }]);
        });
      });
    });
  });

  describe('industries validator', () => {
    [null, []].forEach((emptyIndustry) =>
      it('industries validator should return required warning when industries are empty', () => {
        const control = <any>{ value: emptyIndustry };
        createComponent();

        const warning = component.industriesValidator(control);

        expect(warning).toEqual({ required: true });
      })
    );

    it('industries validator should return no warning when industries are not empty', () => {
      const control = <any>{ value: ['Electrical', 'Mechanical'] };
      createComponent();

      const warning = component.industriesValidator(control);

      expect(warning).toEqual(null);
    });
  });

  describe('duplicate layer names validator', () => {
    [
      { control: null, expectedWarning: null, description: 'should return no warning when control is null' },
      { control: undefined, expectedWarning: null, description: 'should return no warning when control is undefined' },
      {
        control: { value: undefined },
        expectedWarning: null,
        description: 'should return no warning when value is undefined',
      },
      {
        control: { value: [] },
        expectedWarning: null,
        description: 'should return no warning when value is empty array',
      },
      {
        control: { value: [undefined, null] },
        expectedWarning: null,
        description: 'should return no warning when value is array of falsy values',
      },
      {
        control: { value: [{ layerName: '' }, { layerName: '' }] },
        expectedWarning: null,
        description: 'should return no warning when value is array of empty layer names',
      },
      {
        control: { value: [{ layerName: 'example' }, { layerName: '' }] },
        expectedWarning: null,
        description: 'should return no warning when value is array that contains empty layer names',
      },
      {
        control: { value: [{ layerName: 'example' }, { layerName: 'example2' }] },
        expectedWarning: null,
        description: 'should return no warning when value is array of unique layer names',
      },
      {
        control: { value: [{ layerName: 'example' }, { layerName: 'example2' }, { layerName: 'example' }] },
        expectedWarning: { hasDuplicateLayerNames: { duplicateIndexes: [2] } },
        description: 'should return warning when value is array of duplicate layer names',
      },
      {
        control: { value: [{ layerName: 'example' }, { layerName: 'example2' }, { layerName: 'eXamplE' }] },
        expectedWarning: { hasDuplicateLayerNames: { duplicateIndexes: [2] } },
        description: 'should return warning when value is array of duplicate layer names with different case',
      },
    ].forEach((testDouble) =>
      it(testDouble.description, () => {
        createComponent();

        const warning = component.duplicateLayerNamesValidator(testDouble.control as AbstractControl);

        expect(warning).toEqual(testDouble.expectedWarning);
      })
    );
  });

  describe('onClose', () => {
    it('should call toggleSaveLayerTemplateDialog() on style facade when user clicks on cancel', () => {
      createComponent();
      component.submitted = true;
      component.onClose();

      expect(layersFacade.toggleSaveLayerTemplateDialog).toHaveBeenCalled();
      expect(component.submitted).toBeFalse();
    });
  });

  describe('onSaveLayerTemplate', () => {
    it('should turn submitted to true', () => {
      createComponent();
      component.submitted = false;
      component.onSaveLayerTemplate();

      expect(component.submitted).toBeTrue();
    });

    it('return if form is invalid', () => {
      createComponent();
      component.submitted = false;
      component.layerTemplateForm = { invalid: true } as FormGroup;

      component.onSaveLayerTemplate();

      expect(layersFacade.createLayerTemplate).not.toHaveBeenCalled();
      expect(layersFacade.toggleSaveLayerTemplateDialog).not.toHaveBeenCalled();
      expect(component.submitted).toBeTrue();
    });

    it('create layer template and close form dialog', () => {
      createComponent();
      component.submitted = false;
      component.layerTemplateForm = {
        invalid: false,
        value: {
          name: 'name',
          description: 'description',
          industries: ['industry'],
          layers: [
            { layerName: 'insertName1', layerStyle: 'layerStyle1' },
            { layerName: '', layerStyle: 'layerStyle2' },
            { layerName: 'insertName2', layerStyle: 'layerStyle3' },
          ],
        },
      } as FormGroup;

      component.onSaveLayerTemplate();

      expect(layersFacade.createLayerTemplate).toHaveBeenCalledExactlyOnceWith({
        name: 'name',
        metadata: {
          description: 'description',
          industries: ['industry'],
        },
        layers: [
          { nodeName: 'insertName1', metadata: { styleReferenceId: 'layerStyle1' } },
          { nodeName: 'layersFeature.layerTemplates.layer 2', metadata: { styleReferenceId: 'layerStyle2' } },
          { nodeName: 'insertName2', metadata: { styleReferenceId: 'layerStyle3' } },
        ],
      });
      expect(layersFacade.toggleSaveLayerTemplateDialog).toHaveBeenCalled();
      expect(component.submitted).toBeTrue();
    });

    it('should update layer template and close form dialog', () => {
      createComponent();
      component.submitted = false;
      component.layerTemplate = {
        id: 'layerTemplateId',
        name: 'layerTemplateName',
        description: 'layerTemplateDescription',
        industries: ['industry'],
        layers: [
          { id: 'layerId1', nodeName: 'layerName1', metadata: { styleReferenceId: 'layerStyle' } } as LayerNode,
          { id: 'layerId2', nodeName: 'layerName2', metadata: { styleReferenceId: null } } as LayerNode,
        ],
      };
      component.layerTemplateForm = {
        invalid: false,
        value: {
          name: 'name',
          description: 'description',
          industries: ['industry'],
          layers: [
            { layerId: 'layerId1', layerName: 'insertName1', layerStyle: 'layerStyle1' },
            { layerId: 'layerId2', layerName: '', layerStyle: 'layerStyle2' },
            { layerId: '', layerName: 'insertName2', layerStyle: null },
          ],
        },
      } as FormGroup;

      component.onSaveLayerTemplate();

      expect(layersFacade.updateLayerTemplate).toHaveBeenCalledExactlyOnceWith({
        id: 'layerTemplateId',
        name: 'name',
        metadata: {
          description: 'description',
          industries: ['industry'],
        },
        layers: [
          { id: 'layerId1', nodeName: 'insertName1', metadata: { styleReferenceId: 'layerStyle1' } },
          {
            id: 'layerId2',
            nodeName: 'layersFeature.layerTemplates.layer 2',
            metadata: { styleReferenceId: 'layerStyle2' },
          },
          { nodeName: 'insertName2', metadata: { styleReferenceId: null } },
        ],
      });
      expect(layersFacade.toggleSaveLayerTemplateDialog).toHaveBeenCalled();
      expect(component.submitted).toBeTrue();
    });

    it('should update layer template including deleted layers', () => {
      const layerTemplate: LayerTemplate = {
        id: 'layerTemplateId',
        name: 'layerTemplateName',
        description: 'layerTemplateDescription',
        industries: ['industry'],
        layers: [
          { id: 'layerId1', nodeName: 'layerName1', metadata: { styleReferenceId: 'layerStyle' } } as LayerNode,
          { id: 'layerId2', nodeName: 'layerName2', metadata: { styleReferenceId: null } } as LayerNode,
        ],
      };
      createComponent();
      component.submitted = false;
      component.layerTemplate = layerTemplate;
      component.layerTemplateForm = {
        invalid: false,
        value: {
          name: 'name',
          description: 'description',
          industries: ['industry'],
          layers: [{ layerId: 'layerId1', layerName: 'insertName1', layerStyle: 'layerStyle1' }],
        },
      } as FormGroup;

      component.onSaveLayerTemplate();

      expect(layersFacade.updateLayerTemplate).toHaveBeenCalledExactlyOnceWith({
        id: 'layerTemplateId',
        name: 'name',
        metadata: {
          description: 'description',
          industries: ['industry'],
        },
        layers: [
          { id: 'layerId1', nodeName: 'insertName1', metadata: { styleReferenceId: 'layerStyle1' } },
          { id: 'layerId2', nodeName: 'layerName2', metadata: { styleReferenceId: null }, deleted: true },
        ],
      });
      expect(layersFacade.toggleSaveLayerTemplateDialog).toHaveBeenCalled();
      expect(component.submitted).toBeTrue();
    });
  });

  describe('formControls getter', () => {
    it('should return', () => {
      createComponent();
      component.layerTemplateForm = new FormGroup({
        name: new FormControl('formControlValue'),
        description: new FormControl('formControlValue'),
        industries: new FormControl(['formControlValue']),
        layers: new FormArray([]),
      });

      expect(component.formControls.name.value).toEqual('formControlValue');
    });
  });

  describe('removeLayerControl', () => {
    it('should remove layer control', () => {
      createComponent();

      // add more layer controls
      component.addLayerControl();
      component.addLayerControl();

      component.layers.controls[1].setValue({ layerId: 'layerId', layerName: 'layerName1', layerStyle: 'layerStyle1' });

      component.removeLayerControl(1);

      expect(component.layers.controls.length).toEqual(2);
      expect(component.layers.controls.find((control) => control.value.layerName === 'layerName1')).toEqual(undefined);
    });
  });

  describe('addLayerControl', () => {
    it('should add layer control', () => {
      createComponent().addLayerControl();

      expect(component.layers.controls.length).toEqual(2);
    });

    it('should scroll down layers table', fakeAsync(() => {
      createComponent();

      Object.assign(component.layersTableBody.nativeElement, {
        scrollTo: jest.fn(),
      });
      const scrollToSpy = jest.spyOn(component.layersTableBody.nativeElement, 'scrollTo');

      tick(1);

      scrollToSpy.mockReset();

      component.addLayerControl();

      tick(1);

      expect(scrollToSpy).toHaveBeenCalledExactlyOnceWith(0, component.layersTableBody.nativeElement.scrollHeight);
    }));
  });
});
