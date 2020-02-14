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
      /*new EstimateDto("Estimate 2", "Joe Estimator", new Date(2019, 7, 18)),
      new EstimateDto("Estimate 1", "Joe Estimator", new Date(2019, 7, 21)),
      new EstimateDto("Sample Estimate", "Trimble Inc", new Date(2019, 7, 3))*/
    ];
  }

  get(): EstimateDto[] {
    return this.estimates;
  }

  getById(id: string): EstimateDto {
    let estimate = this.estimates.find(es => es.id === id);
    return estimate;
  }

  add(value: CreateEstimateDto): EstimateDto/*Observable<EstimateDto>*/ {
    //return this.postRequest<T>("", value);
    const dto = new EstimateDto(value.name, "Me", new Date(Date.now()));
    this.estimates.push(dto);
    return dto;
  }

  delete(id: string): EstimateDto/*Observable<boolean>*/ {
    //return this.deleteRequest<boolean>(id);  // = Observable<any>
    const dto = this.estimates.find(es => es.id == id);
    dto.isDeleted = true;
    return dto;
  }

  // For entities that support soft-delete
  restore<T>(id: string): EstimateDto/*Observable<T>*/ {
    //return this.getRequest<T>(`${id}/restore`);
    const dto = this.estimates.find(es => es.id == id);
    dto.isDeleted = false;
    return dto;
  }

  // These are for w/o real client
  estimates: EstimateDto[] = [];
}
