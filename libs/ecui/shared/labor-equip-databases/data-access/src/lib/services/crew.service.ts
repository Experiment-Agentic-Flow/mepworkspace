import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { Observable } from 'rxjs';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';
import { LabEqCrewDto } from '../models/dto/labeqcrewdto';

@Injectable({
  providedIn: 'root'
})
export class CrewService {
  
  private requestOptions = { headers: {} };
  private baseUrl = this.config.laborEquipDatabasesURI + '/crew';

  constructor(
    private httpClient: HttpClient,
    private config: LaborEquipDatabasesConfig
  ) { }

  getAllLabEqCrew(): Observable<LabEqCrewDto[]> {
    return this.httpClient
      .get<LabEqCrewDto[]>(this.baseUrl);
  }

  createLabEqCrew(crew: LabEqCrewDto): Observable<LabEqCrewDto> {
    return this.httpClient
      .post<LabEqCrewDto>(this.baseUrl, crew, this.requestOptions);
  }

  updateLabEqCrew<LabEqCrewDto>(id: string, patch: JsonPatch): Observable<LabEqCrewDto> {
    return this.httpClient
      .patch<LabEqCrewDto>(this.baseUrl + '/' + id, patch.items);
  }

  deleteLabEqCrewByID(crewId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.baseUrl + '/' + crewId, this.requestOptions);
  }
  
}
