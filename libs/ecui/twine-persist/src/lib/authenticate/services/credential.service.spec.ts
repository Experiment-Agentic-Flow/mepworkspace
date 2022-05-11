// import { TestBed, inject } from '@angular/core/testing';

// import { CredentialService } from './credential.service';
// import { PersistConfigService } from '@twineworkspace/persist';
// import { HttpClientTestingModule } from '@angular/common/http/testing';
// import { LogsFacade } from '@twineworkspace/logger';

// describe('CredentialService', () => {

//   const logsFacade: LogsFacade = <any> {
//     get allLogs$() {return;},
//     loadUserLogs() {},
//     saveLog(op, msg) {}
//   }

//   beforeEach(() => {
//     TestBed.configureTestingModule({
//       imports: [HttpClientTestingModule],
//       providers: [CredentialService,
//         { provide: LogsFacade, useFactory: () => logsFacade},
//         {provide: PersistConfigService, useValue: {}}]
//     });
//   });

//   it('should be created', inject([CredentialService], (service: CredentialService) => {
//     expect(service).toBeTruthy();
//   }));
// });
