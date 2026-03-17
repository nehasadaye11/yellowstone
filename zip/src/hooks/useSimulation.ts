import { useState, useEffect, useRef, useCallback } from 'react';

export type AnimalType = 'wolf' | 'elk' | 'beaver' | 'coyote' | 'bird';

export interface Animal {
  id: string;
  type: AnimalType;
  x: number;
  y: number;
  vx: number;
  vy: number;
  state: string;
  target?: { x: number, y: number };
}

export interface EcosystemState {
  wolves: number;
  elk: number;
  beavers: number;
  coyotes: number;
  birds: number;
  vegetation: number;
  wetlands: number;
  riverStability: number;
  time: number;
}

export interface SimulationData {
  state: EcosystemState;
  history: EcosystemState[];
  animals: Animal[];
  setWolves: (count: number) => void;
  start: () => void;
  pause: () => void;
  reset: () => void;
  isRunning: boolean;
}

const INITIAL_STATE: EcosystemState = {
  wolves: 12,
  elk: 200,
  beavers: 10,
  coyotes: 0,
  birds: 0,
  vegetation: 50,
  wetlands: 20,
  riverStability: 50,
  time: 0,
};

const MAP_WIDTH = 60;
const MAP_HEIGHT = 40;

const generateId = () => Math.random().toString(36).substring(2, 9);

const createAnimals = (type: AnimalType, count: number): Animal[] => {
  return Array.from({ length: count }).map(() => ({
    id: generateId(),
    type,
    x: -50 + Math.random() * (MAP_WIDTH + 100),
    y: -50 + Math.random() * (MAP_HEIGHT + 100),
    vx: (Math.random() - 0.5) * 0.5,
    vy: (Math.random() - 0.5) * 0.5,
    state: 'roaming',
  }));
};

