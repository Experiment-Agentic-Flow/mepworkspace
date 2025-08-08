import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { ASSEMBLY_BASE_URI } from '@hcworkspace/shared/estimating/custom-assemblies/tokens';
import { AiDesignationsRequest } from '../models/ai-designations-request';

@Injectable({
  providedIn: 'root',
})
export class AiDesignationsService {
 
  constructor(@Inject(ASSEMBLY_BASE_URI) private assemblyBaseURI, private httpClient: HttpClient) { }

  orchestrateGetAiDesignations(request: AiDesignationsRequest) {
    return this.httpClient.post<any>(`${this.assemblyBaseURI}/aiDesignationsOrchestrator/getAiDesignations`, request);
  }
 
}
