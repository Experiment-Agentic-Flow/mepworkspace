import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { LayersFacade } from '@hcworkspace/shared/layers/data-access';
import { TranslocoModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { NewLayerComponent } from './new-layer.component';

@Directive({ selector: '[formGroup]' })
class FormGroupStubDirective {
  @Input() formGroup;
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
    layers$: of([])
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NewLayerComponent, FormGroupStubDirective],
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

  it('should call createLayer on onCreateStyle()', () => {
    const layerDetail = <any>{
      name: 'test',
      layerDefaultStyle: '12'
    };
    component.createLayerForm.patchValue(layerDetail);

    const layersFacade = TestBed.inject(LayersFacade);
    const facadeSpy = spyOn(layersFacade, 'createLayer');

    component.onCreateStyle();
    fixture.detectChanges();

    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should not call createLayer on onCreateStyle() when form invalid', () => {

    const layerDetail = <any>{
      name: '',
      layerDefaultStyle: '12'
    };
    component.createLayerForm.patchValue(layerDetail);
    const nameComponent = component.formControls.name;

    const layersFacade = TestBed.inject(LayersFacade);
    const facadeSpy = spyOn(layersFacade, 'createLayer');

    component.onCreateStyle();
    fixture.detectChanges();

    expect(component.createLayerForm.invalid).toBeTruthy();
    expect(facadeSpy).not.toHaveBeenCalled();
  });
});
