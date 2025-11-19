import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { ASSEMBLY_BASE_URI } from '@hcworkspace/shared/estimating/content/assembly-library/tokens';
import {
  CreateAiDesignationsAndContentListRequest,
} from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { AiDesignationsOrchestrationRequest } from '@hcworkspace/shared/estimating/schedules/model';

@Injectable({
  providedIn: 'root',
})
export class SchedulesService {
  constructor(
    @Inject(ASSEMBLY_BASE_URI) private assemblyBaseURI,
    private httpClient: HttpClient
  ) {}

  getAiSchedules(request: AiDesignationsOrchestrationRequest) {
    return this.httpClient.post<any>(`${this.assemblyBaseURI}/aiDesignationsOrchestrator/getAiDesignations`, request);
  }

   createAiDesignationsAndContentList(request: CreateAiDesignationsAndContentListRequest) {
    return this.httpClient.post<any>(
      `${this.assemblyBaseURI}/aiDesignationsOrchestrator/CreateAiDesignationsAndContentList`,
      request
    );
  }
}
