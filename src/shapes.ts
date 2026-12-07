export type Point = { x: number; y: number };
export type Circle = { centre: Point; radius: number };
// 2 points are a line, 3 or more are a closed polygon.
export type Shape = Point[] | Circle;
