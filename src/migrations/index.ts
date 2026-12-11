import * as migration_20261124_112259 from './20261124_112259';
import * as migration_20261125_133952_add_website_content from './20261125_133952_add_website_content';
import * as migration_20261210_135905_add_industries from './20261210_135905_add_industries';
import * as migration_20261211_134749_reconcile_locations_seller_categories from './20261211_134749_reconcile_locations_seller_categories';

export const migrations = [
  {
    up: migration_20261124_112259.up,
    down: migration_20261124_112259.down,
    name: '20261124_112259',
  },
  {
    up: migration_20261125_133952_add_website_content.up,
    down: migration_20261125_133952_add_website_content.down,
    name: '20261125_133952_add_website_content',
  },
  {
    up: migration_20261210_135905_add_industries.up,
    down: migration_20261210_135905_add_industries.down,
    name: '20261210_135905_add_industries',
  },
  {
    up: migration_20261211_134749_reconcile_locations_seller_categories.up,
    down: migration_20261211_134749_reconcile_locations_seller_categories.down,
    name: '20261211_134749_reconcile_locations_seller_categories',
  },
];
