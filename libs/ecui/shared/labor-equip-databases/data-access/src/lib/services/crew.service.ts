import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';
import { LabEqCrewDto } from '../models/dto/labeqcrewdto';

@Injectable({
  providedIn: 'root'
})
export class CrewService {
  
  private requestOptions = { headers: {} };
  private baseUrl: string;

  constructor(
    private httpClient: HttpClient,
    private config: LaborEquipDatabasesConfig
  ) { 
    this.baseUrl = this.config.laborEquipDatabasesURI + '/crew';
  }

  getAllCrews(): Observable<LabEqCrewDto[]> {
    return this.httpClient.get<LabEqCrewDto[]>(this.baseUrl);
  }

  getDbCrews(databaseId: string): Observable<LabEqCrewDto[]> {
    return this.httpClient.get<LabEqCrewDto[]>(this.baseUrl + '/getByDbId/' + databaseId);
  }

  createCrew(crew: LabEqCrewDto): Observable<LabEqCrewDto> {
    return this.httpClient
      .post<LabEqCrewDto>(this.baseUrl, crew, this.requestOptions);
  }

  updateCrew<LabEqCrewDto>(crew: LabEqCrewDto): Observable<LabEqCrewDto> {
    return this.httpClient
      .put<LabEqCrewDto>(this.baseUrl, crew);
  }

  deleteCrewByID(crewId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.baseUrl + '/' + crewId, this.requestOptions);
  }
 
}
