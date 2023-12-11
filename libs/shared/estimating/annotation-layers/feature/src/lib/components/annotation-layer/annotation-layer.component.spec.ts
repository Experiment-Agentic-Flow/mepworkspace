import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { LayerSelectorComponent } from '../layer-selector/layer-selector.component';
import { ManageAnnotationLayerComponent } from '../manage-annotation-layer/manage-annotation-layer.component';
import { AnnotationLayerComponent } from './annotation-layer.component';

describe('AnnotationLayerComponent', () => {
  let component: AnnotationLayerComponent;
  let fixture: ComponentFixture<AnnotationLayerComponent>;
  let stateService: StateService;

  beforeEach(async () => {
    stateService = MockService(StateService, {
      selectedAnnotationLayerId$: EMPTY,
      selectedAnnotationLayerChanged() {},
    });

    const layersFacadeStub = {
      toggleManageLayerSlider() {},
      isManageLayersVisible$: of(),
    };

    await TestBed.configureTestingModule({
      imports: [MockModule(NgSelectModule), 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [
        AnnotationLayerComponent,
        MockComponent(ManageAnnotationLayerComponent),
        MockComponent(LayerSelectorComponent),
      ],
      providers: [
        { provide: StateService, useValue: stateService },
        { provide: LayersFacade, useFactory: () => layersFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AnnotationLayerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call toggleManageLayerSlider with true on onManageLayerClicked()', () => {
    const layersFacade = TestBed.inject(LayersFacade);
    const facadeSpy = spyOn(layersFacade, 'toggleManageLayerSlider');

    component.onManageLayerClicked();
    fixture.detectChanges();

    expect(facadeSpy).toHaveBeenCalledWith(true);
  });

  it('should call toggleManageLayerSlider with false on onManageLayerClosed()', () => {
    const layersFacade = TestBed.inject(LayersFacade);
    const facadeSpy = spyOn(layersFacade, 'toggleManageLayerSlider');

    component.onManageLayerClosed();
    fixture.detectChanges();

    expect(facadeSpy).toHaveBeenCalledWith(false);
  });

  describe('onSelectedAnnotationLayerChanged', () => {
    it('should call onSelectedAnnotationLayerChanged', () => {
      const stateService = TestBed.inject(StateService);
      const stateServiceSpy = spyOn(stateService, 'selectedAnnotationLayerChanged');
      const layerNode = <any>{ id: 'test', metadata: { styleReferenceId: 'id' } };

      component.onSelectedAnnotationLayerChanged(layerNode);
      fixture.detectChanges();

      expect(stateServiceSpy).toHaveBeenCalled();
    });
  });
});
