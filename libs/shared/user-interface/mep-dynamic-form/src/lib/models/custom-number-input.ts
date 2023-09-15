import { DefaultInput } from "./default-input";

export class CustomNumberInput extends DefaultInput{
    numberFormat?: any;
    maxLength?: number;
    defaultValue?: number;
    maxIntegerDigits?: number;
}