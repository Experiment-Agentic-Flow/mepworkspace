import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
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

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        NgSelectModule,
        FormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [LayerSelectorComponent],
      providers: [{ provide: LayersFacade, useFactory: () => layersFacadeStub }],
    }).compileComponents();
  });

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

  it('layers$ should return layers from the state with deleted layer', () => {
    const forestId = 'testForest';
    const treeId = 'testtreeId';
    const mockLayerNode: LayerNode = {
      forestId: forestId,
      treeId: treeId,
      nodeName: 'testNodeName',
      id: '1',
      metadata: {
        styleReferenceId: 'style-id',
      },
      deleted: true,
    };

    const layersFacade = TestBed.inject(LayersFacade);
    layersFacade.layers$ = of([mockLayerNode]);

    const fixture = TestBed.createComponent(LayerSelectorComponent);
    const component = fixture.componentInstance;
    component._selectedLayerId = null;
    component.selectedLayer = '1';
    fixture.detectChanges();

    component.layers$.subscribe((layers) => {
      expect(layers).toEqual([mockLayerNode]);
    });
  });

  it('should set given _selectedLayerId for the input selectedLayer', () => {
    component._selectedLayerId = null;
    component.selectedLayer = 'test-layer';
    fixture.detectChanges();
    expect(component._selectedLayerId).toEqual('test-layer');
    component.selectedLayerId$.subscribe((selectedLayerId) => {
      expect(selectedLayerId).toBe('test-layer');
    });
  });

  it('should set empty string _selectedLayerId for the input selectedLayer is empty', () => {
    component._selectedLayerId = null;
    component.selectedLayer = null;
    fixture.detectChanges();
    expect(component._selectedLayerId).toEqual('');
    component.selectedLayerId$.subscribe((selectedLayerId) => {
      expect(selectedLayerId).toBe('');
    });
  });

  it('onLayerSelectionChanged should emit layerSelectionChanged event', () => {
    jest.spyOn(component.layerSelectionChanged, 'emit').mockImplementation();
    component.onLayerSelectionChanged(<any>{ id: 'layer1' });
    expect(component.layerSelectionChanged.emit).toHaveBeenCalledWith(<any>{ id: 'layer1' });
  });

  it('onManageLayerClicked should call toggleManageLayerSlider on facade to open manage layer slider', () => {
    const layersFacade = TestBed.inject(LayersFacade);
    const toggleManageLayerSliderSpy = jest.spyOn(layersFacade, 'toggleManageLayerSlider');
    const selectCloseSpy = jest.spyOn(component.selectComponent, 'close');

    component.onManageLayerClicked();
    expect(toggleManageLayerSliderSpy).toHaveBeenCalled();
    expect(selectCloseSpy).toHaveBeenCalled();
  });

  it('openLayerSelector() should open selectComponent', () => {
    const layerSpy = jest.spyOn(component.selectComponent, 'open');
    component.openLayerSelector();
    fixture.detectChanges();

    expect(layerSpy).toHaveBeenCalledTimes(1);
  });

  it('onLayerClosed() should blur selectComponent', () => {
    const layerSpy = jest.spyOn(component.selectComponent, 'blur');
    component.onLayerClosed();
    fixture.detectChanges();

    expect(layerSpy).toHaveBeenCalledTimes(1);
  });
});
