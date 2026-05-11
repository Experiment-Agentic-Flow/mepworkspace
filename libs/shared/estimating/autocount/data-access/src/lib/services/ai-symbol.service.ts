import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import {
  AISymbol,
  AISymbolsPatch,
  PatternSymbolCategory,
  CreateAISymbolsRequest,
} from '@hcworkspace/shared/estimating/autocount/model';
import { PATTERN_BASE_URI } from '@hcworkspace/shared/estimating/autocount/tokens';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AISymbolService {
  constructor(
    @Inject(PATTERN_BASE_URI) private patternBaseUri: string,
    private httpClient: HttpClient
  ) {}

  createAISymbols(aiSymbol: CreateAISymbolsRequest): Observable<void> {
    return this.httpClient.post<void>(`${this.patternBaseUri}/symbolLibrary`, aiSymbol);
  }

  loadAISymbols(): Observable<AISymbol[]> {
    return this.httpClient.get<AISymbol[]>(`${this.patternBaseUri}/symbolLibrary/list`);
  }

  loadAISymbolCategories(): Observable<PatternSymbolCategory[]> {
    return this.httpClient.get<PatternSymbolCategory[]>(`${this.patternBaseUri}/symbolLibrary/categories`);
  }

  deleteAISymbols(symbolIds: string[]): Observable<boolean> {
    return this.httpClient.delete<boolean>(`${this.patternBaseUri}/symbolLibrary`, {
      body: { symbolIds },
    });
  }

  patchAISymbols(aiSymbolsPatch: AISymbolsPatch): Observable<AISymbol[]> {
    return this.httpClient.patch<AISymbol[]>(`${this.patternBaseUri}/symbolLibrary`, aiSymbolsPatch);
  }
}
