import type { useFormatter } from "next-intl";

type Formatter = ReturnType<typeof useFormatter>;

/** Number formats used across pages and charts, bound to a next-intl formatter. */
export function numberFormats(format: Formatter) {
  return {
    /** Whole number, e.g. 4.496 */
    int: (n: number) => format.number(n, { maximumFractionDigits: 0 }),
    /** Up to one decimal, e.g. 1.413,5 */
    decimal: (n: number) => format.number(n, { maximumFractionDigits: 1 }),
    /** A 0-1 fraction as a percentage, e.g. 17,4 % */
    percent: (n: number) => format.number(n, { style: "percent", maximumFractionDigits: 1 }),
    /** A value already on a 0-100 scale, with the percent sign. */
    points: (n: number) => `${format.number(n, { maximumFractionDigits: 1 })} %`,
  };
}
