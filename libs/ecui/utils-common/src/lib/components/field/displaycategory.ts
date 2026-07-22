// This is meant to be generic, thus the members are of type "any"
//  The idea is athat you have a set of objects with a header, and the header has an icon
// The objects are presumed to have a property that can be displayed (a string) and a property that is a key (string)
// When presented in a UI, the user can interatc with a nameed entry and the key is sued to communicate that interaction
// The initial use is the FieldList
export class DisplayCategory {
  constructor(
    public categoryName: string,
    public iconName: string,
    public members?: any[],
    public memberNameProperty?: string,
    public memberKeyProperty?: string
  ) {}
}
