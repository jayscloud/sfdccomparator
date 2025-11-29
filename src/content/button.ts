// Inject a collapsible button similar to Salesforce Inspector
export function injectButton() {
  console.log('SF Metadata Compare: injectButton() called');

  // Check if already injected
  if (document.getElementById('sf-metadata-compare-btn')) {
    console.log('SF Metadata Compare: Button already exists');
    return;
  }

  console.log('SF Metadata Compare: Creating button elements');

  // Create the arrow button container
  const container = document.createElement('div');
  container.id = 'sf-metadata-compare-btn';
  container.style.position = 'fixed';
  container.style.top = '50%';
  container.style.right = '0';
  container.style.transform = 'translateY(-50%)';
  container.style.zIndex = '999999';
  container.style.fontFamily = "'Salesforce Sans', Arial, sans-serif";

  // Create the arrow button
  const arrowBtn = document.createElement('button');
  arrowBtn.style.background = '#0176d3';
  arrowBtn.style.border = 'none';
  arrowBtn.style.borderRadius = '4px 0 0 4px';
  arrowBtn.style.width = '32px';
  arrowBtn.style.height = '32px';
  arrowBtn.style.cursor = 'pointer';
  arrowBtn.style.boxShadow = '0 2px 4px rgba(0,0,0,0.2)';
  arrowBtn.style.display = 'flex';
  arrowBtn.style.alignItems = 'center';
  arrowBtn.style.justifyContent = 'center';
  arrowBtn.title = 'SF Metadata Compare';

  // Create SVG for arrow
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '16');
  svg.setAttribute('height', '16');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('fill', 'white');

  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'M10.5 8l-5 5V3z');
  svg.appendChild(path);
  arrowBtn.appendChild(svg);

  // Create the menu (hidden by default)
  const menu = document.createElement('div');
  menu.style.position = 'absolute';
  menu.style.right = '32px';
  menu.style.top = '0';
  menu.style.background = 'white';
  menu.style.border = '1px solid #d8dde6';
  menu.style.borderRadius = '4px';
  menu.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15)';
  menu.style.display = 'none';
  menu.style.minWidth = '200px';

  // Menu items
  const menuItems = [
    { label: 'Compare Metadata', icon: '⚡', action: 'compare' },
  ];

  menuItems.forEach(item => {
    const menuItem = document.createElement('button');
    menuItem.style.width = '100%';
    menuItem.style.padding = '12px 16px';
    menuItem.style.border = 'none';
    menuItem.style.background = 'white';
    menuItem.style.textAlign = 'left';
    menuItem.style.cursor = 'pointer';
    menuItem.style.fontSize = '13px';
    menuItem.style.color = '#080707';
    menuItem.style.display = 'flex';
    menuItem.style.alignItems = 'center';
    menuItem.style.gap = '8px';

    const iconSpan = document.createElement('span');
    iconSpan.textContent = item.icon;
    const labelSpan = document.createElement('span');
    labelSpan.textContent = item.label;
    menuItem.appendChild(iconSpan);
    menuItem.appendChild(labelSpan);

    menuItem.addEventListener('mouseenter', () => {
      menuItem.style.background = '#f3f3f3';
    });
    menuItem.addEventListener('mouseleave', () => {
      menuItem.style.background = 'white';
    });

    menuItem.addEventListener('click', () => {
      if (item.action === 'compare') {
        chrome.runtime.sendMessage({ type: 'OPEN_COMPARE_TAB' });
      }
      menu.style.display = 'none';
    });

    menu.appendChild(menuItem);
  });

  // Toggle menu on arrow click
  let isOpen = false;
  arrowBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    isOpen = !isOpen;
    menu.style.display = isOpen ? 'block' : 'none';

    // Update arrow direction
    path.setAttribute('d', isOpen ? 'M5.5 8l5-5v10z' : 'M10.5 8l-5 5V3z');
  });

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!container.contains(e.target as Node) && isOpen) {
      menu.style.display = 'none';
      isOpen = false;
      path.setAttribute('d', 'M10.5 8l-5 5V3z');
    }
  });

  container.appendChild(arrowBtn);
  container.appendChild(menu);
  document.body.appendChild(container);

  console.log('SF Metadata Compare: Button injected into DOM');
}
