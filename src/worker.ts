import { NativeConnection, Worker } from '@temporalio/worker';
import * as activities from './activities/hotelActivities';
import { config } from './config';
import logger from './utils/logger';

async function run() {
  try {
    const connection = await NativeConnection.connect({
      address: config.temporal.address,
    });

    const worker = await Worker.create({
      connection,
      namespace: config.temporal.namespace,
      taskQueue: config.temporal.taskQueue,
      workflowsPath: require.resolve('./workflows/hotelWorkflow'),
      activities,
    });

    logger.info(`Worker started on task queue: ${config.temporal.taskQueue}`);
    await worker.run();
  } catch (error: any) {
    logger.error(`Worker failed: ${error.message}`);
    process.exit(1);
  }
}

run();
