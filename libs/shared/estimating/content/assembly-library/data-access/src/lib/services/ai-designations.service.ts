import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { ASSEMBLY_BASE_URI } from '@hcworkspace/shared/estimating/content/assembly-library/tokens';
import {
  AiDesignationsOrchestrationRequest,
  CreateAiDesignationsRequest,
} from '@hcworkspace/shared/estimating/content/assembly-library/model';

@Injectable({
  providedIn: 'root',
})
export class AiDesignationsService {
  constructor(
    @Inject(ASSEMBLY_BASE_URI) private assemblyBaseURI,
    private httpClient: HttpClient
  ) {}

  getAiDesignations(request: AiDesignationsOrchestrationRequest) {
    return this.httpClient.post<any>(`${this.assemblyBaseURI}/aiDesignationsOrchestrator/getAiDesignations`, request);
  }

  createAiDesignations(request: CreateAiDesignationsRequest) {
    return this.httpClient.post<any>(
      `${this.assemblyBaseURI}/aiDesignationsOrchestrator/createAiDesignations`,
      request
    );
  }
}
