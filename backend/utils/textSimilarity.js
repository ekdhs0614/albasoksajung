/**
 * Text Similarity Utility
 * Implements Levenshtein distance and fuzzy matching for duplicate shop detection
 * Used to identify similar shop names and merge duplicates
 */

/**
 * Calculate Levenshtein distance between two strings
 * Measures the minimum number of single-character edits needed to change one string into another
 * @param {string} str1 - First string
 * @param {string} str2 - Second string
 * @returns {number} - Levenshtein distance
 */
const levenshteinDistance = (str1, str2) => {
  const s1 = str1.toLowerCase().trim();
  const s2 = str2.toLowerCase().trim();

  const matrix = [];

  // Initialize first column
  for (let i = 0; i <= s2.length; i++) {
    matrix[i] = [i];
  }

  // Initialize first row
  for (let j = 0; j <= s1.length; j++) {
    matrix[0][j] = j;
  }

  // Fill matrix
  for (let i = 1; i <= s2.length; i++) {
    for (let j = 1; j <= s1.length; j++) {
      if (s2.charAt(i - 1) === s1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }

  return matrix[s2.length][s1.length];
};

/**
 * Calculate similarity score between two strings (0-1)
 * Higher score means more similar
 * @param {string} str1 - First string
 * @param {string} str2 - Second string
 * @returns {number} - Similarity score between 0 and 1
 */
const calculateSimilarity = (str1, str2) => {
  const distance = levenshteinDistance(str1, str2);
  const maxLength = Math.max(str1.length, str2.length);

  if (maxLength === 0) return 1; // Both strings are empty

  return 1 - distance / maxLength;
};

/**
 * Check if two shop names are likely duplicates
 * Uses similarity threshold to determine if shops should be merged
 * @param {string} name1 - First shop name
 * @param {string} name2 - Second shop name
 * @param {number} threshold - Similarity threshold (default 0.7)
 * @returns {boolean} - True if shops are likely duplicates
 */
const isDuplicate = (name1, name2, threshold = 0.7) => {
  const similarity = calculateSimilarity(name1, name2);
  return similarity >= threshold;
};

/**
 * Find potential duplicate shops from a list
 * @param {string} shopName - Shop name to check
 * @param {Array} existingShops - Array of existing shop objects with 'name' and 'aliases' fields
 * @param {number} threshold - Similarity threshold
 * @returns {Object|null} - Matching shop object or null if no match found
 */
const findDuplicate = (shopName, existingShops, threshold = 0.7) => {
  for (const shop of existingShops) {
    // Check against main name
    if (isDuplicate(shopName, shop.name, threshold)) {
      return shop;
    }

    // Check against aliases
    for (const alias of shop.aliases) {
      if (isDuplicate(shopName, alias, threshold)) {
        return shop;
      }
    }
  }

  return null;
};

/**
 * Extract keywords from text for shop categorization
 * @param {string} text - Review text
 * @returns {Array} - Array of keywords found
 */
const extractKeywords = (text) => {
  const categoryKeywords = {
    café: ['카페', 'cafe', 'coffee', '커피', '아메리카노', '라떼'],
    restaurant: ['식당', 'restaurant', '음식점', '밥', '국', '찌개', '라면'],
    retail: ['매장', 'shop', '옷', '의류', '판매', '쇼핑'],
    convenience: ['편의점', 'convenience', 'gs25', 'cu', 'emart24', '24시간'],
    delivery: ['배달', 'delivery', '음식배달', '라이더', '배달앱'],
  };

  const lowerText = text.toLowerCase();
  const foundCategories = {};

  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    for (const keyword of keywords) {
      if (lowerText.includes(keyword)) {
        foundCategories[category] = (foundCategories[category] || 0) + 1;
      }
    }
  }

  return foundCategories;
};

module.exports = {
  levenshteinDistance,
  calculateSimilarity,
  isDuplicate,
  findDuplicate,
  extractKeywords,
};
