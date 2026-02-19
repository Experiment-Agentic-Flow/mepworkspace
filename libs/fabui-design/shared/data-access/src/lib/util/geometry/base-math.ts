/**
 * Base Math Utilities for Assembly Creation
 * Adapted from Connect2Fab geometry library
 *
 * These utilities provide precision-aware mathematical operations
 * essential for fabrication calculations.
 */

export class BaseMath {
  private static readonly standardDigits = 5;
  private static readonly eps09 = 0.9;
  private static readonly basis10 = 10;

  private constructor() {}

  /**
   * Check if a number is effectively zero within precision
   */
  static isZero(x: number, digits = this.standardDigits): boolean {
    return this.isEquals(x, 0, digits);
  }

  /**
   * Check if a number is NOT zero within precision
   */
  static isNotZero(x: number, digits = this.standardDigits): boolean {
    return this.isNotEquals(x, 0, digits);
  }

  /**
   * Check if a number is >= 0 within precision
   */
  static isMoreOrEqualsZero(x: number, digits = this.standardDigits): boolean {
    return this.isMoreOrEquals(x, 0, digits);
  }

  /**
   * Check if a number is <= 0 within precision
   */
  static isLessOrEqualsZero(x: number, digits = this.standardDigits): boolean {
    return this.isLessOrEquals(x, 0, digits);
  }

  /**
   * Check if two numbers are equal within precision
   */
  static isEquals(x: number, y: number, digits = this.standardDigits): boolean {
    return Math.abs(this.round(x - y, digits)) < this.getCompareValue(digits);
  }

  /**
   * Check if two numbers are NOT equal within precision
   */
  static isNotEquals(x: number, y: number, digits = this.standardDigits): boolean {
    return this.isEquals(x, y, digits) === false;
  }

  /**
   * Check if x >= y within precision
   */
  static isMoreOrEquals(x: number, y: number, digits = this.standardDigits): boolean {
    return this.round(x - y, digits) > -this.getCompareValue(digits);
  }

  /**
   * Check if x > y within precision
   */
  static isMore(x: number, y: number, digits = this.standardDigits): boolean {
    return this.round(x - y, digits) > this.getCompareValue(digits);
  }

  /**
   * Check if x <= y within precision
   */
  static isLessOrEquals(x: number, y: number, digits = this.standardDigits): boolean {
    return this.round(x - y, digits) < this.getCompareValue(digits);
  }

  /**
   * Check if x < y within precision
   */
  static isLess(x: number, y: number, digits = this.standardDigits): boolean {
    return this.round(x - y, digits) < -this.getCompareValue(digits);
  }

  /**
   * Get the comparison threshold value for given precision
   */
  static getCompareValue(digits: number): number {
    return Math.pow(this.basis10, -digits) * this.eps09;
  }

  /**
   * Round a number to specified decimal places
   */
  static round(x: number, digits = 1): number {
    const mult = Math.pow(this.basis10, digits);
    return Math.round(x * mult) / mult;
  }

  /**
   * Convert degrees to radians
   */
  static convertDegreesToRadians(degrees: number): number {
    return (degrees * Math.PI) / 180;
  }

  /**
   * Convert radians to degrees
   */
  static convertRadiansToDegrees(radians: number): number {
    return (radians * 180) / Math.PI;
  }

  /**
   * Convert inches to millimeters
   */
  static convertInchesToMM(inches: number): number {
    return inches * 25.4;
  }

  /**
   * Convert millimeters to inches
   */
  static convertMMToInches(mm: number): number {
    return mm / 25.4;
  }

  /**
   * Convert feet to millimeters
   */
  static convertFeetToMM(feet: number): number {
    return feet * 304.8;
  }

  /**
   * Convert millimeters to feet
   */
  static convertMMToFeet(mm: number): number {
    return mm / 304.8;
  }

  /**
   * Generate random integer in range (inclusive)
   */
  static getRandomInt(min: number, max: number): number {
    const _min = Math.ceil(min);
    const _max = Math.floor(max);
    return Math.floor(Math.random() * (_max - _min + 1)) + _min;
  }

  /**
   * Clamp a value between min and max
   */
  static clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
  }

  /**
   * Linear interpolation between two values
   */
  static lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
  }
}

