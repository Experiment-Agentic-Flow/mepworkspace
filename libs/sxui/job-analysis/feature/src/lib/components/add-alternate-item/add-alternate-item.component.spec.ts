import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddAlternateItemComponent } from './add-alternate-item.component';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { RouterTestingModule } from '@angular/router/testing';

describe('AddAlternateItemComponent', () => {
  let component: AddAlternateItemComponent;
  let fixture: ComponentFixture<AddAlternateItemComponent>; 

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot(), RouterTestingModule],
      declarations: [ AddAlternateItemComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddAlternateItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
