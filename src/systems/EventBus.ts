/**
 * EventBus.ts — Global pub/sub event system for Arcana Wilds
 *
 * The EventBus is the central communication hub. Instead of scenes
 * and managers holding direct references to each other (which creates
 * tight coupling and spaghetti code), they communicate through events.
 *
 * Example usage:
 *   // Listening for an event
 *   eventBus.on('card:played', (data) => {
 *     console.log(`Card ${data.card.name} was played!`);
 *   });
 *
 *   // Emitting an event
 *   eventBus.emit('card:played', { card: myCard, target: enemy });
 *
 * This is a SINGLETON — there's only one EventBus for the whole game.
 * Import it anywhere with: import { eventBus } from './systems/EventBus';
 */

/**
 * Type for event callback functions.
 * Uses 'unknown[]' instead of 'any[]' to maintain type safety.
 * Consumers should cast the args to the expected types.
 */
type IEventCallback = (...args: unknown[]) => void;

/**
 * EventBus class — manages event subscriptions and dispatching.
 *
 * Pattern: Publisher/Subscriber (Pub/Sub)
 * - Publishers call emit() to broadcast events
 * - Subscribers call on() to listen for events
 * - Neither needs to know about the other
 */
class EventBus {
  /**
   * Map of event names to arrays of callback functions.
   * Each event can have multiple listeners.
   */
  private listeners: Map<string, IEventCallback[]> = new Map();

  /**
   * Subscribe to an event.
   *
   * @param event - The event name to listen for (e.g., 'card:played')
   * @param callback - Function to call when the event fires
   */
  on(event: string, callback: IEventCallback): void {
    /* If this event has no listeners yet, create an empty array */
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }

    /* Add the callback to the list of listeners for this event */
    this.listeners.get(event)!.push(callback);
  }

  /**
   * Unsubscribe from an event.
   *
   * @param event - The event name to stop listening to
   * @param callback - The exact same function reference that was passed to on()
   */
  off(event: string, callback: IEventCallback): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      /* Filter out the matching callback, keeping all others */
      this.listeners.set(
        event,
        callbacks.filter((cb) => cb !== callback),
      );
    }
  }

  /**
   * Emit an event, calling all registered listeners with the provided args.
   *
   * @param event - The event name to broadcast
   * @param args - Any data to pass to listeners
   */
  emit(event: string, ...args: unknown[]): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      /* Call each listener with the provided arguments */
      callbacks.forEach((cb) => cb(...args));
    }
  }

  /**
   * Remove ALL listeners for ALL events.
   * Useful when resetting the game or cleaning up between runs.
   */
  removeAll(): void {
    this.listeners.clear();
  }
}

/**
 * The global EventBus singleton.
 * Import this from anywhere in the project to send/receive events.
 */
export const eventBus = new EventBus();
