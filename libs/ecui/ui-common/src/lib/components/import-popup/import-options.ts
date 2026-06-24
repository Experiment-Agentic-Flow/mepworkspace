import { FieldPath } from '@hcworkspace/ecui/utils-common';
import { FieldInfoBase } from '@hcworkspace/ecui/utils-common-model';

export class ImportOptions {
  filename: string = "";
  textData: string; //the contents of the selected text data file
  hasColumnHeadings: boolean = false;

  columnHeadings: string[] = [];
  mappedItems: object[] = [];
  availableItems: object[] = [];
  keyPath = FieldPath.nameof<FieldInfoBase>("fieldName");
  textPath = FieldPath.nameof<FieldInfoBase>("fieldDisplayName");

  file: File; //the file object from the file input element
  title: string;
  mapToListLabel: string;
  mappedLabel: string;
  availableListLabel: string;
  mandatoryFieldNames: string[];

  constructor(mandatoryFieldNames?: string[]) {
    this.mandatoryFieldNames = mandatoryFieldNames;
  }
}
