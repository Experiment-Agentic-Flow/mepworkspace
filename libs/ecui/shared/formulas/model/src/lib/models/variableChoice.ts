export class VariableChoice {
    static constraints = {
        name: { maxLength: 300 },
        code: { maxLength: 15 }
    };  
    
    constructor(code?: number, name?: string, order?: number) {
      this.code = code ?? 0;
      this.name = name ?? '';
      this.order = order ?? 0;
    }

    order: number;
    code: number;
    name: string;
}
