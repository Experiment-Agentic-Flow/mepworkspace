import { Directive, Input, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoModule, TranslocoTestingModule } from '@jsverse/transloco';
import { SvgIconComponent } from 'angular-svg-icon';
import { DxSelectBoxComponent } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { NewLayerComponent } from './new-layer.component';

@Directive({
  selector: '[formGroup]',
  standalone: false,
})
class FormGroupStubDirective {
  @Input() formGroup;
}

@Directive({
  selector: '[mepUniqueItemName]',
  standalone: false,
})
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
  let layersFacade: LayersFacade;
  let stateService: StateService;

  const formBuilder: FormBuilder = new FormBuilder();

  beforeEach(async () => {
    layersFacade = MockService(LayersFacade, {
      activeLayers$: of([]),
    });
    spyOnAllFunctions(layersFacade);

    stateService = MockService(StateService, {
      jobStyles$: of([]),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        NewLayerComponent,
        FormGroupStubDirective,
        UniqueItemNameStubDirective,
        MockComponent(DxSelectBoxComponent),
        MockComponent(SvgIconComponent),
      ],
      providers: [
        { provide: StateService, useValue: stateService },
        { provide: LayersFacade, useValue: layersFacade },
        { provide: FormBuilder, useFactory: () => formBuilder },
        TranslocoModule,
        provideZoneChangeDetection()
      ],
    }).compileComponents();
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
    component.onClose();
    fixture.detectChanges();

    expect(layersFacade.toggleCreateLayerDialog).toHaveBeenCalledWith(false);
  });

  it('should call createLayer on onCreateOrEditLayer()', () => {
    const layerDetail = <any>{
      name: 'test',
      layerDefaultStyle: '12',
    };
    component.createLayerForm.patchValue(layerDetail);

    component.onCreateOrEditLayer();
    fixture.detectChanges();

    expect(layersFacade.createLayer).toHaveBeenCalled();
  });

  it('should not call createLayer on onCreateOrEditLayer() when form invalid', () => {
    const layerDetail = <any>{
      name: '',
      layerDefaultStyle: '12',
    };

    component.createLayerForm.patchValue(layerDetail);
    component.onCreateOrEditLayer();
    fixture.detectChanges();

    expect(component.createLayerForm.invalid).toBeTruthy();
    expect(layersFacade.createLayer).not.toHaveBeenCalled();
  });

  it('should call on ngOnInit', () => {
    const layer = <any>{
      metadata: { styleReferenceId: '1222' },
      nodeName: 'test',
    };
    component.layer = layer;
    component.ngOnInit();
    expect(component.layer).toEqual(layer);
  });

  describe('editLayer', () => {
    it('should submitted true and call editLayer() on style facade if form is valid', () => {
      const layer = <any>{
        id: 'layer-id',
        layerDefaultStyle: '1222',
        name: 'test',
      };

      component.createLayerForm.patchValue(layer);
      component.layer = layer;

      fixture.detectChanges();

      component.onCreateOrEditLayer();
      expect(layersFacade.editLayer).toHaveBeenCalledWith(layer.id, layer.name, layer.layerDefaultStyle);
    });
  });
});
