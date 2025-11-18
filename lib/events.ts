import type { DesignEvent, DesignEventType } from './types';
import logger from './logger';

type EventHandler = (event: DesignEvent) => Promise<void> | void;

class EventBus {
  private handlers: Map<DesignEventType, EventHandler[]> = new Map();

  subscribe(eventType: DesignEventType, handler: EventHandler) {
    const existing = this.handlers.get(eventType) || [];
    this.handlers.set(eventType, [...existing, handler]);
  }

  async emit(event: DesignEvent) {
    logger.debug({ event }, 'Event emitted');

    const handlers = this.handlers.get(event.type) || [];

    for (const handler of handlers) {
      try {
        await handler(event);
      } catch (error) {
        logger.error(
          { event, error },
          `Error handling event ${event.type}`
        );
      }
    }
  }

  unsubscribe(eventType: DesignEventType, handler: EventHandler) {
    const handlers = this.handlers.get(eventType) || [];
    this.handlers.set(
      eventType,
      handlers.filter((h) => h !== handler)
    );
  }

  clear() {
    this.handlers.clear();
  }
}

export const eventBus = new EventBus();

// Helper functions for emitting common events
export function emitDesignCreated(requestId: string, payload: any) {
  return eventBus.emit({
    type: 'design.created',
    timestamp: new Date(),
    payload: { requestId, ...payload },
  });
}

export function emitDesignCompleted(requestId: string, specId: string) {
  return eventBus.emit({
    type: 'design.completed',
    timestamp: new Date(),
    payload: { requestId, specId },
  });
}

export function emitIterationCreated(iterationId: string, requestId: string) {
  return eventBus.emit({
    type: 'iteration.created',
    timestamp: new Date(),
    payload: { iterationId, requestId },
  });
}

export function emitFeedbackAdded(feedbackId: string, requestId: string) {
  return eventBus.emit({
    type: 'feedback.added',
    timestamp: new Date(),
    payload: { feedbackId, requestId },
  });
}

export function emitTemplateCreated(templateId: string, creatorId: string) {
  return eventBus.emit({
    type: 'template.created',
    timestamp: new Date(),
    payload: { templateId, creatorId },
  });
}

export default eventBus;
