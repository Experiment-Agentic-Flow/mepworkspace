import { signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxTemplateDirective } from 'devextreme-angular';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { LayerSelectorComponent } from '../layer-selector/layer-selector.component';
import { ManageAnnotationLayerComponent } from '../manage-annotation-layer/manage-annotation-layer.component';
import { AnnotationLayerComponent } from './annotation-layer.component';

describe('AnnotationLayerComponent', () => {
  let component: AnnotationLayerComponent;
  let fixture: ComponentFixture<AnnotationLayerComponent>;

  let annotationsApi: AnnotationsApi;
  let stateService: StateService;
  let layersFacade: LayersFacade;

  beforeEach(async () => {
    annotationsApi = MockService(AnnotationsApi, {
      scheduleAnnotationGroupsUpdate: jest.fn(),
      selectedAnnotationGroups: signal([]),
    });

    stateService = MockService(StateService, {
      selectedAnnotationLayerId$: EMPTY,
    });

    layersFacade = MockService(LayersFacade, {
      toggleManageLayerSlider: jest.fn(),
      isManageLayersVisible$: of(),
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
        AnnotationLayerComponent,
        MockComponent(ManageAnnotationLayerComponent),
        MockComponent(LayerSelectorComponent),
        MockDirective(DxTemplateDirective),
      ],
      providers: [
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: StateService, useValue: stateService },
        { provide: LayersFacade, useValue: layersFacade },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(AnnotationLayerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  describe('onManageLayerClicked', () => {
    it('should open layers side panel', () => {
      createComponent().onManageLayerClicked();

      expect(layersFacade.toggleManageLayerSlider).toHaveBeenCalledWith(true);
    });
  });

  describe('onSelectedAnnotationLayerChanged', () => {
    it('should update layer id of selected annotation groups', () => {
      const selectedAnnotationGroups = signal([{ id: 'group-id1' }, { id: 'group-id2' }] as AnnotationGroup[]);
      jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(selectedAnnotationGroups);

      createComponent().onSelectedAnnotationLayerChanged({
        id: 'new-layer-id',
        metadata: { styleReferenceId: 'new-style-id' },
      } as LayerNode);

      expect(annotationsApi.scheduleAnnotationGroupsUpdate).toHaveBeenCalledWith(
        selectedAnnotationGroups(),
        expect.any(Function)
      );
      const updateFn = (annotationsApi.scheduleAnnotationGroupsUpdate as jest.Mock).mock.calls[0][1];
      const group = {
        id: 'group-id',
        annotations: [{ layerId: 'old-layer-id' }],
      } as AnnotationGroup;
      updateFn(group);
      expect(group).toEqual({
        id: 'group-id',
        annotations: [{ layerId: 'new-layer-id' }],
      });
    });
  });
});
