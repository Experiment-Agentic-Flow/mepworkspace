import { Injectable } from '@angular/core';
//import { Observable } from 'rxjs';
import { EstimateDto, CreateEstimateDto } from "apps/twineui/src/app/dto/estimate-dto";

@Injectable({
  providedIn: 'root'
})
// TODO: Prefix Twine?
export class EstimateService /*extends CrudService*/ {
  constructor() {
    /*this.estimates = [
      new EstimateDto("Estimate 2", "Joe Estimator", new Date(2019, 7, 18)),
      new EstimateDto("Estimate 1", "Joe Estimator", new Date(2019, 7, 21)),
      new EstimateDto("Sample Estimate", "Trimble Inc", new Date(2019, 7, 3))
    ];*/
  }
  
  get(): EstimateDto[] {
    return this.estimates;
  }

  add(value: CreateEstimateDto): EstimateDto/*Observable<EstimateDto>*/ {
    //return this.postRequest<T>("", value);
    const dto = new EstimateDto(value.name, "Me", new Date(Date.now()));
    this.estimates.push(dto);
    return dto;
  }

  // TODO: Delete and restore

  // These are for w/o real client
  estimates: EstimateDto[] = [];
}