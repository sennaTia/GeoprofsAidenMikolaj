import { defineConfig } from 'cypress';
// @ts-ignore Node.js type definitions are not configured in this project.
import { spawnSync } from 'child_process';

export default defineConfig({
  e2e: {
    setupNodeEvents(on, config) {
      on('task', {
        tinker(code: string) {
          const result = spawnSync('php', ['artisan', 'tinker', '--execute=' + code], { encoding: 'utf8' });
          return result.stdout.trim();
        },
      });
    },
  },
});