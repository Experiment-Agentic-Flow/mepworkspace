import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FormulaEngineConfig } from '../config/formula-engine.config';
import { EvaluatableFormula, EvaluatableFormulas, EvaluatedFormulaResult, CompiledFormulaResult } from '../models/formula-engine';
import { UnitDto } from '@hcworkspace/ecui/shared/units/data-access';

// DEV: If you change any signature of the CRUD methods, please sync it up with FormulaEngineServiceStub (in spec)
@Injectable({
  providedIn: 'root'
})
export class FormulaEngineService {
  private headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept-Language': 'en-US', 'X-Application': 'EstimationConstruct' });
  private readonly apiUri: string;

  constructor(protected client: HttpClient, @Inject(FormulaEngineConfig) public env: FormulaEngineConfig) {
    this.apiUri = env.formulaEngineURI;
  }

  evaluateFormula(data: EvaluatableFormula): Observable<EvaluatedFormulaResult> {
    return this.client.post<EvaluatedFormulaResult>(`${this.apiUri}/FormulaEvaluate/evaluateformula`, data, { headers: this.getHeaders });
  }

  evaluateFormulas(data: EvaluatableFormulas): Observable<EvaluatedFormulaResult[]> {
    return this.client.post<EvaluatedFormulaResult[]>(`${this.apiUri}/FormulaEvaluate/evaluateformulas`, data, { headers: this.getHeaders });
  }

  validateFormula(data: EvaluatableFormula): Observable<CompiledFormulaResult> {
    return this.client.post<CompiledFormulaResult>(`${this.apiUri}/FormulaEvaluate/validateformula`, data, { headers: this.getHeaders });
  }

  validateFormulas(data: EvaluatableFormulas): Observable<{ [id: string]: CompiledFormulaResult }> {
    return this.client.post<{ [id: string]: CompiledFormulaResult }>(`${this.apiUri}/FormulaEvaluate/validateformulas`, data, { headers: this.getHeaders });
  }

  getHealth(): Observable<{version: string}> {
    const data = {};
    return this.client.post<{version: string}>(`${this.apiUri}/FormulaEvaluate/gethealth`, data, { headers: this.getHeaders });
  }

  getUnitOfMeasures(): Observable<UnitDto[]> {
    const data = {};
    return this.client.post<UnitDto[]>(`${this.apiUri}/FormulaEvaluate/getunitofmeasures`, data, { headers: this.getHeaders });
  }

  private get getHeaders(): HttpHeaders {
    const languageId = localStorage.getItem('languageId');
    this.headers = this.headers.set('Accept-Language', languageId? languageId:'en-US');
    return this.headers;
  }
}
