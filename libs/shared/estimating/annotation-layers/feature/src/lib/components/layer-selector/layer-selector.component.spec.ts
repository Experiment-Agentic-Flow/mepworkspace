import { SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { Layer, LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { NgSelectModule } from '@ng-select/ng-select';
import { DxTemplateDirective } from 'devextreme-angular';
import { MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { LayerSelectorComponent } from './layer-selector.component';

describe('LayerSelectorComponent', () => {
  let component: LayerSelectorComponent;
  let fixture: ComponentFixture<LayerSelectorComponent>;
  let layersFacade: LayersFacade;

  beforeEach(async () => {
    layersFacade = MockService(LayersFacade, {
      layers$: EMPTY,
    });
    spyOnAllFunctions(layersFacade);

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
        DevextremeTestDoublesModule,
      ],
      declarations: [LayerSelectorComponent, MockDirective(DxTemplateDirective)],
      providers: [{ provide: LayersFacade, useValue: layersFacade },
        provideZoneChangeDetection()
      ],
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

  describe('allLayers', () => {
    it('should return all layers from the state', () => {
      const forestId = 'testForest';
      const treeId = 'testTreeId';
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

      component.ngOnInit();

      expect(component.allLayers).toEqual([mockLayerNode]);
    });

    it('should return layers from the state with deleted layer', () => {
      const forestId = 'testForest';
      const treeId = 'testTreeId';
      const deletedLayerNode: LayerNode = {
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
      layersFacade.layers$ = of([deletedLayerNode]);

      component._selectedLayerId = '1';
      component.ngOnInit();
      fixture.detectChanges();

      expect(component.allLayers).toEqual([deletedLayerNode]);
    });
  });

  describe('ngOnChanges()', () => {
    it('should set _selectedLayerId for the input selectedLayerId', () => {
      component._selectedLayerId = null;
      component.ngOnChanges({ selectedLayerId: new SimpleChange(null, 'test-layer-Id', true) });

      expect(component._selectedLayerId).toEqual('test-layer-Id');
    });

    it('should set _selectedLayerId for the input selectedLayerId is empty', () => {
      component._selectedLayerId = null;
      component.selectedLayerId = null;
      component.ngOnChanges({ selectedLayerId: new SimpleChange(null, null, true) });

      expect(component._selectedLayerId).toEqual('default');
    });

    it('should not update _selectedLayerId when a different property changes', () => {
      component._selectedLayerId = 'existing-id';
      component.ngOnChanges({ someOtherProp: new SimpleChange(null, 'value', true) });

      expect(component._selectedLayerId).toEqual('existing-id');
    });
  });

  describe('onLayerSelectionChanged', () => {
    it('should emit layerSelectionChanged event', () => {
      jest.spyOn(component.layerSelectionChanged, 'emit').mockImplementation();
      component.onLayerSelectionChanged({ id: 'layer1' } as LayerNode);
      expect(component.layerSelectionChanged.emit).toHaveBeenCalledWith({ id: 'layer1' } as LayerNode);
    });

    it('should lose focus from the input when layer selected', () => {
      component.searchField = { nativeElement: { blur: jest.fn() } };
      component.onLayerSelectionChanged({ id: 'layer1' } as LayerNode);

      expect(component.searchField.nativeElement.blur).toHaveBeenCalled();
    });
  });

  it('onManageLayerClicked should call toggleManageLayerSlider on facade to open manage layer slider', () => {
    const selectCloseSpy = jest.spyOn(component.selectComponent, 'close');

    component.onManageLayerClicked();

    expect(layersFacade.toggleManageLayerSlider).toHaveBeenCalledExactlyOnceWith(true);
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

  describe('filterLayers()', () => {
    it('should filter layers based on filter text and return filtered list', () => {
      component.allLayers = [
        { id: 'layerId1', name: 'layer1', estimateId: 'est-1' },
        { id: 'layerId2', name: 'layer2', estimateId: 'est-1' },
        { id: 'layerId3', name: 'layer3', estimateId: 'est-1' },
      ] as Layer[];

      component.filterLayers('layer3');

      expect(component.filteredLayers).toEqual([{ id: 'layerId3', name: 'layer3', estimateId: 'est-1' }]);
      expect(component.searchValue).toEqual('layer3');
    });

    [null, undefined, ''].forEach((value) => {
      it(`should not filter layers if filter text is ${value === '' ? 'empty string' : value}`, () => {
        const layersArray = [
          { id: 'layerId1', name: 'layer1', estimateId: 'est-1' },
          { id: 'layerId2', name: 'layer2', estimateId: 'est-1' },
          { id: 'layerId3', name: 'layer3', estimateId: 'est-1' },
          { id: 'layerId4', name: 'layer4', estimateId: 'est-1' },
        ] as Layer[];
        component.allLayers = layersArray;

        component.filterLayers(value);

        expect(component.filteredLayers).toEqual(layersArray);
        expect(component.searchValue).toEqual(value);
      });
    });
  });

  describe('changeFilter', () => {
    it('should call stopPropagation (filter input)', () => {
      const event = { stopPropagation: () => {} } as MouseEvent;
      jest.spyOn(event, 'stopPropagation');

      component.changeFilter(event);
      fixture.detectChanges();

      expect(event.stopPropagation).toHaveBeenCalled();
    });
  });

  describe('clearLayerSearch', () => {
    it('should clear searchValue and set filterLayers', () => {
      component.searchValue = 'test';
      jest.spyOn(component, 'filterLayers').mockImplementation();
      component.clearLayerSearch();

      expect(component.searchValue).toEqual('');
      expect(component.filterLayers).toHaveBeenCalledWith('');
    });
  });
});
