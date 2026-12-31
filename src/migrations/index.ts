import * as migration_20261230_005128_initial from './20261230_005128_initial';
import * as migration_20261231_010913_medias_autorises from './20261231_010913_medias_autorises';
import * as migration_20261231_154208_video_mobile from './20261231_154208_video_mobile';

export const migrations = [
  {
    up: migration_20261230_005128_initial.up,
    down: migration_20261230_005128_initial.down,
    name: '20261230_005128_initial',
  },
  {
    up: migration_20261231_010913_medias_autorises.up,
    down: migration_20261231_010913_medias_autorises.down,
    name: '20261231_010913_medias_autorises',
  },
  {
    up: migration_20261231_154208_video_mobile.up,
    down: migration_20261231_154208_video_mobile.down,
    name: '20261231_154208_video_mobile'
  },
];
