import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { UploadsGridSearchComponent } from './uploads-grid-search.component';

describe('UploadsGridSearchComponent', () => {
  let component: UploadsGridSearchComponent;
  let fixture: ComponentFixture<UploadsGridSearchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UploadsGridSearchComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(UploadsGridSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit when searchText is 2+ characters', () => {
    const spy = jest.spyOn(component.searchTextChange, 'emit');
    component.onSearchChange({ value: 'ab', previousValue: '' });
    expect(spy).toHaveBeenCalledWith('ab');
  });

  it('should emit when searchText is cleared after valid search', () => {
    const spy = jest.spyOn(component.searchTextChange, 'emit');

    component.onSearchChange({ value: 'abc', previousValue: '' });
    expect(spy).toHaveBeenLastCalledWith('abc');

    component.onSearchChange({ value: '', previousValue: 'abc' });
    expect(spy).toHaveBeenLastCalledWith('');
  });

  it('should not emit when searchText is 1 character', () => {
    const spy = jest.spyOn(component.searchTextChange, 'emit');
    component.onSearchChange({ value: 'a', previousValue: '' });
    expect(spy).not.toHaveBeenCalled();
  });

  it('should not emit when searchText is cleared and hadSearch is false', () => {
    const spy = jest.spyOn(component.searchTextChange, 'emit');
    component.onSearchChange({ value: '', previousValue: 'a' });
    expect(spy).not.toHaveBeenCalled();
  });

  it('should emit only once when typing and clearing below min length', () => {
    const spy = jest.spyOn(component.searchTextChange, 'emit');
    component.onSearchChange({ value: 'a', previousValue: '' });
    component.onSearchChange({ value: '', previousValue: 'a' });
    expect(spy).not.toHaveBeenCalled();
  });

  it('should emit only when min length reached and then cleared', () => {
    const spy = jest.spyOn(component.searchTextChange, 'emit');
    component.onSearchChange({ value: 'ab', previousValue: '' });
    expect(spy).toHaveBeenLastCalledWith('ab');
    component.onSearchChange({ value: '', previousValue: 'ab' });
    expect(spy).toHaveBeenLastCalledWith('');
  });
});
