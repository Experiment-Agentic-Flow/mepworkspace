import { async, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { EquipmenttabComponent } from './equipmenttab.component';
import { of } from 'rxjs';
import { CloseoutFacade } from '@hcworkspace/persist';

describe('EquipmenttabComponent', () => {
 

  beforeEach(async(() => {

    const closeoutFacade = <any>{
      get equipment$() {
        return of();
      } 
    };


    TestBed.configureTestingModule({
      declarations: [ EquipmenttabComponent ],
      imports: [DevextremeTestDoublesModule],
      providers: [
        EquipmenttabComponent,
        { provide: CloseoutFacade, useFactory: () => closeoutFacade }
      ]
    })
    .compileComponents();
  }));

  

  it('should be created', () => {

    const subject:EquipmenttabComponent = TestBed.get(EquipmenttabComponent);
    expect (subject).toBeTruthy();
  });

  
  xit('should populate the datasource for equipmenet grid on init', () => {

    const closeoutFacade = TestBed.get(CloseoutFacade);
    const equipmenetListVar = [{ id: 'equipmentList 1' }];
    const equipment = { id: 'equipment 1', equipmenetList: equipmenetListVar};
    const closeoutFacadeSpy = spyOnProperty(closeoutFacade, 'equipment$').and.returnValue(of(equipment));

    const subject:EquipmenttabComponent = TestBed.get(EquipmenttabComponent);

    subject.ngOnInit();
    expect(closeoutFacadeSpy).toHaveBeenCalled();
    expect(subject.updatedEquipmentPayload.id.startsWith('equipment 1'));
  });
});
