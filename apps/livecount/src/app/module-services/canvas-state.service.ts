import { Injectable } from '@angular/core';
import {StylesFacade} from '@hcworkspace/shared/styles/data-access';
import {combineLatest, Observable, of} from 'rxjs';
import { StateService } from '@hcworkspace/canvas';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { environment } from '../../environments/environment';
import { map } from 'rxjs/operators';
import {LinePatternType, PolarSettings} from '@hcworkspace/data-models/estimate-models';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/user-settings/data-access';

@Injectable({
  providedIn: 'root',
})
export class CanvasStateService extends StateService {
  lcFeatures$ = of(true);
  enableCopyPasteAnnotations$: Observable<boolean>;
  enableDimensionTool$: Observable<boolean>;
  enableHighlighterTool$: Observable<boolean>;
  enableRectangularWorkspaceTool$: Observable<boolean>;
  enablePolygonWorkspaceTool$: Observable<boolean>;
  enableManualCountTool$: Observable<boolean>;
  enableLengthTool$: Observable<boolean>;
  enableAutoCountTool$: Observable<boolean>;
  enableFilters$: Observable<boolean>;
  enableStyles$: Observable<boolean>;
  polarSettings$: Observable<PolarSettings>;
  selectedOrDefaultStyle$: Observable<any>;

  constructor(private licenseFacade: LicenseFacade, private sharedUserSettingsFacade: SharedUserSettingsFacade, private stylesFacade: StylesFacade) {
    super();
    const featureFlagData$ = this.licenseFacade.featureFlagData$;
    const environmentFeatures = environment.features;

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
    this.enableFilters$ = featureFlagData$.pipe(map((data) => data.TruEst_LC_Filters || environmentFeatures.filters));

    this.enableStyles$ = featureFlagData$.pipe(
        map((data) => data.TruEst_LC_Styles || environmentFeatures.filters)
    );
    this.polarSettings$ = this.sharedUserSettingsFacade.polarSettings$;

    this.selectedOrDefaultStyle$ = combineLatest([this.enableStyles$,this.stylesFacade.selectedStyle$]).pipe(
      map(([stylesEnabled,style]) => {
              if(stylesEnabled) {
                //Todo: Set the value at the source and remove the mapping. This is unnecessary but should be done separately.
                const linePatternMap = {
                  [LinePatternType.Solid]: {name: 'Solid', strokeDashArray: null },
                  [LinePatternType.Dashed]: {name: 'Dashed', strokeDashArray: [10, 3]},
                  [LinePatternType.DashDot]: {name: 'Dash Dot', strokeDashArray: [10, 3, 3, 3]},
                  [LinePatternType.Dotted]: {name: 'Dotted', strokeDashArray: [3, 3]},
                };
                return  {
                  fill: style.fillColor,
                  stroke: style.lineColor,
                  strokeWidth: style.strokeWidth,
                  vertexStroke: style.lineColor,
                  highlighterColor: style.highlighterColor,
                  highlighterWidth: style.highlighterWidth,
                  linePattern: linePatternMap[style.linePattern]
                };
              }
              return  {
                stroke: '#084a91',
                strokeWidth: 3,
                vertexStroke: '#084a91',
                fill: '#084a91',
              };
            }
    ));
  }
}
