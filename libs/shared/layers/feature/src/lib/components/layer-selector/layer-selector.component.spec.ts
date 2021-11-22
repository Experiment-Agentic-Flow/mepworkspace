import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { LayerNode, LayersFacade } from '@hcworkspace/shared/layers/data-access';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { of } from 'rxjs';
import { LayerSelectorComponent } from './layer-selector.component';

describe('LayerSelectorComponent', () => {
  let component: LayerSelectorComponent;
  let fixture: ComponentFixture<LayerSelectorComponent>;

  const layersFacadeStub = {
    layers$: of(),
    activeLayerId$: of(),
    toggleManageLayerSlider: () => {},
  };

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [NgSelectModule, FormsModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
        declarations: [LayerSelectorComponent],
        providers: [
          { provide: LayersFacade, useFactory: () => layersFacadeStub },
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(LayerSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('layers$ should return all layers from the state', () => {
    const forestId = 'testForest';
    const treeId = 'testtreeId';
    const mockLayerNode: LayerNode = {
      forestId: forestId,
      treeId: treeId,
      nodeName: 'testNodeName',
      id: null,
      metadata: {
        styleReferenceId: 'style-id',
      },
    };

    const layersFacade = TestBed.inject(LayersFacade);
    layersFacade.layers$ = of([mockLayerNode]);

    const fixture = TestBed.createComponent(LayerSelectorComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.layers$.subscribe((layers) => {
      expect(layers).toEqual([mockLayerNode]);
    });
  });

  it('activeLayerId$ should return current active layer id', () => {
    const mockLayerId = 'node1';
    const layersFacade = TestBed.inject(LayersFacade);
    layersFacade.activeLayerId$ = of(mockLayerId);

    const fixture = TestBed.createComponent(LayerSelectorComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    layersFacade.activeLayerId$.subscribe((activeLayerId) => {
      expect(component._selectedLayerId).toBe(activeLayerId);
    });
  });

  it('activeLayerId$ should return default if active layer id is undefined', () => {
    const layersFacade = TestBed.inject(LayersFacade);
    layersFacade.activeLayerId$ = of(undefined);

    const fixture = TestBed.createComponent(LayerSelectorComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    layersFacade.activeLayerId$.subscribe((activeLayerId) => {
      expect(activeLayerId).toBe(undefined);
      expect(component._selectedLayerId).toBe('default');
    });
  });

  it('onLayerSelectionChanged should emit layerSelectionChanged event', () => {
    spyOn(component.layerSelectionChanged, 'emit');
    component.onLayerSelectionChanged(<any>{ id: 'layer1' });
    expect(component.layerSelectionChanged.emit).toHaveBeenCalledWith(<any>{ id: 'layer1' });
  });

  it('onManageLayerClicked should call toggleManageLayerSlider on facade to open manage layer slider', () => {
    const layersFacade = TestBed.inject(LayersFacade);
    const toggleManageLayerSliderSpy = spyOn(layersFacade, 'toggleManageLayerSlider');

    component.onManageLayerClicked();
    expect(toggleManageLayerSliderSpy).toHaveBeenCalled();
  });
});
