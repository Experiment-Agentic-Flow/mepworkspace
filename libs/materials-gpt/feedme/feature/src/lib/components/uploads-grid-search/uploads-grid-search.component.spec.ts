import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UploadsGridSearchComponent } from './uploads-grid-search.component';

describe('UploadsGridSearchComponent', () => {
  let component: UploadsGridSearchComponent;
  let fixture: ComponentFixture<UploadsGridSearchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UploadsGridSearchComponent],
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

  it('should emit when searchText is cleared and previous value was 2+ characters', () => {
    const spy = jest.spyOn(component.searchTextChange, 'emit');
    component.onSearchChange({ value: '', previousValue: 'abc' });
    expect(spy).toHaveBeenCalledWith('');
  });

  it('should not emit when searchText is 1 character', () => {
    const spy = jest.spyOn(component.searchTextChange, 'emit');
    component.onSearchChange({ value: 'a', previousValue: '' });
    expect(spy).not.toHaveBeenCalled();
  });

  it('should not emit when searchText is cleared and previous value was less than 2 characters', () => {
    const spy = jest.spyOn(component.searchTextChange, 'emit');
    component.onSearchChange({ value: '', previousValue: 'a' });
    expect(spy).not.toHaveBeenCalled();
  });
});
