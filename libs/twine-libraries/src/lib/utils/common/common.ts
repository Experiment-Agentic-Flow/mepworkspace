export class TwineCommon {
  static hideDropdownOnScroll() {
    let dropdownListElements = document.getElementsByClassName('dropdown-list show');
    let dropdownElements = document.getElementsByClassName('dropdown show');
    if (dropdownListElements && dropdownListElements.length > 0) {
      let dropdownElement = dropdownElements.item(0) as HTMLElement;
      let dropdownListElement = dropdownListElements.item(0) as HTMLElement;

      if (dropdownElement && dropdownListElement) {
        dropdownListElement.classList.remove('show');
        dropdownElement.classList.remove('show');

        let buttonElements = dropdownElement.getElementsByTagName('button');

        if (buttonElements && buttonElements.length > 0) {
          buttonElements.item(0).blur();
        }
      }
    }
  }
}