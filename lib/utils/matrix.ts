export type Matrix = number[][];
export type Vector = number[];

// Standard matrix multiply (a: m×n, b: n×p → m×p)
export function matMul(a: Matrix, b: Matrix): Matrix {
  const rows = a.length, cols = b[0].length, inner = b.length;
  const result: Matrix = Array.from({ length: rows }, () => new Array(cols).fill(0));
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++)
      for (let k = 0; k < inner; k++)
        result[i][j] += a[i][k] * b[k][j];
  return result;
}

// Matrix-vector multiply
export function matVecMul(m: Matrix, v: Vector): Vector {
  return m.map(row => row.reduce((sum, val, i) => sum + val * v[i], 0));
}

// Transpose
export function transpose(m: Matrix): Matrix {
  return m[0].map((_, j) => m.map(row => row[j]));
}

// Element-wise add
export function matAdd(a: Matrix, b: Matrix): Matrix {
  return a.map((row, i) => row.map((val, j) => val + b[i][j]));
}

// Scalar multiply
export function matScale(m: Matrix, s: number): Matrix {
  return m.map(row => row.map(v => v * s));
}

// Dot product
export function dotProduct(a: Vector, b: Vector): number {
  return a.reduce((sum, val, i) => sum + val * b[i], 0);
}

// Zero matrix
export function zeros(rows: number, cols: number): Matrix {
  return Array.from({ length: rows }, () => new Array(cols).fill(0));
}

// Random Gaussian matrix (Box-Muller)
export function randomGaussian(rows: number, cols: number, std: number = 0.1): Matrix {
  const result: Matrix = [];
  for (let i = 0; i < rows; i++) {
    const row: number[] = [];
    for (let j = 0; j < cols; j++) {
      const u1 = Math.random(), u2 = Math.random();
      row.push(std * Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2));
    }
    result.push(row);
  }
  return result;
}
