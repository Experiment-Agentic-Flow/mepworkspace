import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { StateService } from '@hcworkspace/canvas';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class CanvasStateService extends StateService {
  lcFeatures$: Observable<boolean>;
  enableCopyPasteAnnotations$: Observable<boolean>;
  enableDimensionTool$: Observable<boolean>;
  enableHighlighterTool$: Observable<boolean>;
  enableRectangularWorkspaceTool$: Observable<boolean>;
  enablePolygonWorkspaceTool$: Observable<boolean>;
  enableManualCountTool$: Observable<boolean>;
  enableLengthTool$: Observable<boolean>;
  enableAutoCountTool$: Observable<boolean>;
  enableFilters$: Observable<boolean>;

  constructor(private licenseFacade: LicenseFacade) {
    super();
    const featureFlagData$ = this.licenseFacade.featureFlagData$;
    const environmentFeatures = environment.features;

    this.lcFeatures$ = featureFlagData$.pipe(map((data) => data.TruEst_LC_Features));
    this.enableCopyPasteAnnotations$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_CopyPasteAnnotations || environmentFeatures.copyPasteAnnotations)
    );
    this.enableDimensionTool$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_Dimension || environmentFeatures.dimensionTool)
    );
    this.enableHighlighterTool$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_Highlighter || environmentFeatures.highlighterTool)
    );
    this.enableRectangularWorkspaceTool$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_RectangularWorkspace || environmentFeatures.rectangularWorkspaceTool)
    );
    this.enablePolygonWorkspaceTool$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_PolygonWorkspace || environmentFeatures.polygonWorkspaceTool)
    );
    this.enableManualCountTool$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_ManualCountAnnotation || environmentFeatures.manualCountTool)
    );
    this.enableLengthTool$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_LengthAnnotation || environmentFeatures.lengthTool)
    );
    this.enableAutoCountTool$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_AutoCount || environmentFeatures.autoCountTool)
    );
    this.enableFilters$ = featureFlagData$.pipe(
      map((data) => data.TruEst_LC_Filters || environmentFeatures.filters)
    );
  }
}
