import { Injectable } from '@angular/core';
//import { Observable } from 'rxjs';
import { EstimateDto, CreateEstimateDto } from "apps/twineui/src/app/dto/estimate-dto";

@Injectable({
  providedIn: 'root'
})
// TODO: Prefix Twine?
export class EstimateService /*extends CrudService*/ {
  constructor() {
    this.estimates = [
      new EstimateDto("Estimate 1", "Joe Estimator", "21 August 2019"),
      new EstimateDto("Estimate 2", "Joe Estimator", "18 August 2019"),
      new EstimateDto("Sample Estimate", "Trimble Inc", "03 August 2019")
    ];
  }
  
  get(): EstimateDto[] {
    return this.estimates;
  }

  add(value: CreateEstimateDto): EstimateDto/*Observable<EstimateDto>*/ {
    //return this.postRequest<T>("", value);
    const dto = new EstimateDto(value.name, "Me", "Now");
    this.estimates.push(dto);
    return dto;
  }

  // TODO: Delete and restore

  // These are for w/o real client
  estimates: EstimateDto[] = [];
}