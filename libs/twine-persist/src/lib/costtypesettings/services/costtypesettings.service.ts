import { Injectable } from '@angular/core';
import { CosttypeSettingsDto } from '../models/costtypesettings';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CosttypeSettingsService {
  costtypesettings: CosttypeSettingsDto;

  constructor() {}

  getAllCosttypeSettings() {
    return of(this.getMockCosttypeSettings());
  }

  private getMockCosttypeSettings() {
    const costtypesettings = {
      id: '0',
      name: 'Labor',
      createdon: new Date(),
      datemodified: new Date(),
      lastmodifiedby: 'Labor'
    };
    return costtypesettings;
  }

  public editCosttypeSettings() {
    
  }
}
