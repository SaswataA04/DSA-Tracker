/* Problem catalogue and pattern metadata. Keep this as a classic script: shared state is intentionally global across ordered files. */
const patterns=[
["Hash Map / Hash Set", "Fast lookups, frequency counting, and uniqueness.", "Beginner"],
["Sliding Window", "Maintain a moving range while scanning arrays and strings.", "Beginner"],
["Two Pointers", "Use two indices to compare, partition, or converge.", "Beginner"],
["Binary Search", "Narrow a sorted search space efficiently.", "Beginner"],
["Prefix Sum", "Use cumulative totals for fast range calculations.", "Beginner"],
["String Manipulation / Parsing", "Parse, transform, and reason about strings.", "Intermediate"],
["String Matching / Pattern Search", "Find matching sequences and string patterns.", "Intermediate"],
["Stack", "Use last-in, first-out processing.", "Beginner"],
["Monotonic Stack / Queue (Specific Variants)", "Maintain a monotonic sequence for range queries.", "Intermediate"],
["Queue / Deque", "Process items in order or from either end.", "Beginner"],
["Tree DFS (Preorder / Inorder / Postorder)", "Explore tree branches using depth-first traversal.", "Intermediate"],
["Tree BFS (Level Order)", "Explore tree nodes level by level.", "Intermediate"],
["Dynamic Programming - 1D", "Reuse solutions to overlapping subproblems.", "Intermediate"],
["Recursion / Divide and Conquer", "Break problems into smaller subproblems.", "Intermediate"],
["Backtracking / Subsets / Combinations / Permutations", "Explore choices and backtrack when needed.", "Intermediate"],
["Graph DFS", "Explore graph components and paths deeply.", "Advanced"],
["Graph BFS", "Explore graph layers and shortest unweighted paths.", "Advanced"],
["Matrix / Grid Traversal", "Traverse and reason about two-dimensional grids.", "Intermediate"],
["Heap / Priority Queue", "Repeatedly retrieve the highest- or lowest-priority item.", "Intermediate"],
["Intervals (Merge / Insert / Overlap)", "Sort, merge, and reason about overlapping ranges.", "Intermediate"],
["Greedy", "Choose locally optimal steps when justified.", "Intermediate"],
["Dynamic Programming - 2D / Grid", "Build solutions across two dimensions.", "Advanced"],
["Sorting", "Order values to simplify later operations.", "Beginner"],
["Fast & Slow Pointers (Linked List)", "Use pointer speeds to detect cycles or midpoints.", "Intermediate"],
["Linked List Reversal / Manipulation", "Rewire nodes and manipulate linked lists.", "Intermediate"],
["Binary Search Tree (BST)", "Use ordered tree properties.", "Intermediate"],
["Bit Manipulation", "Use binary representations and bitwise operations.", "Intermediate"],
["Dynamic Programming - Knapsack Style", "Choose combinations under constraints.", "Advanced"],
["Design Problems", "Design data structures with required operations.", "Intermediate"],
["Topological Sort", "Order nodes subject to directed dependencies.", "Advanced"],
["Union-Find (Disjoint Set)", "Track connected components as they merge.", "Advanced"],
["Trie (Prefix Tree)", "Store words using shared prefixes.", "Intermediate"],
["Cyclic Sort", "Place values into their correct indexed positions.", "Intermediate"],
["Math / Number Theory", "Use arithmetic, divisibility, and number properties.", "Intermediate"],
["Sliding Window Maximum / Minimum (Specific Variants)", "Maintain max/min values in moving windows.", "Advanced"],
["Simulation / Array Rearrangement", "Simulate operations and rearrange arrays.", "Intermediate"],
["Two Heaps", "Combine heaps to manage ordered partitions.", "Advanced"],
["K-way Merge", "Merge multiple sorted sequences efficiently.", "Advanced"],
["Game Theory / Minimax", "Reason about optimal moves in competitive games.", "Advanced"],
["Segment Tree", "Support dynamic range queries and updates.", "Advanced"],
["Binary Indexed Tree (Fenwick Tree)", "Maintain prefix aggregates with updates.", "Advanced"]];
const problems=[];
// Parse the catalogue embedded in index.html. No fetch, CDN, or external data file is used.
(function loadEmbeddedCatalogue(){
  const catalog = document.getElementById('catalogData').textContent.trim().split(/\r?\n/);
  let currentNum = 0;
  const positions = new Map();
  const specialSlugs = {
    'Sum of Scores of Built Strings — substitute: Eventual Safe States variant: Longest Cycle in a Graph': 'longest-cycle-in-a-graph',
    'Minimax Game — substitute: Min and Max': 'find-the-most-competitive-subsequence'
  };
  const slugFor = title => {
    if (specialSlugs[title]) return specialSlugs[title];
    const substituteParts = title.split(/—\s*substitute:\s*/i);
    let sourceTitle = substituteParts.length > 1 ? substituteParts[substituteParts.length - 1] : title;
    sourceTitle = sourceTitle.replace(/\(([^)]*)\)/g, '$1').replace(/[’']/g, '');
    return sourceTitle.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  };
  for (const line of catalog) {
    if (!line.trim()) continue;
    if (line.startsWith('@@')) {
      currentNum = Number(line.slice(2).split('|', 1)[0]);
      positions.set(currentNum, 0);
      continue;
    }
    const split = line.lastIndexOf('|');
    const name = line.slice(0, split).trim();
    const difficulty = line.slice(split + 1).trim();
    const pos = positions.get(currentNum) + 1;
    positions.set(currentNum, pos);
    problems.push({
      id: `p${currentNum}-${pos}`,
      name,
      difficulty,
      pattern: patterns[currentNum - 1][0],
      url: `https://leetcode.com/problems/${slugFor(name)}/`
    });
  }
  if (problems.length !== 820 || patterns.length !== 41 || [...positions.values()].some(n => n !== 20)) {
    throw new Error('Embedded catalogue integrity check failed.');
  }
})();