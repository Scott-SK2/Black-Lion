import * as migration_20261230_005128_initial from './20261230_005128_initial';

export const migrations = [
  {
    up: migration_20261230_005128_initial.up,
    down: migration_20261230_005128_initial.down,
    name: '20261230_005128_initial'
  },
];
