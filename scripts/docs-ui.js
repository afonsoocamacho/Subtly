import Tab from "bootstrap/js/dist/tab.js";

// Bootstrap supplies keyboard navigation, selected state and panel visibility.
for (const trigger of document.querySelectorAll('[data-bs-toggle="tab"]')) {
  Tab.getOrCreateInstance(trigger);
}
