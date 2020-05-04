
// this is meant to be generic, thus the members are of type "any"
export class DisplayCategory {
  constructor(public categoryName: string, public iconName: string, public members?: any[], public memberNameProperty?: string, public memberKeyProperty?: string) {

  }
}