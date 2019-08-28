import { Injectable } from '@angular/core';
import { CosttypeSettingsDto } from '../models/costtypesettings';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CosttypeSettingsService {
  costtypesettings: CosttypeSettingsDto;

  constructor() {}

  public getCosttypeSettings() {
    return of(this.getMockCosttypeSettings());
  }

  private getMockCosttypeSettings() {
    if(!this.costtypesettings)
    {
      this.costtypesettings = {
        id: '0',
        name: 'Cost Type Table',
        createdon: new Date(),
        datemodified: new Date(),
        lastmodifiedby: 'Labor'
      };
    }
    return this.costtypesettings;
  }

  public editCosttypeSettings(settings:CosttypeSettingsDto) {
     this.costtypesettings = settings;
     console.log(settings)
     return of(settings)
      }
}
