import { ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

export function selectValue(fixture: ComponentFixture<any>, selector: string, value: string) {
    const select: HTMLSelectElement = fixture.debugElement.query(By.css(selector)).nativeElement;
    select.value = value;
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
}

export function ngSelectValue(fixture: ComponentFixture<any>, selector: string, value: any) {
    const select = fixture.debugElement.query(By.css(selector));
    select.triggerEventHandler('change', value);
    fixture.detectChanges();
}

export function clickButton(fixture: ComponentFixture<any>, selector: string) {
    const button: HTMLButtonElement = fixture.debugElement.query(By.css(selector)).nativeElement;
    button.click();
    fixture.detectChanges(); 
}

export function getOptions(fixture: ComponentFixture<any>, selector: string) {
    const select: HTMLSelectElement = fixture.debugElement.query(By.css(selector)).nativeElement;
    const options = [];

    for(let i = 0; i < select.options.length; i++) { options.push(select.options.item(i).value); }
    return options;
}