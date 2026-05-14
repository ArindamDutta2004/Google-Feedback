const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const prisma = require('../src/config/database');

const avatarStyles = ['adventurer', 'avataaars', 'big-ears', 'bottts', 'fun-emoji', 'lorelei', 'micah', 'miniavs', 'personas'];

function generateAvatar(name, index) {
  const style = avatarStyles[index % avatarStyles.length];
  return `https://api.dicebear.com/7.x/${style}/svg?seed=${encodeURIComponent(name)}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;
}

function getSentiment(rating) {
  if (rating >= 4) return 'positive';
  if (rating >= 3) return 'neutral';
  return 'negative';
}

const seedFeedbacks = [
  { name: 'Priya Sharma', rating: 5, message: 'Absolutely love this product! The quality exceeded my expectations. The packaging was eco-friendly and the delivery was prompt. Will definitely recommend to friends and family. Amazing experience overall!', tags: ['Appreciation'] },
  { name: 'Rahul Verma', rating: 4, message: 'Great product overall. The build quality is solid and it works exactly as described. Only minor issue is the setup instructions could be more detailed. Otherwise, a fantastic purchase.', tags: ['Appreciation'] },
  { name: 'Ananya Patel', rating: 2, message: 'Received the product with a dent on the side. The functionality works but the cosmetic damage is disappointing. I expected better quality control. Would appreciate if the packaging was improved for shipping.', tags: ['Product Issue', 'Complaint'] },
  { name: 'Vikram Singh', rating: 5, message: 'This is by far the best in its category! I have tried multiple alternatives and nothing comes close. The attention to detail is remarkable. Customer service was also incredibly helpful when I had questions.', tags: ['Appreciation'] },
  { name: 'Sneha Reddy', rating: 3, message: 'Decent product for the price. Nothing extraordinary but gets the job done. I think adding a dark mode feature would make it much better. The interface is clean but could use some polish.', tags: ['Feature Request', 'Suggestion'] },
  { name: 'Arjun Nair', rating: 1, message: 'Very disappointed. The product stopped working after just two weeks. Reached out to support but still waiting for a response after 5 days. Need a refund or replacement urgently.', tags: ['Refund', 'Complaint'] },
  { name: 'Meera Iyer', rating: 4, message: 'Clean design and smooth performance. The UI feels very premium and professional. Would love to see more customization options in future updates. Great work by the team!', tags: ['Appreciation', 'Feature Request'] },
  { name: 'Karthik Das', rating: 5, message: 'Outstanding experience from start to finish. The onboarding was seamless and intuitive. Every feature works flawlessly. This is what premium quality looks like. Highly recommended!', tags: ['Appreciation'] },
  { name: 'Divya Menon', rating: 3, message: 'The product is okay but I feel the pricing could be more competitive. Some features that are paid should be included in the base package. The core functionality is solid though.', tags: ['Suggestion'] },
  { name: 'Amit Kumar', rating: 4, message: 'Really good product. The performance has been consistent over the past month. Battery life could be better but overall this is a solid choice. The design language is very Google-esque.', tags: ['Appreciation', 'Suggestion'] },
  { name: 'Riya Gupta', rating: 5, message: 'Purchased this as a gift and the recipient absolutely loved it! The unboxing experience was premium. The product itself is beautifully crafted with attention to every detail.', tags: ['Appreciation'] },
  { name: 'Suresh Pillai', rating: 2, message: 'The product arrived late and was different from what was shown in the images. The color is noticeably different. Considering returning it. Please improve the product photography to match actual items.', tags: ['Complaint', 'Product Issue'] },
];

async function seed() {
  console.log('🌱 Starting seed...');

  // Create tags first
  const tagColors = {
    'Refund': '#ef4444',
    'Product Issue': '#f97316',
    'Feature Request': '#8b5cf6',
    'Appreciation': '#22c55e',
    'Complaint': '#ef4444',
    'Suggestion': '#3b82f6',
  };

  const tagMap = {};
  for (const [name, color] of Object.entries(tagColors)) {
    const tag = await prisma.tag.upsert({
      where: { name },
      update: {},
      create: { name, color },
    });
    tagMap[name] = tag.id;
  }
  console.log(`✅ Created ${Object.keys(tagMap).length} tags`);

  // Create feedbacks
  for (let i = 0; i < seedFeedbacks.length; i++) {
    const fb = seedFeedbacks[i];
    const feedback = await prisma.feedback.create({
      data: {
        name: fb.name,
        avatarUrl: generateAvatar(fb.name, i),
        rating: fb.rating,
        message: fb.message,
        sentiment: getSentiment(fb.rating),
        helpfulCount: Math.floor(Math.random() * 25),
        createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000), // random date within last 30 days
      },
    });

    // Add tags
    for (const tagName of fb.tags) {
      if (tagMap[tagName]) {
        await prisma.feedbackTag.create({
          data: {
            feedbackId: feedback.id,
            tagId: tagMap[tagName],
          },
        });
      }
    }
  }

  console.log(`✅ Created ${seedFeedbacks.length} feedbacks`);
  console.log('🎉 Seed completed!');
}

seed()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
