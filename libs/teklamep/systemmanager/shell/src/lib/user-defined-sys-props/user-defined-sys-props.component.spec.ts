import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UserDefinedSysPropsComponent } from './user-defined-sys-props.component';

describe('UserDefinedSysPropsComponent', () => {
  let component: UserDefinedSysPropsComponent;
  let fixture: ComponentFixture<UserDefinedSysPropsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ UserDefinedSysPropsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UserDefinedSysPropsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // it('should create', () => {
  //   expect(component).toBeTruthy();
  // });
});
