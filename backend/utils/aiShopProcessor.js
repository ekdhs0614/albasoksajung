/**
 * AI Shop Processor Utility
 * Handles automatic shop creation, classification, and duplicate detection
 * Extracts shop names from review text using NLP and manages shop data
 */

const Shop = require('../models/Shop');
const { findDuplicate, extractKeywords } = require('./textSimilarity');

/**
 * Extract shop name from review content using simple NLP
 * Looks for common patterns and keywords that indicate shop names
 * @param {string} reviewContent - The review text
 * @returns {string|null} - Extracted shop name or null if not found
 */
const extractShopName = (reviewContent) => {
  // Pattern 1: "가게명은 OOO" or "OOO라는 가게"
  const pattern1 = /(?:가게명은|가게는|매장은|점포는|일하는|근무한)\s+['"]?([^'"\n,。.!?]+)['"]?/;
  const match1 = reviewContent.match(pattern1);
  if (match1) return match1[1].trim();

  // Pattern 2: "OOO에서 일했다" or "OOO에서 근무"
  const pattern2 = /['"]?([^'"\n,。.!?]+)['"]?(?:에서|에|에선)\s+(?:일|근무|일했|근무했)/;
  const match2 = reviewContent.match(pattern2);
  if (match2) return match2[1].trim();

  // Pattern 3: First sentence often contains shop name
  const firstSentence = reviewContent.split(/[.!?。]/)[0];
  const words = firstSentence.split(/\s+/);
  
  // Return first meaningful word (usually shop name)
  if (words.length > 0 && words[0].length > 1) {
    return words[0].replace(/[^가-힣a-zA-Z0-9]/g, '');
  }

  return null;
};

/**
 * Classify shop category based on review content
 * Uses keyword extraction to determine the most likely category
 * @param {string} reviewContent - The review text
 * @returns {string} - Shop category (café, restaurant, retail, convenience, delivery, other)
 */
const classifyShopCategory = (reviewContent) => {
  const keywords = extractKeywords(reviewContent);

  if (Object.keys(keywords).length === 0) {
    return 'other';
  }

  // Return category with highest keyword count
  return Object.entries(keywords).reduce((a, b) => (a[1] > b[1] ? a : b))[0];
};

/**
 * Process review and automatically create/update shop
 * Extracts shop name, detects duplicates, and creates or updates shop record
 * @param {string} reviewContent - The review text
 * @param {number} rating - The review rating (1-5)
 * @returns {Promise<Object>} - Shop object (created or found)
 */
const processShopFromReview = async (reviewContent, rating) => {
  try {
    // Extract shop name from review
    const extractedShopName = extractShopName(reviewContent);

    if (!extractedShopName) {
      throw new Error('Could not extract shop name from review');
    }

    // Get all existing shops for duplicate detection
    const existingShops = await Shop.find({});

    // Check for duplicate
    const duplicateShop = findDuplicate(extractedShopName, existingShops, 0.7);

    if (duplicateShop) {
      // Update existing shop with new review data
      duplicateShop.totalReviews += 1;
      
      // Recalculate average rating
      const allReviews = await require('../models/Review').find({ shopId: duplicateShop._id });
      const totalRating = allReviews.reduce((sum, review) => sum + review.rating, 0) + rating;
      duplicateShop.averageRating = (totalRating / (allReviews.length + 1)).toFixed(1);

      // Add shop name to aliases if not already present
      if (!duplicateShop.aliases.includes(extractedShopName)) {
        duplicateShop.aliases.push(extractedShopName);
      }

      await duplicateShop.save();
      return duplicateShop;
    }

    // Create new shop if no duplicate found
    const category = classifyShopCategory(reviewContent);

    const newShop = new Shop({
      name: extractedShopName,
      category,
      averageRating: rating,
      totalReviews: 1,
      aliases: [extractedShopName],
      description: reviewContent.substring(0, 200), // First 200 chars as description
    });

    await newShop.save();
    return newShop;
  } catch (error) {
    console.error('Error processing shop from review:', error.message);
    throw error;
  }
};

/**
 * Merge duplicate shops
 * Combines two shop records and updates all reviews to point to the primary shop
 * @param {string} primaryShopId - ID of the shop to keep
 * @param {string} duplicateShopId - ID of the shop to merge into primary
 * @returns {Promise<Object>} - Updated primary shop
 */
const mergeDuplicateShops = async (primaryShopId, duplicateShopId) => {
  try {
    const Review = require('../models/Review');

    // Get both shops
    const primaryShop = await Shop.findById(primaryShopId);
    const duplicateShop = await Shop.findById(duplicateShopId);

    if (!primaryShop || !duplicateShop) {
      throw new Error('One or both shops not found');
    }

    // Update all reviews from duplicate shop to primary shop
    await Review.updateMany(
      { shopId: duplicateShopId },
      { shopId: primaryShopId }
    );

    // Merge aliases
    const mergedAliases = [...new Set([...primaryShop.aliases, ...duplicateShop.aliases])];
    primaryShop.aliases = mergedAliases;

    // Recalculate ratings
    const allReviews = await Review.find({ shopId: primaryShopId });
    const totalRating = allReviews.reduce((sum, review) => sum + review.rating, 0);
    primaryShop.averageRating = (totalRating / allReviews.length).toFixed(1);
    primaryShop.totalReviews = allReviews.length;

    await primaryShop.save();

    // Delete duplicate shop
    await Shop.findByIdAndDelete(duplicateShopId);

    return primaryShop;
  } catch (error) {
    console.error('Error merging duplicate shops:', error.message);
    throw error;
  }
};

/**
 * Update shop rating after new review
 * Recalculates average rating based on all reviews
 * @param {string} shopId - Shop ID
 * @returns {Promise<Object>} - Updated shop
 */
const updateShopRating = async (shopId) => {
  try {
    const Review = require('../models/Review');
    const shop = await Shop.findById(shopId);

    if (!shop) {
      throw new Error('Shop not found');
    }

    const reviews = await Review.find({ shopId });

    if (reviews.length === 0) {
      shop.averageRating = 0;
      shop.totalReviews = 0;
    } else {
      const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
      shop.averageRating = (totalRating / reviews.length).toFixed(1);
      shop.totalReviews = reviews.length;
    }

    await shop.save();
    return shop;
  } catch (error) {
    console.error('Error updating shop rating:', error.message);
    throw error;
  }
};

module.exports = {
  extractShopName,
  classifyShopCategory,
  processShopFromReview,
  mergeDuplicateShops,
  updateShopRating,
};
