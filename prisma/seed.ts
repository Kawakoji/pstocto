import { PrismaClient } from "@prisma/client";
import { createHmac, pbkdf2Sync, randomBytes } from "crypto";
import { DEMO_CARDS, DEMO_DECK, DEMO_EMAIL, DEMO_PASSWORD, DEMO_REVISION_SHEET } from "../src/lib/demo-data";
import { getPronoteDemoItems } from "../src/lib/pronote-demo-data";

const prisma = new PrismaClient();

function hashPassword(password: string, salt = randomBytes(16).toString("hex")) {
  const hash = pbkdf2Sync(password, salt, 120_000, 64, "sha512").toString("hex");
  return { hash, salt };
}

async function main() {
  const { hash, salt } = hashPassword(DEMO_PASSWORD);

  const user = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: { name: "Compte Démo", weeklyGoal: 30 },
    create: {
      email: DEMO_EMAIL,
      name: "Compte Démo",
      passwordHash: hash,
      passwordSalt: salt,
      weeklyGoal: 30,
    },
  });

  const existingDeck = await prisma.deck.findFirst({
    where: { userId: user.id, name: DEMO_DECK.name },
  });

  if (!existingDeck) {
    const deck = await prisma.deck.create({
      data: {
        name: DEMO_DECK.name,
        description: DEMO_DECK.description,
        subject: DEMO_DECK.subject,
        level: DEMO_DECK.level,
        chapter: DEMO_DECK.chapter,
        userId: user.id,
        cards: {
          create: DEMO_CARDS.map((card, index) => ({
            front: card.front,
            back: card.back,
            hint: "Pense aux chloroplastes",
            repetition: index < 2 ? 3 : index === 2 ? 1 : 0,
            interval: index < 2 ? 14 : index === 2 ? 1 : 0,
            nextReviewDate: new Date(Date.now() - (index < 3 ? 60_000 : -86_400_000)),
          })),
        },
      },
    });

    const cards = await prisma.card.findMany({ where: { deckId: deck.id } });
    for (const card of cards.slice(0, 2)) {
      await prisma.reviewLog.create({
        data: { cardId: card.id, rating: "good", reviewedAt: new Date() },
      });
    }
  }

  const existingSheet = await prisma.revisionSheet.findFirst({
    where: { userId: user.id, title: DEMO_REVISION_SHEET.title },
  });

  if (!existingSheet) {
    await prisma.revisionSheet.create({
      data: {
        title: DEMO_REVISION_SHEET.title,
        topic: DEMO_REVISION_SHEET.topic,
        content: DEMO_REVISION_SHEET.content,
        subject: "SVT",
        level: "Seconde",
        chapter: "Nutrition",
        userId: user.id,
      },
    });
  }

  await prisma.userBadge.upsert({
    where: { userId_badgeId: { userId: user.id, badgeId: "first_sheet" } },
    update: {},
    create: { userId: user.id, badgeId: "first_sheet" },
  });

  await prisma.user.update({
    where: { id: user.id },
    data: {
      pronoteConnectedAt: new Date(),
      pronoteEnt: "Lycée Octo Learn — ENT démo",
      pronoteIdentifiant: "demo.octolearn",
    },
  });

  const pronoteItems = await prisma.pronoteItem.count({ where: { userId: user.id } });
  if (pronoteItems === 0) {
    const items = getPronoteDemoItems(user.name || "Élève");
    await prisma.pronoteItem.createMany({
      data: items.map((item) => ({
        userId: user.id,
        type: item.type,
        subject: item.subject,
        title: item.title,
        content: item.content,
        dueDate: item.dueDate ?? null,
        teacher: item.teacher ?? null,
      })),
    });
  }

  console.log(`Seed OK — ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
