// Performance monitoring utilities
export class PerformanceMonitor {
  private static measurements: Map<string, number> = new Map();

  static startMeasurement(name: string): void {
    this.measurements.set(name, Date.now());
  }

  static endMeasurement(name: string): number {
    const startTime = this.measurements.get(name);
    if (!startTime) {
      console.warn(`No measurement started for: ${name}`);
      return 0;
    }

    const duration = Date.now() - startTime;
    this.measurements.delete(name);
    
    if (__DEV__) {
      console.log(`⏱️ ${name}: ${duration}ms`);
    }

    return duration;
  }

  static measureAsync<T>(name: string, asyncFn: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.startMeasurement(name);
      asyncFn()
        .then((result) => {
          this.endMeasurement(name);
          resolve(result);
        })
        .catch((error) => {
          this.endMeasurement(name);
          reject(error);
        });
    });
  }
}

// Image caching utility
export const optimizeImageUrl = (url: string, width?: number, height?: number): string => {
  if (!url) return url;
  
  // If using placeholder service, add size parameters
  if (url.includes('placeholder.com') && width && height) {
    return `${url}?w=${width}&h=${height}`;
  }
  
  return url;
};

// Memory management
export const clearCache = (): void => {
  if (__DEV__) {
    console.log('🧹 Clearing performance cache');
  }
  PerformanceMonitor['measurements'].clear();
};
