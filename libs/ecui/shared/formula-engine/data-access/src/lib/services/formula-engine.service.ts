import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FormulaEngineConfig } from '../config/formula-engine.config';
import { EvaluatableFormula } from '../models/evaluatable-formula';
import { EvaluatableFormulas } from '../models/evaluatable-formulas';
import { EvaluatedFormulaResult } from '../models/evaluated-formula-result';
import { CompiledFormulaResult } from '../models/compiled-formula-result';

// DEV: If you change any signature of the CRUD methods, please sync it up with FormulaEngineServiceStub (in spec)
@Injectable({
  providedIn: 'root',
})
export class FormulaEngineService {
  private headers = new HttpHeaders({
    'Content-Type': 'application/json',
    'Accept-Language': 'en-US',
    'X-Application': 'EstimationConstruct',
  });
  private client = inject(HttpClient);
  private env = inject(FormulaEngineConfig);
  private apiUri = this.env.formulaEngineURI;

  evaluateFormula(data: EvaluatableFormula): Observable<EvaluatedFormulaResult> {
    return this.client.post<EvaluatedFormulaResult>(`${this.apiUri}/FormulaEvaluate/evaluateformula`, data, {
      headers: this.getHeaders,
    });
  }

  evaluateFormulas(data: EvaluatableFormulas): Observable<EvaluatedFormulaResult[]> {
    return this.client.post<EvaluatedFormulaResult[]>(`${this.apiUri}/FormulaEvaluate/evaluateformulas`, data, {
      headers: this.getHeaders,
    });
  }

  validateFormula(data: EvaluatableFormula): Observable<CompiledFormulaResult> {
    return this.client.post<CompiledFormulaResult>(`${this.apiUri}/FormulaEvaluate/validateformula`, data, {
      headers: this.getHeaders,
    });
  }

  validateFormulas(data: EvaluatableFormulas): Observable<{ [id: string]: CompiledFormulaResult }> {
    return this.client.post<{ [id: string]: CompiledFormulaResult }>(
      `${this.apiUri}/FormulaEvaluate/validateformulas`,
      data,
      { headers: this.getHeaders }
    );
  }

  private get getHeaders(): HttpHeaders {
    const languageId = localStorage.getItem('languageId');
    this.headers = this.headers.set('Accept-Language', languageId ? languageId : 'en-US');
    return this.headers;
  }
}
