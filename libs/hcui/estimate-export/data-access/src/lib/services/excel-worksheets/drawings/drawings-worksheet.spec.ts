import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { Worksheet, Workbook } from 'exceljs';
import { DrawingsWorksheet } from './drawings-worksheet';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { DrawingsSheetTemplate } from '../../../models/estimate-export-sheet.model';

describe('DrawingsWorksheet', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      providers: [
        DrawingsWorksheet,
      ],
    });
  });

  describe('getDrawingData', () => {
    it('should get drawings data', () => {
      const drawingsWorksheet = TestBed.inject(DrawingsWorksheet);

      const drawingList: Drawing[] = <any>[
        {
          name: 'test',
          createdDate: '2020-07-30T08:16:22.164Z',
        },
      ];

      const drawingData = drawingsWorksheet.getDrawingData(drawingList);
      const expectedDrawingData = <any>{
        name: 'test',
        createdDate: '7/30/2020',
      };

      expect(drawingData.drawingName.values[0]).toEqual(expectedDrawingData.name);
      expect(drawingData.uploadedDate.values[0]).toEqual(expectedDrawingData.createdDate);
    });
  });

  describe('export', () => {
    it('should update drawing worksheet with drawing information', () => {
      const drawingData: DrawingsSheetTemplate = {
        drawingName: {
          values: ['test', 'testTestTesttestTestTesttestTestTest'],
          translatedHeader: 'Drawing',
        },
        uploadedDate: {
          values: ['test', 'testTestTesttestTestTesttestTestTest'],
          translatedHeader: 'Uploaded',
        },
      };
      const workbook: Workbook = new Workbook();
      const worksheet: Worksheet = workbook.addWorksheet('Drawings');

      const fakeWorkBook = {
        getWorksheet(worksheetName) {
          return worksheet;
        },
      };
      jest.spyOn(fakeWorkBook,"getWorksheet").mockReturnValue(worksheet);
      const drawingList: Drawing[] = <any>[];
      const drawingsWorksheet = TestBed.inject(DrawingsWorksheet);
      jest.spyOn(drawingsWorksheet, 'getDrawingData').mockReturnValue(drawingData);

      drawingsWorksheet.export(fakeWorkBook, drawingList, null);

      expect(fakeWorkBook.getWorksheet).toHaveBeenCalledWith('Drawings');
      expect(worksheet).toBeTruthy();
      expect(worksheet.getCell('A1').value).toEqual(drawingData.drawingName.translatedHeader);
      expect(worksheet.getCell('B1').value).toEqual(drawingData.uploadedDate.translatedHeader);
      expect(worksheet.name).toEqual('estimateExport.drawings.drawingsSheet');
      let i = 0;
      worksheet.eachRow((row, rowNumber) => {
        const uploadDateCell = worksheet.getCell('B' + rowNumber);
        const nameCell = worksheet.getCell('A' + rowNumber);
        if (rowNumber > 1) {
          expect(uploadDateCell.value).toEqual(drawingData.uploadedDate.values[i]);
          expect(nameCell.value).toEqual(drawingData.drawingName.values[i]);
          ++i;
        }
      });
    });
  });
});
