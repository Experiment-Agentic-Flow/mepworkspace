import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BreakswitchComponent } from './breakswitch.component';
import { CloseoutFacade } from '@hcworkspace/persist';

describe('BreakswitchComponent', () => {
  let component: BreakswitchComponent;
  let fixture: ComponentFixture<BreakswitchComponent>;
  const closeoutFacade = <any>{
  };
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BreakswitchComponent ],
      providers: [
        { provide: CloseoutFacade, useFactory: () => closeoutFacade }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BreakswitchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
