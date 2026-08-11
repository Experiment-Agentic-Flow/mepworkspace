import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CalculationChangesResponse,
  FileCalculationResponse,
  FormulaValidationRequest,
  FormulaValidationResponse,
} from '@hcworkspace/building-materials/file-processing/model';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials/file-processing/tokens';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CalculationsService {
  private readonly httpClient = inject(HttpClient);

  private readonly baseUri = inject(CONTENT_BASE_URI);

  getCalculations(fileId: string): Observable<FileCalculationResponse> {
    return this.httpClient.get<FileCalculationResponse>(`${this.baseUri}/Calculations`, { params: { fileId } });
  }

  getCalculationChanges(fileId: string): Observable<CalculationChangesResponse> {
    return this.httpClient.get<CalculationChangesResponse>(`${this.baseUri}/Calculations/Changes`, {
      params: { fileId },
    });
  }

  confirmCalculations(fileId: string): Observable<void> {
    return this.httpClient.post<void>(`${this.baseUri}/Calculations/Confirm`, { fileId });
  }

  saveCalculations(request: FileCalculationResponse): Observable<void> {
    return this.httpClient.put<void>(`${this.baseUri}/Calculations`, request);
  }

  deleteBusinessRule(fileId: string, targetField: string, formula: string): Observable<void> {
    return this.httpClient.delete<void>(`${this.baseUri}/Calculations/Variant`, {
      body: { fileId, targetField, formula },
    });
  }

  validateFormula(request: FormulaValidationRequest): Observable<FormulaValidationResponse> {
    return this.httpClient.post<FormulaValidationResponse>(`${this.baseUri}/Calculations/Validate`, request);
  }
}
