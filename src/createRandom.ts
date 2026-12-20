// A seeded random number generator (mulberry32), so the same seed always builds the same map.
// Returns numbers from 0 (inclusive) to 1 (exclusive), like Math.random.
export function createRandom(seed: number) {
    let state = seed >>> 0;

    return () => {
        state = (state + 0x6d2b79f5) >>> 0;

        let mixed = state;
        mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
        mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
        mixed = (mixed ^ (mixed >>> 14)) >>> 0;

        return mixed / 4294967296;
    };
}
