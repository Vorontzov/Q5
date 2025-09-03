/**
 * Tab Controller UI Component
 * Handles tab switching functionality and state management
 */

import { uiLogger } from '../../utils/logger.js';
import { ErrorHandler } from '../../utils/error-handler.js';
import { DOMUtils } from '../helpers/dom-utils.js';

const logger = uiLogger;

export class TabController {
    constructor(eventBus, stateManager) {
        this.eventBus = eventBus;
        this.stateManager = stateManager;
        this.activeTab = null;
        this.tabs = new Map();
        logger.info('TabController', 'Component initialized');
    }

    /**
     * Initialize tab controller with existing DOM structure
     * @param {string|HTMLElement} container - Container selector or element
     */
    initialize(container) {
        try {
            this.container = DOMUtils.getElement(container);
            if (!this.container) {
                throw new Error('Tab container not found');
            }

            this.setupTabs();
            this.attachEventListeners();
            this.setInitialActiveTab();

            logger.info('TabController', `Initialized with ${this.tabs.size} tabs`);

        } catch (error) {
            ErrorHandler.handle(error, 'TabController.initialize', { container });
        }
    }

    /**
     * Setup tabs by discovering existing tab structure
     * @private
     */
    setupTabs() {
        // Find all tab buttons
        const tabButtons = this.container.querySelectorAll('.tab');
        const tabContents = this.container.querySelectorAll('.tab-content');

        tabButtons.forEach((button, index) => {
            const tabName = button.dataset.tab || button.getAttribute('onclick')?.match(/'([^']+)'/)?.[1];
            const content = tabContents[index] || document.getElementById(tabName);

            if (tabName && content) {
                this.tabs.set(tabName, {
                    button,
                    content,
                    name: tabName,
                    index
                });

                // Store reference for legacy compatibility
                button.dataset.tabName = tabName;
            }
        });
    }

    /**
     * Attach event listeners to tab buttons
     * @private
     */
    attachEventListeners() {
        this.tabs.forEach((tab, tabName) => {
            tab.button.addEventListener('click', (event) => {
                event.preventDefault();
                this.switchTab(tabName);
            });
        });
    }

    /**
     * Set initial active tab
     * @private
     */
    setInitialActiveTab() {
        // Find existing active tab or default to first
        const activeButton = this.container.querySelector('.tab.active');
        const activeContent = this.container.querySelector('.tab-content.active');
        
        if (activeButton && activeContent) {
            const tabName = activeButton.dataset.tabName;
            if (tabName && this.tabs.has(tabName)) {
                this.activeTab = tabName;
                return;
            }
        }

        // Default to first tab
        const firstTab = this.tabs.keys().next().value;
        if (firstTab) {
            this.switchTab(firstTab);
        }
    }

    /**
     * Switch to a specific tab
     * @param {string} tabName - Name of the tab to switch to
     */
    switchTab(tabName) {
        try {
            if (!this.tabs.has(tabName)) {
                logger.warn('TabController', `Tab ${tabName} not found`);
                return false;
            }

            // Remove active class from all tabs
            this.tabs.forEach((tab) => {
                tab.button.classList.remove('active');
                tab.content.classList.remove('active');
            });

            // Activate selected tab
            const selectedTab = this.tabs.get(tabName);
            selectedTab.button.classList.add('active');
            selectedTab.content.classList.add('active');

            // Update state
            this.activeTab = tabName;

            // Emit event
            this.eventBus.emit('tab:switched', { 
                tabName, 
                previousTab: this.activeTab,
                tabData: selectedTab 
            });

            // Legacy compatibility - call global handler
            if (typeof window.onTabSwitch === 'function') {
                window.onTabSwitch(tabName);
            }

            logger.debug('TabController', `Switched to tab: ${tabName}`);
            return true;

        } catch (error) {
            ErrorHandler.handle(error, 'TabController.switchTab', { tabName });
            return false;
        }
    }

    /**
     * Get the currently active tab
     * @returns {string|null} Active tab name
     */
    getActiveTab() {
        return this.activeTab;
    }

    /**
     * Get tab data
     * @param {string} tabName - Name of the tab
     * @returns {Object|null} Tab data
     */
    getTab(tabName) {
        return this.tabs.get(tabName) || null;
    }

    /**
     * Add a new tab programmatically
     * @param {string} tabName - Name of the tab
     * @param {Object} config - Tab configuration
     */
    addTab(tabName, config) {
        try {
            if (this.tabs.has(tabName)) {
                logger.warn('TabController', `Tab ${tabName} already exists`);
                return false;
            }

            // Create button
            const button = document.createElement('button');
            button.className = 'tab';
            button.textContent = config.label || tabName;
            button.dataset.tabName = tabName;

            // Create content
            const content = document.createElement('div');
            content.className = 'tab-content';
            content.id = tabName;
            if (config.content) {
                content.innerHTML = config.content;
            }

            // Add to DOM
            const tabList = this.container.querySelector('.tab-list') || this.container;
            const contentContainer = this.container.querySelector('.tab-contents') || this.container;
            
            tabList.appendChild(button);
            contentContainer.appendChild(content);

            // Add to internal tracking
            this.tabs.set(tabName, {
                button,
                content,
                name: tabName,
                index: this.tabs.size
            });

            // Attach event listener
            button.addEventListener('click', (event) => {
                event.preventDefault();
                this.switchTab(tabName);
            });

            logger.info('TabController', `Added tab: ${tabName}`);
            return true;

        } catch (error) {
            ErrorHandler.handle(error, 'TabController.addTab', { tabName, config });
            return false;
        }
    }

    /**
     * Remove a tab
     * @param {string} tabName - Name of the tab to remove
     */
    removeTab(tabName) {
        try {
            const tab = this.tabs.get(tabName);
            if (!tab) return false;

            // Remove from DOM
            tab.button.remove();
            tab.content.remove();

            // Remove from tracking
            this.tabs.delete(tabName);

            // Switch to another tab if this was active
            if (this.activeTab === tabName) {
                const firstTab = this.tabs.keys().next().value;
                if (firstTab) {
                    this.switchTab(firstTab);
                } else {
                    this.activeTab = null;
                }
            }

            logger.info('TabController', `Removed tab: ${tabName}`);
            return true;

        } catch (error) {
            ErrorHandler.handle(error, 'TabController.removeTab', { tabName });
            return false;
        }
    }

    /**
     * Enable or disable a tab
     */
    setTabEnabled(tabName, enabled = true) {
        const tab = this.tabs.get(tabName);
        if (!tab) return false;

        if (enabled) {
            tab.button.classList.remove('disabled');
            tab.button.removeAttribute('disabled');
        } else {
            tab.button.classList.add('disabled');
            tab.button.setAttribute('disabled', 'disabled');
            
            // Switch away if this tab is active
            if (this.activeTab === tabName) {
                const enabledTab = Array.from(this.tabs.keys())
                    .find(name => !this.tabs.get(name).button.hasAttribute('disabled'));
                if (enabledTab) {
                    this.switchTab(enabledTab);
                }
            }
        }

        return true;
    }

    /**
     * Get all available tabs
     */
    getAllTabs() {
        return Array.from(this.tabs.keys());
    }

    /**
     * Cleanup all event listeners
     */
    cleanup() {
        this.tabs.forEach((tab) => {
            tab.button.removeEventListener('click', this.switchTab);
        });
        this.tabs.clear();
        this.activeTab = null;
    }
}

// Legacy compatibility - expose globally and provide wrapper function
window.TabController = TabController;

// Legacy wrapper function for backward compatibility
window.switchTab = function(tabName) {
    // If there's a global tab controller, use it
    if (window.globalTabController) {
        window.globalTabController.switchTab(tabName);
    } else {
        // Fallback to original behavior
        document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        
        event.target.classList.add('active');
        document.getElementById(tabName).classList.add('active');
    }
};