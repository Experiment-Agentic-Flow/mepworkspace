import { Inject, Injectable } from '@angular/core';
import { CrudService } from '@hcworkspace/ecui/twine-persist';
import { EcuiEstimatesConfig } from '../config/estimate.config';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TotalsPageItemDto } from '@hcworkspace/ecui/estimates/feature';

// DEV: If you change any signature of the CRUD methods, please sync it up with EstimateTotalsServiceStub (in spec)
@Injectable({
  providedIn: 'root'
})
export class EstimateTotalsService extends CrudService {
  constructor(protected http: HttpClient, @Inject(EcuiEstimatesConfig) public env: EcuiEstimatesConfig) {
    super(env.estimateTotalsURI, 'estimatetotals', http);
  }
  // Create an Estimate Total item
  createEstimateTotals(totalsPageItemDto: TotalsPageItemDto): Observable<TotalsPageItemDto> {
    return this.postRequest<TotalsPageItemDto>('Create', totalsPageItemDto);
  }
  //Delete an Estimate Total item
  deleteEstimateTotalsById(totalsPageItemId: string): Observable<boolean> {
    return this.delete('Delete/' + totalsPageItemId);
  }
  //Get all estimate total items specific to a estimate
  getEstimateTotalsByEstimateId(estimateId: string): Observable<TotalsPageItemDto[]> {
    return this.getById<TotalsPageItemDto[]>('Estimate/' + estimateId);
  }
  // Update an Estimate Total item
  updateEstimateTotalsById(totalsPageItemDto: TotalsPageItemDto): Observable<boolean> {
    return this.putRequest<boolean>('Update', totalsPageItemDto);
  }
}
