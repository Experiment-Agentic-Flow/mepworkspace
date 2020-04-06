// import { TeklaLicenseConfigService } from './../config/TeklaLicenseConfigService';
// import { TestBed, inject } from '@angular/core/testing';
// import { RestLicenseService } from './tekla-license.service';
// import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
// import { of } from 'rxjs';
// import { Store } from '@ngrx/store';
// import { TeklaLicenseConfig } from '../config/TeklaLicenseConfig';
// import { HttpClient } from '@angular/common/http';


// describe('RestLicenseService', () => {

//   const configStub: TeklaLicenseConfig = <any>{
//     get licenseURIv2() {
//       return '';
//     },
//     get productSKUs() {
//       return [{ sku: 'SUB-TRUEST-12M', product: 'TRUEST' }, { sku: 'SUB-TRIMMET-BR-12M', product: 'TRIMMET' }];
//     },
//     get trialproductSKUs() {
//       return [{ sku: 'SOF-TRUEST-TRIAL', product: 'TRUEST' }, { sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRIMMET' }];
//     }
//   };

//   beforeEach(() => {

//     TestBed.configureTestingModule({
//       imports: [HttpClientTestingModule],
//       providers: [
//         { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => { }, pipe: () => { } }) },
//         RestLicenseService,
//         {
//           provide: TeklaLicenseConfigService, useFactory: () => configStub
//         }]
//     }
//     );
//   });

//   it('should be created', inject([RestLicenseService], (service: RestLicenseService) => {
//     expect(service).toBeTruthy();
//   }));
// });
