import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TestHelper } from '../../../test/TestHelper';

import { SearchComponent } from './search.component';

describe(SearchComponent.name, () => {
  let component: SearchComponent;
  let fixture: ComponentFixture<SearchComponent>;
  let helper: TestHelper;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [FormsModule, TranslocoModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations:[SearchComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchComponent);
    helper = new TestHelper(fixture.debugElement);
    component = fixture.componentInstance;
    component.id = 'search';
    fixture.detectChanges();
  });
  
  it('should create', () => {
    expect(component).toBeTruthy();
    expect(helper.getById(`${component.id}-clear`).hidden).toBeTruthy();
    helper.mustHaveIds([component.id, `${component.id}-icon`, `${component.id}-input`]);
  });

  it('should search', () => {
    component.input = 'abc';
    fixture.detectChanges();
    expect(helper.getById(`${component.id}-clear`).hidden).toBeFalsy();
    
    component.clearSearch();
    fixture.detectChanges();
    expect(helper.getById(`${component.id}-clear`).hidden).toBeTruthy();
    expect(component.input.length).toBe(0);
  });
});