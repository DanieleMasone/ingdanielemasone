/**
 * Static trading performance dataset displayed by the Trading page.
 *
 * Monthly returns are percentage values ordered from `startYear` onward. `null`
 * values represent months where performance data is not available yet.
 *
 * @type {{startYear: number, monthlyReturns: Array<number|null>}}
 * @module mock/trading
 */
export const tradingPerformance = {
    startYear: 2022,
    monthlyReturns: [
        -3.58, -1.38, 5.29, -6.27, 0.27, -8.29, 8.74, -3.13, -7.78, 3.44, 7.52, -4.44,
        6.54, -1.86, 2.85, -0.81, 1.96, 3.78, 2.68, -3.01, -3.98, -2.98, 8.07, 4.73,
        -1.26, 2.19, 2.16, -2.68, 4.98, -0.01, 3.18, 2.5, 1.89, -2.89, 1.48, -2.68,
        1.87, -0.41, -1.84, 0.93, 5.78, 4.38, 1.51, 1.48, 3.43, 2.75, -0.03, 1.20,
        2.24, 1.14, -5.31, 4.26, 2.48, -0.44, -0.66, 2.50, -0.67, -1.27, -2.24, null
    ]
};
