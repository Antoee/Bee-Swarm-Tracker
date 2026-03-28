/**
 * BEE FACES CONFIGURATION
 * 
 * Add new face types for bees here.
 * Each face has eye and mouth variations.
 * 
 * To add a new face:
 * 1. Add entry to BEE_FACES with unique identifier
 * 2. Specify eye and mouth type from available options
 */

// Available eye types
export type EyeType = 
  | "happy" 
  | "angry" 
  | "cool" 
  | "wide" 
  | "big" 
  | "tired" 
  | "shocked" 
  | "cute" 
  | "ninja" 
  | "evil" 
  | "digital"
  | "determined"
  | "stern"
  | "fierce"
  | "mischief"
  | "shy"
  | "cat"
  | "puppy"
  | "glow"
  | "sparkle"
  | "gummy"
  | "swirl"
  | "fuzzy"
  | "focus"
  | "rage";

// Available mouth types
export type MouthType = 
  | "smile" 
  | "grin" 
  | "teeth" 
  | "frown" 
  | "o" 
  | "small" 
  | "open" 
  | "tongue" 
  | "line" 
  | "smirk" 
  | "sing" 
  | "roar" 
  | "binary"
  | "pant"
  | "meow"
  | "blow";

// Face definition
export interface FaceDefinition {
  eyes: EyeType;
  mouth: MouthType;
  description?: string;
}

// ============================================
// BEE FACES REGISTRY - Add new faces here!
// ============================================
export const BEE_FACES: Record<string, FaceDefinition> = {
  // -------- COMMON BEE FACES --------
  "basic": { 
    eyes: "happy", 
    mouth: "smile", 
    description: "A friendly, basic face" 
  },
  "bomber": { 
    eyes: "determined", 
    mouth: "grin", 
    description: "A mischievous bomber look" 
  },
  "brave": { 
    eyes: "fierce", 
    mouth: "grin", 
    description: "A courageous expression" 
  },
  "bumble": { 
    eyes: "big", 
    mouth: "smile", 
    description: "A big friendly bumble face" 
  },
  "cool": { 
    eyes: "cool", 
    mouth: "smirk", 
    description: "Sunglasses and attitude" 
  },
  "hasty": { 
    eyes: "wide", 
    mouth: "open", 
    description: "Always in a rush" 
  },
  "looker": { 
    eyes: "big", 
    mouth: "small", 
    description: "Observant big eyes" 
  },
  "rad": { 
    eyes: "cool", 
    mouth: "grin", 
    description: "Totally radical" 
  },
  "stubborn": { 
    eyes: "angry", 
    mouth: "frown", 
    description: "Refuses to give up" 
  },

  // -------- RARE BEE FACES --------
  "rascal": { 
    eyes: "mischief", 
    mouth: "smirk", 
    description: "Up to no good" 
  },
  "bubble": { 
    eyes: "cute", 
    mouth: "o", 
    description: "Blowing bubbles" 
  },
  "bucko": { 
    eyes: "stern", 
    mouth: "line", 
    description: "Blue commander" 
  },
  "commander": { 
    eyes: "stern", 
    mouth: "line", 
    description: "Serious leader" 
  },
  "demo": { 
    eyes: "determined", 
    mouth: "grin", 
    description: "Explosive personality" 
  },
  "exhausted": { 
    eyes: "tired", 
    mouth: "frown", 
    description: "Needs more sleep" 
  },
  "fire": { 
    eyes: "fierce", 
    mouth: "roar", 
    description: "Burning with passion" 
  },
  "frosty": { 
    eyes: "happy", 
    mouth: "o", 
    description: "Cool and calm" 
  },
  "honey": { 
    eyes: "cute", 
    mouth: "smile", 
    description: "Sweet disposition" 
  },
  "rage": { 
    eyes: "rage", 
    mouth: "roar", 
    description: "Angry and powerful" 
  },
  "riley": { 
    eyes: "stern", 
    mouth: "smirk", 
    description: "Red commander" 
  },
  "shocked": { 
    eyes: "shocked", 
    mouth: "o", 
    description: "Always surprised" 
  },

  // -------- EPIC BEE FACES --------
  "baby": { 
    eyes: "cute", 
    mouth: "small", 
    description: "Adorable baby face" 
  },
  "carpenter": { 
    eyes: "determined", 
    mouth: "line", 
    description: "Hard worker" 
  },
  "demon": { 
    eyes: "evil", 
    mouth: "teeth", 
    description: "Demonic grin" 
  },
  "diamond": { 
    eyes: "sparkle", 
    mouth: "smile", 
    description: "Sparkling beauty" 
  },
  "lion": { 
    eyes: "fierce", 
    mouth: "roar", 
    description: "King of bees" 
  },
  "music": { 
    eyes: "happy", 
    mouth: "sing", 
    description: "Musical talent" 
  },
  "ninja": { 
    eyes: "ninja", 
    mouth: "line", 
    description: "Silent and deadly" 
  },

  // -------- LEGENDARY BEE FACES --------
  "shy": { 
    eyes: "shy", 
    mouth: "small", 
    description: "Timid but powerful" 
  },
  "buoyant": { 
    eyes: "happy", 
    mouth: "grin", 
    description: "Light and bouncy" 
  },
  "fuzzy": { 
    eyes: "fuzzy", 
    mouth: "smile", 
    description: "Soft and fluffy" 
  },
  "precise": { 
    eyes: "focus", 
    mouth: "line", 
    description: "Laser focus" 
  },

  // -------- MYTHIC BEE FACES --------
  "spicy": { 
    eyes: "fierce", 
    mouth: "teeth", 
    description: "Hot and spicy" 
  },
  "tadpole": { 
    eyes: "big", 
    mouth: "tongue", 
    description: "Froggy friend" 
  },
  "vector": { 
    eyes: "digital", 
    mouth: "binary", 
    description: "Geometric precision" 
  },

  // -------- EVENT BEE FACES --------
  "bear": { 
    eyes: "happy", 
    mouth: "grin", 
    description: "Bear-like friend" 
  },
  "cobalt": { 
    eyes: "glow", 
    mouth: "line", 
    description: "Blue energy" 
  },
  "crimson": { 
    eyes: "glow", 
    mouth: "smirk", 
    description: "Red energy" 
  },
  "digital": { 
    eyes: "digital", 
    mouth: "binary", 
    description: "Virtual bee" 
  },
  "festive": { 
    eyes: "sparkle", 
    mouth: "grin", 
    description: "Holiday cheer" 
  },
  "gummy": { 
    eyes: "gummy", 
    mouth: "grin", 
    description: "Sweet and squishy" 
  },
  "photon": { 
    eyes: "glow", 
    mouth: "o", 
    description: "Pure light" 
  },
  "puppy": { 
    eyes: "puppy", 
    mouth: "pant", 
    description: "Loyal companion" 
  },
  "tabby": { 
    eyes: "cat", 
    mouth: "meow", 
    description: "Cat-like grace" 
  },
  "vicious": { 
    eyes: "evil", 
    mouth: "teeth", 
    description: "Dangerous hunter" 
  },
  "windy": { 
    eyes: "swirl", 
    mouth: "blow", 
    description: "Wind master" 
  },
};

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Get face definition by ID
 */
