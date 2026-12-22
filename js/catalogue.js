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
// Parse the separately maintained offline catalogue data loaded before this script.
(function loadEmbeddedCatalogue(){
  const catalog = window.DSA_CATALOGUE_RAW.trim().split(/\r?\n/);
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
/* Independent, multi-label data-structure classification for the same 820 catalogue entries. */
const dataStructureGroups = [
  ["Array", "Contiguous sequences, indexing, and in-place array operations."],
  ["String", "Character sequences, parsing, and string algorithms."],
  ["Hash Table", "Key-value lookup, counting, and membership."],
  ["Linked List", "Pointer-based linear structures and node manipulation."],
  ["Stack", "Last-in, first-out processing."],
  ["Queue / Deque", "First-in, first-out and double-ended processing."],
  ["Tree / Binary Tree", "Hierarchical nodes and tree traversals."],
  ["Binary Search Tree", "Ordered binary-tree operations."],
  ["Heap / Priority Queue", "Repeated minimum/maximum retrieval."],
  ["Graph", "Vertices, edges, connectivity, and paths."],
  ["Trie", "Prefix-based string storage."],
  ["Matrix / Grid", "Two-dimensional arrays and grid traversal."],
  ["Intervals", "Ranges, overlaps, and scheduling."],
  ["Bitwise", "Binary representations and bit operations."],
  ["Union-Find", "Disjoint sets and connectivity."],
  ["Range Query Trees", "Segment trees and Fenwick trees."]
];
let catalogueView = 'pattern';
let selectedStructure = '';

function classifyDataStructures(problem) {
  const text = (problem.name + ' ' + problem.pattern).toLowerCase();
  const found = new Set();
  const add = name => found.add(name);
  if (/linked list|listnode|next greater node|reverse nodes|merge k sorted lists|lru cache/.test(text)) add('Linked List');
  if (/binary search tree|\bbst\b|search in a binary search tree|lowest common ancestor of a binary search tree/.test(text)) { add('Binary Search Tree'); add('Tree / Binary Tree'); }
  else if (/binary tree|n-ary tree|tree|root to leaf|path sum|cousins|leaves|bst/.test(text)) add('Tree / Binary Tree');
  if (/graph|course schedule|islands|provinces|flood fill|rotting oranges|shortest path|word ladder|rooms|routes|network|stones removed|bombs/.test(text)) add('Graph');
  if (/trie|prefix tree|stream of characters|implement magic dictionary/.test(text)) add('Trie');
  if (/matrix|grid|island perimeter|spiral|rotate image|toeplitz|transpose|diagonal traverse|life/.test(text)) add('Matrix / Grid');
  if (/heap|priority queue|kth largest|k closest|top k|task scheduler|furthest building|hire k workers|weakest rows|richest pile|single-threaded cpu|seat reservation|maximum performance/.test(text)) add('Heap / Priority Queue');
  if (/stack|parentheses|reverse polish|daily temperatures|next greater|histogram|asteroid|remove k digits|calculator|stock span/.test(text)) add('Stack');
  if (/queue|deque|recent calls|senate|tickets|sliding window maximum|robots within budget|jump game vi|circular game|stamping the sequence/.test(text)) add('Queue / Deque');
  if (/interval|calendar|balloons|meeting scheduler|free time|car pooling|events to be attended|video stitching|range module|taps to open/.test(text)) add('Intervals');
  if (/bit|xor|hamming|single number|utf-8|divide two integers/.test(text)) add('Bitwise');
  if (/union.?find|disjoint set|redundant connection|accounts merge|similar string groups|smallest string with swaps|satisfiability of equality/.test(text)) add('Union-Find');
  if (/segment tree|fenwick|binary indexed tree|range sum query - mutable|count of smaller numbers after self|reverse pairs|count of range sum/.test(text)) add('Range Query Trees');
  if (/string|substring|palindrome|anagram|word break|decode|atoi|zigzag|text justification|matching subsequences|concatenated words/.test(text)) add('String');
  if (/hash map|hash set|two sum|group anagrams|frequency|duplicate|unique|ransom note|isomorphic|word pattern|subarray sum equals k|first missing positive/.test(text)) add('Hash Table');
  if (/array|subarray|subsequence|sorting|sort|two pointers|sliding window|prefix sum|binary search|cyclic sort|greedy|dynamic programming|backtracking|recursion|divide and conquer|simulation|math|number theory|design|two heaps|k-way merge|game theory/.test(text)) add('Array');
  if (!found.size) add('Array');
  return dataStructureGroups.map(([name]) => name).filter(name => found.has(name));
}
problems.forEach(problem => { problem.dataStructures = classifyDataStructures(problem); });
