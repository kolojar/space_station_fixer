enum mouseAction {
  none,
  dragBlock,
  moveScratch,
  moveMap,
}
enum itemList {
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
enum asteroidList {
  ice,
  iron,
  copper,
  silicon,
  coal,
}

function getEnumKeys<T extends object>(e: T): (keyof T)[] {
  return Object.keys(e).filter((k) => isNaN(Number(k))) as (keyof T)[];
}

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
