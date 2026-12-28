/** represents all mouse states */
enum mouseAction {
  /** default */
  none,
  /** mousedown on one of scratch blocks */
  dragBlock,
  /** mousedown on scratch editor */
  moveScratch,
  /** mousedown on map */
  moveMap,
}

/** holds all item types */
enum itemTypes {
  iron,
  repair_kit,
  ice,
  water,
  oxygen,
  hydrogen,
  fuse,
  copper,
  copper_coil,
  stone,
  silicon,
  circuit_board,
  motor,
  control_unit,
  carbon,
  rocket_fuel,
  cooler,
  pump,
  building_panel,
  heat_shield,
}

/** holds all asteroid types */
enum asteroidTypes {
  ice,
  iron,
  copper,
  silicon,
  coal,
}

/**
 * create an array of enum keys
 * 
 * @param {enum} e provides keys and type
 * @returns array of enum keys
 */
function getEnumKeys<T extends object>(e: T): (keyof T)[] {
  return Object.keys(e).filter((k) => isNaN(Number(k))) as (keyof T)[];
}

/** holds all rooms on map */
enum rooms {
  STOR,
  GEN,
  HEAT,
  Ox,
  HIB,
  FAB,
  CATCH,
  RES,
  THR,
  ASS,
  CPT,
  ROCKET,
}

/**pair x & y coordinates */
type Position = {
  /** x coordinate */
  x: number;
  /** y coordinate */
  y: number;
};

/** pair Sprite with it's relative position and other options */
type SpriteObj = {
  /** Sprite instance */
  sprite: Sprite;
  /** relative position from Model position */
  relPos: Position;
  /** if false, sprite will not be drawn */
  draw?: boolean;
};
