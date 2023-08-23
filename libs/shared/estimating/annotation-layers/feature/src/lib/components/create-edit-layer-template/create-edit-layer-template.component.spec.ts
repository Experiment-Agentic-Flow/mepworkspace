import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';

import { CreateEditLayerTemplateComponent } from './create-edit-layer-template.component';

describe('CreateEditLayerTemplateComponent', () => {
  let component: CreateEditLayerTemplateComponent;
  let fixture: ComponentFixture<CreateEditLayerTemplateComponent>;

  const formBuilder: FormBuilder = new FormBuilder();

  const layersFacadeStub = {
    createLayerTemplate: () => {},
    toggleSaveLayerTemplateDialog: () => {},
  };

  beforeEach(async () => {
    spyOnAllFunctions(layersFacadeStub);

    await TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule,
        TranslocoTestingModule,
        FormsModule,
        ReactiveFormsModule.withConfig({ warnOnNgModelWithFormControl: 'never' }),
      ],
      declarations: [CreateEditLayerTemplateComponent],
      providers: [
        FormBuilder,
        { provide: FormBuilder, useValue: formBuilder },
        { provide: TranslocoService },
        { provide: LayersFacade, useValue: layersFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(CreateEditLayerTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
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
        { key: 'Mechanical', value: 'en.layersFeature.layerTemplates.mechanical' },
        { key: 'Electrical', value: 'en.layersFeature.layerTemplates.electrical' },
        { key: 'HVAC', value: 'en.layersFeature.layerTemplates.hvac' },
        { key: 'ICT', value: 'en.layersFeature.layerTemplates.ict' },
      ]);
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

  describe('onClose', () => {
    it('should call toggleSaveLayerTemplateDialog() on style facade when user clicks on cancel', () => {
      createComponent();
      component.submitted = true;
      component.onClose();

      expect(layersFacadeStub.toggleSaveLayerTemplateDialog).toHaveBeenCalled();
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

      expect(layersFacadeStub.createLayerTemplate).not.toHaveBeenCalled();
      expect(layersFacadeStub.toggleSaveLayerTemplateDialog).not.toHaveBeenCalled();
      expect(component.submitted).toBeTrue();
    });

    it('create layer template and close form dialog', () => {
      createComponent();
      component.submitted = false;
      component.layerTemplateForm = {
        invalid: false,
        value: { name: 'name', description: 'description', industries: ['inudstry'] },
      } as FormGroup;

      component.onSaveLayerTemplate();

      expect(layersFacadeStub.createLayerTemplate).toHaveBeenCalled();
      expect(layersFacadeStub.toggleSaveLayerTemplateDialog).toHaveBeenCalled();
      expect(component.submitted).toBeTrue();
    });
  });

  describe('formControls getter', () => {
    it('should return', () => {
      createComponent();
      component.layerTemplateForm = formBuilder.group({
        name: 'formControlValue',
      });
      fixture.detectChanges();
      expect(component.formControls.name.value).toEqual('formControlValue');
    });
  });
});
