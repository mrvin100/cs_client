import { createTRPCRouter } from "@/trpc/init";
import { comingSoonRouter } from "@/features/cs/server/routers";
import { giftRouter } from "@/features/gift/server/router";

export const appRouter = createTRPCRouter({
  comingSoon: comingSoonRouter,
  gift: giftRouter,
});

export type AppRouter = typeof appRouter;