export function getFace(faceId: string): FaceDefinition | undefined {
  return BEE_FACES[faceId];
}

/**
 * Get all available face IDs
 */
export function getAllFaceIds(): string[] {
  return Object.keys(BEE_FACES);
}

/**
 * Get faces by eye type
 */
export function getFacesByEyeType(eyeType: EyeType): string[] {
  return Object.entries(BEE_FACES)
    .filter(([_, def]) => def.eyes === eyeType)
    .map(([id]) => id);
}

/**
 * Get faces by mouth type
 */
export function getFacesByMouthType(mouthType: MouthType): string[] {
  return Object.entries(BEE_FACES)
    .filter(([_, def]) => def.mouth === mouthType)
    .map(([id]) => id);
}

/**
 * Create a custom face
 */
export function createCustomFace(eyes: EyeType, mouth: MouthType): FaceDefinition {
  return { eyes, mouth, description: "Custom face" };
}

// All available eye types for UI selection
export const ALL_EYE_TYPES: EyeType[] = [
  "happy", "angry", "cool", "wide", "big", "tired", "shocked", "cute", 
  "ninja", "evil", "digital", "determined", "stern", "fierce", "mischief",
  "shy", "cat", "puppy", "glow", "sparkle", "gummy", "swirl", "fuzzy", 
  "focus", "rage"
];

// All available mouth types for UI selection
export const ALL_MOUTH_TYPES: MouthType[] = [
  "smile", "grin", "teeth", "frown", "o", "small", "open", "tongue",
  "line", "smirk", "sing", "roar", "binary", "pant", "meow", "blow"
];
