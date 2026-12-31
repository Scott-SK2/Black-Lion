import * as migration_20261230_005128_initial from './20261230_005128_initial';
import * as migration_20261231_010913_medias_autorises from './20261231_010913_medias_autorises';

export const migrations = [
  {
    up: migration_20261230_005128_initial.up,
    down: migration_20261230_005128_initial.down,
    name: '20261230_005128_initial',
  },
  {
    up: migration_20261231_010913_medias_autorises.up,
    down: migration_20261231_010913_medias_autorises.down,
    name: '20261231_010913_medias_autorises'
  },
];
