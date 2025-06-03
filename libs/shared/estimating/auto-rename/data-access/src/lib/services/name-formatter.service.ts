import { Injectable } from '@angular/core';
import { AutoRenameResult, ExtractedImageText } from '@hcworkspace/shared/estimating/auto-rename/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

@Injectable({
  providedIn: 'root',
})
export class NameFormatterService {
  formatOCRDrawingsResults(extractedDrawings: ExtractedImageText[], drawings: Drawing[]): Array<AutoRenameResult> {
    const omittedDrawingsFromOCR = drawings
      .filter(
        (drawing) =>
          !extractedDrawings.some((extractedDrawingName) => extractedDrawingName.imageUrl === drawing.pngPath) &&
          drawing.isDigitalDrawing
      )
      .map((drawing) => drawing.name);

    const OCRDrawingsResult = extractedDrawings.map((extractedImageText) => {
      let drawingName: string;
      let sheetNumber: string;

      if (extractedImageText.extractedTexts.length == 2) {
        drawingName = extractedImageText.extractedTexts[0].trim();
        sheetNumber = extractedImageText.extractedTexts[1].trim();
      }
      return {
        name: !!drawingName ? drawingName : '',
        sheetNumber: !!sheetNumber ? sheetNumber : '',
        imageUrl: extractedImageText.imageUrl,
      } as AutoRenameResult;
    });

    return this.formatResults(OCRDrawingsResult, omittedDrawingsFromOCR);
  }

  private formatResults(
    OCRDrawingsResult: AutoRenameResult[],
    omittedDrawingsFromOCR: string[]
  ): Array<AutoRenameResult> {
    const result = [];
    for (let OCRDrawingResult of OCRDrawingsResult) {
      if (OCRDrawingResult.name.trim().length === 0) {
        result.push(OCRDrawingResult);
      } else {
        let count = 0;
        const currentName = OCRDrawingResult.name;
        while (
          omittedDrawingsFromOCR.includes(OCRDrawingResult.name) ||
          OCRDrawingsResult.filter((result) => result !== OCRDrawingResult).some(
            (result) => result.name === OCRDrawingResult.name
          )
        ) {
          count++;
          OCRDrawingResult.name = `${currentName} (${count})`;
        }
        result.push(OCRDrawingResult);
      }
    }
    return result;
  }
}
