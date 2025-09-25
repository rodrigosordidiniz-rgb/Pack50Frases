// Analytics tracking utilities for Google Analytics and Meta Pixel

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    dataLayer?: any[];
    fbq?: (...args: any[]) => void;
    GTM_ID?: string;
    META_PIXEL_ID?: string;
  }
}

export type AnalyticsEvent = {
  action: string;
  category: string;
  label?: string;
  value?: number;
  custom_parameters?: Record<string, any>;
};

class Analytics {
  private isGAInitialized = false;
  private isPixelInitialized = false;

  constructor() {
    this.initializeGA();
    this.initializePixel();
  }

  private initializeGA() {
    if (typeof window !== 'undefined' && window.GTM_ID && window.GTM_ID !== 'GTM-XXXXXXX') {
      this.isGAInitialized = true;
    }
  }

  private initializePixel() {
    if (typeof window !== 'undefined' && window.META_PIXEL_ID && window.META_PIXEL_ID !== 'YOUR_PIXEL_ID') {
      this.isPixelInitialized = true;
    }
  }

  // Google Analytics tracking
  trackEvent(event: AnalyticsEvent) {
    if (this.isGAInitialized && window.dataLayer) {
      window.dataLayer.push({
        event: 'custom_event',
        event_category: event.category,
        event_action: event.action,
        event_label: event.label,
        value: event.value,
        ...event.custom_parameters
      });
    }

    // Console log for development
    if (process.env.NODE_ENV === 'development') {
      console.log('Analytics Event:', event);
    }
  }

  // Meta Pixel tracking
  trackPixelEvent(eventName: string, parameters?: Record<string, any>) {
    if (this.isPixelInitialized && window.fbq) {
      window.fbq('track', eventName, parameters);
    }

    // Console log for development
    if (process.env.NODE_ENV === 'development') {
      console.log('Pixel Event:', eventName, parameters);
    }
  }

  // Combined tracking for key events
  trackConversion(value?: number, currency = 'BRL') {
    this.trackEvent({
      action: 'conversion',
      category: 'ecommerce',
      value: value,
      custom_parameters: { currency }
    });

    this.trackPixelEvent('Purchase', {
      value: value,
      currency: currency
    });
  }

  trackCTAClick(location: string, buttonText: string) {
    this.trackEvent({
      action: 'cta_click',
      category: 'engagement',
      label: `${location}: ${buttonText}`
    });

    this.trackPixelEvent('AddToCart', {
      content_name: buttonText,
      content_category: location
    });
  }

  trackScrollDepth(percentage: number) {
    this.trackEvent({
      action: 'scroll_depth',
      category: 'engagement',
      label: `${percentage}%`,
      value: percentage
    });
  }

  trackEmailCapture(email: string, source: string) {
    this.trackEvent({
      action: 'email_capture',
      category: 'lead_generation',
      label: source
    });

    this.trackPixelEvent('Lead', {
      content_name: 'Email Capture',
      content_category: source
    });
  }

  trackFormInteraction(formName: string, action: 'start' | 'complete' | 'abandon') {
    this.trackEvent({
      action: `form_${action}`,
      category: 'form_interaction',
      label: formName
    });
  }

  trackCopyDemo() {
    this.trackEvent({
      action: 'copy_demo',
      category: 'engagement',
      label: 'demo_message_copied'
    });

    this.trackPixelEvent('ViewContent', {
      content_name: 'Demo Message',
      content_type: 'product_demo'
    });
  }

  trackTestimonialView(testimonialIndex: number, testimonialName: string) {
    this.trackEvent({
      action: 'testimonial_view',
      category: 'engagement',
      label: testimonialName,
      value: testimonialIndex
    });
  }

  trackFAQInteraction(question: string, action: 'expand' | 'collapse') {
    this.trackEvent({
      action: `faq_${action}`,
      category: 'engagement',
      label: question
    });
  }

  trackPageView(pageName: string) {
    this.trackEvent({
      action: 'page_view',
      category: 'navigation',
      label: pageName
    });
  }
}

// Create singleton instance
export const analytics = new Analytics();

// Convenience functions for common tracking
export const trackCTA = (location: string, buttonText: string) => 
  analytics.trackCTAClick(location, buttonText);

export const trackScroll = (percentage: number) => 
  analytics.trackScrollDepth(percentage);

export const trackEmail = (email: string, source: string) => 
  analytics.trackEmailCapture(email, source);

export const trackCopy = () => 
  analytics.trackCopyDemo();

export const trackTestimonial = (index: number, name: string) => 
  analytics.trackTestimonialView(index, name);

export const trackFAQ = (question: string, action: 'expand' | 'collapse') => 
  analytics.trackFAQInteraction(question, action);

export default analytics;