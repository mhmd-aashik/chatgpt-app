import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Seed script to create initial data for development
 */
async function main() {
  console.log('🌱 Seeding database...');

  // Create a default user for development
  const defaultUser = await prisma.user.upsert({
    where: { email: 'dev@example.com' },
    update: {},
    create: {
      email: 'dev@example.com',
      name: 'Developer',
    },
  });

  console.log(`✅ Created default user: ${defaultUser.name} (${defaultUser.id})`);

  // Create a sample chat
  const sampleChat = await prisma.chat.create({
    data: {
      title: 'Welcome Chat',
      userId: defaultUser.id,
      messages: {
        create: [
          {
            role: 'system',
            content: 'You are a helpful AI assistant.',
          },
          {
            role: 'user',
            content: 'Hello! What can you help me with?',
          },
          {
            role: 'assistant',
            content:
              "Hello! I'm your AI assistant. I can help you with:\n\n- **Answering questions** on various topics\n- **Writing code** in multiple languages\n- **Explaining concepts** clearly\n- **Creative writing** and brainstorming\n- **Problem solving** and analysis\n\nFeel free to ask me anything!",
          },
        ],
      },
    },
  });

  console.log(`✅ Created sample chat: ${sampleChat.title} (${sampleChat.id})`);
  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
