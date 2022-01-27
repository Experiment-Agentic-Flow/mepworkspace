import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { LayersFacade } from '@hcworkspace/shared/layers/data-access';
import { TranslocoModule, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockModule } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { NewLayerComponent } from './new-layer.component';
import { NgSelectModule } from '@ng-select/ng-select';

@Directive({ selector: '[formGroup]' })
class FormGroupStubDirective {
  @Input() formGroup;
}

@Directive({ selector: '[mepUniqueItemName]' })
class UniqueItemNameStubDirective {
  @Input('mepUniqueItemName') originalName;
  @Input('sourceListToCompare') sourceList$;
  @Input('sourceListFieldName') sourceField;

  validate() {
    return true;
  }
}
describe('NewLayerComponent', () => {
  let component: NewLayerComponent;
  let fixture: ComponentFixture<NewLayerComponent>;

  const formBuilder: FormBuilder = new FormBuilder();

  const stateServiceStub = {
    styles$: of([]),
  };

  const layersFacadeStub = {
    toggleCreateLayerDialog() { },
    createLayer() { },
    editLayer() {},
    activeLayers$: of([])
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MockModule(NgSelectModule),TranslocoTestingModule],
      declarations: [NewLayerComponent, FormGroupStubDirective, UniqueItemNameStubDirective],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: LayersFacade, useFactory: () => layersFacadeStub },
        { provide: FormBuilder, useFactory: () => formBuilder },
        TranslocoModule,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NewLayerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call toggleCreateLayerDialog with false on onClose()', () => {
    const layersFacade = TestBed.inject(LayersFacade);
    const facadeSpy = spyOn(layersFacade, 'toggleCreateLayerDialog');

    component.onClose();
    fixture.detectChanges();

    expect(facadeSpy).toHaveBeenCalledWith(false);
  });

  it('should call createLayer on onCreateOrEditLayer()', () => {
    const layerDetail = <any>{
      name: 'test',
      layerDefaultStyle: '12'
    };
    component.createLayerForm.patchValue(layerDetail);

    const layersFacade = TestBed.inject(LayersFacade);
    const facadeSpy = spyOn(layersFacade, 'createLayer');

    component.onCreateOrEditLayer();
    fixture.detectChanges();

    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should not call createLayer on onCreateOrEditLayer() when form invalid', () => {

    const layerDetail = <any>{
      name: '',
      layerDefaultStyle: '12'
    };
    component.createLayerForm.patchValue(layerDetail);
    const nameComponent = component.formControls.name;

    const layersFacade = TestBed.inject(LayersFacade);
    const facadeSpy = spyOn(layersFacade, 'createLayer');

    component.onCreateOrEditLayer();
    fixture.detectChanges();

    expect(component.createLayerForm.invalid).toBeTruthy();
    expect(facadeSpy).not.toHaveBeenCalled();
  });

  it('should not call createLayer on onCreateOrEditLayer() when form required field contains only blank spaces', () => {

    const layerDetail = <any>{
      name: '    ',
      layerDefaultStyle: '12'
    };
    component.createLayerForm.patchValue(layerDetail);

    const layersFacade = TestBed.inject(LayersFacade);
    const facadeSpy = spyOn(layersFacade, 'createLayer');

    component.onCreateOrEditLayer();
    fixture.detectChanges();

    expect(component.createLayerForm.invalid).toBeTruthy();
    expect(facadeSpy).not.toHaveBeenCalled();
  });

  it('should call on ngOnInit', () => {
    const layer = <any>{
      metadata: {styleReferenceId :"1222"},
      nodeName: 'test',
    }
    component.layer = layer;
    component.ngOnInit();
    expect(component.layer).toEqual(layer);
  });

  describe('editLayer', () => {
    it('should submitted true and call editLayer() on style facade if form is valid', () => {
      const layer = <any>{
        layerDefaultStyle: "1222",
        name: 'test',
      }

      component.createLayerForm.patchValue(layer);
      component.layer = layer;
      const layersFacade = TestBed.inject(LayersFacade);
      const facadeSpy = spyOn(layersFacade, 'editLayer');

      fixture.detectChanges();

      component.onCreateOrEditLayer();
      expect(facadeSpy).toHaveBeenCalled();
    });
  });
});
