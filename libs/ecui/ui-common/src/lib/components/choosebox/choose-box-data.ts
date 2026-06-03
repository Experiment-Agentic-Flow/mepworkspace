export class ChooseBoxData {
  item: object; //the parent object
  fieldName: string; //the path within item that we are choosing
  title: string; //ui in choosebox
  listNames: string[]; //ui in choosebox
  placeholders: string[]; //hint in text input
  lists: string[][]; //the strings to display in the lists
  data: any[][]; //for the user of choosebox to store the objects corresponding to the contents of .lists
  selections: number[]; //indexes within each list
}
