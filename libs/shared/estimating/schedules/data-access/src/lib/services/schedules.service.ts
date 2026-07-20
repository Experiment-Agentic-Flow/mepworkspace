import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { SCHEDULES_BASE_URI } from '@hcworkspace/shared/estimating/schedules/tokens';
import {
  AiDesignationsOrchestrationRequest,
  CreateAiDesignationsAndContentListRequest,
} from '@hcworkspace/shared/estimating/schedules/model';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SchedulesService {
  constructor(
    @Inject(SCHEDULES_BASE_URI) private schedulesBaseURI,
    private httpClient: HttpClient
  ) {}

  getAiSchedules(request: AiDesignationsOrchestrationRequest) {
    return this.httpClient.post<any>(`${this.schedulesBaseURI}/aiDesignationsOrchestrator/getAiDesignations`, request);
  }

  createAiDesignationsAndContentList(request: CreateAiDesignationsAndContentListRequest[]) {
    return this.httpClient.post<any>(
      `${this.schedulesBaseURI}/aiDesignationsOrchestrator/CreateAiDesignationsAndContentList`,
      request
    );
  }

  getAiDesignationsByListIds(listIds: string[]) {
    if (listIds.length === 0) {
      return of([]);
    }
    return this.httpClient.get<any>(`${this.schedulesBaseURI}/assemblies/getbylistIds?listIds=${listIds}`);
  }
}
