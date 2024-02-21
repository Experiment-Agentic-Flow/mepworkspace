import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, effect } from '@angular/core';
import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SymbolPointContext, SymbolPointContextType } from '@hcworkspace/shared/estimating/symbol-points/model';
import { ImageService } from '@hcworkspace/shared/utilities/image';

@Component({
  selector: 'mep-symbol-point-create',
  templateUrl: './symbol-point-create.component.html',
  styleUrls: ['./symbol-point-create.component.scss'],
})
export class SymbolPointCreateComponent {
  imgDataURL: string;
  SymbolPointContextType = SymbolPointContextType;
  symbolPointContext = this.symbolPointsFacade.activeContext;

  constructor(private imageService: ImageService, private symbolPointsFacade: SymbolPointsFacade) {
    effect(() => {
      const context = this.symbolPointContext();
      if (context.type === SymbolPointContextType.defining) {
        const areaForCropping = {
          width: context.area.patternWidth,
          height: context.area.patternHeight,
          x: context.area.patternX,
          y: context.area.patternY,
        };

        this.imageService.getCroppedImageDataURLs([areaForCropping], context.sourcePngUrl, 0).then((result) => {
          this.imgDataURL = result[0];
        });
      }
    });
  }

  cancel() {
    this.symbolPointsFacade.activeContext.set({ type: SymbolPointContextType.none });
  }

  create() {}
}
