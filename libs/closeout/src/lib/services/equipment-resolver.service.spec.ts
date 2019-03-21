import { CloseoutFacade } from '@hcworkspace/persist';
import { TestBed } from '@angular/core/testing';
import { EquipmentResolverService } from './equipment-resolver.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable } from 'rxjs';
 
let equipmentResolverService: EquipmentResolverService;
describe('EquipmentResolverService', () => {

  const actions$: Observable<any> = <any>{};
  
  beforeEach(() => {

    const closeoutFacade: CloseoutFacade = <any>{
      loadEquipment() { },
      get loadedEquipment$() { return; },
    };

    const storeStub = {
      dispatch() {}
    }


    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
      ],
      providers: [
        EquipmentResolverService,
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$)
      ],
    });
    equipmentResolverService = TestBed.get(EquipmentResolverService);
  });

  it('should be created', () => {
    const service: EquipmentResolverService = TestBed.get(EquipmentResolverService);
    expect(service).toBeTruthy();
  });
});
