// Copy and paste this into your browser console on the Coursera quiz page
// This will save the quiz structure to a file you can download

(function() {
  const debug = {
    // Get all h1-h6 headings
    headings: Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6')).map((h, i) => ({
      index: i,
      tag: h.tagName,
      text: h.textContent.substring(0, 100),
      className: h.className,
      id: h.id
    })),
    
    // Get all radio inputs
    radios: Array.from(document.querySelectorAll('input[type="radio"]')).map((r, i) => ({
      index: i,
      name: r.name,
      value: r.value,
      id: r.id,
      className: r.className,
      labelText: r.closest('label')?.textContent?.substring(0, 100) || 'NO LABEL',
      parentTag: r.parentElement?.tagName,
      parentClass: r.parentElement?.className
    })),
    
    // Get all checkbox inputs
    checkboxes: Array.from(document.querySelectorAll('input[type="checkbox"]')).map((c, i) => ({
      index: i,
      name: c.name,
      value: c.value,
      id: c.id
    })),
    
    // Get main content container
    mainElement: document.querySelector('main') ? {
      tag: 'main',
      className: document.querySelector('main')?.className,
      childCount: document.querySelector('main')?.children.length
    } : null,
    
    // Get all divs with "question" in class or id
    questionDivs: Array.from(document.querySelectorAll('[class*="question" i], [id*="question" i]')).map((d, i) => ({
      index: i,
      tag: d.tagName,
      className: d.className,
      id: d.id,
      textPreview: d.textContent.substring(0, 50)
    })),
    
    // Get page URL
    pageUrl: window.location.href,
    
    // Get page title
    pageTitle: document.title
  };

  // Log the debug info
  console.log("=== COURSERA QUIZ DEBUG INFO ===");
  console.log(JSON.stringify(debug, null, 2));
  
  // Also make it available globally
  window.courseraDebug = debug;
  
  console.log("\n✅ Debug info saved to: window.courseraDebug");
  console.log("You can also copy-paste this:");
  console.log(JSON.stringify(debug, null, 2));
})();
