import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NewCostLibraryComponent } from './newcostlibrary.component';
import { TextInputComponent } from '../../costlibraries/common/TextInputComponent';
import { TextInputErrorComponent } from '../../costlibraries/common/TextInputErrorComponent';
import { InputLabelComponent } from '../common/InputLabelComponent';
import { MatIconModule } from '@angular/material';

describe(NewCostLibraryComponent.name, () => {
  let component: NewCostLibraryComponent;
  let fixture: ComponentFixture<NewCostLibraryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [MatIconModule],
      declarations: [NewCostLibraryComponent, TextInputComponent, TextInputErrorComponent, InputLabelComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NewCostLibraryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
