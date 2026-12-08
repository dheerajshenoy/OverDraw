// How finely curves are cut into straight lines. 1 is the normal amount.
let smoothness = 1;

export function setSmoothness(value: number) {
    smoothness = value;
}

// Scales a curve's usual number of lines. The result is a multiple of 4, so the
// middle and quarter points of a curve are always corners.
export const steps = (usual: number) => Math.max(4, 4 * Math.round((usual * smoothness) / 4));
