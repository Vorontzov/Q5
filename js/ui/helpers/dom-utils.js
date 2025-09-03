// DOM Utilities - Helper functions for DOM manipulation
// Provides safe, efficient DOM operations with error handling

import { logger } from '../../utils/logger.js';

const domLogger = logger.child('DOM');

class DOMUtils {
    // Safe element selection
    static $(selector, context = document) {
        try {
            return context.querySelector(selector);
        } catch (error) {
            domLogger.error(`Invalid selector: ${selector}`, error);
            return null;
        }
    }

    static $$(selector, context = document) {
        try {
            return Array.from(context.querySelectorAll(selector));
        } catch (error) {
            domLogger.error(`Invalid selector: ${selector}`, error);
            return [];
        }
    }

    // Safe element creation
    static createElement(tag, attributes = {}, content = '') {
        try {
            const element = document.createElement(tag);
            
            // Set attributes
            Object.entries(attributes).forEach(([key, value]) => {
                if (key === 'className' || key === 'class') {
                    element.className = value;
                } else if (key === 'innerHTML') {
                    element.innerHTML = value;
                } else if (key === 'textContent') {
                    element.textContent = value;
                } else if (key.startsWith('data-')) {
                    element.setAttribute(key, value);
                } else {
                    element[key] = value;
                }
            });

            // Set content
            if (content) {
                if (typeof content === 'string') {
                    element.textContent = content;
                } else if (content instanceof Node) {
                    element.appendChild(content);
                }
            }

            return element;
        } catch (error) {
            domLogger.error(`Failed to create element: ${tag}`, error);
            return null;
        }
    }

    // Safe event handling
    static on(element, event, handler, options = {}) {
        if (!element || typeof handler !== 'function') {
            domLogger.warn('Invalid element or handler for event:', event);
            return null;
        }

        try {
            const wrappedHandler = (e) => {
                try {
                    return handler.call(element, e);
                } catch (error) {
                    domLogger.error(`Error in event handler for ${event}:`, error);
                }
            };

            element.addEventListener(event, wrappedHandler, options);
            return wrappedHandler;
        } catch (error) {
            domLogger.error(`Failed to add event listener: ${event}`, error);
            return null;
        }
    }

    static off(element, event, handler, options = {}) {
        if (!element) return;

        try {
            element.removeEventListener(event, handler, options);
        } catch (error) {
            domLogger.error(`Failed to remove event listener: ${event}`, error);
        }
    }

    // DOM ready handling
    static ready(callback) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', callback);
        } else {
            callback();
        }
    }

    // Class manipulation
    static addClass(element, className) {
        if (!element) return false;
        
        try {
            element.classList.add(className);
            return true;
        } catch (error) {
            domLogger.error(`Failed to add class: ${className}`, error);
            return false;
        }
    }

    static removeClass(element, className) {
        if (!element) return false;
        
        try {
            element.classList.remove(className);
            return true;
        } catch (error) {
            domLogger.error(`Failed to remove class: ${className}`, error);
            return false;
        }
    }

    static toggleClass(element, className) {
        if (!element) return false;
        
        try {
            return element.classList.toggle(className);
        } catch (error) {
            domLogger.error(`Failed to toggle class: ${className}`, error);
            return false;
        }
    }

    static hasClass(element, className) {
        if (!element) return false;
        
        try {
            return element.classList.contains(className);
        } catch (error) {
            domLogger.error(`Failed to check class: ${className}`, error);
            return false;
        }
    }

    // Style manipulation
    static setStyle(element, styles) {
        if (!element || typeof styles !== 'object') return false;

        try {
            Object.entries(styles).forEach(([property, value]) => {
                element.style[property] = value;
            });
            return true;
        } catch (error) {
            domLogger.error('Failed to set styles:', error);
            return false;
        }
    }

    static getStyle(element, property) {
        if (!element) return null;

        try {
            return window.getComputedStyle(element)[property];
        } catch (error) {
            domLogger.error(`Failed to get style: ${property}`, error);
            return null;
        }
    }

    // Animation helpers
    static fadeIn(element, duration = 300) {
        if (!element) return Promise.resolve();

        return new Promise(resolve => {
            element.style.opacity = '0';
            element.style.display = 'block';
            element.style.transition = `opacity ${duration}ms ease`;

            requestAnimationFrame(() => {
                element.style.opacity = '1';
                setTimeout(resolve, duration);
            });
        });
    }

    static fadeOut(element, duration = 300) {
        if (!element) return Promise.resolve();

        return new Promise(resolve => {
            element.style.transition = `opacity ${duration}ms ease`;
            element.style.opacity = '0';
            
            setTimeout(() => {
                element.style.display = 'none';
                resolve();
            }, duration);
        });
    }

    // Element positioning
    static getOffset(element) {
        if (!element) return { top: 0, left: 0 };

        try {
            const rect = element.getBoundingClientRect();
            return {
                top: rect.top + window.pageYOffset,
                left: rect.left + window.pageXOffset,
                width: rect.width,
                height: rect.height
            };
        } catch (error) {
            domLogger.error('Failed to get element offset:', error);
            return { top: 0, left: 0, width: 0, height: 0 };
        }
    }

    // Safe innerHTML with sanitization
    static setHTML(element, html) {
        if (!element) return false;

        try {
            // Basic XSS protection - remove script tags
            const sanitized = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
            element.innerHTML = sanitized;
            return true;
        } catch (error) {
            domLogger.error('Failed to set HTML:', error);
            return false;
        }
    }

    // Form handling
    static getFormData(form) {
        if (!form) return {};

        try {
            const formData = new FormData(form);
            const data = {};
            
            for (const [key, value] of formData.entries()) {
                data[key] = value;
            }
            
            return data;
        } catch (error) {
            domLogger.error('Failed to get form data:', error);
            return {};
        }
    }

    // Element visibility
    static isVisible(element) {
        if (!element) return false;

        try {
            const rect = element.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0 && element.style.visibility !== 'hidden';
        } catch (error) {
            domLogger.error('Failed to check visibility:', error);
            return false;
        }
    }

    // Debounced event handlers
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Throttled event handlers
    static throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
}

// Export for ES6 modules
export { DOMUtils };

// Backward compatibility - global access
window.DOMUtils = DOMUtils;
window.$ = DOMUtils.$;
window.$$ = DOMUtils.$$;