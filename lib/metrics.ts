import logger from './logger';

/**
 * Simple metrics abstraction
 * In production, this could be replaced with Prometheus, DataDog, etc.
 */

interface MetricLabels {
  [key: string]: string | number;
}

class MetricsService {
  private counters: Map<string, number> = new Map();
  private gauges: Map<string, number> = new Map();
  private histograms: Map<string, number[]> = new Map();

  counter(name: string, labels?: MetricLabels, value: number = 1) {
    const key = this.makeKey(name, labels);
    const current = this.counters.get(key) || 0;
    this.counters.set(key, current + value);

    if (process.env.NODE_ENV === 'development') {
      logger.debug({ metric: 'counter', name, labels, value }, 'Metric recorded');
    }
  }

  gauge(name: string, labels?: MetricLabels, value: number = 0) {
    const key = this.makeKey(name, labels);
    this.gauges.set(key, value);

    if (process.env.NODE_ENV === 'development') {
      logger.debug({ metric: 'gauge', name, labels, value }, 'Metric recorded');
    }
  }

  histogram(name: string, labels?: MetricLabels, value: number = 0) {
    const key = this.makeKey(name, labels);
    const values = this.histograms.get(key) || [];
    values.push(value);
    this.histograms.set(key, values);

    if (process.env.NODE_ENV === 'development') {
      logger.debug({ metric: 'histogram', name, labels, value }, 'Metric recorded');
    }
  }

  timing(name: string, labels?: MetricLabels, durationMs: number = 0) {
    this.histogram(`${name}_duration_ms`, labels, durationMs);
  }

  private makeKey(name: string, labels?: MetricLabels): string {
    if (!labels) return name;
    const labelStr = Object.entries(labels)
      .map(([k, v]) => `${k}="${v}"`)
      .join(',');
    return `${name}{${labelStr}}`;
  }

  // Get current metrics (for debugging/testing)
  getCounters() {
    return Object.fromEntries(this.counters);
  }

  getGauges() {
    return Object.fromEntries(this.gauges);
  }

  getHistograms() {
    return Object.fromEntries(this.histograms);
  }

  reset() {
    this.counters.clear();
    this.gauges.clear();
    this.histograms.clear();
  }
}

export const metrics = new MetricsService();

// Helper for timing async operations
export async function timeAsync<T>(
  name: string,
  labels: MetricLabels | undefined,
  fn: () => Promise<T>
): Promise<T> {
  const start = Date.now();
  try {
    const result = await fn();
    const duration = Date.now() - start;
    metrics.timing(name, labels, duration);
    return result;
  } catch (error) {
    const duration = Date.now() - start;
    metrics.timing(name, { ...labels, status: 'error' }, duration);
    throw error;
  }
}

export default metrics;
