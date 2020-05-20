import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoModule, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

import { ViewPopupComponent } from './view-popup.component';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';

describe(ViewPopupComponent.name, () => {
  let component: ViewPopupComponent;
  let fixture: ComponentFixture<ViewPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, TwineCommonModule, TranslocoModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations:[ViewPopupComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // TODO: UTs
});