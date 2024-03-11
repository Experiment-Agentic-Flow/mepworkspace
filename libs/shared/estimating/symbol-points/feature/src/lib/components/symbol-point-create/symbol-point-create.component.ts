import { Component, ElementRef, ViewChild, effect } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, Validators } from '@angular/forms';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SymbolPointContextType } from '@hcworkspace/shared/estimating/symbol-points/model';
import { ImageService, ImageToSvgConverter } from '@hcworkspace/shared/utilities/image';

@Component({
  selector: 'mep-symbol-point-create',
  templateUrl: './symbol-point-create.component.html',
  styleUrls: ['./symbol-point-create.component.scss'],
})
export class SymbolPointCreateComponent {
  @ViewChild('createSymbolGraphicalElement') createSymbolGraphicalElement: ElementRef<HTMLElement>;
  svgSymbolContent: string;
  SymbolPointContextType = SymbolPointContextType;
  symbolPointContext = this.symbolPointsFacade.activeContext;
  allSymbolPoints$ = this.symbolPointsFacade.allSymbolPoints$;

  symbolPointCreateForm: FormGroup;
  submitted = false;

  constructor(
    private imageService: ImageService,
    private imageToSvgConverter: ImageToSvgConverter,
    private symbolPointsFacade: SymbolPointsFacade
  ) {
    effect(() => {
      const context = this.symbolPointContext();
      if (context.type === SymbolPointContextType.defining) {
        const areaForCropping = {
          width: context.area.patternWidth,
          height: context.area.patternHeight,
          x: context.area.patternX,
          y: context.area.patternY,
        };

        this.imageService.getCroppedImageData(areaForCropping, context.sourcePngUrl, 0, 0).then((imageData) => {
          this.imageToSvgConverter.imageDataToSvg(imageData).then((svgImage) => {
            this.svgSymbolContent = svgImage;
            this.createSymbolGraphicalElement.nativeElement.innerHTML = svgImage;

            // var mySVG64 = window.btoa(svgImage);
            // this.createSymbolGraphicalElement.nativeElement.style.backgroundImage =
            //   "url('data:image/svg+xml;base64," + mySVG64 + "')";
          });
        });
      }
    });

    this.setupSymbolPointsForm();
  }

  setupSymbolPointsForm() {
    this.symbolPointCreateForm = new FormGroup({
      symbolName: new FormControl('', Validators.required),
    });
  }

  onCreateSymbolPoint() {
    this.submitted = true;

    if (this.symbolPointCreateForm.invalid || !this.svgSymbolContent) {
      return;
    }

    this.symbolPointsFacade.createCompanySymbolPoint(
      this.symbolPointCreateForm.value.symbolName,
      this.svgSymbolContent
    );
    this.symbolPointsFacade.activeContext.set({ type: SymbolPointContextType.none });
    this.symbolPointCreateForm.reset();
  }

  cancel() {
    this.submitted = false;
    this.symbolPointsFacade.activeContext.set({ type: SymbolPointContextType.none });
    this.symbolPointCreateForm.reset();
  }

  get formControls(): { [key: string]: AbstractControl } {
    return this.symbolPointCreateForm.controls;
  }
}
