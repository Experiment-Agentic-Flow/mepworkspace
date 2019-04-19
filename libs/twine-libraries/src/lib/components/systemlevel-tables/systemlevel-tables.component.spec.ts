import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SystemlevelTablesComponent } from './systemlevel-tables.component';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material';
import { TwineCommonModule } from '../../common/twine-common.module';

describe('SystemlevelTablesComponent', () => {
  let component: SystemlevelTablesComponent;
  let fixture: ComponentFixture<SystemlevelTablesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SystemlevelTablesComponent ],
      imports: [RouterTestingModule, MatIconModule, TwineCommonModule],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemlevelTablesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