export function useSimulation(): SimulationData {
  const [isRunning, setIsRunning] = useState(false);
  const [state, setState] = useState<EcosystemState>(INITIAL_STATE);
  const [history, setHistory] = useState<EcosystemState[]>([INITIAL_STATE]);
  const [animals, setAnimals] = useState<Animal[]>([]);
  
  const stateRef = useRef(state);
  const animalsRef = useRef(animals);
  
  // Sync refs
  useEffect(() => { stateRef.current = state; }, [state]);
  useEffect(() => { animalsRef.current = animals; }, [animals]);

  // Initialize animals
  useEffect(() => {
    setAnimals([
      ...createAnimals('wolf', INITIAL_STATE.wolves),
      ...createAnimals('elk', Math.min(INITIAL_STATE.elk, 100)), // Cap visual elk
      ...createAnimals('beaver', INITIAL_STATE.beavers),
      ...createAnimals('coyote', INITIAL_STATE.coyotes),
      ...createAnimals('bird', INITIAL_STATE.birds),
    ]);
  }, []);

  const setWolves = useCallback((count: number) => {
    setState(s => ({ ...s, wolves: count }));
    
    // Update visual wolves
    setAnimals(prev => {
      const currentWolves = prev.filter(a => a.type === 'wolf');
      const others = prev.filter(a => a.type !== 'wolf');
      
      if (currentWolves.length < count) {
        return [...others, ...currentWolves, ...createAnimals('wolf', count - currentWolves.length)];
      } else if (currentWolves.length > count) {
        return [...others, ...currentWolves.slice(0, count)];
      }
      return prev;
    });
  }, []);

  const start = useCallback(() => setIsRunning(true), []);
  const pause = useCallback(() => setIsRunning(false), []);
  const reset = useCallback(() => {
    setIsRunning(false);
    setState(INITIAL_STATE);
    setHistory([INITIAL_STATE]);
    setAnimals([
      ...createAnimals('wolf', INITIAL_STATE.wolves),
      ...createAnimals('elk', Math.min(INITIAL_STATE.elk, 100)),
      ...createAnimals('beaver', INITIAL_STATE.beavers),
      ...createAnimals('coyote', INITIAL_STATE.coyotes),
      ...createAnimals('bird', INITIAL_STATE.birds),
    ]);
  }, []);

  // Logical Tick (1 second)
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setState(prev => {
        // Ecosystem logic (Trophic Cascade)
        let newElk = prev.elk;
        let newVeg = prev.vegetation;
        let newBeavers = prev.beavers;
        let newCoyotes = prev.coyotes;
        let newBirds = prev.birds || 0;
        let newRiverStability = prev.riverStability;
        let newWetlands = prev.wetlands || 0;

        if (prev.wolves === 0) {
          // 1. Wolves removed -> Ecosystem collapses
          newElk += prev.elk * 0.1; // Elk population explodes
          newVeg -= newElk * 0.05; // Overgrazing decimates vegetation
          newBeavers = 0; // Beavers disappear (no willow)
          newWetlands -= 5; // Wetlands dry up (no dams)
          newBirds -= 3; // Birds leave (no habitat/wetlands)
          newCoyotes += 2; // Coyotes increase (no apex predator)
          newRiverStability -= 5; // Riverbanks erode (no vegetation)
        } else {
          // 2. Wolves reintroduced -> Trophic cascade begins
          newElk -= prev.wolves * 1.5; // Wolves hunt elk (reduced to 1.5x original rate)
          
          // Elk avoid valleys/rivers, reducing grazing pressure
          newVeg += 5.0; // Vegetation regenerates rapidly
          
          // 3. Vegetation recovers -> Beavers return
          if (newVeg > 20) {
            newBeavers = Math.min(10, newBeavers + 2.0); // Beavers use willow for dams
          }
          
          // 4. Beaver dams create wetlands -> Birds return
          if (newBeavers > 0) {
            newWetlands += 5.0;
            newBirds += 5.0;
          }
          
          // Wolves kill coyotes
          newCoyotes -= prev.wolves * 0.5;
          
          // 5. Vegetation stabilizes banks -> Rivers narrow and deepen
          if (newVeg > 30) {
            newRiverStability += 5.0;
          }
        }

        // Apply caps
        // Keep prey base: elk should never drop below wolves
        newElk = Math.max(prev.wolves, newElk);
        newElk = Math.max(10, Math.min(200, newElk));
        newVeg = Math.max(5, Math.min(100, newVeg));
        newRiverStability = Math.max(10, Math.min(100, newRiverStability));
        newWetlands = Math.max(0, Math.min(100, newWetlands));
        newCoyotes = Math.max(prev.wolves > 0 ? 5 : 0, Math.min(30, newCoyotes)); // Keep a baseline of coyotes
        newBirds = Math.max(0, Math.min(50, newBirds));

        const newState = {
          wolves: prev.wolves,
          elk: Math.round(newElk),
          beavers: Math.round(newBeavers),
          coyotes: Math.round(newCoyotes),
          birds: Math.round(newBirds),
          vegetation: Math.round(newVeg),
          wetlands: Math.round(newWetlands),
          riverStability: Math.round(newRiverStability),
          time: prev.time + 1,
        };

        setHistory(h => {
          const newHistory = [...h, newState];
          if (newHistory.length > 50) newHistory.shift(); // Keep last 50 ticks
          return newHistory;
        });

        // Update visual animals counts based on logical state
        setAnimals(currentAnimals => {
          let nextAnimals = [...currentAnimals];
          
          // Sync Elk
          const currentElk = nextAnimals.filter(a => a.type === 'elk');
          const targetElkCount = Math.min(newState.elk, 100); // Cap visual elk
          if (currentElk.length < targetElkCount) {
            nextAnimals.push(...createAnimals('elk', targetElkCount - currentElk.length));
          } else if (currentElk.length > targetElkCount) {
            const toRemove = currentElk.length - targetElkCount;
            let removed = 0;
            nextAnimals = nextAnimals.filter(a => {
              if (a.type === 'elk' && removed < toRemove) {
                removed++;
                return false;
              }
              return true;
            });
          }

          // Sync Beavers
          const currentBeavers = nextAnimals.filter(a => a.type === 'beaver');
          if (currentBeavers.length < newState.beavers) {
             nextAnimals.push(...createAnimals('beaver', newState.beavers - currentBeavers.length));
          } else if (currentBeavers.length > newState.beavers) {
             const toRemove = currentBeavers.length - newState.beavers;
             let removed = 0;
             nextAnimals = nextAnimals.filter(a => {
               if (a.type === 'beaver' && removed < toRemove) {
                 removed++;
                 return false;
               }
               return true;
             });
          }

          // Sync Coyotes
          const currentCoyotes = nextAnimals.filter(a => a.type === 'coyote');
          if (currentCoyotes.length < newState.coyotes) {
             nextAnimals.push(...createAnimals('coyote', newState.coyotes - currentCoyotes.length));
          } else if (currentCoyotes.length > newState.coyotes) {
             const toRemove = currentCoyotes.length - newState.coyotes;
             let removed = 0;
             nextAnimals = nextAnimals.filter(a => {
               if (a.type === 'coyote' && removed < toRemove) {
                 removed++;
                 return false;
               }
               return true;
             });
          }

          // Sync Birds
          const currentBirds = nextAnimals.filter(a => a.type === 'bird');
          if (currentBirds.length < newState.birds) {
             nextAnimals.push(...createAnimals('bird', newState.birds - currentBirds.length));
          } else if (currentBirds.length > newState.birds) {
             const toRemove = currentBirds.length - newState.birds;
             let removed = 0;
             nextAnimals = nextAnimals.filter(a => {
               if (a.type === 'bird' && removed < toRemove) {
                 removed++;
                 return false;
               }
               return true;
             });
          }

          return nextAnimals;
        });

        return newState;
      });
    }, 4000);

    return () => clearInterval(interval);
  }, [isRunning]);

  // Animation Tick (60 FPS)
  useEffect(() => {
    if (!isRunning) return;

    let animationFrameId: number;
    let lastTime = performance.now();

    const animate = (time: number) => {
      // Reduce simulation speed by 1/4 (multiply deltaTime by 0.25)
      const deltaTime = ((time - lastTime) / 1000) * 0.25;
      lastTime = time;

      setAnimals(prev => prev.map(animal => {
        let { x, y, vx, vy, state, target } = animal;
        const maxSpeed = animal.type === 'wolf' ? 1.5 : animal.type === 'elk' ? 1.2 : animal.type === 'bird' ? 3 : 0.8;

        let targetVx = vx;
        let targetVy = vy;

        // Simple wandering behavior
        // Reduced jitter: smaller, less frequent steering impulses
        if (Math.random() < 0.008) {
          targetVx += (Math.random() - 0.5) * 1.2;
          targetVy += (Math.random() - 0.5) * 1.2;
        }

        // Fleeing / Hunting logic
        if (animal.type === 'elk') {
          // Find nearest wolf
          const wolves = prev.filter(a => a.type === 'wolf');
          let nearestWolf = null;
          let minDist = Infinity;
          for (const w of wolves) {
            const dist = Math.hypot(w.x - x, w.y - y);
            if (dist < minDist) {
              minDist = dist;
              nearestWolf = w;
            }
          }
          if (nearestWolf && minDist < 15) {
            targetVx = (x - nearestWolf.x);
            targetVy = (y - nearestWolf.y);
            state = 'fleeing';
          } else {
            state = 'grazing';
          }

          // Elk move locations (avoid river) when wolves are present
          if (stateRef.current.wolves > 0) {
            const riverY = 20 + Math.sin(x * 0.1) * 3;
            const distToRiver = Math.abs(y - riverY);
            if (distToRiver < 10) {
              targetVy += (y > riverY ? 1 : -1) * 5; // Push away from river
            }
          } else {
            // When wolves are exterminated, elks should be near the river bank
            const riverY = 20 + Math.sin(x * 0.1) * 3;
            const distToRiver = Math.abs(y - riverY);
            if (distToRiver > 5) {
              targetVy += (riverY - y) * 0.1; // Pull towards river
            }
          }
        }

        if (animal.type === 'wolf') {
          // Find nearest elk
          const elks = prev.filter(a => a.type === 'elk');
          let nearestElk = null;
          let minDist = Infinity;
          for (const e of elks) {
            const dist = Math.hypot(e.x - x, e.y - y);
            if (dist < minDist) {
              minDist = dist;
              nearestElk = e;
            }
          }
          if (nearestElk && minDist < 25) {
            targetVx = (nearestElk.x - x);
            targetVy = (nearestElk.y - y);
            state = 'hunting';
          } else {
            state = 'roaming';
          }
        }

        if (animal.type === 'bird') {
          // Randomize bird movement
          if (Math.random() < 0.02) {
            targetVx += (Math.random() - 0.5) * 3;
            targetVy += (Math.random() - 0.5) * 3;
          }
        }

        // Beavers stay near the single dam
        if (animal.type === 'beaver') {
          const damX = 12; // 12 % 60
          const damY = 20 + Math.sin(damX * 0.1) * 3;
          const distToDam = Math.hypot(damX - x, damY - y);
          
          if (distToDam > 2) {
            targetVx += (damX - x) * 0.5;
            targetVy += (damY - y) * 0.5;
          } else {
            // Wiggle around the dam
            targetVx += (Math.random() - 0.5) * 0.25;
            targetVy += (Math.random() - 0.5) * 0.25;
          }
        }

        // Separation logic to prevent overlapping (type-aware radii)
        const BASE_RADIUS: Record<AnimalType, number> = {
          wolf: 2.2,
          elk: 2.8,
          beaver: 1.6,
          coyote: 2.0,
          bird: 2.0,
        };
        const SEPARATION_FORCE = 6.0;
        let sepX = 0;
        let sepY = 0;
        for (const other of prev) {
          if (animal.id !== other.id) {
            const dx = x - other.x;
            const dy = y - other.y;
            const dist = Math.hypot(dx, dy);
            const minDist = (BASE_RADIUS[animal.type] + BASE_RADIUS[other.type]) * 0.55;
            if (dist < minDist && dist > 0) {
              // Strong push when very close; softens as they separate
              const push = (minDist - dist) / minDist;
              const strength = SEPARATION_FORCE * (0.6 + push * push * 1.4);
              sepX += (dx / dist) * push * strength;
              sepY += (dy / dist) * push * strength;
            }
          }
        }
        targetVx += sepX;
        targetVy += sepY;

        // Normalize target velocity
        const tLen = Math.sqrt(targetVx * targetVx + targetVy * targetVy);
        if (tLen > 0) {
          const speedMult = (state === 'fleeing' || state === 'hunting') ? 1.5 : 1;
          targetVx = (targetVx / tLen) * maxSpeed * speedMult;
          targetVy = (targetVy / tLen) * maxSpeed * speedMult;
        }

        // Smooth velocity changes (lerp)
        vx += (targetVx - vx) * 0.03;
        vy += (targetVy - vy) * 0.03;

        x += vx * deltaTime * 5;
        y += vy * deltaTime * 5;

        // Strict water avoidance for all animals except beaver and bird
        if (animal.type !== 'beaver' && animal.type !== 'bird') {
          const riverY = 20 + Math.sin(x * 0.1) * 3;
          const halfRiverWidth = Math.max(4.5, 2.5 + ((100 - stateRef.current.riverStability) / 100) * 4);
          const distToRiver = Math.abs(y - riverY);
          
          if (distToRiver < halfRiverWidth) {
            if (y > riverY) {
              y = riverY + halfRiverWidth;
              vy = Math.abs(vy);
            } else {
              y = riverY - halfRiverWidth;
              vy = -Math.abs(vy);
            }
          }
        }

        // Bounds checking (infinite landscape, but keep them within a large area)
        const MIN_X = -150;
        const MAX_X = MAP_WIDTH + 150;
        const MIN_Y = -150;
        const MAX_Y = MAP_HEIGHT + 150;

        if (x < MIN_X) { x = MIN_X; vx = Math.abs(vx); }
        if (x > MAX_X) { x = MAX_X; vx = -Math.abs(vx); }
        if (y < MIN_Y) { y = MIN_Y; vy = Math.abs(vy); }
        if (y > MAX_Y) { y = MAX_Y; vy = -Math.abs(vy); }

        return { ...animal, x, y, vx, vy, state, target };
      }));

      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrameId);
  }, [isRunning]);

  return {
    state,
    history,
    animals,
    setWolves,
    start,
    pause,
    reset,
    isRunning
  };
}
