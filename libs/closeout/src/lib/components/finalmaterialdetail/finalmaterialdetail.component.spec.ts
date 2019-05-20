import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FinalmaterialdetailComponent } from './finalmaterialdetail.component';
import { CloseoutFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';

describe('FinalmaterialdetailComponent', () => {
  let component: FinalmaterialdetailComponent;
  let fixture: ComponentFixture<FinalmaterialdetailComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  closeoutFacadeStub = <any> {
    subGroups$: of(),
    updateSub() {}
  }
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FinalmaterialdetailComponent ], 
      providers: [
        {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub}
      ],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinalmaterialdetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
