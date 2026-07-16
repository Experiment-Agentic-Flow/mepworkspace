import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { Layer, LayerNode, LayerTemplate } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ValueChangedEvent } from 'devextreme/ui/select_box';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ImportLayersFromLayerTemplateComponent } from './import-layers-from-layer-template.component';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

describe('ImportLayersFromLayerTemplateComponent', () => {
  let component: ImportLayersFromLayerTemplateComponent;
  let fixture: ComponentFixture<ImportLayersFromLayerTemplateComponent>;
  let layersFacade: LayersFacade;
  let stateService: StateService;

  beforeEach(async () => {
    layersFacade = MockService(LayersFacade, {
      layerTemplates$: EMPTY,
      layers$: EMPTY,
    });
    spyOnAllFunctions(layersFacade);

    stateService = MockService(StateService, {
      selectedEstimate$: EMPTY,
      jobStyles$: EMPTY,
    });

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
      ],
      declarations: [ImportLayersFromLayerTemplateComponent],
      providers: [
        { provide: LayersFacade, useValue: layersFacade },
        { provide: StateService, useValue: stateService },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(ImportLayersFromLayerTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('constructor', () => {
    it("should set the layersTemplates when the estimate doesn't have set the industry", () => {
      const layerTemplate: LayerTemplate = { id: 'layer-template-id' } as LayerTemplate;
      layersFacade.layerTemplates$ = of([layerTemplate]);

      stateService.selectedEstimate$ = of({} as Estimate);

      createComponent();

      expect(component.layersTemplates).toEqual([layerTemplate]);
    });

    it('should set the layersTemplates when the estimate has set the industry', () => {
      const layerTemplate1: LayerTemplate = {
        id: 'layer-template-id1',
        name: 'layer template name 1',
        industries: ['Electrical'],
      } as LayerTemplate;
      const layerTemplate2: LayerTemplate = {
        id: 'layer-template-id2',
        name: 'layer template name 2',
        industries: ['Electrical'],
      } as LayerTemplate;
      layersFacade.layerTemplates$ = of([layerTemplate1, layerTemplate2]);

      stateService.selectedEstimate$ = of({ industry: Industry.Electrical } as Estimate);

      createComponent();

      expect(component.layersTemplates).toEqual([layerTemplate1, layerTemplate2]);
    });

    it('should sort the layersTemplates by name', () => {
      const layerTemplate1: LayerTemplate = { id: 'layer-template-id1', name: 'layer-template-name1' } as LayerTemplate;
      const layerTemplate2: LayerTemplate = { id: 'layer-template-id2', name: 'layer-template-name2' } as LayerTemplate;
      layersFacade.layerTemplates$ = of([layerTemplate2, layerTemplate1]);

      stateService.selectedEstimate$ = of({} as Estimate);

      createComponent();

      expect(component.layersTemplates).toEqual([layerTemplate1, layerTemplate2]);
    });
  });

  describe('onLayerTemplateChanged', () => {
    it('should set selectedLayerTemplate', () => {
      const layerTemplate: LayerTemplate = { id: 'layer-template-id' } as LayerTemplate;
      layersFacade.layerTemplates$ = of([layerTemplate]);

      stateService.selectedEstimate$ = of({} as Estimate);

      createComponent();

      component.onLayerTemplateChanged({ value: layerTemplate.id } as ValueChangedEvent);

      expect(component.selectedLayerTemplate).toEqual(layerTemplate);
    });
  });

  describe('onClose', () => {
    it('should call toggleImportLayerTemplateDialog on the layersFacade', () => {
      createComponent();

      component.onClose();

      expect(layersFacade.toggleImportLayerTemplateDialog).toHaveBeenCalled();
    });
  });

  describe('onImportLayerTemplate', () => {
    it('should call loadLayerTemplateLayerNodes on the layersFacade', () => {
      const layerTemplate: LayerTemplate = { id: 'layer-template-id' } as LayerTemplate;

      createComponent().selectedLayerTemplate = layerTemplate;

      component.onImportLayerTemplate();

      expect(layersFacade.loadLayerTemplateLayerNodes).toHaveBeenCalledWith(layerTemplate.id);
    });

    it('should import layers from layer template after loading the layer nodes', () => {
      const layerTemplateId = 'layer-template-id';
      const layerTemplate: LayerTemplate = { id: layerTemplateId } as LayerTemplate;
      const layerTemplateWithLayers: LayerTemplate = {
        id: layerTemplateId,
        layers: [{ nodeName: 'layer-name' } as LayerNode],
      } as LayerTemplate;

      const layerTemplateBehaviorSubject = new BehaviorSubject<LayerTemplate[]>([layerTemplate]);
      layersFacade.layerTemplates$ = layerTemplateBehaviorSubject;

      createComponent().selectedLayerTemplate = layerTemplate;
      component.onImportLayerTemplate();

      layerTemplateBehaviorSubject.next([layerTemplateWithLayers]);

      expect(layersFacade.loadLayerTemplateLayerNodes).toHaveBeenCalledWith(layerTemplate.id);
      expect(layersFacade.toggleImportLayerTemplateDialog).toHaveBeenCalled();
    });

    it('should not call importLayersFromLayerTemplate when all template layers already exist on the job', () => {
      const layerTemplate: LayerTemplate = { id: 'layer-template-id' } as LayerTemplate;
      const layer: LayerNode = { nodeName: 'layer-name' } as LayerNode;
      layerTemplate.layers = [layer];
      layersFacade.layerTemplates$ = of([layerTemplate]);
      layersFacade.layers$ = of([{ name: 'layer-name' } as Layer]);

      stateService.jobStyles$ = of([]);

      createComponent().selectedLayerTemplate = layerTemplate;

      component.onImportLayerTemplate();

      expect(layersFacade.importLayersFromLayerTemplate).not.toHaveBeenCalled();
      expect(layersFacade.toggleImportLayerTemplateDialog).toHaveBeenCalled();
    });

    it('should call importLayersFromLayerTemplate on the layersFacade when there are layers to import without metadata', () => {
      const layerTemplate: LayerTemplate = { id: 'layer-template-id' } as LayerTemplate;
      const layer: LayerNode = { nodeName: 'layer-name' } as LayerNode;
      const anotherLayer: LayerNode = { nodeName: 'another-layer-name' } as LayerNode;
      layerTemplate.layers = [layer];
      layersFacade.layerTemplates$ = of([layerTemplate]);
      layersFacade.layers$ = of([anotherLayer]);

      stateService.jobStyles$ = of([]);

      createComponent().selectedLayerTemplate = layerTemplate;

      component.onImportLayerTemplate();

      expect(layersFacade.importLayersFromLayerTemplate).toHaveBeenCalledWith([
        { name: layer.nodeName, metadata: null },
      ]);
      expect(layersFacade.toggleImportLayerTemplateDialog).toHaveBeenCalled();
    });

    it("should call importLayersFromLayerTemplate on the layersFacade when there are layers to import and the layer has metadata and doesn't exist styles on job", () => {
      const layerTemplate: LayerTemplate = { id: 'layer-template-id' } as LayerTemplate;
      const layer: LayerNode = { nodeName: 'layer-name', metadata: { styleReferenceId: 'style-id' } } as LayerNode;
      const anotherLayer: LayerNode = { nodeName: 'another-layer-name' } as LayerNode;
      layerTemplate.layers = [layer];
      layersFacade.layerTemplates$ = of([layerTemplate]);
      layersFacade.layers$ = of([anotherLayer]);

      stateService.jobStyles$ = of([]);

      createComponent().selectedLayerTemplate = layerTemplate;

      component.onImportLayerTemplate();

      expect(layersFacade.importLayersFromLayerTemplate).toHaveBeenCalledWith([
        { name: layer.nodeName, metadata: null },
      ]);
      expect(layersFacade.toggleImportLayerTemplateDialog).toHaveBeenCalled();
    });

    it('should call importLayersFromLayerTemplate on the layersFacade when there are layers to import and the layer has metadata and the style is not on the job', () => {
      const layerTemplate: LayerTemplate = { id: 'layer-template-id' } as LayerTemplate;
      const layer: LayerNode = { nodeName: 'layer-name', metadata: { styleReferenceId: 'style-id' } } as LayerNode;
      const anotherLayer: LayerNode = { nodeName: 'another-layer-name' } as LayerNode;
      layerTemplate.layers = [layer];
      layersFacade.layerTemplates$ = of([layerTemplate]);
      layersFacade.layers$ = of([anotherLayer]);

      const style: Style = { id: 'style-id' } as Style;
      stateService.jobStyles$ = of([style]);

      createComponent().selectedLayerTemplate = layerTemplate;

      component.onImportLayerTemplate();

      expect(layersFacade.importLayersFromLayerTemplate).toHaveBeenCalledWith([
        { name: layer.nodeName, metadata: null },
      ]);
      expect(layersFacade.toggleImportLayerTemplateDialog).toHaveBeenCalled();
    });

    it('should call importLayersFromLayerTemplate on the layersFacade when there are layers to import and the layer has metadata and the style is on the job', () => {
      const layerTemplate: LayerTemplate = { id: 'layer-template-id' } as LayerTemplate;
      const layer: LayerNode = { nodeName: 'layer-name', metadata: { styleReferenceId: 'style-id' } } as LayerNode;
      const anotherLayer: LayerNode = { nodeName: 'another-layer-name' } as LayerNode;
      layerTemplate.layers = [layer];
      layersFacade.layerTemplates$ = of([layerTemplate]);
      layersFacade.layers$ = of([anotherLayer]);

      const style: Style = { id: 'job-style-id', sourceId: 'style-id' } as Style;
      stateService.jobStyles$ = of([style]);

      createComponent().selectedLayerTemplate = layerTemplate;

      component.onImportLayerTemplate();

      expect(layersFacade.importLayersFromLayerTemplate).toHaveBeenCalledWith([
        { name: layer.nodeName, metadata: { styleReferenceId: 'job-style-id' } },
      ]);
      expect(layersFacade.toggleImportLayerTemplateDialog).toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe from the unsubscribe$ observable', () => {
      createComponent();

      const unsubscribeNextSpy = jest.spyOn(component.unsubscribe$, 'next');

      component.ngOnDestroy();

      expect(unsubscribeNextSpy).toHaveBeenCalled();
    });
  });
});
