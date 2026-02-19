// Find all elements containing question text

(function() {
  // Get all paragraph, div, and span elements
  const allElements = document.querySelectorAll('p, div, span, label, button');
  
  console.log("=== SEARCHING FOR QUESTION TEXT ===\n");
  
  // Look for patterns that indicate question text
  const questionPatterns = [
    /^\d+\.\s+/, // Starts with number and period
    /question/i,
    /what\s|which\s|where\s|how\s|why\s|who\s/i
  ];
  
  let questionElements = [];
  
  allElements.forEach((el) => {
    const text = el.textContent?.trim();
    if (text && text.length > 20 && text.length < 300) {
      const matchesPattern = questionPatterns.some(pattern => pattern.test(text));
      if (matchesPattern) {
        questionElements.push({
          tag: el.tagName,
          text: text.substring(0, 120),
          className: el.className,
          id: el.id,
          children: el.children.length,
          innerHTML: el.innerHTML.substring(0, 200)
        });
      }
    }
  });
  
  console.log(`Found ${questionElements.length} potential question elements:\n`);
  questionElements.slice(0, 20).forEach((q, i) => {
    console.log(`${i}. [${q.tag}] "${q.text}"`);
    console.log(`   Class: ${q.className}`);
    console.log(`   Children: ${q.children}\n`);
  });
  
  // Also look for elements that are siblings or parents of radio inputs
  console.log("\n=== ELEMENTS NEAR RADIO INPUTS ===\n");
  const radioElements = document.querySelectorAll('input[type="radio"]');
  const questionsNearRadios = new Set();
  
  radioElements.forEach((radio, idx) => {
    // Get parent hierarchy
    let current = radio;
    for (let i = 0; i < 10; i++) {
      current = current.parentElement;
      if (!current) break;
      
      const siblings = current.querySelectorAll('p, div, h1, h2, h3, h4, h5, h6, span');
      siblings.forEach(sib => {
        const text = sib.textContent?.trim();
        if (text && text.length > 10 && text.length < 200 && /^\d+\./.test(text)) {
          questionsNearRadios.add(JSON.stringify({
            tag: sib.tagName,
            text: text.substring(0, 80),
            className: sib.className
          }));
        }
      });
    }
  });
  
  console.log("Questions found near radio inputs:");
  Array.from(questionsNearRadios).slice(0, 15).forEach(q => {
    console.log(JSON.parse(q));
  });
})();
